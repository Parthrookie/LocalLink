import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { providerStyles } from "../../styles/providerStyles";
import { useAuth } from "../../Context/AuthContext";
import { showWarning } from "../../utils/toast";

interface Props {
  providerId: string;
  variant?: "default" | "icon";
}

export default function FavoriteButton({ providerId, variant = "default" }: Props) {
  const [isFavorite, setIsFavorite] = useState(false);
  const { token } = useAuth();


 useEffect(() => {
  if (!token){
    showWarning("Please login to save providers.");
    return;} 

  const checkFavorite = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/favorites/my-favorites",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const favorites = await response.json();

      const saved = favorites.some(
        (favorite: any) => favorite.provider._id === providerId
      );

      setIsFavorite(saved);
    } catch (error) {
      console.error(error);
    }
  };

  checkFavorite();
}, [providerId, token]);
  const handleFavorite = async () => {
    try {
      if (!token) {
  return;
}

      if (isFavorite) {
        const response = await fetch(
          `http://localhost:5000/api/favorites/${providerId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (response.ok) {
          setIsFavorite(false);
        }

        return;
      }

      const response = await fetch("http://localhost:5000/api/favorites", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          providerId,
        }),
      });

      if (response.ok) {
        setIsFavorite(true);
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (variant === "icon") {
    return (
      <button
        onClick={handleFavorite}
        aria-label={isFavorite ? "Remove from favorites" : "Save Provider"}
        className={providerStyles.favoriteButtonFloating}
      >
        <Heart
          size={20}
          className="text-blue-600"
          fill={isFavorite ? "currentColor" : "none"}
        />
      </button>
    );
  }

  return (
    <button
      onClick={handleFavorite}
      className={
        isFavorite
          ? providerStyles.favoriteButtonActive
          : providerStyles.favoriteButton
      }
    >
      <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />

      {isFavorite ? "Saved" : "Save Provider"}
    </button>
  );
}
