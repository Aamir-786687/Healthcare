import { Router } from "express";
import { body, validationResult, param } from "express-validator";
import User from "../models/User.js";
import Availability from "../models/Availability.js";
import Booking from "../models/Booking.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/doctors", async (req, res) => {
  const doctors = await User.find({ role: "doctor" }).select("name email consultationType");
  res.json(doctors);
});

router.get(
  "/slots/:doctorId",
  [param("doctorId").isMongoId()],
  async (req, res) => {
    const { doctorId } = req.params;
    const avs = await Availability.find({ doctor: doctorId });

    // Build list of candidate slot start times from all not-cancelled, not-unavailable exceptions
    const dayBundles = [];
    const candidateStarts = [];

    for (const a of avs) {
      for (const ex of a.dateExceptions || []) {
        if (ex.unavailable) continue;
        const slots = (ex.slots || []).filter((s) => !s.cancelled);
        if (!slots.length) continue;
        dayBundles.push({ date: ex.date, slots });
        for (const s of slots) candidateStarts.push(new Date(s.start).getTime());
      }
    }

    // Find booked starts for these slots (use range query for reliability)
    const allStarts = dayBundles.flatMap((d) => d.slots.map((s) => new Date(s.start).getTime()));
    if (!allStarts.length) return res.json([]);
    const minStart = new Date(Math.min(...allStarts));
    const maxStart = new Date(Math.max(...allStarts));
    const booked = await Booking.find({ doctor: doctorId, cancelled: false, start: { $gte: minStart, $lte: maxStart } }).select("start");
    const bookedTimes = new Set(booked.map((b) => new Date(b.start).getTime()));

    // Filter out booked slots
    const result = dayBundles
      .map((d) => ({
        date: d.date,
        slots: d.slots.filter((s) => !bookedTimes.has(new Date(s.start).getTime())).map((s) => ({ start: s.start, end: s.end })),
      }))
      .filter((d) => d.slots.length);

    res.json(result);
  }
);

router.post(
  "/book",
  requireAuth("user"),
  [
    body("doctorId").isMongoId(),
    body("start").isISO8601(),
    body("end").isISO8601(),
    body("consultationType").optional().isIn(["In-person", "Virtual", "Both"]),
    body("patientName").optional().isString().isLength({ min: 1 }).trim(),
    body("gender").optional().isIn(["Male", "Female", "Other"]),
    body("email").optional().isEmail(),
    body("phone").optional().isString(),
    body("message").optional().isString(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { doctorId, start, end, consultationType, patientName, gender, email, phone, message } = req.body;

    const startDate = new Date(start);
    const endDate = new Date(end);

    const exists = await Booking.findOne({ doctor: doctorId, start: startDate, cancelled: false });
    if (exists) return res.status(409).json({ message: "Slot already booked" });

    const booking = await Booking.create({
      doctor: doctorId,
      user: req.user.id,
      start: startDate,
      end: endDate,
      consultationType,
      patientName,
      gender,
      email,
      phone,
      message,
    });

    // Attempt to send email notifications if SMTP configured
    try {
      if (process.env.SMTP_HOST && process.env.SMTP_USER) {
        const nodemailer = await import("nodemailer");
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: false,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
        const doctor = await User.findById(doctorId);
        const user = await User.findById(req.user.id);
        const when = startDate.toLocaleString();
        const subject = `Appointment confirmed: ${when}`;
        const text = `Your appointment is confirmed for ${when}.`;
        const mails = [doctor?.email, user?.email].filter(Boolean);
        if (mails.length) await transporter.sendMail({ from: process.env.SMTP_USER, to: mails.join(","), subject, text });
      }
    } catch (e) {
      // Non-fatal notification error
      console.warn("Notification error", e.message);
    }

    res.status(201).json(booking);
  }
);

router.post(
  "/cancel",
  requireAuth(),
  [body("bookingId").isMongoId()],
  async (req, res) => {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (req.user.role === "user" && booking.user.toString() !== req.user.id) return res.status(403).json({ message: "Forbidden" });
    if (req.user.role === "doctor" && booking.doctor.toString() !== req.user.id) return res.status(403).json({ message: "Forbidden" });

    booking.cancelled = true;
    await booking.save();
    res.json({ ok: true });
  }
);

router.get("/bookings", requireAuth(), async (req, res) => {
  const filter = req.user.role === "user" ? { user: req.user.id } : { doctor: req.user.id };
  const list = await Booking.find({ ...filter, cancelled: false, start: { $gte: new Date() } }).sort({ start: 1 });
  res.json(list);
});

export default router;


