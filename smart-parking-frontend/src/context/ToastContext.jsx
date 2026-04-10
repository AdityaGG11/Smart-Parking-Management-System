import { createContext, useContext, useState, useRef } from "react";

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);
  const timeoutRef = useRef(null);

  const showToast = (message, type = "success") => {
    // 🔴 CLEAR PREVIOUS TIMEOUT (CRITICAL)
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // 🔴 FORCE NEW TOAST (new object every time)
    setToast({
      id: Date.now(), // ensures re-render
      message,
      type,
    });

    // 🔴 CONTROLLED LIFECYCLE
    timeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 2000);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}
    </ToastContext.Provider>
  );
};