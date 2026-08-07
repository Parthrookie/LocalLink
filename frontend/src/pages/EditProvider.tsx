import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { showSuccess, showError,  } from "../utils/toast";
import { useLightboxContext } from "../components/lightbox/LightboxProvider";
import { toLightboxImages } from "../utils/lightbox";
import { useAuth } from "../Context/AuthContext";

export default function EditProvider() {
  const { providerToken } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    location: "",
    phone: "",
    email: "",
    experience: "",
    description: "",
    skills: "",
  });

  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [shopPhotos, setShopPhotos] = useState<File[]>([]);
  const [currentProfilePhoto, setCurrentProfilePhoto] = useState("");
  const [currentShopPhotos, setCurrentShopPhotos] = useState<string[]>([]);
  const [profilePreview, setProfilePreview] = useState("");
  const [shopPreviews, setShopPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [providerId, setProviderId] = useState("");
  const navigate = useNavigate();
  const { openLightbox } = useLightboxContext();
  const [isSubmitting, setIsSubmitting] = useState(false);
  


  useEffect(() => {

      if (!providerToken) {
    navigate("/provider-login");
    return;
  }

    const fetchProvider = async () => {
      try {
       

        const response = await fetch(
          "http://localhost:5000/api/providers/my-provider",
          {
            headers: {
              Authorization: `Bearer ${providerToken}`,
            },
          },
        );

        const data = await response.json();

        setProviderId(data._id);
        setCurrentProfilePhoto(data.profilePhoto || "");
        setCurrentShopPhotos(data.shopPhotos || []);

        setFormData({
          name: data.name || "",
          category: data.category || "",
          location: data.location || "",
          phone: data.phone || "",
          email: data.email || "",
          experience: data.experience || "",
          description: data.description || "",
          skills: data.skills?.join(", ") || "",
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProvider();
  }, [providerToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsSubmitting(true);

    try {
      

      const form = new FormData();

      form.append("location", formData.location);
      form.append("phone", formData.phone);
      form.append("experience", formData.experience);
      form.append("description", formData.description);

      formData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean)
        .forEach((skill) => form.append("skills[]", skill));

      if (profilePhoto) {
        form.append("profilePhoto", profilePhoto);
      }

      if (shopPhotos.length > 0) {
        shopPhotos.forEach((photo) => {
          form.append("shopPhotos", photo);
        });
      }

      const response = await fetch(
        `http://localhost:5000/api/providers/${providerId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${providerToken}`,
          },
          body: form,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      showSuccess("Provider updated successfully");

      // navigate("/profile");
      navigate("/provider-requests");
    } catch (error: any) {
      showError(error.message);
    }finally {
  setIsSubmitting(false);
}
  };

  const handleOpenCurrentShopGallery = (
  startIndex: number,
  triggerElement: HTMLElement,
) => {
  openLightbox(
    toLightboxImages(currentShopPhotos, "Shop Photo"),
    startIndex,
    triggerElement,
  );
};

const handleOpenPreviewGallery = (
  startIndex: number,
  triggerElement: HTMLElement,
) => {
  openLightbox(
    toLightboxImages(shopPreviews, "Shop Preview"),
    startIndex,
    triggerElement,
  );
};

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Edit Provider Profile</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Name"
          value={formData.name}
          className="w-full border p-3 rounded"
          readOnly
        />

        <input
          type="text"
          placeholder="Category"
          value={formData.category}
          className="w-full border p-3 rounded"
          readOnly
        />
        <p className="text-sm text-gray-500">
          Category cannot be changed after registration.
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="profilePhoto" className="block font-medium mb-2">
              Profile Photo
            </label>

            <img
              src={
                profilePreview ||
                currentProfilePhoto ||
                "https://placehold.co/200x200?text=Profile"
              }
              alt={`${formData.name} Profile Photo`}
              className="w-40 h-40 rounded-full object-cover border mb-3"
              onError={(e) => {
                e.currentTarget.src =
                  "https://placehold.co/200x200?text=Profile";
              }}
            />

            <input
              id="profilePhoto"
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  setProfilePhoto(e.target.files[0]);
                  setProfilePreview(URL.createObjectURL(e.target.files[0]));
                }
              }}
            />
          </div>

          <div>
            <label htmlFor="shopPhotos" className="block font-medium mb-2">
              Shop Gallery
            </label>

            {/* Existing Shop Gallery */}
            {currentShopPhotos.length > 0 && (
              <>
                <p className="text-sm font-medium mb-2">Current Shop Photos</p>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                  {currentShopPhotos.map((photo, index) => (
                    <img
                      key={index}
                      src={photo}
                      alt={`Shop ${index + 1}`}
                      onClick={(e) => {
                        handleOpenCurrentShopGallery(index, e.currentTarget);
                      }}
                      className="w-full h-32 object-cover rounded-lg border cursor-pointer transition-transform duration-200 hover:scale-[1.02] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://placehold.co/300x200?text=Shop";
                      }}
                    />
                  ))}
                </div>
              </>
            )}

            <input
              id="shopPhotos"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                const files = Array.from(e.target.files || []);

                if (files.length > 5) {
                  alert("Maximum 5 shop images allowed.");
                  return;
                }

                setShopPhotos(files);

                setShopPreviews(files.map((file) => URL.createObjectURL(file)));
              }}
            />

            {/* Preview newly selected images */}
            {shopPreviews.length > 0 && (
              <>
                <p className="text-sm font-medium mt-4 mb-2">
                  New Photos Preview
                </p>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {shopPreviews.map((preview, index) => (
                    <img
                      key={index}
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border border-blue-400 cursor-pointer transition-transform duration-200 hover:scale-[1.02] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      onClick={(e) => {
  handleOpenPreviewGallery(index, e.currentTarget);
}}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <input
          type="text"
          placeholder="Location"
          value={formData.location}
          className="w-full border p-3 rounded"
          onChange={(e) =>
            setFormData({
              ...formData,
              location: e.target.value,
            })
          }
        />

        <input
          type="text"
          placeholder="Phone"
          value={formData.phone}
          className="w-full border p-3 rounded"
          onChange={(e) =>
            setFormData({
              ...formData,
              phone: e.target.value,
            })
          }
        />

        <input
          type="email"
          placeholder="Email"
          value={formData.email}
          className="w-full border p-3 rounded"
          readOnly
        />

        <input
          type="text"
          placeholder="Experience"
          value={formData.experience}
          className="w-full border p-3 rounded"
          onChange={(e) =>
            setFormData({
              ...formData,
              experience: e.target.value,
            })
          }
        />

        <textarea
          placeholder="Description"
          value={formData.description}
          className="w-full border p-3 rounded"
          rows={4}
          onChange={(e) =>
            setFormData({
              ...formData,
              description: e.target.value,
            })
          }
        />

        <input
          type="text"
          placeholder="Skills (comma separated)"
          value={formData.skills}
          className="w-full border p-3 rounded"
          onChange={(e) =>
            setFormData({
              ...formData,
              skills: e.target.value,
            })
          }
        />

        <button
  type="submit"
  disabled={isSubmitting}
  className="bg-blue-600 text-white px-6 py-3 rounded disabled:bg-gray-400 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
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

  {isSubmitting ? "Saving..." : "Update Provider"}
</button>
      </form>
    </div>
  );
}
