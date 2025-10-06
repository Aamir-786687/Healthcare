import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

export default function DashboardUser() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [avail, setAvail] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const loadDoctors = async () => {
    try {
      setLoadingDoctors(true);
      const { data } = await api.get("/user/doctors");
      setDoctors(data);
      if (!doctorId && data && data.length === 1) {
        setDoctorId(data[0]._id);
      }
    } finally {
      setLoadingDoctors(false);
    }
  };

  const loadSlots = async (id) => {
    setSelectedSlot(null);
    if (!id) return setAvail([]);
    try {
      setLoadingSlots(true);
      const { data } = await api.get(`/user/slots/${id}`);
      setAvail(data);
    } finally {
      setLoadingSlots(false);
    }
  };

  const loadBookings = async () => {
    const { data } = await api.get("/user/bookings");
    setBookings(data);
  };

  const cancelBooking = async (bookingId) => {
    try {
      await api.post("/user/cancel", { bookingId });
      await loadBookings();
      // Optionally refresh available slots for the same doctor
      if (doctorId) await loadSlots(doctorId);
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to cancel");
    }
  };

  const book = async () => {
    if (!selectedSlot || !doctorId) return;
    try {
      await api.post("/user/book", { doctorId, start: selectedSlot.start, end: selectedSlot.end });
      setSelectedSlot(null);
      await loadSlots(doctorId);
      await loadBookings();
      alert("Booked successfully");
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to book slot");
    }
  };

  useEffect(() => {
    loadDoctors();
    loadBookings();
  }, []);

  useEffect(() => {
    loadSlots(doctorId);
  }, [doctorId]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-[#1f2b6c]">User Dashboard</h1>
        <button onClick={handleLogout} className="bg-[#bed2f7] text-[#1f2b6c] rounded px-3 py-1">Logout</button>
      </div>
      <div className="bg-white shadow rounded p-4 mb-6">
        <h2 className="font-semibold mb-2">Choose Doctor</h2>
        <select className="border rounded px-2 py-1" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
          <option value="">Select...</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id}>{d.name}</option>
          ))}
        </select>
        {loadingDoctors && <div className="text-xs text-gray-500 mt-1">Loading doctors…</div>}
      </div>

      {doctorId && (
        <div className="bg-white shadow rounded p-4 mb-6">
          <h2 className="font-semibold mb-3">Available Slots</h2>
          {loadingSlots && <div className="text-sm text-gray-500">Loading slots…</div>}
          {!loadingSlots && avail.length === 0 && (
            <div className="text-sm text-gray-500">No available slots for this doctor.</div>
          )}
          {avail.map((d, i) => (
            <div key={i} className="mb-2">
              <div className="text-sm text-[#159eec] font-medium">{new Date(d.date).toDateString()}</div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {d.slots.map((s, idx) => (
                  <button key={idx} onClick={() => setSelectedSlot({ ...s, date: d.date })} className={`px-3 py-2 rounded text-sm ${selectedSlot && selectedSlot.start===s.start ? 'bg-[#159eec] text-white' : 'bg-[#bed2f7] text-[#1f2b6c]'}`}>
                    {new Date(s.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button className="mt-3 bg-[#1f2b6c] text-white rounded px-4 py-2" onClick={book} disabled={!selectedSlot}>Book Selected</button>
        </div>
      )}

      <div className="bg-white shadow rounded p-4">
        <h2 className="font-semibold mb-3">Your Upcoming Bookings</h2>
        {bookings.map((b) => (
          <div key={b._id} className="flex justify-between items-center border-b py-2 text-sm">
            <span>{new Date(b.start).toLocaleString()}</span>
            <div className="flex items-center gap-3">
              <span>{b.consultationType}</span>
              <button onClick={() => cancelBooking(b._id)} className="bg-[#bed2f7] text-[#1f2b6c] rounded px-2 py-1">Cancel</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


