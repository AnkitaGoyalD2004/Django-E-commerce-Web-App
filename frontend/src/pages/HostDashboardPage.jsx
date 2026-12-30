import { useEffect, useState } from 'react';
    import { Link } from 'react-router-dom'; 
    import { Calendar, Check, Edit, MapPin, Plus, Trash2, Users, X } from 'lucide-react';
    import api from '../api/axios';
    import { getErrorMessage } from '../utils/error'; 
  
    const STATUS_STYLES = { 
      pending: 'bg-amber-100 text-amber-800',
      confirmed: 'bg-green-100 text-green-800',
      cancelled: 'bg-gray-100 text-gray-600',
    }; 
  
    export default function HostDashboardPage() {
      const [tab, setTab] = useState('listings');
      const [listings, setListings] = useState([]);
      const [reservations, setReservations] = useState([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState('');
      const [busyId, setBusyId] = useState(null);
  
      useEffect(() => {
        const fetchData = async () => {
          setLoading(true);
          setError(''); 
          try {
            const [listingsRes, reservationsRes] = await Promise.all([
              api.get('/listings/', { params: { mine: 'true' } }),
              api.get('/bookings/host-reservations/'),
            ]); 
            setListings(listingsRes.data);
            setReservations(reservationsRes.data);
          } catch (err) { 
            setError(getErrorMessage(err, 'Failed to load host dashboard.'));
          } finally {
            setLoading(false);
          }
        };
  
        fetchData();
      }, []);
  
      const handleDeleteListing = async (listingId) => { 
        if (!window.confirm('Delete this listing? This will also remove its bookings and reviews.')) {
          return;
        }
  
        setBusyId(`listing-${listingId}`);
        setError('');
        try {
          await api.delete(`/listings/${listingId}/`); 
          setListings((prev) => prev.filter((item) => item.id !== listingId));
        } catch (err) {
          setError(getErrorMessage(err, 'Could not delete listing.'));
        } finally {
          setBusyId(null);
        }
      };
  
      const handleUpdateBooking = async (bookingId, status) => {
        setBusyId(`booking-${bookingId}`); 
        setError('');
        try {
          const res = await api.patch(`/bookings/${bookingId}/status/`, { status }); 
          setReservations((prev) =>
            prev.map((b) => (b.id === bookingId ? res.data : b)) 
          );
        } catch (err) {
          setError(getErrorMessage(err, 'Could not update reservation status.'));
        } finally {
          setBusyId(null);
        }
      }; 
  
      const pendingCount = reservations.filter((r) => r.status === 'pending').length; 
  
      return (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Host Dashboard</h1>
              <p className="mt-1 text-sm text-gray-500">
                Manage your properties and respond to booking requests.
              </p>
            </div>
  
            <Link
              to="/host/listings/new"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold 
              text-white hover:bg-rose-700"
            >
              <Plus className="h-4 w-4" />
              Add Listing
            </Link>
          </div>
  
          {/* Tabs */}
          <div className="mt-6 flex gap-6 border-b border-gray-200">
            <button                                                                                                
              type="button"
              onClick={() => setTab('listings')}
              className={`border-b-2 pb-3 text-sm font-semibold transition ${
                tab === 'listings'
                  ? 'border-rose-600 text-rose-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              My Listings ({listings.length})
            </button>
  
            <button
              type="button"
              onClick={() => setTab('reservations')}
              className={`border-b-2 pb-3 text-sm font-semibold transition ${
                tab === 'reservations'
                  ? 'border-rose-600 text-rose-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              Reservations ({reservations.length})
              {pendingCount > 0 && (
                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                  {pendingCount} pending
                </span>
              )}
            </button>
          </div>
  
          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">       
              {error}
            </div>
          )}
  
          {loading ? (
            <div className="mt-8 text-sm text-gray-500">Loading...</div>
          ) : tab === 'listings' ? (
            listings.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16            
              text-center">
                <h2 className="text-lg font-semibold text-gray-900">No listings yet</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Publish your first stay and start welcoming guests.
                </p>
                <Link
                  to="/host/listings/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm        
                  font-semibold text-white hover:bg-rose-700"
                >
                  <Plus className="h-4 w-4" /> 
                  Create listing
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map((listing) => (
                  <div 
                    key={listing.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white"
                  >
                    <Link to={`/listings/${listing.id}`} className="aspect-[4/3] bg-gray-100">
                      {listing.cover_image ? (
                        <img
                          src={listing.cover_image}
                          alt={listing.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-gray-400">
                          No image 
                        </div>
                      )}
                    </Link>
  
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <h3 className="truncate font-semibold text-gray-900">{listing.title}</h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                          <MapPin className="h-3.5 w-3.5" />
                          {listing.city}, {listing.country} 
                        </p> 
                        <p className="mt-2 text-sm font-bold text-gray-900">
                          ${Number(listing.price_per_night).toFixed(0)}{' '}
                          <span className="font-normal text-gray-500">/ night</span>
                        </p> 
                      </div>
  
                      <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3">
                        <Link
                          to={`/host/listings/${listing.id}/edit`}                                                 
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border
                          border-gray-300 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === `listing-${listing.id}`}
                          onClick={() => handleDeleteListing(listing.id)}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3
                          py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"             
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : reservations.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <h2 className="text-lg font-semibold text-gray-900">No reservations yet</h2>
              <p className="mt-1 text-sm text-gray-500">
                Booking requests for your listings will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {reservations.map((booking) => {
                const guestName =
                  [booking.guest_detail.first_name, booking.guest_detail.last_name]
                    .filter(Boolean)
                    .join(' ') || booking.guest_detail.username;
                const isBusy = busyId === `booking-${booking.id}`;
  
                return (
                  <div
                    key={booking.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 
                    sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/listings/${booking.listing_detail.id}`}
                          className="font-semibold text-gray-900 hover:text-rose-600"
                        >
                          {booking.listing_detail.title}
                        </Link>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            STATUS_STYLES[booking.status] || 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>
  
                      <p className="text-sm text-gray-600">
                        Guest: <span className="font-medium text-gray-900">{guestName}</span>
                      </p>
  
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600"> 
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-gray-400" /> 
                          {booking.check_in} → {booking.check_out}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="h-4 w-4 text-gray-400" />
                          {booking.guests_count} {booking.guests_count === 1 ? 'guest' : 'guests'}
                        </span>
                        <span className="font-semibold text-gray-900">
                          ${Number(booking.total_price).toFixed(2)} 
                        </span>
                      </div>
                    </div>
  
                    {booking.status !== 'cancelled' && (
                      <div className="flex items-center gap-2">
                        {booking.status === 'pending' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleUpdateBooking(booking.id, 'confirmed')}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-4 py-2 text-sm  
                            font-medium text-white hover:bg-green-700 disabled:opacity-60"
                          > 
                            <Check className="h-4 w-4" />
                            Confirm 
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleUpdateBooking(booking.id, 'cancelled')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-4 py-2
                          text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                        > 
                          <X className="h-4 w-4" /> 
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }
