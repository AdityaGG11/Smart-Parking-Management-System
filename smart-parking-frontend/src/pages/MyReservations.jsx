import { useEffect, useState } from "react";
import API from "../api/axios";

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);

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

  useEffect(() => {
    fetchReservations();
  }, []);

  return (
    <div>
      <h2>My Reservations</h2>

      {reservations.length === 0 ? (
        <p>No reservations found</p>
      ) : (
        reservations.map((r) => {
          const reservationId = r.id || r.reservation?.id;
          const slotId = r.slot_id || r.reservation?.slot_id;
          const status =
            r.payment_status || r.payment?.status || "pending";

          return (
            <div key={reservationId} style={styles.card}>
              <p><strong>Reservation ID:</strong> {reservationId}</p>
              <p><strong>Slot ID:</strong> {slotId}</p>
              <p><strong>Status:</strong> {status}</p>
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
};

export default MyReservations;