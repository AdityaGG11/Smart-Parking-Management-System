import API from "../api/axios";

export default function SlotCard({ slot }) {
  const handleReserve = async () => {
    try {
      await API.post("/reservations/reserve", {
        user_id: 1, // TEMP HARDCODED (we fix later)
        slot_id: slot.id,
      });

      alert("Slot reserved");
      window.location.reload(); // simple refresh
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(err.response?.data?.message || "Reservation failed");
    }
  };

  return (
    <div
      style={{
        border: "2px solid black",
        padding: "15px",
        width: "140px",
        textAlign: "center",
        backgroundColor:
          slot.status === "available" ? "#90ee90" : "#ff7f7f",
      }}
    >
      <h3>Slot {slot.id}</h3>
      <p>{slot.status}</p>

      {slot.status === "available" && (
        <button onClick={handleReserve}>Reserve</button>
      )}
    </div>
  );
}