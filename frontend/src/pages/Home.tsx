import { Link } from "react-router-dom";
import {
  Search,
  UserPlus,
  Wrench,
  Hammer,
  Lightbulb,
  PaintBucket,
  Droplet,
  Cable,
} from "lucide-react";

export function HomePage() {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");

  const services = [
    { icon: Wrench, name: "Plumber", color: "text-blue-600" },
    { icon: Cable, name: "Electrician", color: "text-yellow-600" },
    { icon: Hammer, name: "Carpenter", color: "text-amber-700" },
    { icon: PaintBucket, name: "Painter", color: "text-purple-600" },
    { icon: Droplet, name: "Cleaner", color: "text-cyan-600" },
    { icon: Lightbulb, name: "Technician", color: "text-orange-600" },
    
  ];

  return (
    <div className="min-h-screen bg-linear-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">LocalLink</h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            {userInfo
              ? `Welcome back, ${userInfo.name}!`
              : "Connect with trusted service providers in your area."}
          </p>

          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!userInfo ? (
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-10 py-4 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 text-white font-semibold text-lg shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300"
              >
                Get Started
              </Link>
            ) : (
              <>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-blue-600 text-white border border-transparent shadow-md transform transition-all duration-300 ease-out hover:bg-blue-700 hover:-translate-y-2 hover:scale-105 hover:shadow-2xl hover:shadow-blue-300 hover:border-blue-500"
                >
                  <Search className="h-5 w-5 mr-2" />
                  Explore Services
                </Link>

                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-white text-blue-600 border border-blue-600 shadow-md transform transition-all duration-300 ease-out hover:bg-blue-50 hover:-translate-y-2 hover:scale-105 hover:shadow-2xl hover:shadow-blue-300 hover:border-blue-500"
                >
                  <UserPlus className="h-5 w-5 mr-2" />
                  Register as Provider
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Services Preview Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Services</h2>
          <p className="text-gray-600">
            Browse through our wide range of professional services
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.name}
                className="bg-white rounded-xl p-6 shadow-md border border-gray-100 text-center transform transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-200 hover:border-blue-400"
              >
                <Icon className={`h-12 w-12 ${service.color} mx-auto mb-3`} />
                <h3 className="font-semibold text-gray-900">{service.name}</h3>
              </div>
            );
          })}
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Search className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Easy to Find
              </h3>
              <p className="text-gray-600">
                Quickly search and find the right service provider for your
                needs
              </p>
            </div>

            <div className="text-center">
              <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <UserPlus className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Join Our Network
              </h3>
              <p className="text-gray-600">
                Service providers can easily register and grow their business
              </p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Wrench className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Quality Service
              </h3>
              <p className="text-gray-600">
                All providers are verified to ensure quality and reliability
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
