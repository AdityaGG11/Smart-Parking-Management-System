import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import API from "../api/axios";
import PaymentModal from "../components/PaymentModal";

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

      const data =
        Array.isArray(res.data)
          ? res.data
          : res.data.data || [];

      if (!user || !user.id) {
        setReservations([]);
        return;
      }

      const userReservations = data.filter(
        (r) => r.user_id === user.id
      );

      setReservations(userReservations);
    } catch (err) {
      console.error("Error fetching reservations:", err);
      setError("Failed to load reservations");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (reservationId) => {
    try {
      await API.delete(`/reservations/${reservationId}`);
      alert("Reservation cancelled");
      fetchReservations();
    } catch (err) {
      console.error("Cancel failed:", err);
      alert(err.response?.data?.message || "Cancel failed");
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const queryParams = new URLSearchParams(location.search);
  const filter = queryParams.get("filter");

  const filteredReservations =
    filter === "pending"
      ? reservations.filter((r) => {
          const status =
            r.payment_status || "pending";
          return status === "pending";
        })
      : reservations;

  const getStatusStyle = (status) => {
    if (status === "paid") {
      return { backgroundColor: "#2ecc71" };
    }
    return { backgroundColor: "#f1c40f", color: "#000" };
  };

  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>
        {filter === "pending" ? "Pending Reservations" : "My Reservations"}
      </h2>

      {loading && <p>Loading reservations...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && filteredReservations.length === 0 && !error ? (
        <p>No reservations found</p>
      ) : (
        <div style={styles.container}>
          {filteredReservations.map((r) => {
            const reservationId = r.id;
            const status = r.payment_status || "pending";

            return (
              <div key={reservationId} style={styles.card}>
                <div style={styles.header}>
                  <h3>Slot #{r.slot_id}</h3>
                  <span style={{ ...styles.badge, ...getStatusStyle(status) }}>
                    {status.toUpperCase()}
                  </span>
                </div>

                <p><strong>ID:</strong> {reservationId}</p>
                <p><strong>Start:</strong> {r.start_date}</p>
                <p><strong>End:</strong> {r.end_date}</p>
                <p><strong>Days:</strong> {r.total_days}</p>

                <div style={styles.actions}>
                  <button
                    onClick={() => handleCancel(reservationId)}
                    disabled={status === "paid"}
                    style={{
                      ...styles.cancelBtn,
                      backgroundColor:
                        status === "paid" ? "#ccc" : "#e74c3c",
                    }}
                  >
                    {status === "paid" ? "Paid" : "Cancel"}
                  </button>

                  {status === "pending" && (
                    <button
                      onClick={() => setPaymentReservationId(reservationId)}
                      style={styles.payBtn}
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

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

const styles = {
  container: { display: "flex", flexDirection: "column", gap: "15px" },
  card: {
    padding: "15px",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
  },
  badge: {
    padding: "5px 10px",
    borderRadius: "20px",
    color: "#fff",
    fontSize: "12px",
  },
  actions: { display: "flex", gap: "10px", marginTop: "10px" },
  cancelBtn: {
    flex: 1,
    border: "none",
    color: "#fff",
    padding: "8px",
    borderRadius: "6px",
  },
  payBtn: {
    flex: 1,
    border: "none",
    backgroundColor: "#2ecc71",
    color: "#fff",
    padding: "8px",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

export default MyReservations;