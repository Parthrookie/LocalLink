import { useState } from "react";
import { showSuccess, showError } from "../utils/toast";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
    const response = await fetch(
  "http://localhost:5000/api/admin/login",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  }
);

const data = await response.json();





if (!response.ok) {
  throw new Error(data.message);
}

localStorage.setItem(
  "userInfo",
  JSON.stringify({
    role: "admin",
    token: data.token,
    email,
  })
);
showSuccess("Login successful");
navigate("/admin/dashboard");
    } catch (error:any) {
      alert("Login failed");
      showError(error.message);
    }
  };

  return (
    <div className="flex justify-center mt-20">
      <form
        onSubmit={handleLogin}
        className="bg-white shadow-lg p-8 rounded"
      >
        <h2 className="text-2xl mb-4 font-bold">
          Admin Login
        </h2>

        <input
          type="email"
          placeholder="Email"
          className="border p-2 w-full mb-4"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="border p-2 w-full mb-4"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="bg-blue-600 text-white px-4 py-2 w-full"
        >
          Login
        </button>
      </form>
    </div>
  );
}