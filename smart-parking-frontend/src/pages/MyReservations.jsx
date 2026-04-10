import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import API from "../api/axios";
import PaymentModal from "../components/PaymentModal";
import { useToast } from "../context/ToastContext";
import "../styles/reservations.css";

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [paymentReservationId, setPaymentReservationId] = useState(null);

  const location = useLocation();
  const { showToast } = useToast();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const fetchReservations = async () => {
    try {
      setLoading(true);

      const res = await API.get("/reservations");

      const data = Array.isArray(res.data)
        ? res.data
        : res.data.data || [];

      const userReservations = data.filter(
        (r) => user && r.user_id === user.id
      );

      setReservations(userReservations);

    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to load reservations",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleCancel = async (id) => {
    try {
      await API.delete(`/reservations/${id}`);

      showToast("Reservation cancelled successfully", "success");

      fetchReservations();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Cancel failed",
        "error"
      );
    }
  };

  const filter = new URLSearchParams(location.search).get("filter");

  // 🔴 USE BACKEND FIELD (NO DATE LOGIC)
  const filtered = reservations.filter((r) => {
    const status = r.payment_status || "pending";

    if (filter === "pending") return status === "pending";
    if (filter === "past") return r.reservation_type === "past";

    // ✅ DEFAULT → UPCOMING ONLY
    return r.reservation_type === "upcoming";
  });

  return (
    <div className="page-container">

      <div className="page-header">
        <h2>
          {filter === "pending"
            ? "Pending Reservations"
            : filter === "past"
            ? "Past Reservations"
            : "My Reservations"}
        </h2>

        <p className="page-subtitle">
          Manage and track your parking bookings
        </p>
      </div>

      {loading && <p className="info-text">Loading...</p>}

      {!loading && filtered.length === 0 && (
        <p className="info-text">No reservations found</p>
      )}

      <div className="reservations-grid">
        {filtered.map((r) => {
          const status = r.payment_status || "pending";

          return (
            <div className="reservation-card" key={r.id}>

              <div className="card-header">
                <h3>Slot #{r.slot_id}</h3>
                <span className={`status ${status}`}>
                  {status}
                </span>
              </div>

              <div className="card-body">
                <div className="row">
                  <span>ID</span>
                  <span>{r.id}</span>
                </div>

                <div className="row">
                  <span>Start</span>
                  <span>{r.start_date}</span>
                </div>

                <div className="row">
                  <span>End</span>
                  <span>{r.end_date}</span>
                </div>

                <div className="row">
                  <span>Days</span>
                  <span>{r.total_days}</span>
                </div>
              </div>

              <div className="card-actions">
                <button
                  className="btn cancel"
                  disabled={status === "paid"}
                  onClick={() => handleCancel(r.id)}
                >
                  {status === "paid" ? "Paid" : "Cancel"}
                </button>

                {status === "pending" && (
                  <button
                    className="btn pay"
                    onClick={() => setPaymentReservationId(r.id)}
                  >
                    Pay Now
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {paymentReservationId && (
        <PaymentModal
          reservation_id={paymentReservationId}
          onClose={() => setPaymentReservationId(null)}
          onSuccess={() => {
            showToast("Payment successful", "success");
            fetchReservations();
          }}
        />
      )}
    </div>
  );
};

export default MyReservations;