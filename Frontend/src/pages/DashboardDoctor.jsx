import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

export default function DashboardDoctor() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [ranges, setRanges] = useState([{ start: "14:00", end: "15:00" }, { start: "17:00", end: "18:00" }]);
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState(15);
  const [consultationType, setConsultationType] = useState("Both");
  const [slots, setSlots] = useState([]);
  const [appointments, setAppointments] = useState([]);

  // Local storage helpers for persisting generated slots per date
  const storageKeyFor = (d) => `doctor_slots_${d}`;
  const loadSlotsLocal = (d) => {
    try { const raw = localStorage.getItem(storageKeyFor(d)); return raw ? JSON.parse(raw) : []; } catch { return []; }
  };
  const saveSlotsLocal = (d, s) => {
    try { localStorage.setItem(storageKeyFor(d), JSON.stringify(s || [])); } catch {}
  };

  const generate = async () => {
    if (!date) return;
    const { data } = await api.post("/doctor/slots/generate", { date, ranges, slotDurationMinutes: duration });
    setSlots(data.slots);
    saveSlotsLocal(date, data.slots);
  };

  const cancelDay = async () => {
    if (!date) return;
    await api.post("/doctor/slots/cancel", { date });
    alert("Day marked unavailable");
    setSlots([]);
    saveSlotsLocal(date, []);
  };

  const cancelSlot = async (s) => {
    await api.post("/doctor/slots/cancel", { date, slotStart: s.start });
    setSlots((prev) => {
      const updated = prev.map((x) => (x.start === s.start ? { ...x, cancelled: true } : x));
      saveSlotsLocal(date, updated);
      return updated;
    });
  };

  const loadAppointments = async () => {
    const { data } = await api.get("/doctor/appointments");
    setAppointments(data);
  };

  const cancelAppointment = async (bookingId) => {
    try {
      await api.post("/user/cancel", { bookingId });
      await loadAppointments();
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to cancel appointment");
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  // Load slots when date changes (and on refresh/login)
  useEffect(() => {
    if (!date) return;
    // First, show any locally saved slots for immediate UX
    const local = loadSlotsLocal(date);
    if (local && local.length) setSlots(local);
    (async () => {
      const { data } = await api.get(`/doctor/slots`, { params: { date } });
      setSlots(data.slots || []);
      saveSlotsLocal(date, data.slots || []);
    })();
  }, [date]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-[#1f2b6c]">Doctor Dashboard</h1>
        <button onClick={handleLogout} className="bg-[#bed2f7] text-[#1f2b6c] rounded px-3 py-1">Logout</button>
      </div>
      <div className="bg-white shadow rounded p-4 mb-6">
        <h2 className="font-semibold mb-3">Daily Availability</h2>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <input type="date" className="border rounded px-2 py-1" value={date} min={new Date().toISOString().split('T')[0]} onChange={(e) => setDate(e.target.value)} />
          <select className="border rounded px-2 py-1" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            <option value={15}>15 min</option>
            <option value={20}>20 min</option>
            <option value={30}>30 min</option>
          </select>
          <select className="border rounded px-2 py-1" value={consultationType} onChange={(e) => setConsultationType(e.target.value)}>
            <option>Both</option>
            <option>In-person</option>
            <option>Virtual</option>
          </select>
        </div>
        {ranges.map((r, idx) => (
          <div key={idx} className="flex items-center gap-2 mb-2">
            <input className="border rounded px-2 py-1" value={r.start} onChange={(e) => (ranges[idx] = { ...r, start: e.target.value }, setRanges([...ranges]))} />
            <span>-</span>
            <input className="border rounded px-2 py-1" value={r.end} onChange={(e) => (ranges[idx] = { ...r, end: e.target.value }, setRanges([...ranges]))} />
            <button className="text-[#159eec]" onClick={() => setRanges(ranges.filter((_, i) => i !== idx))}>Remove</button>
          </div>
        ))}
        <button className="mr-2 bg-[#bed2f7] text-[#1f2b6c] rounded px-3 py-1" onClick={() => setRanges([...ranges, { start: "", end: "" }])}>Add Time</button>
        <button className="bg-[#1f2b6c] text-white rounded px-3 py-1" onClick={generate}>Save</button>
        <button className="ml-2 bg-[#1f2b6c] text-white rounded px-3 py-1" onClick={cancelDay}>Mark Day Unavailable</button>
      </div>


      <div className="bg-white shadow rounded p-4 mb-6">
        <h2 className="font-semibold mb-3">Generated Slots</h2>
        <div className="grid grid-cols-2 gap-2">
          {slots.map((s, i) => (
            <div key={i} className={`text-sm p-2 rounded ${s.cancelled ? 'bg-gray-300 text-gray-600 line-through' : 'bg-[#1f2b6c] text-white'} flex items-center justify-between`}>
              <span>
                {new Date(s.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(s.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              {!s.cancelled && (
                <button className="ml-2 bg-[#bed2f7] text-[#1f2b6c] rounded px-2 py-1" onClick={() => cancelSlot(s)}>Cancel</button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white shadow rounded p-4">
        <h2 className="font-semibold mb-3">Upcoming Appointments</h2>
        {appointments.map((a) => (
          <div key={a._id} className="flex justify-between items-center border-b py-2 text-sm">
            <span>{new Date(a.start).toLocaleString()}</span>
            <div className="flex items-center gap-3">
              <span>{a?.user?.name || ''}</span>
              <button onClick={() => cancelAppointment(a._id)} className="bg-[#bed2f7] text-[#1f2b6c] rounded px-2 py-1">Cancel</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


