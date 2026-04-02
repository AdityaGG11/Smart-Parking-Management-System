import { useState } from "react";
import API from "../api/axios";
import "../styles/paymentModal.css";

const PaymentModal = ({ reservation_id, amount, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(""); // "", "success", "error"

  const handlePayment = async () => {
    try {
      if (loading) return;

      setLoading(true);
      setStatus("");

      // Simulated delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      await API.post("/pay", { reservation_id });

      setStatus("success");

      setTimeout(() => {
        onSuccess && onSuccess();
        onClose();
      }, 1200);

    } catch (err) {
      console.error(err);
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-overlay">
      <div className="payment-card">

        <div className="payment-title">Complete Payment</div>

        <div>Reservation ID: {reservation_id}</div>

        {/* ✅ CRITICAL FIX */}
        <div className="payment-amount">
          ₹{amount}
        </div>

        {/* Button */}
        {status !== "success" && (
          <button
            className="payment-btn payment-btn-primary"
            onClick={handlePayment}
            disabled={loading}
          >
            {loading ? "Processing Payment..." : "Pay Now"}
          </button>
        )}

        <button
          className="payment-btn payment-btn-secondary"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </button>

        {/* Status Messages */}
        {loading && <div className="loader">Processing payment...</div>}

        {status === "success" && (
          <div className="loader" style={{ color: "green" }}>
            Payment Successful ✔
          </div>
        )}

        {status === "error" && (
          <div className="loader" style={{ color: "red" }}>
            Payment Failed ❌
          </div>
        )}

      </div>
    </div>
  );
};

export default PaymentModal;