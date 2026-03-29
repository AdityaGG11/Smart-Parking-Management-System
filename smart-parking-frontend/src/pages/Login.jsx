import { useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await API.post("/users/login", { email, password });

      // 🔥 Extract user
      const user = res.data.user;

      // 🔴 Safety check
      if (!user || !user.id) {
        console.error("Unexpected response:", res.data);
        throw new Error("User data not received");
      }

      // ✅ Store user in localStorage
      localStorage.setItem("user", JSON.stringify(user));

      alert(res.data.message);

      // ✅ Redirect
      navigate("/dashboard");

    } catch (err) {
      console.error("LOGIN ERROR:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div>
      <h2>Login</h2>

      <input
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        placeholder="Password"
        type="password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleLogin}>Login</button>
    </div>
  );
}