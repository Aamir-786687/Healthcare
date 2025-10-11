import { useNavigate, useLocation } from "react-router-dom";
import React, { useEffect, useState } from "react";
import ResponsiveArtboard from "../components/ResponsiveArtboard.jsx";
import UserNavIcon from "../components/UserNavIcon.jsx";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext.jsx";
const Appointment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  // Availability widget state
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [avail, setAvail] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  // Patient details (snapshot stored with booking)
  const [patientName, setPatientName] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  // Helper: turn YYYY-MM-DD from <input type="date"> into a local Date
  const parseDateInput = (value) => {
    if (!value) return null;
    const [y, m, d] = value.split("-").map(Number);
    const dt = new Date();
    dt.setFullYear(y, (m || 1) - 1, d || 1);
    dt.setHours(0, 0, 0, 0);
    return dt;
  };

  const loadDoctors = async () => {
    try {
      setLoadingDoctors(true);
      const { data } = await api.get("/user/doctors");
      setDoctors(data || []);
      if (!doctorId && data && data.length === 1) setDoctorId(data[0]._id);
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
      setAvail(data || []);
    } finally {
      setLoadingSlots(false);
    }
  };

  const book = async () => {
    if (!selectedSlot || !doctorId) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    try {
      await api.post("/user/book", {
        doctorId,
        start: selectedSlot.start,
        end: selectedSlot.end,
        patientName,
        gender,
        email,
        phone,
        message,
      });
      setSelectedSlot(null);
      await loadSlots(doctorId);
      alert("Booked successfully");
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to book slot");
    }
  };

  useEffect(() => {
    loadDoctors();
    // Prefill from logged in user if present
    if (user) {
      if (user.name) setPatientName(user.name);
      if (user.email) setEmail(user.email);
    }
  }, []);

  useEffect(() => {
    loadSlots(doctorId);
  }, [doctorId]);

  // If arriving via /Appointment#book, scroll to the widget with navbar offset
  useEffect(() => {
    if (location.hash === "#book") {
      const el = document.getElementById("book");
      if (el) {
        const navbarOffsetPx = 180; // ensure it renders below both top bars
        const y = el.getBoundingClientRect().top + window.scrollY - navbarOffsetPx;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    }
  }, [location]);
  return (
    <div className="pt-0">



      <ResponsiveArtboard designWidth={1366} designHeight={2087}>
        <div
          id="_147_3073__Appointment"
          className="absolute overflow-hidden bg-[rgba(252,254,254,1.00)] h-[2087.00px] w-[1366.00px]"
        >
          <span
            id="_147_3295__Book_an_Appointment"
            className="flex justify-start text-left items-start h-[37.00px] w-[351.00px] absolute left-[187.00px] top-[474.00px]"
          >
            <span
              className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[32.0px] font-normal"
              style={{
                fontFamily: "Yeseva One",
              }}
            >
              Book an Appointment
            </span>
          </span>


          {/* UI preserved as before. Interactive overlays removed by request. */}

          {/* Functional overlays to add behavior without changing visuals */}
          {/* New: Real form + schedule section */}
          <div id="book" className="absolute left-[187.00px] top-[560.00px] w-[1025.00px] z-[10]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-x-8 md:gap-y-0">
              {/* Form card */}
              <div className="bg-[#1F2B6C] rounded-md shadow-lg p-6 text-white">
                <form onSubmit={(e) => { e.preventDefault(); book(); }} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-white/80">Name</label>
                      <input value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="Your name" className="mt-1 w-full h-11 rounded-md bg-white/5 border border-white/15 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-300" />
                    </div>
                    <div>
                      <label className="text-sm text-white/80">Gender</label>
                      <select value={gender} onChange={(e) => setGender(e.target.value)} className="mt-1 w-full h-11 rounded-md bg-white/5 border border-white/15 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-300">
                        <option value="" className="text-slate-800">Select</option>
                        <option className="text-slate-800">Male</option>
                        <option className="text-slate-800">Female</option>
                        <option className="text-slate-800">Other</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-white/80">Email</label>
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 w-full h-11 rounded-md bg-white/5 border border-white/15 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-300" />
                    </div>
                    <div>
                      <label className="text-sm text-white/80">Phone</label>
                      <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(000) 000-0000" className="mt-1 w-full h-11 rounded-md bg-white/5 border border-white/15 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-300" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-white/80">Date</label>
                      <input type="date" value={selectedDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(null); }} className="mt-1 w-full h-11 rounded-md bg-white/5 border border-white/15 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-300" />
                    </div>
                    <div>
                      <label className="text-sm text-white/80">Time</label>
                      <select value={selectedSlot ? selectedSlot.start : ""} onChange={(e) => {
                        const dateObj = selectedDate ? parseDateInput(selectedDate) : null;
                        const day = avail.find((d) => new Date(d.date).toDateString() === (dateObj ? dateObj.toDateString() : ""));
                        const slot = (day?.slots || []).find((s) => new Date(s.start).toISOString() === e.target.value);
                        if (slot) setSelectedSlot(slot);
                      }} className="mt-1 w-full h-11 rounded-md bg-white/5 border border-white/15 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-300">
                        <option value="" className="text-slate-800">Select time</option>
                        {(function () {
                          const dateObj = selectedDate ? parseDateInput(selectedDate) : null;
                          const day = avail.find((d) => new Date(d.date).toDateString() === (dateObj ? dateObj.toDateString() : ""));
                          return (day?.slots || []).map((s, idx) => (
                            <option key={idx} value={new Date(s.start).toISOString()} className="text-slate-800">{new Date(s.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</option>
                          ));
                        })()}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-white/80">Doctor</label>
                      <select value={doctorId} onClick={() => { if (!doctors.length) loadDoctors(); }} onChange={(e) => { setDoctorId(e.target.value); setSelectedDate(""); setSelectedSlot(null); loadSlots(e.target.value); }} className="mt-1 w-full h-11 rounded-md bg-white/5 border border-white/15 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-300">
                        <option value="" className="text-slate-800">Select doctor</option>
                        {doctors.map((d) => (<option key={d._id} value={d._id} className="text-slate-800">{d.name}</option>))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-white/80">Department</label>
                      <input disabled placeholder="Auto" className="mt-1 w-full h-11 rounded-md bg-white/5 border border-white/15 px-3 text-white/60" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-white/80">Message</label>
                    <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write a short note (optional)" className="mt-1 w-full h-32 rounded-md bg-white/5 border border-white/15 px-3 py-2 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-300" />
                  </div>
                  <button type="submit" className="w-full h-12 rounded-md bg-[#BED2F7] text-[#1F2B6C] font-medium uppercase tracking-wide hover:brightness-95">
                    Submit
                  </button>
                </form>
              </div>

              {/* Schedule card */}
              <div className="bg-[#1F2B6C] rounded-md shadow-lg p-6 text-white max-h-[445px] overflow-hidden">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-[Yeseva One] text-3xl">Schedule hours</h3>
                  {loadingSlots && <span className="text-xs text-white/70">Loading…</span>}
                </div>
                <div className="mt-4 h-[360px] overflow-y-auto pr-1">
                  {doctorId ? (
                    avail.length ? (
                      avail.map((d, i) => (
                        <div key={i} className="mb-4">
                          <div className="text-[rgba(190,210,247,1)] font-semibold text-sm">{new Date(d.date).toDateString()}</div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {d.slots.map((s, idx) => (
                              <button type="button" key={idx} onClick={() => { setSelectedDate(new Date(d.date).toISOString().slice(0, 10)); setSelectedSlot(s); }} className={`text-xs rounded-full px-3 py-1 border ${selectedSlot && new Date(selectedSlot.start).getTime() === new Date(s.start).getTime() ? 'bg-white text-[#1F2B6C] border-white' : 'border-white/25 text-white/90 hover:bg-white/10'}`}>
                                {new Date(s.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-white/80 text-sm">No available slots.</div>
                    )
                  ) : (
                    <div className="text-white/80 text-sm">Select a doctor to view availability.</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          


          

          <div
            id="_198_1569__SubHead"
            className="absolute h-[250.00px] w-[1366.00px] left-[0.00px] top-[160.00px]"
          >
            <div
              id="I198_1569_187_1383__Rectangle_3"
              className="absolute h-[100.00%] w-[100.00%]"
              style={{
                background: "url(assets/images/null) 100% / cover no-repeat",
              }}
            ></div>

            <div
              id="I198_1569_187_1384__Rectangle_4"
              className="absolute bg-[rgba(255,255,255,0.50)] h-[100.00%] w-[100.00%]"
            ></div>

            <div
              id="I198_1569_187_1386__Frame_2"
              className="absolute overflow-hidden h-[100.00%] w-[100.00%]"
            >
              <div
                id="I198_1569_187_1387__Ellipse_1"
                className="absolute bg-[rgba(190,210,247,1.00)] h-[256.00px] w-[256.00px] right-[-128.00px] opacity-50 rounded-[50%] top-[122.00px]"
              ></div>

              <div
                id="I198_1569_187_1388__Ellipse_2"
                className="absolute bg-[rgba(21,158,236,1.00)] h-[239.00px] w-[239.00px] left-[-119.00px] top-[-119.00px] opacity-30 rounded-[50%]"
              ></div>
            </div>

            <img
              id="I198_1569_187_1389__Group_184"
              src="assets/images/group_184_6.svg"
              alt="Group_184"
              className="absolute top-[calc(100%_*_0.97)]"
            />

            <span
              id="I198_1569_187_1394__About_us"
              className="flex justify-start text-left items-start h-[22.00%] w-[38.51%] absolute left-[calc(100%_*_0.14)] top-[calc(100%_*_0.39)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[48.0px] font-normal"
                style={{
                  fontFamily: "Yeseva One",
                }}
              >
                Book an Appointment
              </span>
            </span>
            <span
              id="I198_1569_187_1395__Home___About"
              className="flex justify-start text-left items-start h-[10.00%] w-[13.69%] absolute left-[calc(100%_*_0.14)] top-[calc(100%_*_0.30)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Home / Appointment
              </span>
            </span>
          </div>

          

          <div
            id="_198_1641__Contacts_section"
            className="absolute h-[363.00px] w-[992.00px] left-[187.00px] top-[1220.00px] z-[20]"
          >
            <span
              id="I198_1641_187_848__Contact"
              className="flex justify-center text-center items-start h-[10.19%] w-[12.80%] absolute left-[calc(100%_*_0.44)] top-[calc(100%_*_0.08)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[32.0px] font-normal"
                style={{
                  fontFamily: "Yeseva One",
                }}
              >
                Contact
              </span>
            </span>
            <span
              id="I198_1641_187_849__Get_in_touch"
              className="flex justify-center text-center items-start h-[5.79%] w-[16.13%] absolute left-[calc(100%_*_0.42)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(21,158,236,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-bold tracking-[2px] uppercase"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Get in touch
              </span>
            </span>

            <div
              id="I198_1641_187_852__Rectangle_13"
              className="absolute bg-[rgba(31,43,108,1.00)] h-[64.19%] w-[23.49%] rounded-[5px] left-[calc(100%_*_0.26)] top-[calc(100%_*_0.36)]"
            ></div>

            <img
              id="I198_1641_187_854__Group_178"
              src="assets/images/group_178_8.svg"
              alt="Group_178"
              className="absolute left-[calc(100%_*_0.29)] top-[calc(100%_*_0.50)]"
            />
            <span
              id="I198_1641_187_858__0123_Some_place"
              className="flex justify-start text-left items-start h-[6.06%] w-[13.41%] absolute left-[calc(100%_*_0.29)] top-[calc(100%_*_0.73)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(190,210,247,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                0123 Some place
              </span>
            </span>
            <span
              id="I198_1641_187_859__9876_Some_country"
              className="flex justify-start text-left items-start h-[6.06%] w-[15.42%] absolute left-[calc(100%_*_0.29)] top-[calc(100%_*_0.80)]"
            >
              <a
                href="mailto:fildineesoe@gmail.com"
                className="whitespace-nowrap bg-[rgba(190,210,247,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                9876 Some country
              </a>
            </span>
            <span
              id="I198_1641_187_860__Location"
              className="flex justify-start text-left items-start h-[5.79%] w-[9.17%] absolute left-[calc(100%_*_0.29)] top-[calc(100%_*_0.65)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(190,210,247,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-bold uppercase"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Location
              </span>
            </span>

            <div
              id="I198_1641_187_862__Rectangle_13"
              className="absolute bg-[rgba(190,210,247,1.00)] h-[64.19%] w-[23.49%] rounded-[5px] top-[calc(100%_*_0.36)]"
            ></div>

            <img
              id="I198_1641_187_864__Group_188"
              src="assets/images/group_188_9.svg"
              alt="Group_188"
              className="absolute left-[calc(100%_*_0.03)] top-[calc(100%_*_0.50)]"
            />
            <span
              id="I198_1641_187_868___237__681-812-255"
              className="flex justify-start text-left items-start h-[6.06%] w-[13.91%] absolute left-[calc(100%_*_0.03)] top-[calc(100%_*_0.73)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                (237) 681-812-255
              </span>
            </span>
            <span
              id="I198_1641_187_869___237__666-331-894"
              className="flex justify-start text-left items-start h-[6.06%] w-[14.52%] absolute left-[calc(100%_*_0.03)] top-[calc(100%_*_0.80)]"
            >
              <a
                href="mailto:fildineesoe@gmail.com"
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                (237) 666-331-894
              </a>
            </span>
            <span
              id="I198_1641_187_870__Emergency"
              className="flex justify-start text-left items-start h-[5.79%] w-[11.39%] absolute left-[calc(100%_*_0.03)] top-[calc(100%_*_0.65)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-bold uppercase"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Emergency
              </span>
            </span>

            <div
              id="I198_1641_187_872__Rectangle_13"
              className="absolute bg-[rgba(190,210,247,1.00)] h-[64.19%] w-[23.49%] rounded-[5px] left-[calc(100%_*_0.51)] top-[calc(100%_*_0.36)]"
            ></div>

            <img
              id="I198_1641_187_874__Group_202"
              src="assets/images/group_202_4.svg"
              alt="Group_202"
              className="absolute left-[calc(100%_*_0.54)] top-[calc(100%_*_0.52)]"
            />
            <span
              id="I198_1641_187_878__fildineeesoe_gmil_co"
              className="flex justify-start text-left items-start h-[6.06%] w-[18.25%] absolute left-[calc(100%_*_0.54)] top-[calc(100%_*_0.73)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                fildineeesoe@gmil.com
              </span>
            </span>
            <span
              id="I198_1641_187_879__myebstudios_gmail_co"
              className="flex justify-start text-left items-start h-[4.41%] w-[17.24%] absolute left-[calc(100%_*_0.54)] top-[calc(100%_*_0.80)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[14.0px] font-normal"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                myebstudios@gmail.com
              </span>
            </span>
            <span
              id="I198_1641_187_880__Email"
              className="flex justify-start text-left items-start h-[5.79%] w-[5.75%] absolute left-[calc(100%_*_0.54)] top-[calc(100%_*_0.65)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-bold uppercase"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Email
              </span>
            </span>

            <div
              id="I198_1641_187_882__Rectangle_13"
              className="absolute bg-[rgba(190,210,247,1.00)] h-[64.19%] w-[23.49%] rounded-[5px] left-[calc(100%_*_0.77)] top-[calc(100%_*_0.36)]"
            ></div>

            <img
              id="I198_1641_187_884__Group_177"
              src="assets/images/group_177_8.svg"
              alt="Group_177"
              className="absolute left-[calc(100%_*_0.80)] top-[calc(100%_*_0.51)]"
            />
            <span
              id="I198_1641_187_888__Mon-Sat_09_00-20_00"
              className="flex justify-start text-left items-start h-[6.06%] w-[16.94%] absolute left-[calc(100%_*_0.80)] top-[calc(100%_*_0.73)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Mon-Sat 09:00-20:00
              </span>
            </span>
            <span
              id="I198_1641_187_889__Sunday_Emergency_onl"
              className="flex justify-start text-left items-start h-[6.06%] w-[18.65%] absolute left-[calc(100%_*_0.80)] top-[calc(100%_*_0.80)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Sunday Emergency only
              </span>
            </span>
            <span
              id="I198_1641_187_890__Working_Hours"
              className="flex justify-start text-left items-start h-[5.79%] w-[15.83%] absolute left-[calc(100%_*_0.80)] top-[calc(100%_*_0.65)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-bold uppercase"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Working Hours
              </span>
            </span>
          </div>

          <div
            id="_198_1686__Footer"
            className="absolute h-[427.00px] w-[1366.00px] left-[0.00px] top-[1660.00px]"
          >
            <div
              id="I198_1686_187_786__Rectangle_32"
              className="absolute bg-[rgba(31,43,108,1.00)] h-[100.00%] w-[100.00%]"
            ></div>

            <span
              id="I198_1686_187_788__Meddical"
              onClick={() => navigate("/")}
              className="flex justify-start text-left items-start h-[9.84%] w-[14.13%] absolute cursor-pointer left-[calc(100%_*_0.14)] top-[calc(100%_*_0.16)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(190,210,247,1.00)] bg-clip-text text-transparent not-italic text-[36.0px] font-normal uppercase"
                style={{
                  fontFamily: "Yeseva One",
                }}
              >
                Meddical
              </span>
            </span>
            <span
              id="I198_1686_187_789__Leading_the_Way_in_M"
              className="flex justify-start text-left items-start h-[11.71%] w-[17.64%] absolute left-[calc(100%_*_0.14)] top-[calc(100%_*_0.30)]"
            >
              <span
                className="bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Leading the Way in Medical
                <br />
                Execellence, Trusted Care.
              </span>
            </span>

            <span
              id="I198_1686_187_791__Important_Links"
              className="flex justify-start text-left items-start h-[4.92%] w-[10.40%] absolute left-[calc(100%_*_0.34)] top-[calc(100%_*_0.16)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-semibold"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Important Links
              </span>
            </span>
            <span
              id="I198_1686_187_793__Appointment"
              onClick={() => navigate("/Appointment")}
              className="flex justify-start text-left items-start h-[5.15%] w-[7.54%] absolute cursor-pointer left-[calc(100%_*_0.34)] top-[calc(100%_*_0.30)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Appointment
              </span>
            </span>
            <span
              id="I198_1686_187_794__Doctors"
              onClick={() => navigate("/Doctors")}
              className="flex justify-start text-left items-start h-[5.15%] w-[4.54%] absolute cursor-pointer left-[calc(100%_*_0.34)] top-[calc(100%_*_0.37)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Doctors
              </span>
            </span>
            <span
              id="I198_1686_187_795__Services"
              onClick={() => navigate("/Services")}
              className="flex justify-start text-left items-start h-[5.15%] w-[4.83%] absolute cursor-pointer left-[calc(100%_*_0.34)] top-[calc(100%_*_0.44)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Services
              </span>
            </span>
            <span
              id="I198_1686_187_796__About_Us"
              onClick={() => navigate("/Aboutus")}
              className="flex justify-start text-left items-start h-[5.15%] w-[5.34%] absolute cursor-pointer left-[calc(100%_*_0.34)] top-[calc(100%_*_0.51)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                About Us
              </span>
            </span>

            <span
              id="I198_1686_187_798__Contact_Us"
              className="flex justify-start text-left items-start h-[4.92%] w-[7.25%] absolute left-[calc(100%_*_0.47)] top-[calc(100%_*_0.16)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-semibold"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Contact Us
              </span>
            </span>
            <span
              id="I198_1686_187_800__Call___237__681-812-"
              className="flex justify-start text-left items-start h-[5.15%] w-[13.10%] absolute left-[calc(100%_*_0.47)] top-[calc(100%_*_0.30)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Call: (237) 681-812-255
              </span>
            </span>
            <span
              id="I198_1686_187_801__Email__fildineesoe_g"
              className="flex justify-start text-left items-start h-[5.15%] w-[17.28%] absolute left-[calc(100%_*_0.47)] top-[calc(100%_*_0.37)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Email: fildineesoe@gmail.com
              </span>
            </span>
            <span
              id="I198_1686_187_802__Address__0123_Some_p"
              className="flex justify-start text-left items-start h-[5.15%] w-[15.15%] absolute left-[calc(100%_*_0.47)] top-[calc(100%_*_0.44)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Address: 0123 Some place
              </span>
            </span>
            <span
              id="I198_1686_187_803__Some_country"
              className="flex justify-start text-left items-start h-[5.15%] w-[8.13%] absolute left-[calc(100%_*_0.47)] top-[calc(100%_*_0.51)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Some country
              </span>
            </span>

            <span
              id="I198_1686_187_805__Newsletter"
              className="flex justify-start text-left items-start h-[4.92%] w-[7.17%] absolute left-[calc(100%_*_0.66)] top-[calc(100%_*_0.16)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-semibold"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Newsletter
              </span>
            </span>
            <div
              id="I198_1686_187_807__Rectangle_50"
              className="absolute bg-[rgba(190,210,247,1.00)] h-[11.71%] w-[19.91%] rounded-[5px] left-[calc(100%_*_0.66)] top-[calc(100%_*_0.30)]"
            ></div>

            <img
              id="I198_1686_187_808__Vector"
              src="assets/images/vector_97.svg"
              alt="Vector"
              className="absolute rotate-[-45.00deg] origin-[0_0] left-[calc(100%_*_0.83)] top-[calc(100%_*_0.36)]"
            />
            <span
              id="I198_1686_187_809__Enter_your_email_add"
              className="flex justify-start text-left items-start h-[5.15%] w-[14.42%] absolute left-[calc(100%_*_0.67)] top-[calc(100%_*_0.34)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal leading-[140.00%]"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Enter your email address
              </span>
            </span>

            <img
              id="I198_1686_187_810__Vector_1"
              src="assets/images/vector_1_5.svg"
              alt="Vector_1"
              className="absolute left-[calc(100%_*_0.14)] top-[calc(100%_*_0.67)]"
            />
            <img
              id="I198_1686_187_811__Vector"
              src="assets/images/vector_98.svg"
              alt="Vector"
              className="absolute left-[calc(100%_*_0.78)] top-[calc(100%_*_0.77)]"
            />
            <img
              id="I198_1686_187_812__Vector"
              src="assets/images/vector_99.svg"
              alt="Vector"
              className="absolute left-[calc(100%_*_0.81)] top-[calc(100%_*_0.77)]"
            />
            <img
              id="I198_1686_187_813__Vector"
              src="assets/images/vector_100.svg"
              alt="Vector"
              className="absolute left-[calc(100%_*_0.85)] top-[calc(100%_*_0.77)]"
            />
            <span
              id="I198_1686_187_814____2021_Hospital_s_na"
              className="flex justify-start text-left items-start h-[4.45%] w-[33.53%] absolute left-[calc(100%_*_0.14)] top-[calc(100%_*_0.78)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-normal"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                © 2021 Hospital’s name All Rights Reserved by PNTEC-LTD
              </span>
            </span>
          </div>

          <div
            id="_198_1554__Navbar"
            className="absolute bg-[rgba(31,43,108,1.00)] h-[45.00px] w-[1366.00px] flex flex-row justify-between items-center flex-nowrap pt-[17px] pb-[18px] px-[187px] left-[0.00px] top-[80.00px]"
          >
            <div
              id="I198_1554_187_947__Frame_7"
              className="relative h-[21.00px] flex flex-row justify-start items-start flex-nowrap gap-5"
            >
              <span
                id="I198_1554_187_948__Home"
                onClick={() => navigate("/")}
                className="flex justify-start text-left items-start h-[21.00px] w-[52.00px] relative cursor-pointer"
              >
                <span
                  className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-normal"
                  style={{
                    fontFamily: "Work Sans",
                  }}
                >
                  Home
                </span>
              </span>
              <span
                id="I198_1554_187_949__About_us"
                onClick={() => navigate("/Aboutus")}
                className="flex justify-start text-left items-start h-[21.00px] w-[80.00px] relative cursor-pointer"
              >
                <span
                  className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-normal"
                  style={{
                    fontFamily: "Work Sans",
                  }}
                >
                  About us
                </span>
              </span>
              <span
                id="I198_1554_187_950__Services"
                onClick={() => navigate("/Services")}
                className="flex justify-start text-left items-start h-[21.00px] w-[74.00px] relative cursor-pointer"
              >
                <span
                  className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-normal"
                  style={{
                    fontFamily: "Work Sans",
                  }}
                >
                  Services
                </span>
              </span>
              <span
                id="I198_1554_187_951__Doctors"
                onClick={() => navigate("/Doctors")}
                className="flex justify-start text-left items-start h-[21.00px] w-[70.00px] relative cursor-pointer"
              >
                <span
                  className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-normal"
                  style={{
                    fontFamily: "Work Sans",
                  }}
                >
                  Doctors
                </span>
              </span>
              <span
                id="I198_1554_187_952__News"
                onClick={() => navigate("/News")}
                className="flex justify-start text-left items-start h-[21.00px] w-[49.00px] relative cursor-pointer"
              >
                <span
                  className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-normal"
                  style={{
                    fontFamily: "Work Sans",
                  }}
                >
                  News
                </span>
              </span>
              <span
                id="I198_1554_187_953__Contact"
                onClick={() => navigate("/Contact")}
                className="flex justify-start text-left items-start h-[21.00px] w-[70.00px] relative cursor-pointer"
              >
                <span
                  className="whitespace-nowrap bg-[rgba(252,254,254,1.00)] bg-clip-text text-transparent not-italic text-[18.0px] font-normal"
                  style={{
                    fontFamily: "Work Sans",
                  }}
                >
                  Contact
                </span>
              </span>
            </div>

            <div
              id="I198_1554_187_954__Group_180"
              className="relative h-[45.00px] w-[40.00px]"
            >
              <UserNavIcon />
            </div>
          </div>

          <div
            id="_198_1532__Topmost"
            className="absolute h-[80.00px] w-[1366.00px] left-[0.00px] top-[0.00px]"
          >
            <div
              id="I198_1532_187_962__Rectangle_1"
              className="absolute bg-[rgba(252,254,254,1.00)] h-[100.00%] w-[100.00%]"
            ></div>

            <span
              id="I198_1532_187_963__Meddical"
              onClick={() => navigate("/")}
              className="flex justify-start text-left items-start h-[52.50%] w-[14.13%] absolute cursor-pointer left-[calc(100%_*_0.14)] top-[calc(100%_*_0.24)]"
            >
              <span>
                <span
                  className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[36.0px] font-normal uppercase"
                  style={{
                    fontFamily: "Yeseva One",
                  }}
                >
                  Med
                </span>
                <span
                  className="whitespace-nowrap bg-[rgba(21,158,236,1.00)] bg-clip-text text-transparent not-italic text-[36.0px] font-normal uppercase"
                  style={{
                    fontFamily: "Yeseva One",
                  }}
                >
                  dical
                </span>
              </span>
            </span>
            <span
              id="I198_1532_187_966___237__681-812-255"
              className="flex justify-start text-left items-start h-[23.75%] w-[10.32%] absolute left-[calc(100%_*_0.44)] top-[calc(100%_*_0.51)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(21,158,236,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-medium"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                (237) 681-812-255
              </span>
            </span>
            <img
              id="I198_1532_187_967__Group_188"
              src="assets/images/group_188_10.svg"
              alt="Group_188"
              className="absolute left-[calc(100%_*_0.41)] top-[calc(100%_*_0.30)]"
            />
            <span
              id="I198_1532_187_970__Emergency"
              className="flex justify-start text-left items-start h-[23.75%] w-[7.25%] absolute left-[calc(100%_*_0.44)] top-[calc(100%_*_0.25)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-medium uppercase"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Emergency
              </span>
            </span>

            <span
              id="I198_1532_187_972__09_00_-_20_00_Everyd"
              className="flex justify-start text-left items-start h-[23.75%] w-[13.47%] absolute left-[calc(100%_*_0.59)] top-[calc(100%_*_0.53)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(21,158,236,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-medium"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                09:00 - 20:00 Everyday
              </span>
            </span>
            <img
              id="I198_1532_187_973__Group_177"
              src="assets/images/group_177_9.svg"
              alt="Group_177"
              className="absolute left-[calc(100%_*_0.56)] top-[calc(100%_*_0.31)]"
            />
            <span
              id="I198_1532_187_976__Work_Hour"
              className="flex justify-start text-left items-start h-[23.75%] w-[7.32%] absolute left-[calc(100%_*_0.59)] top-[calc(100%_*_0.26)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-medium uppercase"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Work Hour
              </span>
            </span>

            <span
              id="I198_1532_187_978__0123_Some_Place"
              className="flex justify-start text-left items-start h-[23.75%] w-[9.74%] absolute left-[calc(100%_*_0.77)] top-[calc(100%_*_0.53)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(21,158,236,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-medium"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                0123 Some Place
              </span>
            </span>
            <img
              id="I198_1532_187_979__Group_178"
              src="assets/images/group_178_9.svg"
              alt="Group_178"
              className="absolute left-[calc(100%_*_0.74)] top-[calc(100%_*_0.28)]"
            />
            <span
              id="I198_1532_187_982__Location"
              className="flex justify-start text-left items-start h-[23.75%] w-[5.86%] absolute left-[calc(100%_*_0.77)] top-[calc(100%_*_0.26)]"
            >
              <span
                className="whitespace-nowrap bg-[rgba(31,43,108,1.00)] bg-clip-text text-transparent not-italic text-[16.0px] font-medium uppercase"
                style={{
                  fontFamily: "Work Sans",
                }}
              >
                Location
              </span>
            </span>
          </div>
        </div>
      </ResponsiveArtboard>
    </div>
  );
};
export default Appointment;
