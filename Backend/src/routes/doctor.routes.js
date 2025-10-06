import { Router } from "express";
import { body, validationResult } from "express-validator";
import Availability from "../models/Availability.js";
import Booking from "../models/Booking.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Add or update weekly availability for a doctor
router.post(
  "/availability",
  requireAuth("doctor"),
  [
    body("dayOfWeek").isInt({ min: 0, max: 6 }),
    body("ranges").isArray().withMessage("ranges: [{start,end}] in HH:mm"),
    body("slotDurationMinutes").optional().isInt({ min: 5, max: 120 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { dayOfWeek, ranges, slotDurationMinutes } = req.body;
    const doctor = req.user.id;

    const availability = await Availability.findOneAndUpdate(
      { doctor, dayOfWeek },
      { slotDurationMinutes, defaultRanges: ranges, slots: [], dateExceptions: [] },
      { upsert: true, new: true }
    );

    return res.json(availability);
  }
);

// Generate slots for given date range for a day of week
router.post(
  "/slots/generate",
  requireAuth("doctor"),
  [
    body("date").isISO8601(),
    body("ranges").optional().isArray(),
    body("slotDurationMinutes").optional().isInt({ min: 5, max: 120 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { date, ranges, slotDurationMinutes } = req.body;
    const doctor = req.user.id;

    const selectedDate = new Date(date);
    const updates = [];
    const duration = slotDurationMinutes || 15;

    function toDateAt(dateObj, timeStr) {
      const [h, m] = timeStr.split(":").map(Number);
      const d = new Date(dateObj);
      d.setHours(h, m, 0, 0);
      return d;
    }

    const dayOfWeek = selectedDate.getDay();
    let availability = await Availability.findOne({ doctor, dayOfWeek });
    if (!availability) availability = await Availability.create({ doctor, dayOfWeek, slots: [], dateExceptions: [], defaultRanges: [], slotDurationMinutes: duration });

    const slots = [];
    const useRanges = (ranges && ranges.length ? ranges : availability.defaultRanges) || [];
    for (const range of useRanges) {
      const start = toDateAt(selectedDate, range.start);
      const end = toDateAt(selectedDate, range.end);
      for (let t = start.getTime(); t < end.getTime(); t += duration * 60000) {
        const s = new Date(t);
        const e = new Date(Math.min(t + duration * 60000, end.getTime()));
        slots.push({ start: s, end: e });
      }
    }

    availability.dateExceptions = availability.dateExceptions.filter((ex) => ex.date.toDateString() !== selectedDate.toDateString());
    availability.dateExceptions.push({ date: selectedDate, unavailable: false, slots });
    await availability.save();

    res.json({ date: selectedDate, slots });
  }
);

// Get generated slots for a specific date (including cancelled ones)
router.get("/slots", requireAuth("doctor"), async (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ message: "date is required" });
  const d = new Date(date);
  const dayOfWeek = d.getDay();
  const availability = await Availability.findOne({ doctor: req.user.id, dayOfWeek });
  if (!availability) return res.json({ slots: [] });
  const ex = (availability.dateExceptions || []).find((e) => new Date(e.date).toDateString() === d.toDateString());
  if (!ex) return res.json({ slots: [] });
  return res.json({ slots: ex.slots || [], unavailable: !!ex.unavailable });
});

// Cancel a slot or mark a date unavailable
router.post(
  "/slots/cancel",
  requireAuth("doctor"),
  [body("date").isISO8601(), body("slotStart").optional().isISO8601()],
  async (req, res) => {
    const { date, slotStart } = req.body;
    const doctor = req.user.id;
    const d = new Date(date);
    const availability = await Availability.findOne({ doctor, dayOfWeek: d.getDay() });
    if (!availability) return res.status(404).json({ message: "Availability not found" });

    const exception = availability.dateExceptions.find((ex) => ex.date.toDateString() === d.toDateString());
    if (!exception) return res.status(404).json({ message: "No slots for this date" });
    if (!slotStart) {
      exception.unavailable = true;
      exception.slots = [];
    } else {
      const startDate = new Date(slotStart);
      exception.slots = exception.slots.map((s) => (s.start.getTime() === startDate.getTime() ? { ...s, cancelled: true } : s));
      await Booking.updateMany({ doctor, start: startDate }, { cancelled: true });
    }
    await availability.save();
    res.json({ ok: true });
  }
);

// Doctor can see upcoming bookings
router.get("/appointments", requireAuth("doctor"), async (req, res) => {
  const upcoming = await Booking.find({ doctor: req.user.id, cancelled: false, start: { $gte: new Date() } })
    .populate("user", "name email")
    .sort({ start: 1 });
  res.json(upcoming);
});

export default router;


