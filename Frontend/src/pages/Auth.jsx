import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Auth() {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user", consultationType: "Both" });
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    let user;
    if (isSignup) {
      user = await signup(form);
    } else {
      user = await login(form.email, form.password);
    }
    navigate(user.role === "doctor" ? "/dashboard/doctor" : "/dashboard/user");
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-white">
      <form onSubmit={submit} className="w-[360px] bg-white shadow p-6 rounded">
        <h2 className="text-2xl font-bold text-[#1f2b6c] mb-4">{isSignup ? "Create account" : "Welcome back"}</h2>
        {isSignup && (
          <input className="w-full border rounded px-3 py-2 mb-3" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        )}
        <input className="w-full border rounded px-3 py-2 mb-3" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="w-full border rounded px-3 py-2 mb-3" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {isSignup && (
          <>
            <select className="w-full border rounded px-3 py-2 mb-3" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="user">User</option>
              <option value="doctor">Doctor</option>
            </select>
            <select className="w-full border rounded px-3 py-2 mb-3" value={form.consultationType} onChange={(e) => setForm({ ...form, consultationType: e.target.value })}>
              <option>Both</option>
              <option>In-person</option>
              <option>Virtual</option>
            </select>
          </>
        )}
        <button type="submit" className="w-full bg-[#bed2f7] text-[#1f2b6c] rounded px-4 py-2">{isSignup ? "Sign up" : "Log in"}</button>
        <div className="text-sm mt-3 text-center">
          <button type="button" className="text-[#159eec]" onClick={() => setIsSignup(!isSignup)}>
            {isSignup ? "Have an account? Log in" : "New here? Create account"}
          </button>
        </div>
      </form>
    </div>
  );
}


