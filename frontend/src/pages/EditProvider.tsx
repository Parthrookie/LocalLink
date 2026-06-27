import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
export default function EditProvider() {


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
  const [shopPhoto, setShopPhoto] = useState<File | null>(null);

  const [currentProfilePhoto, setCurrentProfilePhoto] = useState("");
  const [currentShopPhoto, setCurrentShopPhoto] = useState("");

  const [profilePreview, setProfilePreview] = useState("");
  const [shopPreview, setShopPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [providerId, setProviderId] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    const fetchProvider = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");

        const response = await fetch(
          "http://localhost:5000/api/providers/my-provider",
          {
            headers: {
              Authorization: `Bearer ${userInfo.token}`,
            },
          },
        );

        const data = await response.json();

        setProviderId(data._id);
        setCurrentProfilePhoto(data.profilePhoto || "");
        setCurrentShopPhoto(data.shopPhoto || "");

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
  }, []);

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();

  //   try {
  //     const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");

  //     const response = await fetch(
  //       `http://localhost:5000/api/providers/${providerId}`,
  //       {
  //         method: "PUT",
  //         headers: {
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${userInfo.token}`,
  //         },
  //         body: JSON.stringify({
  //           location: formData.location,
  //           phone: formData.phone,
  //           experience: formData.experience,
  //           description: formData.description,
  //           skills: formData.skills
  //             .split(",")
  //             .map((skill) => skill.trim())
  //             .filter(Boolean),
  //         }),
  //       },
  //     );

  //     const data = await response.json();

  //     if (!response.ok) {
  //       throw new Error(data.message || "Update failed");
  //     }

  //     alert("Provider updated successfully");
  //     navigate("/profile");
  //   } catch (error: any) {
  //     alert(error.message);
  //   }
  // };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");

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

      if (shopPhoto) {
        form.append("shopPhoto", shopPhoto);
      }

      const response = await fetch(
        `http://localhost:5000/api/providers/${providerId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
          body: form,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      alert("Provider updated successfully");

      navigate("/profile");
    } catch (error: any) {
      alert(error.message);
    }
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
                (currentProfilePhoto
                  ? `http://localhost:5000/uploads/providers/${currentProfilePhoto}`
                  : "https://placehold.co/200x200?text=Profile")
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
            <label htmlFor="shopPhoto" className="block font-medium mb-2">
              Shop Photo
            </label>

            <img
              src={
                shopPreview ||
                (currentShopPhoto
                  ? `http://localhost:5000/uploads/providers/${currentShopPhoto}`
                  : "https://placehold.co/300x200?text=Shop")
              }
              alt={`${formData.name} Shop Photo`}
              className="w-full h-40 rounded-lg object-cover border mb-3"
              onError={(e) => {
                e.currentTarget.src = "https://placehold.co/300x200?text=Shop";
              }}
            />

            <input
              id="shopPhoto"
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  setShopPhoto(e.target.files[0]);
                  setShopPreview(URL.createObjectURL(e.target.files[0]));
                }
              }}
            />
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
          className="bg-blue-600 text-white px-6 py-3 rounded"
        >
          Update Provider
        </button>
      </form>
    </div>
  );
}
