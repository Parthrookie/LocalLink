import { useEffect, useRef, useState } from "react";
import { X, Camera } from "lucide-react";
import Transition from "../ui/transition/Transition";
import { showSuccess, showError } from "../../utils/toast";
import type { User, Provider } from "../../types/profile";
import { useAuth } from "../../Context/AuthContext";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  provider: Provider | null;
  onSaved: (updatedUser: User, updatedProvider: Provider | null) => void;
}

interface FormState {
  name: string;
  email: string;
  phone: string;
  bio: string;
  address: string;
  location: string;
  businessName: string;
  businessDescription: string;
  businessAddress: string;
  businessHours: string;
  services: string;
  category: string;
}

const API_BASE = "http://localhost:5000/api";



export default function EditProfileModal({
  isOpen,
  onClose,
  user,
  provider,
  onSaved,
}: EditProfileModalProps) {
   const { token, updateUser } = useAuth();
  const isProvider = Boolean(provider);

  const buildInitialState = (): FormState => ({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    bio: user.bio || "",
    address: user.address || "",
    location: user.location || "",
    businessName: provider?.name || "",
    businessDescription: provider?.description || "",
    businessAddress: provider?.location || "",
    businessHours: provider?.businessHours || "",
    services: provider?.skills?.join(", ") || "",
    category: provider?.category || "",
  });

  const [form, setForm] = useState<FormState>(buildInitialState());
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialState());
      setAvatarFile(null);
      setAvatarPreview("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, user, provider]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, isSubmitting, onClose]);

  const updateField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      

      // 1) Personal / account fields — shared by Customers and Providers.
      const userForm = new FormData();
      userForm.append("name", form.name);
      userForm.append("email", form.email);
      userForm.append("phone", form.phone);
      userForm.append("bio", form.bio);
      userForm.append("address", form.address);
      userForm.append("location", form.location);

      if (avatarFile) {
        userForm.append("avatar", avatarFile);
      }

      const userResponse = await fetch(`${API_BASE}/users/profile`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: userForm,
      });

      const userData = await userResponse.json();

      if (!userResponse.ok) {
        throw new Error(userData.message || "Failed to update profile");
      }

      let updatedProvider: Provider | null = provider;

      // 2) Business fields — Providers only, reuses the existing provider update API.
      if (isProvider && provider) {
        const providerForm = new FormData();
        providerForm.append("name", form.businessName);
        providerForm.append("description", form.businessDescription);
        providerForm.append("location", form.businessAddress);
        providerForm.append("businessHours", form.businessHours);
        providerForm.append("category", form.category);

        form.services
          .split(",")
          .map((service) => service.trim())
          .filter(Boolean)
          .forEach((service) => providerForm.append("skills[]", service));

        const providerResponse = await fetch(
          `${API_BASE}/providers/${provider._id}`,
          {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` },
            body: providerForm,
          },
        );

        const providerData = await providerResponse.json();

        if (!providerResponse.ok) {
          throw new Error(
            providerData.message || "Failed to update business details",
          );
        }

        updatedProvider = providerData;
      }

      showSuccess("Profile updated successfully");
      onSaved(userData, updatedProvider);
      onClose();
    } catch (error: any) {
      showError(error.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30";
  const labelClass = "mb-1.5 block text-xs font-semibold text-gray-600";

  return (
    <Transition show={isOpen}>
      <div
        className="fixed inset-0 bg-black/50"
        onClick={!isSubmitting ? onClose : undefined}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
          <h2 id="edit-profile-title" className="text-lg font-bold text-gray-900">
            Edit Profile
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5">
          {/* Avatar */}
          <div className="mb-5 flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-gray-100 bg-blue-50 text-xl font-bold text-blue-600">
                {avatarPreview || user.avatar ? (
                  <img
                    src={avatarPreview || user.avatar}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (user.name || "U")
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase())
                    .join("")
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Change profile photo"
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow hover:bg-blue-700"
              >
                <Camera size={13} />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                Profile Photo
              </p>
              <p className="text-xs text-gray-500">
                Tap the camera icon to upload a new photo.
              </p>
            </div>
          </div>

          {/* Shared personal fields */}
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="e.g. +1 555 123 4567"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => updateField("bio", e.target.value)}
                placeholder="A short line about yourself"
                rows={2}
                className={inputClass}
              />
            </div>

            {!isProvider && (
              <>
                <div>
                  <label className={labelClass}>Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder="Street address"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => updateField("location", e.target.value)}
                    placeholder="City, State, Country"
                    className={inputClass}
                  />
                </div>
              </>
            )}
          </div>

          {isProvider && (
            <>
              <div className="mt-6 mb-3 flex items-center gap-2">
                <span className="h-px flex-1 bg-gray-100" />
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Business Details
                </span>
                <span className="h-px flex-1 bg-gray-100" />
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => updateField("location", e.target.value)}
                    placeholder="City, State, Country"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Business Name</label>
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) =>
                      updateField("businessName", e.target.value)
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Business Description</label>
                  <textarea
                    value={form.businessDescription}
                    onChange={(e) =>
                      updateField("businessDescription", e.target.value)
                    }
                    rows={3}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Business Address</label>
                  <input
                    type="text"
                    value={form.businessAddress}
                    onChange={(e) =>
                      updateField("businessAddress", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Business Hours</label>
                  <input
                    type="text"
                    value={form.businessHours}
                    onChange={(e) =>
                      updateField("businessHours", e.target.value)
                    }
                    placeholder="e.g. Mon-Sat, 9:00 AM - 6:00 PM"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Services</label>
                  <input
                    type="text"
                    value={form.services}
                    onChange={(e) => updateField("services", e.target.value)}
                    placeholder="Comma separated, e.g. Wiring, Repairs, Installation"
                    className={inputClass}
                  />
                </div>
              </div>
            </>
          )}

          <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isSubmitting && (
                <svg
                  className="h-4 w-4 animate-spin"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
              )}
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </Transition>
  );
}
