import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Favorite } from "../types/favorite";

export default function MyFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const token = localStorage.getItem("userToken");

        const response = await fetch(
          "http://localhost:5000/api/favorites/my-favorites",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        setFavorites(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-10">
        Loading favorites...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        My Favorites
      </h1>

      {favorites.length === 0 ? (
        <p>No saved providers yet.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((favorite) => (
            <Link
              key={favorite._id}
              to={`/providers/${favorite.provider._id}`}
            >
              <div className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition">
                <h2 className="font-semibold text-lg">
                  {favorite.provider.name}
                </h2>

                <p className="text-gray-600">
                  {favorite.provider.category}
                </p>

                <p className="text-sm text-gray-500 mt-2">
                  {favorite.provider.location}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}