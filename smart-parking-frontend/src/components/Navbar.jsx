import { useNavigate, Link, useLocation } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div style={styles.navbar}>
      
      {/* LEFT: BRAND */}
      <div style={styles.left}>
        <h3 style={{ margin: 0 }}>Smart Parking</h3>
      </div>

      {/* CENTER: NAV LINKS */}
      <div style={styles.center}>
        <Link
          to="/dashboard"
          style={{
            ...styles.link,
            ...(isActive("/dashboard") && styles.activeLink),
          }}
        >
          Slots
        </Link>

        <Link
          to="/my-reservations"
          style={{
            ...styles.link,
            ...(isActive("/my-reservations") &&
              !location.search &&
              styles.activeLink),
          }}
        >
          My Reservations
        </Link>

        <Link
          to="/my-reservations?filter=pending"
          style={{
            ...styles.link,
            ...(location.search.includes("filter=pending") &&
              styles.activeLink),
          }}
        >
          Pending
        </Link>
      </div>

      {/* RIGHT: USER + LOGOUT */}
      <div style={styles.right}>
        {user && (
          <span style={styles.user}>
            {user.name}
          </span>
        )}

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
    padding: "12px 25px",
    backgroundColor: "#1e1e1e",
    color: "#fff",
  },
  left: {},
  center: {
    display: "flex",
    gap: "25px",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },
  link: {
    color: "#bbb",
    textDecoration: "none",
    fontWeight: "500",
    paddingBottom: "4px",
    transition: "all 0.2s",
  },
  activeLink: {
    color: "#fff",
    borderBottom: "2px solid #4CAF50",
  },
  user: {
    fontSize: "14px",
    color: "#ccc",
  },
  logout: {
    padding: "6px 12px",
    backgroundColor: "#e74c3c",
    border: "none",
    color: "#fff",
    borderRadius: "5px",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default Navbar;