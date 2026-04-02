import { useState } from "react";
import API from "../api/axios";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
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

      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: {
            message: err.response?.data?.message || "Registration failed",
            type: "error",
          },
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
    borderRadius: "5px",
    border: "1px solid #ccc",
  },
  button: {
    width: "100%",
    padding: "10px",
    backgroundColor: "#28a745",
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