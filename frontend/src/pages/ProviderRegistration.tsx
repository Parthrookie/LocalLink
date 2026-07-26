import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, CheckCircle } from "lucide-react";
import { showSuccess, showError, showWarning } from "../utils/toast";
import { useLightboxContext } from "../components/lightbox/LightboxProvider";
import { toLightboxImages } from "../utils/lightbox";

export function ProviderRegistration() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    serviceCategory: "",
    location: "",
    phone: "",
    email: "",
    // 🔧 NEW: password fields — providers now create a standalone account
    // with their own credentials, same as the User signup flow.
    password: "",
    confirmPassword: "",
    experience: "",
    skills: "",
    description: "",
  });

  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [shopPhotos, setShopPhotos] = useState<File[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [shopPreviews, setShopPreviews] = useState<string[]>([]);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [loadingOtp, setLoadingOtp] = useState(false);
  const { openLightbox } = useLightboxContext();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!emailVerified) {
      showWarning("Please verify your email first.");
      return;
    }

    // 🔧 NEW: password validation, same pattern as the User signup page
    if (formData.password.length < 6) {
      showWarning("Password must be at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      showWarning("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const providerData = new FormData();

      providerData.append("name", formData.name);
      providerData.append("category", formData.serviceCategory);
      providerData.append("location", formData.location);
      providerData.append("phone", formData.phone);
      providerData.append("email", formData.email);
      providerData.append("password", formData.password);
      providerData.append("experience", formData.experience);

      providerData.append(
        "skills",
        JSON.stringify(
          formData.skills
            .split(",")
            .map((skill) => skill.trim())
            .filter((skill) => skill.length > 0)
            .map(
              (skill) =>
                skill.charAt(0).toUpperCase() + skill.slice(1).toLowerCase(),
            ),
        ),
      );

      providerData.append("description", formData.description);

      if (profilePhoto) {
        providerData.append("profilePhoto", profilePhoto);
      }

      if (shopPhotos.length > 0) {
        shopPhotos.forEach((photo) => {
          providerData.append("shopPhotos", photo);
        });
      }

      // 🔧 CHANGED: this is now a public signup endpoint (no Authorization
      // header needed — there's no existing User account to authenticate as).
      // The response includes a fresh provider token, which we store separately
      // from the customer's userToken.
      const response = await fetch("http://localhost:5000/api/providers/signup", {
        method: "POST",
        body: providerData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to register provider.");
      }

      // 🔧 NEW: store the provider's own token/info, separate from userToken.
      localStorage.setItem("providerToken", data.token);
      localStorage.setItem("providerInfo", JSON.stringify(data.provider));

      setSubmitted(true);
    } catch (error: any) {
      console.error("Error:", error);
      showError(error.message || "Failed to register provider. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      serviceCategory: "",
      location: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
      experience: "",
      skills: "",
      description: "",
    });
    setSubmitted(false);
  };

  const sendOtp = async () => {
    if (!formData.email) {
      showWarning("Please enter your email first.");
      return;
    }

    try {
      setLoadingOtp(true);

      const response = await fetch("http://localhost:5000/api/otp/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setOtpSent(true);
        showSuccess("OTP sent! Please check your email.");
      } else {
        showError(data.message);
      }
    } catch (error) {
      console.error(error);
      showError("Failed to send OTP.");
    } finally {
      setLoadingOtp(false);
    }
  };

  const verifyOtp = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/otp/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          otp,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setEmailVerified(true);
        showSuccess("Email verified successfully.");
      } else {
        showError(data.message);
      }
    } catch (error) {
      console.error(error);
      showError("OTP verification failed.");
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="bg-green-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Registration Submitted!
            </h2>
            <p className="text-gray-600 mb-6">
              Thank you for registering as a service provider. Your application
              is now pending admin approval. You're logged in, but you'll need
              approval before your profile is visible to customers.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate("/provider-requests")}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Go to Provider Dashboard
              </button>
              <button
                onClick={handleReset}
                className="text-gray-600 px-6 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Submit Another Registration
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleOpenShopGallery = (
    startIndex: number,
    triggerElement: HTMLElement,
  ) => {
    openLightbox(
      toLightboxImages(shopPreviews, "Shop Preview"),
      startIndex,
      triggerElement,
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
          <div className="bg-blue-600 px-6 py-4 flex items-center space-x-3">
            <UserPlus className="h-6 w-6 text-white" />
            <h1 className="text-2xl font-bold text-white">
              Service Provider Registration
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Full Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label
                htmlFor="serviceCategory"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Service Category *
              </label>
              <select
                id="serviceCategory"
                name="serviceCategory"
                required
                value={formData.serviceCategory}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="">Select a category</option>
                <option value="Plumber">Plumber</option>
                <option value="Electrician">Electrician</option>
                <option value="Carpenter">Carpenter</option>
                <option value="Painter">Painter</option>
                <option value="Cleaner">Cleaner</option>
                <option value="Technician">Technician</option>
                <option value="Home Tutor">Home Tutor</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="location"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Location / Service Area *
              </label>
              <input
                type="text"
                id="location"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="e.g., Downtown, Main Street"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Contact Number *
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="+1 234-567-8900"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address *
              </label>

              <div className="flex gap-2">
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="your.email@example.com"
                  disabled={emailVerified}
                />

                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={loadingOtp || emailVerified}
                  className="bg-blue-600 text-white px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loadingOtp
                    ? "Sending..."
                    : emailVerified
                      ? "Verified"
                      : "Send OTP"}
                </button>
              </div>
            </div>
            {otpSent && !emailVerified && (
              <div>
                <label
                  htmlFor="otp"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Enter OTP
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                  />

                  <button
                    type="button"
                    onClick={verifyOtp}
                    className="bg-green-600 text-white px-4 rounded-lg hover:bg-green-700"
                  >
                    Verify
                  </button>
                </div>
              </div>
            )}

            {/* 🔧 NEW: password fields, only meaningful once email is verified
                (matches the flow: verify identity first, then set credentials) */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password *
              </label>
              <input
                type="password"
                id="password"
                name="password"
                required
                minLength={6}
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="At least 6 characters"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Confirm Password *
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Re-enter your password"
              />
            </div>

            <label
              htmlFor="profilePhoto"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Profile Photo
            </label>

            <input
              type="file"
              id="profilePhoto"
              name="profilePhoto"
              accept="image/*"
              onChange={(e) => setProfilePhoto(e.target.files?.[0] || null)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />

            <label
              htmlFor="shopPhotos"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Shop Photo
            </label>

            <input
              id="shopPhotos"
              type="file"
              name="shopPhotos"
              accept="image/*"
              multiple
              onChange={(e) => {
                const files = Array.from(e.target.files || []);

                if (files.length > 5) {
                  alert("Maximum 5 shop images allowed.");
                  return;
                }

                setShopPhotos(files);

                const previews = files.map((file) => URL.createObjectURL(file));

                setShopPreviews(previews);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
            {shopPreviews.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                {shopPreviews.map((preview, index) => (
                  <img
                    key={index}
                    src={preview}
                    alt={`Shop Preview ${index + 1}`}
                    onClick={(e) => {
                      handleOpenShopGallery(index, e.currentTarget);
                    }}
                    className="w-full h-32 object-cover rounded-lg border cursor-pointer transition-transform duration-200 hover:scale-[1.02] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  />
                ))}
              </div>
            )}
            <div>
              <label
                htmlFor="experience"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Years of Experience *
              </label>
              <input
                type="text"
                id="experience"
                name="experience"
                required
                value={formData.experience}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="e.g., 5 years"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Skills / Services
              </label>

              <input
                type="text"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="Service 1,Service 2,Service 3 "
                className="w-full border rounded-lg p-3"
              />

              <p className="text-sm text-gray-500 mt-1">
                Separate multiple skills with commas.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                About Yourself
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Tell customers about your experience, skills, and services..."
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={!emailVerified || isSubmitting}
                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                {isSubmitting && (
                  <svg
                    className="h-5 w-5 animate-spin"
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

                {isSubmitting ? "Submitting..." : "Submit Registration"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}