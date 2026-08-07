import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { showSuccess, showError } from "../utils/toast";
import { useAuth } from "../Context/AuthContext";

export function ProviderLogin() {
  const { loginProvider } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://localhost:5000/api/providers/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed");
      }

      // 🔧 Providers get their own token key, kept entirely separate from
      // the customer's userToken — the two account types never overlap.
      loginProvider(data.provider, data.token);

      showSuccess("Login successful");

      navigate("/provider-requests");
    } catch (error: any) {
      showError(error.message);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-6">Provider Login</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border p-2 rounded"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border p-2 rounded"
          required
        />

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Login
        </button>

        <p className="text-center text-gray-600 mt-4">
          Don't have a provider account?{" "}
          <Link
            to="/register"
            className="text-blue-600 font-semibold hover:underline"
          >
            Register as Provider
          </Link>
        </p>

        <p className="text-center text-gray-500 mt-2 text-sm">
          Looking to book a service instead?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">
            Customer Login
          </Link>
        </p>
      </form>
    </div>
  );
}
