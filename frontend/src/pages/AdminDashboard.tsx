import { useState, useEffect } from "react";
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
} from "lucide-react";

interface Provider {
  _id: string;
  name: string;
  category: string;
  location: string;
  phone: string;
  email: string;
  experience: string;
  status: "pending" | "approved" | "rejected";
}

export function AdminDashboard() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [filter, setFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");

  useEffect(() => {
    fetchProviders();
  }, []);

  const handleLogout = () => {
    window.location.href = "/";
  };

  const fetchProviders = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/providers"
      );

      const data = await response.json();

      if (Array.isArray(data)) {
        setProviders(data);
      } else {
        console.error("Invalid response:", data);
        setProviders([]);
      }
    } catch (error) {
      console.error("Error fetching providers:", error);
      setProviders([]);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await fetch(
        `http://localhost:5000/api/admin/approve/${id}`,
        {
          method: "PUT",
        }
      );

      await fetchProviders();
    } catch (error) {
      console.error("Error approving provider:", error);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await fetch(
        `http://localhost:5000/api/admin/reject/${id}`,
        {
          method: "PUT",
        }
      );

      await fetchProviders();
    } catch (error) {
      console.error("Error rejecting provider:", error);
    }
  };

  const safeProviders = Array.isArray(providers)
    ? providers
    : [];

  const filteredProviders =
    filter === "all"
      ? safeProviders
      : safeProviders.filter(
          (provider) => provider.status === filter
        );

  const stats = {
    total: safeProviders.length,
    pending: safeProviders.filter(
      (p) => p.status === "pending"
    ).length,
    approved: safeProviders.filter(
      (p) => p.status === "approved"
    ).length,
    rejected: safeProviders.filter(
      (p) => p.status === "rejected"
    ).length,
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex justify-between items-center mb-8">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <Shield className="h-8 w-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">
                Admin Dashboard
              </h1>
            </div>

            <p className="text-gray-600">
              Review and manage service provider applications
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
          >
            Home
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold">
                  {stats.total}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  Pending
                </p>
                <p className="text-2xl font-bold text-orange-600">
                  {stats.pending}
                </p>
              </div>
              <Clock className="h-8 w-8 text-orange-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  Approved
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.approved}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  Rejected
                </p>
                <p className="text-2xl font-bold text-red-600">
                  {stats.rejected}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-400" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">
            Filter Applications
          </h2>

          <div className="flex flex-wrap gap-2">
            {(
              ["all", "pending", "approved", "rejected"] as const
            ).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg capitalize ${
                  filter === status
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Providers */}
        <div className="space-y-4">
          {filteredProviders.map((provider) => (
            <div
              key={provider._id}
              className="bg-white rounded-lg shadow-md border p-6"
            >
              <div className="flex flex-col md:flex-row md:justify-between gap-4">

                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="text-xl font-bold">
                      {provider.name}
                    </h3>

                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        provider.status === "pending"
                          ? "bg-orange-100 text-orange-700"
                          : provider.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {provider.status}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500">
                        Category:
                      </span>
                      <span className="ml-2 font-semibold">
                        {provider.category}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-500">
                        Experience:
                      </span>
                      <span className="ml-2 font-semibold">
                        {provider.experience}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-500">
                        Location:
                      </span>
                      <span className="ml-2">
                        {provider.location}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-500">
                        Phone:
                      </span>
                      <span className="ml-2">
                        {provider.phone}
                      </span>
                    </div>

                    <div className="md:col-span-2">
                      <span className="text-gray-500">
                        Email:
                      </span>
                      <span className="ml-2">
                        {provider.email}
                      </span>
                    </div>
                  </div>
                </div>

                {provider.status === "pending" && (
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() =>
                        handleApprove(provider._id)
                      }
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="h-5 w-5" />
                      Approve
                    </button>

                    <button
                      onClick={() =>
                        handleReject(provider._id)
                      }
                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center justify-center gap-2"
                    >
                      <XCircle className="h-5 w-5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredProviders.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border py-12 text-center mt-6">
            <p className="text-gray-500">
              No providers found.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}