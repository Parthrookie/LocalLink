import { useEffect, useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Wrench,
  Hammer,
  Cable,
  PaintBucket,
  Droplet,
  Lightbulb,
  GraduationCap,
} from "lucide-react";
import { Link } from "react-router-dom";

interface ServiceProvider {
  _id: string;
  name: string;
  category: string;
  location: string;
  phone: string;
  email: string;
  experience: string;
}

const categoryIcons: Record<string, any> = {
  Plumber: Wrench,
  Electrician: Cable,
  Carpenter: Hammer,
  Painter: PaintBucket,
  Cleaner: Droplet,
  Technician: Lightbulb,
  "Home Tutor": GraduationCap,
};

const categoryColors: Record<string, string> = {
  Plumber: "bg-blue-100 text-blue-700",
  Electrician: "bg-yellow-100 text-yellow-700",
  Carpenter: "bg-amber-100 text-amber-700",
  Painter: "bg-purple-100 text-purple-700",
  Cleaner: "bg-cyan-100 text-cyan-700",
  Technician: "bg-orange-100 text-orange-700",
  "Home Tutor": "bg-green-100 text-green-700",
};

export function ServiceListing() {
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState("");
  const [search, setSearch] = useState("");


  //Old Method for fetching providers
  // useEffect(() => {
  //   fetch("http://localhost:5000/api/providers")
  //     .then((res) => res.json())
  //     .then((data) => {
  //       setProviders(data);
  //       setLoading(false);
  //     })
  //     .catch((error) => {
  //       console.error("Error fetching providers:", error);
  //       setLoading(false);
  //     });
  // }, []);

  useEffect(() => {
  fetchProviders();
}, [selectedCategory, location, search]);

const fetchProviders = async () => {
  try {
    const response = await fetch(
      `http://localhost:5000/api/providers?category=${selectedCategory}&location=${location}&search=${search}`
    );

    const data = await response.json();

    setProviders(data);
  } catch (error) {
    console.error(error);
  }   finally {
    setLoading(false);
  }
  
};

  const categories = [
    "All",
    "Plumber",
    "Electrician",
    "Carpenter",
    "Painter",
    "Cleaner",
    "Technician",
    "Home Tutor",
  ];

  const filteredProviders =
    selectedCategory === "All"
      ? providers
      : providers.filter(
          (provider) => provider.category === selectedCategory
        );

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h2 className="text-xl font-semibold">Loading Providers...</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Service Providers
          </h1>
          <p className="text-gray-600">
            Find and connect with local service professionals
          </p>
        </div>


<div className="grid md:grid-cols-2 gap-4">

  <div>
    <label
      htmlFor="provider-search"
      className="block text-sm font-medium text-gray-700 mb-2"
    >
      Search Provider
    </label>

    <input
      id="provider-search"
      type="text"
      placeholder="Search Provider"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-4 py-3"
    />
  </div>

  <div>
    <label
      htmlFor="location-filter"
      className="block text-sm font-medium text-gray-700 mb-2"
    >
      Location
    </label>

    <select
      id="location-filter"
      value={location}
      onChange={(e) => setLocation(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-4 py-3"
    >
      <option value="">All Locations</option>
      <option value="Vadodara">Vadodara</option>
      <option value="Ahmedabad">Ahmedabad</option>
      <option value="Surat">Surat</option>
      <option value="Rajkot">Rajkot</option>
    </select>
  </div>

</div>


        {/* Category Filter */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">
            Filter by Category
          </h2>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  selectedCategory === category
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
<button
  onClick={() => {
    setSearch("");
    setLocation("");
    setSelectedCategory("All");
  }}
  className="bg-red-500 text-white px-4 py-2 rounded-lg"
>
  Clear Filters
</button>
        {/* Provider Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProviders.map((provider:any) => {
            const Icon =
              categoryIcons[provider.category] || Wrench;

            const colorClass =
              categoryColors[provider.category] ||
              "bg-gray-100 text-gray-700";

            return (
              <div
                key={provider._id}
                className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div
                  className={`${colorClass} px-6 py-4 flex items-center space-x-3`}
                >
                  <Icon className="h-6 w-6" />
                  <span className="font-semibold">
                    {provider.category}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    {provider.name}
                  </h3>

                  <div className="space-y-3">
                    <div className="flex items-start space-x-2 text-gray-600">
                      <MapPin className="h-5 w-5 mt-0.5 shrink-0" />
                      <span>{provider.location}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-gray-600">
                      <Phone className="h-5 w-5 shrink-0" />
                      <span>{provider.phone}</span>
                    </div>

                    <div className="flex items-start space-x-2 text-gray-600">
                      <Mail className="h-5 w-5 mt-0.5 shrink-0" />
                      <span className="break-all">
                        {provider.email}
                      </span>
                    </div>

                    <div className="pt-2 mt-3 border-t border-gray-200">
                      <span className="text-sm text-gray-500">
                        Experience:
                      </span>{" "}
                      <span className="text-sm font-semibold text-gray-900">
                        {provider.experience}
                      </span>
                    </div>
                  </div>

                  <Link
  to={`/providers/${provider._id}`}
  className="block mt-6 w-full text-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
>
  View Profile
</Link>
                </div>
              </div>
            );
          })}
        </div>

        {filteredProviders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">
              No service providers found in this category.
            </p>
          </div>
        )}

        
      </div>
    </div>
  );
}