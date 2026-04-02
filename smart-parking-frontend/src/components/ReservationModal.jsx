import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import API from "../api/axios";
import PaymentModal from "./PaymentModal";
import Toast from "./Toast";
import "../styles/reservationModal.css";

const ReservationModal = ({ slot, selectedDate, onClose, refreshSlots }) => {
  const [vehicleType, setVehicleType] = useState("four_wheeler");
  const [days, setDays] = useState(1);
  const [startDate, setStartDate] = useState(selectedDate || "");
  const [loading, setLoading] = useState(false);
  const [paymentReservationId, setPaymentReservationId] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [toast, setToast] = useState(null);

  const PRICE_MAP = {
    two_wheeler: 50,
    four_wheeler: 100,
    heavy: 150,
  };

  // ✅ LOCK BACKGROUND SCROLL
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const handleReserve = async (payNow) => {
    try {
      if (loading) return;

      const user = JSON.parse(localStorage.getItem("user") || "null");

      if (!user || !user.id) {
        setToast({ message: "User not logged in", type: "error" });
        return;
      }

      if (!startDate || days < 1) {
        setToast({ message: "Invalid input", type: "error" });
        return;
      }

      setLoading(true);

      const res = await API.post("/reservations/reserve", {
        user_id: user.id,
        slot_id: slot.id,
        vehicle_type: vehicleType,
        start_date: startDate,
        total_days: Number(days),
      });

      const reservation_id = res.data?.reservation_id;

      if (!reservation_id) throw new Error("Reservation failed");

      refreshSlots();

      if (payNow) {
        const amount = PRICE_MAP[vehicleType] * Number(days);
        setPaymentAmount(amount);
        setPaymentReservationId(reservation_id);
      } else {
        setToast({
          message: "Reservation saved. Pay later.",
          type: "success",
        });
        onClose();
      }

    } catch (err) {
      console.error(err);
      setToast({
        message: err.response?.data?.message || "Reservation failed",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const modalContent = (
    <>
      {/* OVERLAY */}
      <div className="reservation-overlay" onClick={onClose}>
        <div
          className="reservation-card"
          onClick={(e) => e.stopPropagation()}
        >
          <button className="reservation-close" onClick={onClose}>
            ✕
          </button>

          <div className="reservation-title">
            Reserve Slot #{slot.id}
          </div>

          <select
            className="reservation-input"
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
          >
            <option value="two_wheeler">Two Wheeler</option>
            <option value="four_wheeler">Four Wheeler</option>
            <option value="heavy">Heavy</option>
          </select>

          <input
            className="reservation-input"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />

          <input
            className="reservation-input"
            type="number"
            min="1"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          />

          <button
            className="reservation-btn reservation-btn-primary"
            onClick={() => handleReserve(true)}
            disabled={loading}
          >
            {loading ? "Processing..." : "Pay Now"}
          </button>

          <button
            className="reservation-btn reservation-btn-secondary"
            onClick={() => handleReserve(false)}
            disabled={loading}
          >
            Pay Later
          </button>
        </div>
      </div>

      {/* PAYMENT MODAL */}
      {paymentReservationId && (
        <PaymentModal
          reservation_id={paymentReservationId}
          amount={paymentAmount}
          onClose={() => setPaymentReservationId(null)}
          onSuccess={() => {
            refreshSlots();
            onClose();
          }}
        />
      )}

      {/* TOAST */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );

  // ✅ CRITICAL FIX: PORTAL
  return createPortal(modalContent, document.body);
};

export default ReservationModal;