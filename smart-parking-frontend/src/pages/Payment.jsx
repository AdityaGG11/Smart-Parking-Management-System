import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "../api/axios";

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { reservation_id } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // ⚠️ MUST match backend fixed amount
  const amount = 100; 

  const handlePayment = async () => {
    if (!reservation_id) {
      setMessage("Invalid reservation");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const res = await axios.post("/api/pay", {
        reservation_id,
        amount,
      });

      setMessage("Payment successful!");

      // Optional: redirect after success
      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);

    } catch (err) {
      console.error(err);
      setMessage("Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Payment Page</h2>

      <p><strong>Reservation ID:</strong> {reservation_id}</p>
      <p><strong>Amount:</strong> ₹{amount}</p>

      <button onClick={handlePayment} disabled={loading}>
        {loading ? "Processing..." : "Pay Now"}
      </button>

      {message && <p>{message}</p>}
    </div>
  );
};

export default Payment;