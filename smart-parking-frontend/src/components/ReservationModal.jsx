import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const ReservationModal = ({ slot, selectedDate, onClose, refreshSlots }) => {
  const [vehicleType, setVehicleType] = useState("four_wheeler");
  const [days, setDays] = useState(1);
  const [startDate, setStartDate] = useState(selectedDate || "");
  const navigate = useNavigate();

  const handleReserve = async (payNow) => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");

      if (!user || !user.id) {
        alert("User not logged in");
        return;
      }

      const res = await API.post("/reservations/reserve", {
        user_id: user.id,
        slot_id: slot.id,
        vehicle_type: vehicleType,
        start_date: startDate,
        total_days: Number(days),
      });

      const reservation_id = res.data.reservation_id;

      if (!reservation_id) {
        throw new Error("Reservation failed");
      }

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
        
        <button onClick={onClose} style={styles.closeTop}>✕</button>

        <h2 style={styles.title}>Reserve Slot #{slot.id}</h2>

        <div style={styles.formSection}>
          
          <div style={styles.field}>
            <label style={styles.label}>Vehicle Type</label>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              style={styles.input}
            >
              <option value="two_wheeler">Two Wheeler</option>
              <option value="four_wheeler">Four Wheeler</option>
              <option value="heavy">Heavy Vehicle</option>
            </select>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Number of Days</label>
            <input
              type="number"
              min="1"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              style={styles.input}
            />
          </div>
        </div>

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
    backgroundColor: "rgba(0,0,0,0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modal: {
    position: "relative",
    backgroundColor: "#fff",
    padding: "30px",
    borderRadius: "12px",
    width: "350px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
  },
  closeTop: {
    position: "absolute",
    top: "10px",
    right: "10px",
    border: "none",
    background: "transparent",
    fontSize: "16px",
    cursor: "pointer",
  },
  title: {
    marginBottom: "20px",
    textAlign: "center",
  },
  formSection: {
    marginBottom: "20px",
  },
  field: {
    marginBottom: "15px",
  },
  label: {
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "5px",
    display: "block",
  },
  input: {
    width: "100%",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "14px",
  },
  actions: {
    display: "flex",
    gap: "10px",
  },
  payNow: {
    flex: 1,
    backgroundColor: "#2ecc71",
    color: "#fff",
    border: "none",
    padding: "10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  payLater: {
    flex: 1,
    backgroundColor: "#f39c12",
    color: "#fff",
    border: "none",
    padding: "10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default ReservationModal;