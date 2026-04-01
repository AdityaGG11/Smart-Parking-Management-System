import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import Reservation from "../pages/Reservation";
import Payment from "../pages/Payment";
import MyReservations from "../pages/MyReservations";
import Navbar from "../components/Navbar";

const Layout = ({ children }) => (
  <>
    <Navbar />
    <div style={{ padding: "20px" }}>{children}</div>
  </>
);

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected */}
        <Route
          path="/dashboard"
          element={
            <Layout>
              <Dashboard />
            </Layout>
          }
        />

        <Route
          path="/payment"
          element={
            <Layout>
              <Payment />
            </Layout>
          }
        />

        <Route
          path="/my-reservations"
          element={
            <Layout>
              <MyReservations />
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}