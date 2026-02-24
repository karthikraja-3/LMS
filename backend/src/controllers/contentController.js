import Content from "../models/Content.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import VideoProgress from "../models/VideoProgress.js";
import mongoose from "mongoose";

const canManageCourse = (user, course) => {
  if (user.role === "instructor") return true;
  if (!course.assignedTeacher) return false;
  return user.role === "teacher" && course.assignedTeacher.toString() === user._id.toString();
};

const normalizeType = (type, file) => {
  if (type) return type;
  if (!file) return "link";
  if ((file.mimetype || "").startsWith("video/")) return "video";
  return "file";
};

const getUploadedResourceUrl = (req, file) => {
  if (!file) return "";
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  return `${baseUrl}/uploads/${file.filename}`;
};

export const createContent = async (req, res) => {
  const { course, title, type, resourceUrl } = req.body;
  const contentType = normalizeType(type, req.file);
  const uploadedResourceUrl = getUploadedResourceUrl(req, req.file);
  const finalResourceUrl = resourceUrl || uploadedResourceUrl;

  if (!course || !title) {
    return res.status(400).json({ message: "course and title are required" });
  }
  if (!finalResourceUrl) {
    return res.status(400).json({ message: "Provide a link or upload a file" });
  }
  if (!["video", "link", "file"].includes(contentType)) {
    return res.status(400).json({ message: "type must be one of video, link, file" });
  }
  if (contentType === "link" && req.file) {
    return res.status(400).json({ message: "link type does not accept file upload" });
  }
  if (!mongoose.isValidObjectId(course)) {
    return res.status(400).json({ message: "Invalid course id" });
  }

  const targetCourse = await Course.findById(course);
  if (!targetCourse) return res.status(404).json({ message: "Course not found" });
  if (!canManageCourse(req.user, targetCourse)) {
    return res.status(403).json({ message: "Only instructor or assigned teacher can upload content" });
  }

  const content = await Content.create({
    course,
    title,
    type: contentType,
    resourceUrl: finalResourceUrl,
    uploadedBy: req.user._id,
  });
  res.status(201).json(content);
};

export const listContentByCourse = async (req, res) => {
  const { courseId } = req.params;
  if (!mongoose.isValidObjectId(courseId)) {
    return res.status(400).json({ message: "Invalid course id" });
  }

  if (req.user.role === "student") {
    const enrolled = await Enrollment.findOne({ course: courseId, student: req.user._id });
    if (!enrolled) {
      return res.status(403).json({ message: "Enroll in this course to view content" });
    }
  }

  const data = await Content.find({ course: courseId }).sort({ createdAt: -1 });
  if (req.user.role !== "student") {
    return res.json(data);
  }

  const viewed = await VideoProgress.find({
    student: req.user._id,
    content: { $in: data.map((item) => item._id) },
  }).select("content");
  const viewedSet = new Set(viewed.map((item) => item.content.toString()));
  const withFlags = data.map((item) => ({
    ...item.toObject(),
    isViewed: viewedSet.has(item._id.toString()),
  }));
  res.json(withFlags);
};

export const updateContent = async (req, res) => {
  const { id } = req.params;
  const existing = await Content.findById(id);
  if (!existing) return res.status(404).json({ message: "Content not found" });

  const course = await Course.findById(existing.course);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (!canManageCourse(req.user, course)) {
    return res.status(403).json({ message: "Only instructor or assigned teacher can update content" });
  }

  const { title, type, resourceUrl } = req.body;
  const updatePayload = {
    title: title ?? existing.title,
    type: type ?? existing.type,
    resourceUrl: resourceUrl ?? existing.resourceUrl,
  };

  const content = await Content.findByIdAndUpdate(id, updatePayload, { new: true });
  res.json(content);
};

export const deleteContent = async (req, res) => {
  const { id } = req.params;
  const existing = await Content.findById(id);
  if (!existing) return res.status(404).json({ message: "Content not found" });

  const course = await Course.findById(existing.course);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (!canManageCourse(req.user, course)) {
    return res.status(403).json({ message: "Only instructor or assigned teacher can delete content" });
  }

  await Content.deleteOne({ _id: id });
  await VideoProgress.deleteMany({ content: id });

  res.json({ deleted: true });
};

export const markVideoViewed = async (req, res) => {
  const { id } = req.params;
  const content = await Content.findById(id);
  if (!content) return res.status(404).json({ message: "Content not found" });
  if (content.type !== "video") return res.status(400).json({ message: "Only video content can be tracked" });

  const enrolled = await Enrollment.findOne({ course: content.course, student: req.user._id });
  if (!enrolled) {
    return res.status(403).json({ message: "Enroll in this course to track progress" });
  }

  const progress = await VideoProgress.findOneAndUpdate(
    { student: req.user._id, content: content._id },
    { student: req.user._id, content: content._id, course: content.course, viewedAt: new Date() },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  res.status(201).json(progress);
};

export const courseVideoProgress = async (req, res) => {
  const { courseId } = req.params;
  if (!mongoose.isValidObjectId(courseId)) {
    return res.status(400).json({ message: "Invalid course id" });
  }

  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (!canManageCourse(req.user, course)) {
    return res.status(403).json({ message: "Only instructor or assigned teacher can view progress" });
  }

  const [videos, enrollments, progressAgg] = await Promise.all([
    Content.find({ course: courseId, type: "video" }).select("_id"),
    Enrollment.find({ course: courseId }).populate("student", "name email"),
    VideoProgress.aggregate([
      { $match: { course: new mongoose.Types.ObjectId(courseId) } },
      { $group: { _id: "$student", viewedVideos: { $sum: 1 } } },
    ]),
  ]);

  const viewedMap = new Map(progressAgg.map((row) => [row._id.toString(), row.viewedVideos]));
  const totalVideos = videos.length;

  const students = enrollments.map((enrollment) => {
    const studentId = enrollment.student._id.toString();
    const viewedVideos = viewedMap.get(studentId) || 0;
    const completionPercent = totalVideos ? Number(((viewedVideos / totalVideos) * 100).toFixed(2)) : 0;
    return {
      student: enrollment.student,
      viewedVideos,
      totalVideos,
      completionPercent,
    };
  });

  res.json({ courseId, totalVideos, students });
};
