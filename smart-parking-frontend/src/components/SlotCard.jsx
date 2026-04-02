import { useState } from "react";

const SlotCard = ({ slot, onClick }) => {
  const isOccupied = slot.status === "occupied";
  const [hovered, setHovered] = useState(false);

  const getBackgroundColor = () => {
    if (isOccupied) return "#e74c3c"; // red
    return hovered ? "#45a049" : "#4CAF50"; // green shades
  };

  return (
    <div
      onClick={() => !isOccupied && onClick(slot)}
      onMouseEnter={() => !isOccupied && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...styles.card,
        backgroundColor: getBackgroundColor(),
        cursor: isOccupied ? "not-allowed" : "pointer",
        opacity: isOccupied ? 0.7 : 1,
        transform: hovered && !isOccupied ? "scale(1.05)" : "scale(1)",
        boxShadow: hovered && !isOccupied
          ? "0 6px 12px rgba(0,0,0,0.3)"
          : "0 2px 6px rgba(0,0,0,0.2)",
      }}
    >
      <p style={styles.slotId}>#{slot.id}</p>
      <p style={styles.status}>
        {isOccupied ? "Occupied" : "Available"}
      </p>
    </div>
  );
};

const styles = {
  card: {
    height: "100px",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "#fff",
    fontWeight: "bold",
    transition: "all 0.2s ease",
  },
  slotId: {
    fontSize: "18px",
    margin: 0,
  },
  status: {
    fontSize: "12px",
    marginTop: "5px",
  },
};

export default SlotCard;