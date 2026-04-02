import { useNavigate, Link, useLocation } from "react-router-dom";
import "../styles/navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("user");

    window.dispatchEvent(
      new CustomEvent("toast", {
        detail: { message: "Logged out successfully", type: "success" },
      })
    );

    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="navbar">
      <div className="nav-left">
        <h3>Smart Parking</h3>
      </div>

      <div className="nav-center">
        <Link className={isActive("/dashboard") ? "active" : ""} to="/dashboard">
          Slots
        </Link>

        <Link
          className={
            isActive("/my-reservations") && !location.search ? "active" : ""
          }
          to="/my-reservations"
        >
          My Reservations
        </Link>

        <Link
          className={
            location.search.includes("filter=pending") ? "active" : ""
          }
          to="/my-reservations?filter=pending"
        >
          Pending
        </Link>
      </div>

      <div className="nav-right">
        {user && <span className="nav-user">{user.name}</span>}

        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </div>
  );
};

export default Navbar;