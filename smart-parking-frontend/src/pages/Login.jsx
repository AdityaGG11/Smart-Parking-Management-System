import { useState } from "react";
import API from "../api/axios";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      setError("");

      if (!email || !password) {
        setError("Please enter both email and password");
        return;
      }

      const res = await API.post("/users/login", { email, password });

      const user = res.data.user;

      if (!user || !user.id) {
        throw new Error("User data not received");
      }

      localStorage.setItem("user", JSON.stringify(user));

      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { message: "Login successful", type: "success" },
        })
      );

      navigate("/dashboard");

    } catch (err) {
      console.error("LOGIN ERROR:", err.response?.data || err.message);

      const message =
        err.response?.data?.message || "Invalid email or password";

      setError(message);

      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { message, type: "error" },
        })
      );
    }
  };

  return (
    <AuthLayout
      title="Login"
      footer={
        <>
          Not registered yet?{" "}
          <Link to="/register" style={styles.link}>
            Register here
          </Link>
        </>
      }
    >
      <input
        style={styles.input}
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        style={styles.input}
        placeholder="Password"
        type="password"
        onChange={(e) => setPassword(e.target.value)}
      />

      {/* ✅ INLINE ERROR */}
      {error && <div style={styles.error}>{error}</div>}

      <button style={styles.button} onClick={handleLogin}>
        Login
      </button>
    </AuthLayout>
  );
}

const styles = {
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
  },
  button: {
    width: "100%",
    padding: "10px",
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  error: {
    color: "#dc2626",
    fontSize: "14px",
    marginBottom: "10px",
  },
  link: {
    color: "#2563eb",
    textDecoration: "none",
    fontWeight: "bold",
  },
};