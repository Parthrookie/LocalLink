import { useEffect, useRef, useState } from "react";
import { X, Camera } from "lucide-react";
import { showSuccess, showError } from "../../utils/toast";
import type {AuthProvider } from "../../Context/AuthContext";
import { useAuth } from "../../Context/AuthContext";
interface ProviderProfile {
  _id: string;
  name: string;
  email: string;
  phone: string;
  category: string;
  location: string;
  experience: string;
  skills?: string[];
  description?: string;
  profilePhoto?: string;
  shopPhotos?: string[];
}

interface EditProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: AuthProvider;
  onSaved: (updated: ProviderProfile) => void;
}

const API_URL = "http://localhost:5000/api";

const CATEGORIES = [
  "Plumber",
  "Electrician",
  "Carpenter",
  "Painter",
  "Cleaner",
  "Technician",
  "Home Tutor",
];

export default function EditProviderModal({
  isOpen,
  onClose,
  provider,
  onSaved,
}: EditProviderModalProps) {
  const [name, setName] = useState(provider.name);
 const [category, setCategory] = useState(provider.category ?? "");
const [phone, setPhone] = useState(provider.phone ?? "");
const [location, setLocation] = useState(provider.location ?? "");
const [experience, setExperience] = useState(provider.experience ?? "");
  const [skills, setSkills] = useState((provider.skills || []).join(", "));
  const [description, setDescription] = useState(provider.description || "");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | undefined>(provider.profilePhoto);

const [existingShopPhotos, setExistingShopPhotos] = useState<string[]>(
  provider.shopPhotos || []
);

const [newShopPhotoFiles, setNewShopPhotoFiles] = useState<File[]>([]);

const [newShopPhotoPreviews, setNewShopPhotoPreviews] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const removeExistingPhoto = (index: number) => {
  setExistingShopPhotos((prev) => prev.filter((_, i) => i !== index));
};

const removeNewPhoto = (index: number) => {
  setNewShopPhotoFiles((prev) => prev.filter((_, i) => i !== index));
  setNewShopPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
};

  // Reset form fields whenever the modal is (re)opened for a fresh provider
  useEffect(() => {

     console.log("Provider received by modal:", provider);
    console.log("Provider shopPhotos:", provider.shopPhotos);


    if (isOpen) {
      setName(provider.name);
     setCategory(provider.category ?? "");
setPhone(provider.phone ?? "");
setLocation(provider.location ?? "");
setExperience(provider.experience ?? "");
      setSkills((provider.skills || []).join(", "));
      setDescription(provider.description || "");
      setPhotoFile(null);
      setPhotoPreview(provider.profilePhoto);
      setExistingShopPhotos(provider.shopPhotos || []);
setNewShopPhotoFiles([]);
setNewShopPhotoPreviews([]);
      
    }
  }, [isOpen, provider]);

  if (!isOpen) return null;

 const { providerToken } = useAuth();

  const handlePhotoClick = () => fileInputRef.current?.click();

  const handlePhotoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      console.log("Saving existingShopPhotos:", existingShopPhotos);
      console.log("Saving newShopPhotoFiles:", newShopPhotoFiles);
      const form = new FormData();
      form.append("name", name);
      form.append("category", category || "");
form.append("phone", phone || "");
form.append("location", location || "");
form.append("experience", experience || "");
      form.append("description", description);



      form.append(
        "skills",
        JSON.stringify(
          skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      );

      if (photoFile) {
        form.append("profilePhoto", photoFile);
      }
     newShopPhotoFiles.forEach((photo) => {
  form.append("shopPhotos", photo);
});
form.append(
  "existingShopPhotos",
  JSON.stringify(existingShopPhotos)
);

      const response = await fetch(`${API_URL}/providers/${provider._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${providerToken}`,
        },
        body: form,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile");
      }

      onSaved(data);
      showSuccess("Profile updated successfully");

      console.log("Saving existingShopPhotos:", existingShopPhotos);
console.log("Saving newShopPhotoFiles:", newShopPhotoFiles);
      onClose();

      
    } catch (error: any) {
      showError(error.message || "Failed to update profile");
    } finally {

      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={!isSaving ? onClose : undefined}
      />

      <div className="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Edit Profile</h2>
          <button
            onClick={!isSaving ? onClose : undefined}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-6 py-6 space-y-5">
          {/* Profile Photo */}
          <div className="flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden">
                {photoPreview ? (
                  <img src={photoPreview} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-lg font-bold text-blue-600">
                    {name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handlePhotoClick}
                className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-1.5 shadow-md hover:bg-blue-700"
              >
                <Camera size={12} className="text-white" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelected}
                className="hidden"
              />
            </div>
            <div>
              <div className="font-semibold text-gray-900">Profile Photo</div>
              <div className="text-sm text-gray-500">Tap the camera icon to upload a new photo.</div>
            </div>
          </div>

          <div>
 

  {newShopPhotoPreviews.length > 0 && (
    <div className="grid grid-cols-3 gap-3 mt-3">
      {newShopPhotoPreviews.map((photo, index) => (
        <img
          key={index}
          src={photo}
          alt={`Shop ${index + 1}`}
          className="w-full h-24 rounded-lg object-cover border"
        />
      ))}
    </div>
  )}
</div>
<div>
  <label className="block text-sm font-semibold text-gray-700 mb-2">
    Shop Gallery
  </label>

  <input
    type="file"
    accept="image/*"
    multiple
    onChange={(e) => {
      const files = Array.from(e.target.files || []);

      if (files.length === 0) return;

      if (existingShopPhotos.length + newShopPhotoFiles.length + files.length > 5) {
        showError("Maximum 5 shop photos allowed.");
        return;
      }

      setNewShopPhotoFiles((prev) => [...prev, ...files]);

      setNewShopPhotoPreviews((prev) => [
        ...prev,
        ...files.map((file) => URL.createObjectURL(file)),
      ]);
    }}
    className="w-full border border-gray-300 rounded-lg px-3 py-2"
  />




  {/* Existing Photos */}
  {existingShopPhotos.length > 0 && (
    <>
      <p className="text-sm font-semibold mt-4 mb-2">
        Current Photos
      </p>

      <div className="grid grid-cols-3 gap-3">
        {existingShopPhotos.map((photo, index) => (
          <div key={index} className="relative">
            <img
              src={photo}
              alt={`Shop ${index + 1}`}
              className="w-full h-24 object-cover rounded-lg border"
            />

            <button
              type="button"
              onClick={() => removeExistingPhoto(index)}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white hover:bg-red-700"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </>
  )}



  {/* New Photos */}
  {newShopPhotoPreviews.length > 0 && (
    <>
      <p className="text-sm font-semibold mt-5 mb-2">
        New Photos
      </p>

      <div className="grid grid-cols-3 gap-3">
        {newShopPhotoPreviews.map((photo, index) => (
          <div key={index} className="relative">
            <img
              src={photo}
              alt={`Preview ${index + 1}`}
              className="w-full h-24 object-cover rounded-lg border border-blue-400"
            />

            <button
              type="button"
              onClick={() => removeNewPhoto(index)}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white hover:bg-red-700"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </>
  )}
</div>





          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Service Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +1 555 123 4567"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Location / Service Area</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, State, Country"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Years of Experience</label>
            <input
              type="text"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="e.g. 5 years"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Skills / Services</label>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Service 1, Service 2, Service 3"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">Separate multiple skills with commas.</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">About</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="A short line about your services"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
            />
          </div>
        </div>

        

        <div className="flex justify-end gap-3 px-6 py-5 border-t border-gray-100">
          <button
            onClick={!isSaving ? onClose : undefined}
            disabled={isSaving}
            className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}