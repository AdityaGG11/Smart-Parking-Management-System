import { useEffect, useState } from "react";
import API from "../api/axios";
import SlotCard from "../components/SlotCard";

export default function Dashboard() {
  const [slots, setSlots] = useState([]);

  const fetchSlots = async () => {
    try {
      const res = await API.get("/slots");

      console.log("SLOTS RESPONSE:", res.data);

      // handle multiple possible formats safely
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

  return (
    <div>
      <h2>Parking Slots</h2>

      {slots.length === 0 ? (
        <p>No slots available</p>
      ) : (
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {slots.map((slot) => (
            <SlotCard key={slot.id} slot={slot} />
          ))}
        </div>
      )}
    </div>
  );
}