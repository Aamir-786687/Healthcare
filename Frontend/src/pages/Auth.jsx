import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

export default function Auth() {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user", consultationType: "Both" });
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (isSignup) {
      await signup(form);
    } else {
      await login(form.email, form.password);
    }
    navigate("/");
  };

  const Input = ({ label, type = "text", name, leftIcon: LeftIcon, children, ...props }) => (
    <label className="block mb-4">
      <span className="block text-sm font-medium text-primary mb-1">{label}</span>
      <div className="relative">
        {LeftIcon && (
          <LeftIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
        )}
        <input
  name={name}
  type={type}
  className="w-full max-w-full box-border rounded-xl border bg-gradient-to-b pl-10 pr-12 py-3 text-slate-800 ring-1 ring-slate-200/60 shadow-sm transition focus:border-accent focus:ring-4 focus:ring-accent/20 focus:outline-none hover:border-slate-300"
  {...props}
/>

        {children}
      </div>
    </label>
  );

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#fcfefe] via-[#f4f8ff] to-[#eaf2ff] flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        <div className="hidden md:flex rounded-2xl overflow-hidden bg-primary/95 text-white p-10 relative shadow-xl">
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-accent/30 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10 my-auto">
            <h1 className="text-4xl md:text-5xl font-display font-bold leading-tight">Your Health, Our Priority</h1>
            <p className="mt-4 text-white/90">Access appointments, doctors, and health news in one place. Join us for a seamless healthcare experience.</p>
            <ul className="mt-6 space-y-3 text-white/90">
              <li className="flex items-center gap-3"><span className="inline-block size-2 rounded-full bg-accent" /> Secure authentication</li>
              <li className="flex items-center gap-3"><span className="inline-block size-2 rounded-full bg-accent" /> Book in-person or virtual</li>
              <li className="flex items-center gap-3"><span className="inline-block size-2 rounded-full bg-accent" /> Trusted doctors</li>
            </ul>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur rounded-2xl border border-slate-200 shadow-xl p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-primary">{isSignup ? "Create account" : "Welcome back"}</h2>
              <p className="text-slate-500 mt-1">{isSignup ? "Join us to manage your health easily." : "Log in to continue your care journey."}</p>
            </div>
          </div>

          <form onSubmit={submit} className="mt-8">
            {isSignup && (
              <Input label="Full name" name="name" placeholder="Jane Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            )}

            <Input label="Email" name="email" type="email" placeholder="you@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} leftIcon={Mail} />

            <Input label="Password" name="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} leftIcon={Lock}>
              <button
                type="button"
                className="absolute inset-y-0 right-2 my-auto grid place-items-center size-9 rounded-lg text-slate-500 hover:text-primary hover:bg-slate-100 transition border-0 bg-transparent outline-none focus:outline-none focus:ring-0"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </Input>

            {isSignup && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-medium text-primary mb-1">Role</span>
                  <select
                    className="w-full rounded-xl border border-slate-200 bg-white/70 px-4 py-2.5 text-slate-800 shadow-sm focus:border-accent focus:ring-4 focus:ring-accent/20 focus:outline-none"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="user">User</option>
                    <option value="doctor">Doctor</option>
                  </select>
                </label>
                <label className="block">
                  <span className="block text-sm font-medium text-primary mb-1">Consultation</span>
                  <select
                    className="w-full rounded-xl border border-slate-200 bg-white/70 px-4 py-2.5 text-slate-800 shadow-sm focus:border-accent focus:ring-4 focus:ring-accent/20 focus:outline-none"
                    value={form.consultationType}
                    onChange={(e) => setForm({ ...form, consultationType: e.target.value })}
                  >
                    <option>Both</option>
                    <option>In-person</option>
                    <option>Virtual</option>
                  </select>
                </label>
              </div>
            )}

            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-accent to-[#7fb6ff] text-primary font-semibold py-2.5 shadow hover:brightness-105 active:brightness-95"
            >{isSignup ? "Create account" : "Log in"}</button>

            <div className="text-sm mt-5 text-center text-slate-600">
              <span>{isSignup ? "Have an account? " : "New here? "}</span>
              <button type="button" className="text-accent font-medium hover:underline" onClick={() => setIsSignup(!isSignup)}>
                {isSignup ? "Log in" : "Create account"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


