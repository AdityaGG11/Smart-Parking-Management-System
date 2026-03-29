import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const SlotCard = ({ slot }) => {
  const navigate = useNavigate();

  const handleReserve = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user || !user.id) {
        alert("User not logged in");
        return;
      }

      const res = await API.post("/reservations/reserve", {
        user_id: user.id,
        slot_id: slot.id
      });

      const reservation_id = res.data.reservation_id;

      if (!reservation_id) {
        console.error("Unexpected response:", res.data);
        throw new Error("Reservation ID not received");
      }

      navigate("/payment", {
        state: { reservation_id }
      });

    } catch (err) {
      console.error("ERROR:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Reservation failed");
    }
  };

  return (
    <div>
      <p>Slot #{slot.id}</p>
      <p>Status: {slot.status}</p>

      <button onClick={handleReserve}>
        Reserve
      </button>
    </div>
  );
};

export default SlotCard;