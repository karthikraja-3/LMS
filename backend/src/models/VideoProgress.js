import mongoose from "mongoose";

const videoProgressSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    content: { type: mongoose.Schema.Types.ObjectId, ref: "Content", required: true },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

videoProgressSchema.index({ student: 1, content: 1 }, { unique: true });

export default mongoose.model("VideoProgress", videoProgressSchema);
