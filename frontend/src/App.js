import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import BookTicket from "@/pages/BookTicket";
import Payment from "@/pages/Payment";
import Ticket from "@/pages/Ticket";
import History from "@/pages/History";
import GateScanner from "@/pages/GateScanner";
import Profile from "@/pages/Profile";
import AdminDashboard from "@/pages/AdminDashboard";

function HomeRoute() {
  const { user } = useAuth();
  if (user === null) return null;
  return user ? <Navigate to="/dashboard" replace /> : <Landing />;
}

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomeRoute />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
            <Route path="/book" element={<ProtectedRoute><Layout><BookTicket /></Layout></ProtectedRoute>} />
            <Route path="/payment/:ticketId" element={<ProtectedRoute><Layout><Payment /></Layout></ProtectedRoute>} />
            <Route path="/ticket/:ticketId" element={<ProtectedRoute><Layout><Ticket /></Layout></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><Layout><History /></Layout></ProtectedRoute>} />
            <Route path="/scanner" element={<ProtectedRoute><Layout><GateScanner /></Layout></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute requireAdmin><Layout><AdminDashboard /></Layout></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Toaster richColors position="top-right" />
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
