import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import mongoose from "mongoose";

const normalizeAssignedTeacher = (value) => {
  if (value === undefined || value === null || value === "") return null;
  return value;
};

export const createCourse = async (req, res) => {
  const { title, description, assignedTeacher } = req.body;
  if (!title) return res.status(400).json({ message: "Title is required" });
  const normalizedAssignedTeacher = normalizeAssignedTeacher(assignedTeacher);
  if (normalizedAssignedTeacher !== null && !mongoose.isValidObjectId(normalizedAssignedTeacher)) {
    return res.status(400).json({ message: "Invalid assignedTeacher id" });
  }

  const course = await Course.create({
    title,
    description,
    assignedTeacher: normalizedAssignedTeacher,
    createdBy: req.user._id,
  });
  res.status(201).json(course);
};

export const updateCourse = async (req, res) => {
  const { id } = req.params;
  const existing = await Course.findById(id);
  if (!existing) return res.status(404).json({ message: "Course not found" });

  const isInstructor = req.user.role === "instructor";
  const isAssignedTeacher =
    req.user.role === "teacher" &&
    existing.assignedTeacher &&
    existing.assignedTeacher.toString() === req.user._id.toString();

  if (!isInstructor && !isAssignedTeacher) {
    return res.status(403).json({ message: "Only instructor or assigned teacher can update this course" });
  }

  const updatePayload = { ...req.body };
  if (Object.prototype.hasOwnProperty.call(updatePayload, "assignedTeacher")) {
    const normalizedAssignedTeacher = normalizeAssignedTeacher(updatePayload.assignedTeacher);
    if (
      normalizedAssignedTeacher !== null &&
      !mongoose.isValidObjectId(normalizedAssignedTeacher)
    ) {
      return res.status(400).json({ message: "Invalid assignedTeacher id" });
    }
    updatePayload.assignedTeacher = normalizedAssignedTeacher;
  }

  const course = await Course.findByIdAndUpdate(id, updatePayload, { new: true });
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json(course);
};

export const listCourses = async (_req, res) => {
  const courses = await Course.find()
    .populate("createdBy", "name role")
    .populate("assignedTeacher", "name")
    .sort({ createdAt: -1 });
  res.json(courses);
};

export const enrollCourse = async (req, res) => {
  const { courseId } = req.body;
  if (!courseId) return res.status(400).json({ message: "courseId is required" });

  const enrollment = await Enrollment.findOneAndUpdate(
    { course: courseId, student: req.user._id },
    { course: courseId, student: req.user._id },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  res.status(201).json(enrollment);
};

export const myEnrollments = async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id }).populate("course");
  res.json(enrollments);
};
