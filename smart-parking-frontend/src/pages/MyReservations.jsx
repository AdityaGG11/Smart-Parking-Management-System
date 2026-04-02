//MyReservations.jsx
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/axios";

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user"));

  const fetchReservations = async () => {
    try {
      const res = await API.get("/reservations");

      const userReservations = res.data.filter(
        (r) => r.user_id === user.id
      );

      setReservations(userReservations);
    } catch (err) {
      console.error("Error fetching reservations:", err);
    }
  };

  const handleCancel = async (reservationId) => {
    try {
      await API.delete(`/reservations/${reservationId}`);
      fetchReservations();
    } catch (err) {
      console.error("Cancel failed:", err);
    }
  };

  const handlePayNow = (reservationId) => {
    navigate("/payment", {
      state: { reservation_id: reservationId },
    });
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
            r.payment_status || r.payment?.status || "pending";
          return status === "pending";
        })
      : reservations;

  const getStatusStyle = (status) => {
    if (status === "paid") {
      return { backgroundColor: "#2ecc71" }; // green
    }
    return { backgroundColor: "#f1c40f", color: "#000" }; // yellow
  };

  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>
        {filter === "pending" ? "Pending Reservations" : "My Reservations"}
      </h2>

      {filteredReservations.length === 0 ? (
        <p>No reservations found</p>
      ) : (
        <div style={styles.container}>
          {filteredReservations.map((r) => {
            const reservationId = r.id || r.reservation?.id;
            const slotId = r.slot_id || r.reservation?.slot_id;

            const status =
              r.payment_status || r.payment?.status || "pending";

            return (
              <div key={reservationId} style={styles.card}>
                
                {/* Top Section */}
                <div style={styles.header}>
                  <h3 style={styles.title}>Slot #{slotId}</h3>
                  <span style={{ ...styles.badge, ...getStatusStyle(status) }}>
                    {status.toUpperCase()}
                  </span>
                </div>

                {/* Info Section */}
                <div style={styles.info}>
                  <p><strong>Reservation ID:</strong> {reservationId}</p>
                </div>

                {/* Actions */}
                <div style={styles.actions}>
                  <button
                    onClick={() => handleCancel(reservationId)}
                    disabled={status === "paid"}
                    style={{
                      ...styles.cancelBtn,
                      backgroundColor:
                        status === "paid" ? "#ccc" : "#e74c3c",
                      cursor:
                        status === "paid" ? "not-allowed" : "pointer",
                    }}
                  >
                    {status === "paid" ? "Paid" : "Cancel"}
                  </button>

                  {status === "pending" && (
                    <button
                      onClick={() => handlePayNow(reservationId)}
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
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  card: {
    borderRadius: "10px",
    padding: "15px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    backgroundColor: "#fff",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  title: {
    margin: 0,
  },
  badge: {
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
    color: "#fff",
  },
  info: {
    marginBottom: "10px",
    fontSize: "14px",
  },
  actions: {
    display: "flex",
    gap: "10px",
  },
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
    fontWeight: "bold",
  },
};

export default MyReservations;