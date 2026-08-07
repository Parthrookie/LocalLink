import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { showSuccess, showError } from "../utils/toast";
import { useAuth } from "../Context/AuthContext";

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  // 🔧 NEW: toggle between Customer and Provider login. Selecting "Provider"
  // sends the person to the separate ProviderLogin page/flow — the two account
  // types are entirely distinct now, so this component only ever logs in Users.
  const [accountType, setAccountType] = useState<"customer" | "provider">("customer");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleAccountTypeChange = (type: "customer" | "provider") => {
    if (type === "provider") {
      navigate("/provider-login");
      return;
    }
    setAccountType(type);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:5000/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

    

      login(
  {
    _id: data._id,
    name: data.name,
    email: data.email,
    role: data.role,
  },
  data.token,
);

showSuccess("Login successful");

navigate("/profile");
    } catch (error: any) {
      showError(error.message);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded-lg shadow">
      {/* 🔧 NEW: account type toggle */}
      <div className="flex rounded-lg border border-gray-200 p-1 mb-6 bg-gray-50">
        <button
          type="button"
          onClick={() => handleAccountTypeChange("customer")}
          className={`flex-1 py-2 rounded-md text-sm font-semibold transition ${
            accountType === "customer"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          I'm a Customer
        </button>
        <button
          type="button"
          onClick={() => handleAccountTypeChange("provider")}
          className={`flex-1 py-2 rounded-md text-sm font-semibold transition ${
            accountType === "provider"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          I'm a Service Provider
        </button>
      </div>

      <h1 className="text-2xl font-bold mb-6">User Login</h1>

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
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="text-blue-600 font-semibold hover:underline"
          >
            Sign Up
          </Link>
        </p>

        <div className="mt-4 flex justify-center">
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              try {
                const response = await fetch(
                  "http://localhost:5000/api/users/google",
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      credential: credentialResponse.credential,
                    }),
                  },
                );

                const data = await response.json();

                
login(
  {
    _id: data._id,
    name: data.name,
    email: data.email,
    role: data.role,
  },
  data.token,
);
showSuccess("Login successful");
navigate("/");

              } catch (error) {
                console.error(error);
              }
            }}
          />
        </div>
      </form>
    </div>
  );
}