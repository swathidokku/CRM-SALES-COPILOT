import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import Pipeline from "./pages/Pipeline";
import AICopilot from "./pages/AICopilot";
import LeadDetail from "./pages/LeadDetail";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Register from "./pages/Register";
import Users from "./pages/Users";
import Team from "./pages/Team";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<Register />} />
        {/* Public Route */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
    <Route path="/users" element={
  <ProtectedRoute>
    <Layout><Users /></Layout>
  </ProtectedRoute>
} />
        {/* Protected Routes with Layout */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Layout><Dashboard /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/leads" element={
          <ProtectedRoute>
            <Layout><Leads /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/leads/:id" element={
          <ProtectedRoute>
            <Layout><LeadDetail /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/pipeline" element={
          <ProtectedRoute>
            <Layout><Pipeline /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/copilot" element={
          <ProtectedRoute>
            <Layout><AICopilot /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/team" element={
  <ProtectedRoute>
    <Layout><Team /></Layout>
  </ProtectedRoute>
} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;