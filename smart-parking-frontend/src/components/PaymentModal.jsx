import { useState, useEffect } from "react";
import API from "../api/axios";
import { useToast } from "../context/ToastContext";
import "../styles/paymentModal.css";

const PaymentModal = ({ reservation_id, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [amount, setAmount] = useState(null);

  const { showToast } = useToast();

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  // ✅ FETCH AMOUNT
  useEffect(() => {
    const fetchPaymentDetails = async () => {
      try {
        const res = await API.get(`/payment/${reservation_id}`);
        setAmount(res.data.amount);
      } catch (err) {
        console.error(err);
        showToast("Failed to load payment details", "error");
        setStatus("error");
      }
    };

    if (reservation_id) {
      fetchPaymentDetails();
    }
  }, [reservation_id]);

  const handlePayment = async () => {
    try {
      if (loading) return;

      setLoading(true);
      setStatus("");

      await new Promise((resolve) => setTimeout(resolve, 1000));

      // 🔴 FIX: SEND AMOUNT ALSO
      await API.post("/payment/pay", {
        reservation_id,
        amount,
      });

      setStatus("success");

      showToast("Payment successful", "success");

      setTimeout(() => {
        onSuccess && onSuccess();
        onClose();
      }, 1200);

    } catch (err) {
      console.error(err);

      const message =
        err.response?.data?.message || "Payment failed";

      showToast(message, "error");

      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  if (!reservation_id) return null;

  return (
    <div className="payment-overlay" onClick={onClose}>
      <div
        className="payment-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="payment-title">Complete Payment</div>

        <div>Reservation ID: {reservation_id}</div>

        <div className="payment-amount">
          {amount !== null ? `₹${amount}` : "Loading amount..."}
        </div>

        {status !== "success" && (
          <button
            className="payment-btn payment-btn-primary"
            onClick={handlePayment}
            disabled={loading || amount === null}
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

        {loading && <div className="payment-status">Processing payment...</div>}

        {status === "success" && (
          <div className="payment-status success">
            Payment Successful ✔
          </div>
        )}

        {status === "error" && (
          <div className="payment-status error">
            Payment Failed ❌
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;