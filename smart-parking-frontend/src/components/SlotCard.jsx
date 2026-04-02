import "../styles/dashboard.css";

const SlotCard = ({ slot, onClick }) => {
  const isAvailable = slot.status === "available";

  return (
    <div
      className={`slot-card ${
        isAvailable ? "slot-available" : "slot-occupied"
      }`}
      onClick={isAvailable ? () => onClick(slot) : undefined}
      style={{
        cursor: isAvailable ? "pointer" : "not-allowed",
      }}
    >
      <div className="slot-id">#{slot.id}</div>
      <div className="slot-status">
        {isAvailable ? "Available" : "Occupied"}
      </div>
    </div>
  );
};

export default SlotCard;