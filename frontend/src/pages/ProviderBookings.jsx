import React, { useEffect, useState } from "react";
import axios from "axios";

// Update this to match your backend port configuration
const API_URL = "http://localhost:5000/api"; 

export default function ProviderBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetches incoming requests for the logged-in provider
  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/bookings/provider`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      // If backend returns data inside response.data.bookings
      if (response.data.success) {
        setBookings(response.data.bookings);
      } else {
        // Fallback if backend drops the array flat on the body
        setBookings(Array.isArray(response.data) ? response.data : []);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Your Accept Handler
  const acceptBooking = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API_URL}/bookings/${id}/accept`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchBookings(); // Refresh UI history states automatically
    } catch (err) {
      alert(err.response?.data?.message || "Error accepting booking");
    }
  };

  // Your Reject Handler
  const rejectBooking = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API_URL}/bookings/${id}/reject`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchBookings(); // Refresh UI history states automatically
    } catch (err) {
      alert(err.response?.data?.message || "Error rejecting booking");
    }
  };

  // Helper function to return visual layout badges for states
  const renderStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return <span style={{ color: "green", fontWeight: "bold" }}>Approved</span>;
      case "rejected":
        return <span style={{ color: "red", fontWeight: "bold" }}>Rejected</span>;
      case "cancelled":
        return <span style={{ color: "gray", fontStyle: "italic" }}>Cancelled</span>;
      default:
        return <span style={{ color: "orange", fontWeight: "bold" }}>Pending</span>;
    }
  };

  if (loading) return <div>Loading booking requests...</div>;
  if (error) return <div style={{ color: "red" }}>{error}</div>;

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h2>Provider Service Requests</h2>
      
      {bookings.length === 0 ? (
        <p>No service requests found.</p>
      ) : (
        bookings.map((booking) => (
          <div 
            key={booking._id} 
            style={{ 
              border: "1px solid #ccc", 
              padding: "15px", 
              marginBottom: "15px", 
              borderRadius: "6px" 
            }}
          >
            <h3>Client: {booking.customer?.name || "Unknown User"}</h3>
            <p><strong>Service:</strong> {booking.serviceName}</p>
            <p><strong>Status:</strong> {renderStatusBadge(booking.status)}</p>

            {/* 💡 Lowercase match fixes rendering block visibility issues */}
            {booking.status === "pending" && (
              <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
                <button
                  onClick={() => acceptBooking(booking._id)}
                  style={{ padding: "8px 16px", backgroundColor: "#28a745", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
                >
                  Accept
                </button>

                <button
                  onClick={() => rejectBooking(booking._id)}
                  style={{ padding: "8px 16px", backgroundColor: "#dc3545", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}