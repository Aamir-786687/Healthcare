import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    consultationType: { type: String, enum: ["In-person", "Virtual", "Both"], default: "Both" },
    cancelled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

bookingSchema.index({ doctor: 1, start: 1 }, { unique: true });

export default mongoose.model("Booking", bookingSchema);


