import mongoose from "mongoose";

const slotSchema = new mongoose.Schema(
  {
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    isBooked: { type: Boolean, default: false },
    cancelled: { type: Boolean, default: false },
  },
  { _id: false }
);

const availabilitySchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    dayOfWeek: { type: Number, min: 0, max: 6, required: true },
    // Default weekly ranges in HH:mm strings, used to generate daily slots
    defaultRanges: [
      {
        start: { type: String, required: true }, // e.g., "14:00"
        end: { type: String, required: true },   // e.g., "18:00"
      },
    ],
    slots: [slotSchema],
    dateExceptions: [
      {
        date: { type: Date, required: true },
        unavailable: { type: Boolean, default: true },
        slots: [slotSchema],
      },
    ],
    slotDurationMinutes: { type: Number, default: 15 },
  },
  { timestamps: true }
);

availabilitySchema.index({ doctor: 1, dayOfWeek: 1 }, { unique: false });

export default mongoose.model("Availability", availabilitySchema);


