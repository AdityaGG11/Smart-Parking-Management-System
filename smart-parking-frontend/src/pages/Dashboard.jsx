import { useEffect, useState } from "react";
import API from "../api/axios";
import SlotCard from "../components/SlotCard";
import ReservationModal from "../components/ReservationModal";

export default function Dashboard() {
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");

  const fetchSlots = async (date) => {
    try {
      const res = await API.get(`/slots?date=${date}`);

      const slotData =
        Array.isArray(res.data)
          ? res.data
          : res.data.slots || res.data.data || [];

      setSlots(slotData);
    } catch (err) {
      console.error("FETCH SLOTS ERROR:", err);
    }
  };

  // Set today's date
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setSelectedDate(today);
  }, []);

  // Fetch when date changes
  useEffect(() => {
    if (selectedDate) {
      fetchSlots(selectedDate);
    }
  }, [selectedDate]);

  const handleSlotClick = (slot) => {
    if (slot.status === "occupied") return;
    setSelectedSlot(slot);
  };

  const closeModal = () => {
    setSelectedSlot(null);
  };

  return (
    <div>
      <h2 style={{ marginBottom: "10px" }}>
        Available Parking Slots
      </h2>

      {/* ✅ DATE SELECTOR */}
      <input
        type="date"
        value={selectedDate}
        onChange={(e) => setSelectedDate(e.target.value)}
        style={{ marginBottom: "15px", padding: "6px" }}
      />

      {/* LEGEND */}
      <div style={styles.legend}>
        <div style={styles.legendItem}>
          <span style={{ ...styles.colorBox, background: "#4CAF50" }}></span>
          Available
        </div>
        <div style={styles.legendItem}>
          <span style={{ ...styles.colorBox, background: "#e74c3c" }}></span>
          Occupied
        </div>
      </div>

      <div style={styles.grid}>
        {slots.map((slot) => (
          <SlotCard
            key={slot.id}
            slot={slot}
            onClick={handleSlotClick}
          />
        ))}
      </div>

      {selectedSlot && (
        <ReservationModal
          slot={selectedSlot}
          selectedDate={selectedDate}   // ✅ IMPORTANT
          onClose={closeModal}
          refreshSlots={() => fetchSlots(selectedDate)} // ✅ FIXED
        />
      )}
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
    gap: "15px",
  },
  legend: {
    display: "flex",
    gap: "20px",
    marginBottom: "15px",
    alignItems: "center",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
  },
  colorBox: {
    width: "15px",
    height: "15px",
    borderRadius: "3px",
  },
};