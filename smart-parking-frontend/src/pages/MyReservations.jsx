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

      console.log("API RESPONSE:", res.data);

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

  // ✅ NEW: Filter logic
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

  return (
    <div>
      <h2>
        {filter === "pending" ? "Pending Reservations" : "My Reservations"}
      </h2>

      {filteredReservations.length === 0 ? (
        <p>No reservations found</p>
      ) : (
        filteredReservations.map((r) => {
          const reservationId = r.id || r.reservation?.id;
          const slotId = r.slot_id || r.reservation?.slot_id;

          const status =
            r.payment_status || r.payment?.status || "pending";

          return (
            <div key={reservationId} style={styles.card}>
              <p><strong>Reservation ID:</strong> {reservationId}</p>
              <p><strong>Slot ID:</strong> {slotId}</p>
              <p><strong>Status:</strong> {status}</p>

              <button
                onClick={() => handleCancel(reservationId)}
                disabled={status === "paid"}
                style={{
                  ...styles.button,
                  backgroundColor:
                    status === "paid" ? "#ccc" : "#ff4d4d",
                  cursor: status === "paid" ? "not-allowed" : "pointer",
                }}
              >
                {status === "paid" ? "Paid" : "Cancel"}
              </button>

              {status === "pending" && (
                <button
                  onClick={() => handlePayNow(reservationId)}
                  style={{
                    ...styles.button,
                    backgroundColor: "#4CAF50",
                    marginLeft: "10px",
                  }}
                >
                  Pay Now
                </button>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

const styles = {
  card: {
    border: "1px solid #ccc",
    padding: "10px",
    margin: "10px 0",
    borderRadius: "5px",
  },
  button: {
    marginTop: "10px",
    padding: "6px 12px",
    border: "none",
    color: "#fff",
    borderRadius: "4px",
  },
};

export default MyReservations;