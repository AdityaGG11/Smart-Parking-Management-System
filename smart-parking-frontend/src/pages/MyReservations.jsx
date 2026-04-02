import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import API from "../api/axios";
import PaymentModal from "../components/PaymentModal";
import "../styles/reservations.css";

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentReservationId, setPaymentReservationId] = useState(null);

  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const fetchReservations = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/reservations");

      const data = Array.isArray(res.data)
        ? res.data
        : res.data.data || [];

      const userReservations = data.filter(
        (r) => user && r.user_id === user.id
      );

      setReservations(userReservations);
    } catch (err) {
      setError("Failed to load reservations");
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
      fetchReservations();
    } catch {
      setError("Cancel failed");
    }
  };

  const filter = new URLSearchParams(location.search).get("filter");

  const filtered =
    filter === "pending"
      ? reservations.filter((r) => (r.payment_status || "pending") === "pending")
      : reservations;

  return (
    <div className="page-container">

      <div className="page-header">
        <h2>
          {filter === "pending"
            ? "Pending Reservations"
            : "My Reservations"}
        </h2>
        <p className="page-subtitle">
          Manage and track your parking bookings
        </p>
      </div>

      {loading && <p className="info-text">Loading...</p>}
      {error && <p className="error-text">{error}</p>}

      <div className="reservations-grid">
        {filtered.map((r) => {
          const status = r.payment_status || "pending";

          return (
            <div className="reservation-card" key={r.id}>

              {/* HEADER */}
              <div className="card-header">
                <h3>Slot #{r.slot_id}</h3>
                <span className={`status ${status}`}>
                  {status}
                </span>
              </div>

              {/* BODY */}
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

              {/* ACTIONS */}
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
          onSuccess={fetchReservations}
        />
      )}
    </div>
  );
};

export default MyReservations;