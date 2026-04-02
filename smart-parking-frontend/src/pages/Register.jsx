import { useState } from "react";
import API from "../api/axios";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const validate = () => {
    if (!name.trim()) return "Name is required";

    if (!email.includes("@") || !email.includes(".")) {
      return "Enter a valid email";
    }

    if (password.length < 6) {
      return "Password must be at least 6 characters";
    }

    return "";
  };

  const handleRegister = async () => {
    try {
      const validationError = validate();

      if (validationError) {
        setError(validationError);
        return;
      }

      setError("");

      const res = await API.post("/users/register", {
        name,
        email,
        password,
      });

      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { message: res.data.message, type: "success" },
        })
      );

      navigate("/");

    } catch (err) {
      console.error("REGISTER ERROR:", err.response?.data || err.message);

      const message =
        err.response?.data?.message || "Registration failed";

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
      title="Register"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/" style={styles.link}>
            Login here
          </Link>
        </>
      }
    >
      <input
        style={styles.input}
        placeholder="Name"
        onChange={(e) => setName(e.target.value)}
      />

      <input
        style={styles.input}
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        style={styles.input}
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />

      {/* ✅ INLINE ERROR */}
      {error && <div style={styles.error}>{error}</div>}

      <button style={styles.button} onClick={handleRegister}>
        Register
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
    backgroundColor: "#16a34a",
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