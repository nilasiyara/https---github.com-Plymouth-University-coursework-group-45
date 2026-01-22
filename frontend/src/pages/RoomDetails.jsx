import { useState, useEffect, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { io } from "socket.io-client";

// Calendar Imports
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import Footer from "../components/Footer";

const localizer = momentLocalizer(moment);

export default function RoomDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(UserContext);
  const room = location.state?.room;

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [services, setServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);

  // Calendar State
  const [events, setEvents] = useState([]);
  const [viewDate, setViewDate] = useState(new Date());

  // Booking & Price State
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);
  const [nights, setNights] = useState(0);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [socket, setSocket] = useState(null);
  const [roomStatus, setRoomStatus] = useState(room?.status);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  if (!room) {
    return (
      <div className="text-center mt-10">
        <p>Room not found.</p>
        <button
          onClick={() => navigate("/rooms")}
          className="mt-4 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition"
        >
          Back to Rooms
        </button>
      </div>
    );
  }

  // 1. Socket.io setup
  useEffect(() => {
    const newSocket = io("http://localhost:5000");
    setSocket(newSocket);

    newSocket.on("new-booking", (data) => {
      if (data.room === room.roomNumber) {
        setRoomStatus("Booked");
        fetchRoomBookings();
      }
    });

    newSocket.on("booking-cancelled", (data) => {
      if (data.room === room._id) {
        setRoomStatus("Available");
        fetchRoomBookings();
      }
    });

    return () => newSocket.disconnect();
  }, [room]);

  // 2. Fetch Room Bookings (For Calendar)
  const fetchRoomBookings = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/bookings/room/${room._id}`);
      if (res.ok) {
        const data = await res.json();
        const calendarEvents = data.bookings.map((booking) => ({
          title: "Booked",
          start: new Date(booking.checkIn),
          end: new Date(booking.checkOut),
          allDay: true,
        }));
        setEvents(calendarEvents);
      }
    } catch (err) {
      console.error("Failed to fetch bookings for calendar", err);
    }
  };

  useEffect(() => {
    fetchRoomBookings();
  }, [room]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        const res = await fetch(`http://localhost:5000/api/reviews/room/${room._id}`);
        const data = await res.json();
        if (res.ok && data.success) {
          setReviews(data.reviews || []);
          if (user) {
            const mine = (data.reviews || []).find((r) => r.user && r.user._id === user.id);
            if (mine) {
              setReviewRating(mine.rating);
              setReviewComment(mine.comment || "");
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch reviews", err);
      } finally {
        setReviewsLoading(false);
      }
    };
    fetchReviews();
  }, [room, user]);

  // 3. Fetch Services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/services");
        if (!res.ok) throw new Error("Server Error");

        const text = await res.text();
        try {
          const data = JSON.parse(text);
          if (data.success) setServices(data.services.filter((s) => s.isAvailable));
        } catch {
          console.error("Invalid JSON response");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingServices(false);
      }
    };
    fetchServices();
  }, []);

  // 4. Calculate Total Price Live
  useEffect(() => {
    if (!checkIn || !checkOut) {
      setTotalPrice(0);
      setNights(0);
      return;
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);

    // Calculate nights
    const diffTime = end - start;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      setTotalPrice(0);
      setNights(0);
      return;
    }

    setNights(diffDays);

    // Room Cost
    const roomCost = diffDays * room.price;

    // Services Cost (Sum of all selected service prices)
    const servicesCost = services
      .filter((s) => selectedServices.includes(s._id))
      .reduce((total, s) => total + s.price, 0);

    setTotalPrice(roomCost + servicesCost);

  }, [checkIn, checkOut, selectedServices, room, services]);

  const handleNext = () =>
    setCurrentImageIndex((prev) => (prev + 1) % room.images.length);
  const handlePrev = () =>
    setCurrentImageIndex((prev) => (prev === 0 ? room.images.length - 1 : prev - 1));

  const toggleService = (serviceId) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const eventStyleGetter = (event, start, end, isSelected) => {
    return {
      style: {
        backgroundColor: "#EF4444",
        borderRadius: "4px",
        opacity: 0.8,
        color: "white",
        border: "0px",
        display: "block",
      },
    };
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("Please log in to leave a review");
      return;
    }
    if (!reviewRating || reviewRating < 1 || reviewRating > 5) {
      setError("Rating must be between 1 and 5");
      return;
    }
    setError("");
    setMessage("");
    setReviewSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized");

      const res = await fetch(`http://localhost:5000/api/reviews/room/${room._id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          rating: reviewRating,
          comment: reviewComment
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to submit review");
      }

      const updatedReview = data.review;
      setReviews((prev) => {
        const others = prev.filter((r) => r._id !== updatedReview._id && (!user || !r.user || r.user._id !== user.id));
        return [updatedReview, ...others];
      });
      setMessage("Review saved");
    } catch (err) {
      setError(err.message || "Failed to submit review");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleBooking = async () => {
    if (!user) {
      setError("Please log in to book a room");
      return;
    }
    if (!checkIn || !checkOut) {
      setError("Please select both check-in and check-out dates");
      return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      setError("Check-out date must be after check-in date");
      return;
    }

    setBookingLoading(true);
    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized");

      const servicePayload = selectedServices.map((id) => ({ service: id }));

      const res = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          room: room._id,
          services: servicePayload,
          checkIn,
          checkOut,
          guests,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Booking failed");

      setMessage("✅ Booking successful!");
      setSelectedServices([]);
      fetchRoomBookings();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 py-10">
        <button
          onClick={() => navigate("/")}
          className="mb-6 bg-gray-200 px-4 py-2 rounded hover:bg-gray-300 transition"
        >
          ← Back
        </button>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Left Column: Images */}
          <div>
            <div className="relative w-full h-80 md:h-96 mb-6 rounded-lg overflow-hidden shadow-lg">
              <img
                src={room.images[currentImageIndex]}
                alt={`Room ${room.roomNumber}`}
                className="w-full h-full object-cover rounded-lg"
              />
              {room.images.length > 1 && (
                <>
                  <button
                    onClick={handlePrev}
                    className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition"
                  >
                    ‹
                  </button>
                  <button
                    onClick={handleNext}
                    className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition"
                  >
                    ›
                  </button>
                </>
              )}
            </div>
            {room.images.length > 1 && (
              <div className="flex gap-2 justify-center">
                {room.images.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`w-16 h-16 rounded overflow-hidden cursor-pointer border-2 ${idx === currentImageIndex ? "border-red-500" : "border-gray-300"
                      }`}
                  >
                    <img src={img} alt={`thumbnail ${idx}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 bg-white rounded-xl shadow border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Guest Reviews</h3>
                {reviews.length > 0 && (
                  <span className="text-sm text-gray-500">
                    {reviews.length} review{reviews.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>

              {reviewsLoading ? (
                <p className="text-sm text-gray-500">Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <p className="text-sm text-gray-600">No reviews yet. Be the first to share your experience.</p>
              ) : (
                <div className="space-y-4 max-h-64 overflow-y-auto">
                  {reviews.map((review) => (
                    <div key={review._id} className="border-b border-gray-100 pb-3 last:border-b-0 last:pb-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-800">
                            {review.user?.name || review.user?.email || "Guest"}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-semibold text-yellow-500">
                            {"★".repeat(review.rating)}
                          </span>
                          <span className="text-xs text-gray-500">({review.rating}/5)</span>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-sm text-gray-700 mt-1 whitespace-pre-line">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {user && (
                <form onSubmit={handleSubmitReview} className="mt-6 border-t border-gray-100 pt-4">
                  <h4 className="text-sm font-semibold text-gray-800 mb-3">
                    {reviews.find((r) => r.user && r.user._id === user.id) ? "Edit your review" : "Leave a review"}
                  </h4>
                  <div className="flex items-center gap-4 mb-3">
                    <label className="text-sm text-gray-700">Rating</label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setReviewRating(value)}
                          className={`text-xl ${value <= reviewRating ? "text-yellow-500" : "text-gray-300"
                            }`}
                        >
                          ★
                        </button>
                      ))}
                      <span className="text-xs text-gray-500 ml-2">{reviewRating}/5</span>
                    </div>
                  </div>
                  <div className="mb-3">
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                      placeholder="Share a few words about your stay..."
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition disabled:opacity-60"
                    >
                      {reviewSubmitting ? "Saving..." : "Save Review"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Info, Calendar & Booking */}
          <div>
            <h2 className="text-3xl font-bold mb-2">Room {room.roomNumber} – {room.type}</h2>
            <p className="text-gray-600 mb-4">{room.description}</p>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-2xl font-semibold text-gray-900">LKR {room.price.toLocaleString()} / night</span>
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${roomStatus === "Available" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                }`}>
                {roomStatus}
              </span>
            </div>

            {/* Availability Calendar */}
            <div className="mb-8">
              <h3 className="text-lg font-bold mb-3 text-gray-800">Availability Calendar</h3>
              <div className="h-96 bg-white p-2 rounded-lg shadow border border-gray-200">
                <Calendar
                  localizer={localizer}
                  events={events}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: "100%" }}
                  views={['month']}
                  eventPropGetter={eventStyleGetter}
                  tooltipAccessor="title"
                  date={viewDate}
                  onNavigate={(date) => setViewDate(date)}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">* Red blocks indicate confirmed bookings.</p>
            </div>

            {/* Booking Inputs */}
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold mb-4">Book Your Stay</h3>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Check-in</label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Check-out</label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                    min={checkIn || new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Guests</label>
                <input
                  type="number"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 outline-none"
                  min={1}
                  max={room.capacity || 10}
                />
              </div>

              {/* Services Selection */}
              <div className="mb-6">
                <p className="font-semibold text-sm text-gray-700 mb-2">Extra Services</p>
                {loadingServices ? (
                  <p className="text-sm text-gray-500">Loading...</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {services.map((service) => (
                      <button
                        key={service._id}
                        onClick={() => toggleService(service._id)}
                        className={`text-sm px-3 py-1 rounded-full border transition ${selectedServices.includes(service._id)
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-white text-gray-700 border-gray-300 hover:border-red-400"
                          }`}
                      >
                        {service.name} (+LKR {service.price.toLocaleString()})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Price Summary */}
              {totalPrice > 0 && (
                <div className="bg-gray-100 p-4 rounded-lg mb-6 flex justify-between items-center border border-gray-200">
                  <div>
                    <p className="text-sm text-gray-600">Total Price ({nights} nights + services)</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">LKR {totalPrice.toLocaleString()}</p>
                  </div>
                </div>
              )}

              {/* Error/Success Messages */}
              {message && <div className="p-3 bg-green-100 text-green-700 rounded mb-4 text-sm">{message}</div>}
              {error && <div className="p-3 bg-red-100 text-red-700 rounded mb-4 text-sm">{error}</div>}

              <button
                disabled={roomStatus !== "Available" || bookingLoading}
                onClick={handleBooking}
                className={`w-full py-3 rounded-lg text-white font-bold text-lg shadow-md transition transform active:scale-95 ${roomStatus === "Available" ? "bg-red-600 hover:bg-red-700" : "bg-gray-400 cursor-not-allowed"
                  }`}
              >
                {bookingLoading ? "Processing..." : "Confirm Booking"}
              </button>
            </div>

          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
