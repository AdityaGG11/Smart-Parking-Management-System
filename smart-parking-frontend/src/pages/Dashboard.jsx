import { useEffect, useState } from "react";
import API from "../api/axios";
import SlotCard from "../components/SlotCard";
import ReservationModal from "../components/ReservationModal";

export default function Dashboard() {
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const fetchSlots = async () => {
    try {
      const res = await API.get("/slots");

      const slotData =
        Array.isArray(res.data)
          ? res.data
          : res.data.slots || res.data.data || [];

      setSlots(slotData);
    } catch (err) {
      console.error("FETCH SLOTS ERROR:", err);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  // ✅ Open modal
  const handleSlotClick = (slot) => {
    if (slot.status === "occupied") return;

    setSelectedSlot(slot);
  };

  // ✅ Close modal
  const closeModal = () => {
    setSelectedSlot(null);
  };

  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>Available Parking Slots</h2>

      <div style={styles.grid}>
        {slots.map((slot) => (
          <SlotCard
            key={slot.id}
            slot={slot}
            onClick={handleSlotClick}
          />
        ))}
      </div>

      {/* ✅ Modal */}
      {selectedSlot && (
  <ReservationModal
    slot={selectedSlot}
    onClose={closeModal}
    refreshSlots={fetchSlots}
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
};