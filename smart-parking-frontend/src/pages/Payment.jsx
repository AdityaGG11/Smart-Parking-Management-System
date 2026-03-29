import { useLocation, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useState } from "react";

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const reservation_id = location.state?.reservation_id;

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  if (!reservation_id) {
    return (
      <div>
        <p>Invalid Access</p>
        <button onClick={() => navigate("/dashboard")}>
          Go to Dashboard
        </button>
      </div>
    );
  }

  const handlePayment = async () => {
    try {
      setLoading(true);

      await API.post("/pay", {
        reservation_id,
        amount: 100
      });

      setMessage("Payment Successful!");

      // ✅ FIX: Redirect after success
      setTimeout(() => {
        navigate("/my-reservations");
      }, 1000);

    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Payment Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Payment Page</h2>

      <p>Reservation ID: {reservation_id}</p>
      <p>Amount: ₹100</p>

      <button onClick={handlePayment} disabled={loading}>
        {loading ? "Processing..." : "Pay Now"}
      </button>

      <p>{message}</p>
    </div>
  );
};

export default Payment;