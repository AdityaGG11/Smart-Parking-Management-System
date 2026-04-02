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
        
        {/* Close Button */}
        <button onClick={onClose} style={styles.closeTop}>✕</button>

        {/* Header */}
        <h2 style={styles.title}>Reserve Slot #{slot.id}</h2>

        {/* Form Section */}
        <div style={styles.formSection}>
          
          {/* Vehicle Type */}
          <div style={styles.field}>
            <label style={styles.label}>Vehicle Type</label>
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

          {/* Days */}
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

        {/* Action Section */}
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
    animation: "fadeIn 0.2s ease",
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