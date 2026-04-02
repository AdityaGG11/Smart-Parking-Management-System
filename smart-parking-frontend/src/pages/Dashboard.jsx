import { useEffect, useState } from "react";
import API from "../api/axios";
import SlotCard from "../components/SlotCard";
import ReservationModal from "../components/ReservationModal";
import Toast from "../components/Toast";
import "../styles/dashboard.css";

export default function Dashboard() {
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const fetchSlots = async (date) => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get(`/slots?date=${date}`);

      const slotData =
        Array.isArray(res.data)
          ? res.data
          : res.data.slots || res.data.data || [];

      setSlots(slotData);
    } catch (err) {
      console.error("FETCH SLOTS ERROR:", err);
      setError("Failed to load slots. Please try again.");
    } finally {
      setLoading(false);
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

  const handleDateChange = (e) => {
    const selected = e.target.value;
    const today = new Date().toISOString().split("T")[0];

    if (selected < today) {
      setToast({
        message: "You cannot select a past date",
        type: "error",
      });
      return;
    }

    setSelectedDate(selected);
  };

  return (
    <div className="dashboard-container">

      {/* HEADER */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          Parking Dashboard
        </div>

        <input
          type="date"
          className="dashboard-date"
          value={selectedDate}
          onChange={handleDateChange}
        />
      </div>

      {/* LEGEND */}
      <div className="legend">
        <div className="legend-item">
          <span className="legend-box available"></span>
          Available
        </div>
        <div className="legend-item">
          <span className="legend-box occupied"></span>
          Occupied
        </div>
      </div>

      {/* LOADING */}
      {loading && <div className="info-text">Loading slots...</div>}

      {/* ERROR */}
      {error && <div className="error-text">{error}</div>}

      {/* EMPTY */}
      {!loading && slots.length === 0 && !error && (
        <div className="info-text">
          No slots available for selected date.
        </div>
      )}

      {/* GRID */}
      <div className="slot-grid">
        {slots.map((slot) => (
          <SlotCard
            key={slot.id}
            slot={slot}
            onClick={handleSlotClick}
          />
        ))}
      </div>

      {/* MODAL */}
      {selectedSlot && (
        <ReservationModal
          slot={selectedSlot}
          selectedDate={selectedDate}
          onClose={closeModal}
          refreshSlots={() => fetchSlots(selectedDate)}
        />
      )}

      {/* TOAST */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}