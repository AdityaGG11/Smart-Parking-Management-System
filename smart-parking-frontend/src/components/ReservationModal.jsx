import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const ReservationModal = ({ slot, onClose, refreshSlots }) => {
  const [vehicleType, setVehicleType] = useState("four_wheeler");
  const [days, setDays] = useState(1);
  const navigate = useNavigate();

  const handleReserve = async (payNow) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user || !user.id) {
        alert("User not logged in");
        return;
      }

      const res = await API.post("/reservations/reserve", {
        user_id: user.id,
        slot_id: slot.id,
        vehicle_type: vehicleType,
      });

      const reservation_id = res.data.reservation_id;

      if (!reservation_id) {
        throw new Error("Reservation failed");
      }

      // Refresh slots UI
      refreshSlots();

      if (payNow) {
        navigate("/payment", {
          state: { reservation_id },
        });
      } else {
        alert("Reservation saved. You can pay later.");
        onClose();
      }

    } catch (err) {
      console.error("ERROR:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Reservation failed");
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h3>Reserve Slot #{slot.id}</h3>

        {/* Vehicle Type */}
        <div style={styles.field}>
          <label>Vehicle Type:</label>
          <select
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            style={styles.input}
          >
            <option value="two_wheeler">Two Wheeler (₹100)</option>
            <option value="four_wheeler">Four Wheeler (₹200)</option>
            <option value="heavy">Heavy Vehicle (₹550)</option>
          </select>
        </div>

        {/* Days (UI only for now) */}
        <div style={styles.field}>
          <label>Number of Days:</label>
          <input
            type="number"
            min="1"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            style={styles.input}
          />
        </div>

        {/* Actions */}
        <div style={styles.actions}>
          <button
            style={styles.payNow}
            onClick={() => handleReserve(true)}
          >
            Pay Now
          </button>

          <button
            style={styles.payLater}
            onClick={() => handleReserve(false)}
          >
            Pay Later
          </button>
        </div>

        <button onClick={onClose} style={styles.close}>
          Close
        </button>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modal: {
    backgroundColor: "#fff",
    padding: "25px",
    borderRadius: "10px",
    width: "300px",
    textAlign: "center",
    boxShadow: "0 5px 15px rgba(0,0,0,0.3)",
  },
  field: {
    marginBottom: "15px",
    textAlign: "left",
  },
  input: {
    width: "100%",
    padding: "8px",
    marginTop: "5px",
    borderRadius: "5px",
    border: "1px solid #ccc",
  },
  actions: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "15px",
  },
  payNow: {
    backgroundColor: "#4CAF50",
    color: "#fff",
    border: "none",
    padding: "8px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  },
  payLater: {
    backgroundColor: "#ff9800",
    color: "#fff",
    border: "none",
    padding: "8px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  },
  close: {
    marginTop: "15px",
    backgroundColor: "#ccc",
    border: "none",
    padding: "6px 10px",
    borderRadius: "5px",
    cursor: "pointer",
  },
};

export default ReservationModal;