import Assessment from "../models/Assessment.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import mongoose from "mongoose";

const canManageCourse = (user, course) => {
  if (user.role === "instructor") return true;
  if (!course.assignedTeacher) return false;
  return user.role === "teacher" && course.assignedTeacher.toString() === user._id.toString();
};

export const createAssessment = async (req, res) => {
  const { course, title, description, dueDate, maxScore } = req.body;
  if (!course || !title || !dueDate) {
    return res.status(400).json({ message: "course, title and dueDate are required" });
  }
  if (!mongoose.isValidObjectId(course)) {
    return res.status(400).json({ message: "Invalid course id" });
  }

  const targetCourse = await Course.findById(course);
  if (!targetCourse) return res.status(404).json({ message: "Course not found" });
  if (!canManageCourse(req.user, targetCourse)) {
    return res.status(403).json({ message: "Only instructor or assigned teacher can create assessment" });
  }

  const assessment = await Assessment.create({
    course,
    title,
    description,
    dueDate,
    maxScore,
    createdBy: req.user._id,
  });
  res.status(201).json(assessment);
};

export const listAssessments = async (req, res) => {
  const { courseId } = req.query;
  const query = courseId ? { course: courseId } : {};

  if (req.user.role === "student") {
    const enrollments = await Enrollment.find({ student: req.user._id }).select("course");
    const enrolledCourseIds = enrollments.map((entry) => entry.course);
    query.course = query.course
      ? { $in: enrolledCourseIds.filter((id) => id.toString() === query.course.toString()) }
      : { $in: enrolledCourseIds };
  }

  const data = await Assessment.find(query).sort({ dueDate: 1 });
  res.json(data);
};

export const updateAssessment = async (req, res) => {
  const { id } = req.params;
  const existing = await Assessment.findById(id);
  if (!existing) return res.status(404).json({ message: "Assessment not found" });

  const course = await Course.findById(existing.course);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (!canManageCourse(req.user, course)) {
    return res.status(403).json({ message: "Only instructor or assigned teacher can update assessment" });
  }

  const assessment = await Assessment.findByIdAndUpdate(id, req.body, { new: true });
  res.json(assessment);
};
