import { useState } from "react";
import API from "../api/axios";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await API.post("/users/login", { email, password });

      const user = res.data.user;

      if (!user || !user.id) {
        throw new Error("User data not received");
      }

      localStorage.setItem("user", JSON.stringify(user));

      // ✅ Replace alert
      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { message: "Login successful", type: "success" },
        })
      );

      navigate("/dashboard");

    } catch (err) {
      console.error("LOGIN ERROR:", err.response?.data || err.message);

      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: {
            message: err.response?.data?.message || "Login failed",
            type: "error",
          },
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
    borderRadius: "5px",
    border: "1px solid #ccc",
  },
  button: {
    width: "100%",
    padding: "10px",
    backgroundColor: "#007bff",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  link: {
    color: "#007bff",
    textDecoration: "none",
    fontWeight: "bold",
  },
};