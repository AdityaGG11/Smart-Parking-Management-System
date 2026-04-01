const SlotCard = ({ slot, onClick }) => {
  const isOccupied = slot.status === "occupied";

  return (
    <div
      onClick={() => !isOccupied && onClick(slot)}
      style={{
        ...styles.card,
        backgroundColor: isOccupied ? "#ccc" : "#4CAF50",
        cursor: isOccupied ? "not-allowed" : "pointer",
        opacity: isOccupied ? 0.6 : 1,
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
    borderRadius: "8px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "#fff",
    fontWeight: "bold",
    boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
    transition: "transform 0.2s",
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