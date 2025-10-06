import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Auth from "./pages/Auth.jsx";
import DashboardDoctor from "./pages/DashboardDoctor.jsx";
import DashboardUser from "./pages/DashboardUser.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Aboutus from "./pages/Aboutus.jsx";
import Doctors from "./pages/Doctors.jsx";
import Contact from "./pages/Contact.jsx";
import Appointment from "./pages/Appointment.jsx";
import News from "./pages/News.jsx";
import Services from "./pages/Services.jsx";
import SingleService from "./pages/SingleService.jsx";
import Pntec1 from "./pages/Pntec1.jsx";

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard/doctor" element={<ProtectedRoute role="doctor"><DashboardDoctor /></ProtectedRoute>} />
          <Route path="/dashboard/user" element={<ProtectedRoute role="user"><DashboardUser /></ProtectedRoute>} />
          <Route path="/Aboutus" element={<Aboutus />} />
          <Route path="/Doctors" element={<Doctors />} />
          <Route path="/Contact" element={<Contact />} />
          <Route path="/Appointment" element={<Appointment />} />
          <Route path="/News" element={<News />} />
          <Route path="/Services" element={<Services />} />
          <Route path="/SingleService" element={<SingleService />} />
          <Route path="/Pntec1" element={<Pntec1 />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
