import mongoose, { Model } from "mongoose";

// FR-2.7: one record for every AI evaluation
export interface IAttempt {
  userId: mongoose.Types.ObjectId;
  slug: string;
  code: string;
  verdict: string;
  result: object;
  createdAt: Date;
}

const AttemptSchema = new mongoose.Schema<IAttempt>({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  slug: { type: String, required: true },
  code: { type: String, required: true },
  verdict: { type: String, required: true },
  result: { type: Object, required: true },
  createdAt: { type: Date, default: Date.now },
});

AttemptSchema.index({ userId: 1, createdAt: -1 });

const Attempt: Model<IAttempt> =
  mongoose.models.Attempts ||
  mongoose.model<IAttempt>("Attempts", AttemptSchema);
export default Attempt;
