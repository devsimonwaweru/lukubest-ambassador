import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import AdminLayout from "./layouts/AdminLayout";
import AmbassadorLayout from "./layouts/AmbassadorLayout";

import AdminDashboard from "./pages/admin/Dashboard";
import MaterialsUpload from "./pages/admin/MaterialsUpload";
import Payouts from "./pages/admin/Payouts";
import SalesApproval from "./pages/admin/SalesApproval";
import UserManagement from "./pages/admin/UserManagement";

import AmbassadorDashboard from "./pages/ambassador/Dashboard";
import Leaderboard from "./pages/ambassador/Leaderboard";
import Materials from "./pages/ambassador/Materials";
import MySales from "./pages/ambassador/MySales";
import Profile from "./pages/ambassador/Profile";
import SubmitSale from "./pages/ambassador/SubmitSale";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* AUTH */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ADMIN */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="materials" element={<MaterialsUpload />} />
          <Route path="payouts" element={<Payouts />} />
          <Route path="sales" element={<SalesApproval />} />
          <Route path="users" element={<UserManagement />} />
        </Route>

        {/* AMBASSADOR */}
        <Route path="/ambassador" element={<AmbassadorLayout />}>
          <Route index element={<AmbassadorDashboard />} />
          <Route path="materials" element={<Materials />} />
          <Route path="submit" element={<SubmitSale />} />
          <Route path="mysales" element={<MySales />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;