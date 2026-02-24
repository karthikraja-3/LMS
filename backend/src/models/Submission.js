import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    assessment: { type: mongoose.Schema.Types.ObjectId, ref: "Assessment", required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    answerText: { type: String, default: "" },
    fileUrl: { type: String, default: "" },
    submittedAt: { type: Date, default: Date.now },
    score: { type: Number },
    feedback: { type: String, default: "" },
    status: { type: String, enum: ["submitted", "graded", "late"], default: "submitted" },
  },
  { timestamps: true }
);

submissionSchema.index({ assessment: 1, student: 1 }, { unique: true });

export default mongoose.model("Submission", submissionSchema);
