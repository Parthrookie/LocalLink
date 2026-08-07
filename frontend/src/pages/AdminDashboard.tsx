import { useState, useEffect } from "react";
import { Shield, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import { showSuccess, showError } from "../utils/toast";
import { useLightboxContext } from "../components/lightbox/LightboxProvider";
import { toLightboxImages } from "../utils/lightbox";
import RejectReasonModal from "../components/RejectReasonModal";
import socket from "../socket";

interface ReviewHistoryItem {
  _id: string;
  action: "approved" | "rejected" | "resubmitted";
  reason: string;
  createdAt: string;
}

interface Provider {
  _id: string;
  name: string;
  category: string;
  location: string;
  phone: string;
  email: string;
  experience: string;
  status: "pending" | "approved" | "rejected";
  profilePhoto?: string;
  shopPhotos?: string[];
  skills?: string;
  description?: string;
  resubmissionCount: number;
  reviewHistory: ReviewHistoryItem[];
}

export function AdminDashboard() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [filter, setFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(
    null,
  );
  const [searchTerm, setSearchTerm] = useState("");
  const { openLightbox } = useLightboxContext();

  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  const [providerToReject, setProviderToReject] = useState<Provider | null>(
    null,
  );

  const [isRejecting, setIsRejecting] = useState(false);

  useEffect(() => {
    fetchProviders();

    socket.connect();

    socket.emit("register", {
      type: "Admin",
    });

    const handleProviderUpdate = () => {
      console.log("Provider status changed. Refreshing admin dashboard...");

      fetchProviders();
    };

    socket.on("provider_updated", handleProviderUpdate);

    return () => {
      socket.off("provider_updated", handleProviderUpdate);

      socket.disconnect();
    };
  }, []);

  const handleLogout = () => {
    window.location.href = "/";
  };

  const fetchProviders = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/admin/providers");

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

  const openRejectModal = (provider: Provider) => {
    setProviderToReject(provider);
    setIsRejectModalOpen(true);
  };

  const closeRejectModal = () => {
    if (isRejecting) return;

    setIsRejectModalOpen(false);
    setProviderToReject(null);
  };

  const handleApprove = async (id: string) => {
    try {
      await fetch(`http://localhost:5000/api/admin/approve/${id}`, {
        method: "PUT",
      });

      await fetchProviders();
      showSuccess("Provider approved successfully.");
    } catch (error) {
      console.error("Error approving provider:", error);
      showError("Failed to approve provider.");
    }
  };

  const handleReject = async (id: string, reason: string) => {
    try {
      setIsRejecting(true);

      const response = await fetch(
        `http://localhost:5000/api/admin/reject/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ reason }),
        },
      );

      const data = await response.json();

      console.log("Reject Response:", response.status, data);

      if (!response.ok) {
        throw new Error(data.message);
      }

      await fetchProviders();

      showSuccess("Provider rejected successfully.");

      closeRejectModal();
    } catch (error: any) {
      console.error("Reject Error:", error);
      showError(error.message || "Failed to reject provider.");
    } finally {
      setIsRejecting(false);
    }
  };

  const safeProviders = Array.isArray(providers) ? providers : [];

  const filteredProviders = safeProviders.filter((provider) => {
    const matchesStatus = filter === "all" || provider.status === filter;

    const search = searchTerm.toLowerCase();

    const matchesSearch =
      provider.name.toLowerCase().includes(search) ||
      provider.email.toLowerCase().includes(search) ||
      provider.phone.toLowerCase().includes(search) ||
      provider.category.toLowerCase().includes(search) ||
      provider.location.toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: safeProviders.length,
    pending: safeProviders.filter((p) => p.status === "pending").length,
    approved: safeProviders.filter((p) => p.status === "approved").length,
    rejected: safeProviders.filter((p) => p.status === "rejected").length,
  };
  const DEFAULT_PROFILE = "https://placehold.co/120x120?text=Profile";

  const DEFAULT_SHOP = "https://placehold.co/120x120?text=Shop";

  const handleOpenShopGallery = (
    photos: string[],
    startIndex: number,
    triggerElement: HTMLElement,
  ) => {
    openLightbox(
      toLightboxImages(photos, "Shop Photo"),
      startIndex,
      triggerElement,
    );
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
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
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
                <p className="text-sm text-gray-600">Approved</p>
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
                <p className="text-sm text-gray-600">Rejected</p>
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

          {/* Search */}
          <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
            <input
              type="text"
              placeholder="Search by name, email, phone, category or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(["all", "pending", "approved", "rejected"] as const).map(
              (status) => (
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
              ),
            )}
          </div>
        </div>

        <div className="flex justify-between items-center mb-4">
          <p className="text-gray-600">
            Showing{" "}
            <span className="font-semibold">{filteredProviders.length}</span> of{" "}
            <span className="font-semibold">{safeProviders.length}</span>{" "}
            providers
          </p>
        </div>

        {/* Providers */}
        <div className="space-y-4">
          {filteredProviders.map((provider) => (
            <div
              key={provider._id}
              className="bg-white rounded-lg shadow-md border p-6"
            >
              <div className="flex flex-col md:flex-row md:justify-between gap-6">
                <div className="flex gap-4 justify-center md:justify-start">
                  {/* Profile Photo */}
                  <div className="text-center">
                    <img
                      src={provider.profilePhoto || DEFAULT_PROFILE}
                      alt="Profile"
                      className="w-24 h-24 rounded-full object-cover border"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_PROFILE;
                      }}
                    />
                    <p className="text-xs text-gray-500 mt-1">Profile</p>
                  </div>

                  {/* Shop Gallery */}
                  <div className="mt-2 text-center">
                    <p className="text-xs text-gray-500">
                      📷 {(provider.shopPhotos ?? []).length} Shop{" "}
                      {(provider.shopPhotos ?? []).length === 1
                        ? "Photo"
                        : "Photos"}
                    </p>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="text-xl font-bold">{provider.name}</h3>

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
                    {provider.resubmissionCount > 0 && (
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                        🔁 Resubmission #{provider.resubmissionCount}
                      </span>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500">Category:</span>
                      <span className="ml-2 font-semibold">
                        {provider.category}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-500">Experience:</span>
                      <span className="ml-2 font-semibold">
                        {provider.experience}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-500">Location:</span>
                      <span className="ml-2">{provider.location}</span>
                    </div>

                    <div>
                      <span className="text-gray-500">Phone:</span>
                      <span className="ml-2">{provider.phone}</span>
                    </div>

                    <div className="md:col-span-2">
                      <span className="text-gray-500">Email:</span>
                      <span className="ml-2">{provider.email}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => setSelectedProvider(provider)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                  >
                    View Details
                  </button>
                  {provider.status === "pending" && (
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleApprove(provider._id)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="h-5 w-5" />
                        Approve
                      </button>

                      <button
                        onClick={() => openRejectModal(provider)}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center justify-center gap-2"
                      >
                        <XCircle className="h-5 w-5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProviders.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border py-12 text-center mt-6">
            <p className="text-gray-500">No providers found.</p>
          </div>
        )}
      </div>
      {/* MODAL */}

      {selectedProvider && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 relative">
            {/* Close Button */}
            <button
              onClick={() => setSelectedProvider(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-black text-2xl"
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold mb-6">Provider Details</h2>

            {/* Images */}
            <div className="flex gap-6 justify-center mb-6">
              <div className="text-center">
                <img
                  src={selectedProvider.profilePhoto || DEFAULT_PROFILE}
                  alt="Profile"
                  className="w-32 h-32 rounded-full object-cover border"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_PROFILE;
                  }}
                />
                <p className="mt-2 text-sm text-gray-500">Profile Photo</p>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2 text-center">
                  Shop Gallery
                </p>

                {(selectedProvider.shopPhotos ?? []).length > 0 ? (
                  <div
                    className="grid grid-cols-2 gap-3 cursor-pointer
transition-transform
duration-200
hover:scale-[1.02]
hover:shadow-lg
focus-visible:outline-none
focus-visible:ring-2
focus-visible:ring-blue-500
focus-visible:ring-offset-2"
                  >
                    {(selectedProvider.shopPhotos ?? []).map((photo, index) => (
                      <img
                        key={index}
                        src={photo}
                        alt={`Shop ${index + 1}`}
                        className="w-32 h-32 rounded-lg object-cover border"
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_SHOP;
                        }}
                        onClick={(e) => {
                          handleOpenShopGallery(
                            selectedProvider.shopPhotos ?? [],
                            index,
                            e.currentTarget,
                          );
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <img
                    src={DEFAULT_SHOP}
                    alt="No Shop Photos"
                    className="w-32 h-32 rounded-lg object-cover border"
                  />
                )}
              </div>
            </div>

            {/* Details */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <span className="font-semibold">Name:</span>
                <p>{selectedProvider.name}</p>
              </div>

              <div>
                <span className="font-semibold">Category:</span>
                <p>{selectedProvider.category}</p>
              </div>

              <div>
                <span className="font-semibold">Email:</span>
                <p>{selectedProvider.email}</p>
              </div>

              <div>
                <span className="font-semibold">Phone:</span>
                <p>{selectedProvider.phone}</p>
              </div>

              <div>
                <span className="font-semibold">Location:</span>
                <p>{selectedProvider.location}</p>
              </div>

              <div>
                <span className="font-semibold">Experience:</span>
                <p>{selectedProvider.experience}</p>
              </div>
              <div className="md:col-span-2">
                <span className="font-semibold">Skills:</span>
                <p className="mt-1 text-gray-700">
                  {selectedProvider.skills || "Not provided"}
                </p>
              </div>

              <div className="md:col-span-2">
                <span className="font-semibold">Description:</span>
                <p className="mt-1 text-gray-700">
                  {selectedProvider.description || "Not provided"}
                </p>
              </div>
              <div className="md:col-span-2">
                <span className="font-semibold">Status:</span>
                <p className="capitalize">{selectedProvider.status}</p>
              </div>
            </div>

            {/* Review History */}
            <div className="mt-8 border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Review History</h3>

              {selectedProvider.reviewHistory?.length ? (
                <div className="space-y-4">
                  {[...selectedProvider.reviewHistory].reverse().map((item) => (
                    <div
                      key={item._id}
                      className="rounded-lg border bg-gray-50 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-semibold ${
                            item.action === "approved"
                              ? "text-green-600"
                              : item.action === "rejected"
                                ? "text-red-600"
                                : "text-blue-600"
                          }`}
                        >
                          {item.action === "approved" && "🟢 Approved"}

                          {item.action === "rejected" && "🔴 Rejected"}

                          {item.action === "resubmitted" && "🔁 Resubmitted"}
                        </span>

                        <span className="text-sm text-gray-500">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>

                      {item.reason && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-700">
                            Reason
                          </p>

                          <p className="text-sm text-gray-600 mt-1">
                            {item.reason}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No review history available.</p>
              )}
            </div>

            {/* Action Buttons */}
            {selectedProvider.status === "pending" && (
              <div className="flex gap-3 mt-8 justify-end">
                <button
                  onClick={async () => {
                    await handleApprove(selectedProvider._id);
                    setSelectedProvider(null);
                  }}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  Approve
                </button>

                <button
                  onClick={() => {
                    openRejectModal(selectedProvider);
                    setSelectedProvider(null);
                  }}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      <RejectReasonModal
        isOpen={isRejectModalOpen}
        isSubmitting={isRejecting}
        onClose={closeRejectModal}
        onConfirm={(reason) => {
          if (!providerToReject) return;

          handleReject(providerToReject._id, reason);
        }}
      />
    </div>
  );
}
