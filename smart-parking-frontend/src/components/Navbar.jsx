import { useNavigate, Link } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div style={styles.navbar}>
      <div style={styles.left}>
        <h3 style={{ margin: 0 }}>Smart Parking</h3>
      </div>

      <div style={styles.center}>
        <Link to="/dashboard" style={styles.link}>Slots</Link>
        <Link to="/my-reservations" style={styles.link}>My Reservations</Link>
        <Link to="/my-reservations?filter=pending" style={styles.link}>
          Pending
        </Link>
      </div>

      <div style={styles.right}>
        <button onClick={handleLogout} style={styles.logout}>
          Logout
        </button>
      </div>
    </div>
  );
};

const styles = {
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 20px",
    backgroundColor: "#222",
    color: "#fff",
  },
  left: {},
  center: {
    display: "flex",
    gap: "20px",
  },
  right: {},
  link: {
    color: "#fff",
    textDecoration: "none",
    fontWeight: "bold",
  },
  logout: {
    padding: "6px 12px",
    backgroundColor: "#ff4d4d",
    border: "none",
    color: "#fff",
    borderRadius: "4px",
    cursor: "pointer",
  },
};

export default Navbar;