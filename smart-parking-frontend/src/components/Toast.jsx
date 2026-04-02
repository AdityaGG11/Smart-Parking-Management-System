import { useEffect } from "react";
import "../styles/toast.css";

const Toast = ({ message, type = "success", onClose }) => {

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose && onClose();
    }, 2500);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast toast-${type}`}>
      {message}
    </div>
  );
};

export default Toast;