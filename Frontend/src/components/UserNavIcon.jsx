import React from "react";
import { useNavigate } from "react-router-dom";
import { UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function UserNavIcon() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleClick = () => {
    if (user) {
      navigate(user.role === "doctor" ? "/dashboard/doctor" : "/dashboard/user");
    } else {
      navigate("/auth");
    }
  };

  return (
    <button
      onClick={handleClick}
      aria-label="User"
      title={user ? `${user.name || user.email}` : "Login / Signup"}
      className="absolute left-[0.00px] top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#bed2f7] text-[#1f2b6c] flex items-center justify-center cursor-pointer"
    >
      <UserRound size={18} strokeWidth={2} />
    </button>
  );
}


