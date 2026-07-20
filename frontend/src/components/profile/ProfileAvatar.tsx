import { useRef } from "react";
import { Camera, Loader2 } from "lucide-react";

interface ProfileAvatarProps {
  name: string;
  photoUrl?: string;
  size?: number;
  editable?: boolean;
  uploading?: boolean;
  onPhotoSelected?: (file: File) => void;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function ProfileAvatar({
  name,
  photoUrl,
  size = 140,
  editable = false,
  uploading = false,
  onPhotoSelected,
}: ProfileAvatarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleCameraClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onPhotoSelected) {
      onPhotoSelected(file);
    }
    // reset so selecting the same file again still fires onChange
    e.target.value = "";
  };

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-white bg-blue-50 text-4xl font-bold text-blue-600 shadow-lg"
        style={{ width: size, height: size }}
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={`${name}'s profile photo`}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          getInitials(name || "U")
        )}
      </div>

      {editable && (
        <>
          <button
            type="button"
            onClick={handleCameraClick}
            disabled={uploading}
            aria-label="Change profile photo"
            className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow-md transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {uploading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Camera size={16} />
            )}
          </button>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </>
      )}
    </div>
  );
}
