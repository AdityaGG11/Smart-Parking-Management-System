import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import API from "../api/axios";
import PaymentModal from "./PaymentModal";
import { useToast } from "../context/ToastContext";
import "../styles/reservationModal.css";

const ReservationModal = ({ slot, selectedDate, onClose, refreshSlots }) => {
  const [vehicleType, setVehicleType] = useState("four_wheeler");
  const [days, setDays] = useState(1);
  const [startDate, setStartDate] = useState(selectedDate || "");
  const [loading, setLoading] = useState(false);
  const [paymentReservationId, setPaymentReservationId] = useState(null);

  const { showToast } = useToast();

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
        showToast("User not logged in", "error");
        return;
      }

      if (!startDate || days < 1) {
        showToast("Invalid input", "error");
        return;
      }

      setLoading(true);

      const res = await API.post("/reservations/reserve", {
        user_id: user.id,
        slot_id: slot.id,
        vehicle_type: vehicleType,
        start_date: startDate,
        total_days: Number(days),
        payment_option: payNow ? "pay_now" : "pay_later",
      });

      const reservation_id = res.data?.reservation_id;

      if (!reservation_id) throw new Error("Reservation failed");

      refreshSlots();

      if (payNow) {
        setPaymentReservationId(reservation_id);
      } else {
        showToast("Reservation saved. Pay later.", "success");

        // ✅ Close ONLY on success
        setTimeout(() => {
          onClose();
        }, 1500);
      }

    } catch (err) {
      console.error(err);

      showToast(
        err.response?.data?.message || "Reservation failed",
        "error"
      );

      // ❌ DO NOT CLOSE MODAL ON ERROR
    } finally {
      setLoading(false);
    }
  };

  const modalContent = (
    <>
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
            max="10"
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

      {paymentReservationId && (
        <PaymentModal
          reservation_id={paymentReservationId}
          onClose={() => setPaymentReservationId(null)}
          onSuccess={() => {
            refreshSlots();
            onClose();
          }}
        />
      )}
    </>
  );

  return createPortal(modalContent, document.body);
};

export default ReservationModal;