import Notification from "../models/Notification.js";
import Assessment from "../models/Assessment.js";
import Enrollment from "../models/Enrollment.js";
import Submission from "../models/Submission.js";
import User from "../models/User.js";
import { isEmailConfigured, sendEmail } from "../utils/mailer.js";
import mongoose from "mongoose";

export const runDeadlineReminderJob = async ({ forceEmail = false } = {}) => {
  const now = new Date();
  const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const assessments = await Assessment.find({
    dueDate: { $gte: now, $lte: next24Hours },
  });

  let created = 0;
  let emailsSent = 0;
  let emailsFailed = 0;

  for (const assessment of assessments) {
    const [enrollments, submissions] = await Promise.all([
      Enrollment.find({ course: assessment.course }).populate("student", "name email"),
      Submission.find({ assessment: assessment._id }).select("student"),
    ]);
    const submittedIds = new Set(submissions.map((s) => s.student.toString()));

    for (const enrollment of enrollments) {
      if (submittedIds.has(enrollment.student._id.toString())) {
        continue;
      }

      const dueAt = new Date(assessment.dueDate).toLocaleString();
      const message = `${assessment.title} is due on ${dueAt}. Please submit before deadline.`;
      const existing = await Notification.findOne({
        user: enrollment.student._id,
        title: "Deadline Reminder",
        message,
        type: "deadline",
      });
      if (!existing) {
        await Notification.create({
          user: enrollment.student._id,
          title: "Deadline Reminder",
          message,
          type: "deadline",
        });
        created += 1;
      }

      if ((forceEmail || !existing) && enrollment.student.email) {
        const mailStatus = await sendEmail({
          to: enrollment.student.email,
          subject: `LMS Reminder: ${assessment.title} deadline`,
          text: `Hi ${enrollment.student.name},\n\n${message}\n\n- LMS Team`,
        });
        if (mailStatus.sent) {
          emailsSent += 1;
        } else {
          emailsFailed += 1;
        }
      }
    }
  }

  return { created, emailsSent, emailsFailed };
};

const sendBulkEmails = async (recipients, subjectFactory, messageFactory) => {
  let emailsSent = 0;
  let emailsFailed = 0;

  for (const user of recipients) {
    if (!user.email) {
      emailsFailed += 1;
      continue;
    }

    const mailStatus = await sendEmail({
      to: user.email,
      subject: subjectFactory(user),
      text: messageFactory(user),
    });

    if (mailStatus.sent) {
      emailsSent += 1;
    } else {
      emailsFailed += 1;
    }
  }

  return { emailsSent, emailsFailed };
};

export const myNotifications = async (req, res) => {
  const data = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(data);
};

export const markAsRead = async (req, res) => {
  const { id } = req.params;
  const notification = await Notification.findOneAndUpdate(
    { _id: id, user: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) return res.status(404).json({ message: "Notification not found" });
  res.json(notification);
};

export const generateDeadlineReminders = async (_req, res) => {
  const { created, emailsSent, emailsFailed } = await runDeadlineReminderJob({ forceEmail: true });
  res.json({ message: "Reminders generated", created, emailsSent, emailsFailed });
};

export const sendTestNotificationEmail = async (req, res) => {
  if (!req.user?.email) {
    return res.status(400).json({ message: "User email not available" });
  }
  if (!isEmailConfigured()) {
    return res.status(400).json({
      message: "SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM in backend .env",
      reason: "smtp_not_configured",
    });
  }

  const result = await sendEmail({
    to: req.user.email,
    subject: "LMS Test Notification",
    text: `Hi ${req.user.name},\n\nThis is a test notification email from LMS.\n\n- LMS Team`,
  });

  if (!result.sent) {
    return res.status(500).json({ message: "Test email failed", reason: result.reason });
  }

  return res.json({ message: "Test email sent", to: req.user.email });
};

export const sendFlashAlertToStudents = async (req, res) => {
  const { title, message, courseId } = req.body;
  if (!message) {
    return res.status(400).json({ message: "message is required" });
  }

  let students = [];
  if (courseId) {
    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ message: "Invalid course id" });
    }
    const enrollments = await Enrollment.find({ course: courseId }).populate("student", "_id name email");
    const map = new Map();
    enrollments.forEach((item) => {
      if (item.student?._id) {
        map.set(item.student._id.toString(), item.student);
      }
    });
    students = Array.from(map.values());
  } else {
    students = await User.find({ role: "student" }).select("_id name email");
  }

  if (!students.length) {
    return res.json({ message: "No students found for alert", sent: 0 });
  }

  const docs = students.map((student) => ({
    user: student._id,
    title: title || "Deadline Alert",
    message,
    type: "deadline",
  }));
  await Notification.insertMany(docs);

  const mailStats = await sendBulkEmails(
    students,
    () => `LMS Alert: ${title || "Deadline Alert"}`,
    (student) => `Hi ${student.name || "Student"},\n\n${message}\n\n- LMS Team`
  );

  return res.json({
    message: "Flash alert sent to students",
    sent: docs.length,
    emailsSent: mailStats.emailsSent,
    emailsFailed: mailStats.emailsFailed,
    smtpConfigured: isEmailConfigured(),
  });
};
