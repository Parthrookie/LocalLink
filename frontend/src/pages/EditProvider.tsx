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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");

      const response = await fetch(
        `http://localhost:5000/api/providers/${providerId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userInfo.token}`,
          },
          body: JSON.stringify({
            location: formData.location,
            phone: formData.phone,
            experience: formData.experience,
            description: formData.description,
            skills: formData.skills
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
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
