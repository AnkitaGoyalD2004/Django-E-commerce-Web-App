import { useEffect, useState } from 'react';
    import { Link } from 'react-router-dom';
    import { Calendar, MapPin, Users } from 'lucide-react';
    import api from '../api/axios';
    import { getErrorMessage } from '../utils/error';
  
    const STATUS_STYLES = {
      pending: 'bg-amber-100 text-amber-800',
      confirmed: 'bg-green-100 text-green-800',
      cancelled: 'bg-gray-100 text-gray-600',
    };
  
    export default function MyTripsPage() {
      const [bookings, setBookings] = useState([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState('');
      const [updatingId, setUpdatingId] = useState(null);
  
      useEffect(() => {
        const fetchTrips = async () => {
          setLoading(true);
          setError('');
          try {
            const res = await api.get('/bookings/my-trips/');
            setBookings(res.data);
          } catch (err) {
            setError(getErrorMessage(err, 'Failed to load your trips.'));
          } finally {
            setLoading(false); 
          }
        };
  
        fetchTrips();
      }, []);
  
      const handleCancel = async (bookingId) => {
        if (!window.confirm('Cancel this booking?')) return;
  
        setUpdatingId(bookingId);
        setError('');
        try {
          const res = await api.patch(`/bookings/${bookingId}/status/`, { status: 'cancelled' });
          setBookings((prev) =>
            prev.map((b) => (b.id === bookingId ? res.data : b))
          );
        } catch (err) {
          setError(getErrorMessage(err, 'Could not cancel booking.'));
        } finally {
          setUpdatingId(null); 
        }
      }; 
  
      return ( 
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">My Trips</h1>
          <p className="mt-1 text-sm text-gray-500">
            View your upcoming, confirmed, and cancelled reservations.
          </p>
  
          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
  
          {loading ? (
            <div className="mt-8 space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-36 animate-pulse rounded-2xl border border-gray-200 bg-white" /> 
              ))} 
            </div>
          ) : bookings.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <h2 className="text-lg font-semibold text-gray-900">No trips booked yet</h2>
              <p className="mt-1 text-sm text-gray-500">Time to explore some unique stays!</p>
              <Link 
                to="/"
                className="mt-5 inline-block rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white   
                hover:bg-rose-700"
              > 
                Explore listings
              </Link>
            </div>
          ) : (
            <div className="mt-8 space-y-4">                                                                       
              {bookings.map((booking) => {
                const listing = booking.listing_detail;
                return (
                  <div
                    key={booking.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white           
                    sm:flex-row"
                  >
                    <Link
                      to={`/listings/${listing.id}`}
                      className="h-44 w-full shrink-0 bg-gray-100 sm:h-auto sm:w-56"
                    >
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
  
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <Link
                            to={`/listings/${listing.id}`}
                            className="text-lg font-semibold text-gray-900 hover:text-rose-600"
                          >
                            {listing.title}
                          </Link>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              STATUS_STYLES[booking.status] || 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {booking.status}
                          </span>
                        </div>                                                                                     
  
                        <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                          <MapPin className="h-3.5 w-3.5" />
                          {listing.city}, {listing.country}
                        </p>
  
                        <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-700">
                          <span className="flex items-center gap-1.5">                                             
                            <Calendar className="h-4 w-4 text-gray-400" />                                         
                            {booking.check_in} → {booking.check_out}                                               
                          </span>                                                                                  
                          <span className="flex items-center gap-1.5">                                             
                            <Users className="h-4 w-4 text-gray-400" />                                            
                            {booking.guests_count} {booking.guests_count === 1 ? 'guest' : 'guests'}               
                          </span>                                                                                  
                        </div>                                                                                     
                      </div>                                                                                       
                                                                                                                   
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t              
                      border-gray-100 pt-3">                                                                       
                        <p className="text-sm text-gray-600">                                                      
                          Total:{' '}                                                                              
                          <span className="text-base font-bold text-gray-900">                                     
                            ${Number(booking.total_price).toFixed(2)}                                              
                          </span>                                                                                  
                        </p>                                                                                       
                                                                                                                   
                        {booking.status !== 'cancelled' && (                                                       
                          <button                                                                                  
                            type="button"                                                                          
                            disabled={updatingId === booking.id}                                                   
                            onClick={() => handleCancel(booking.id)}                                               
                            className="rounded-lg border border-red-200 px-4 py-1.5 text-sm font-medium            
                            text-red-600 hover:bg-red-50 disabled:opacity-60"                                      
                          >                                                                                        
                            {updatingId === booking.id ? 'Cancelling...' : 'Cancel booking'}                       
                          </button>                                                                                
                        )}                                                                                         
                      </div>                                                                                       
                    </div>                                                                                         
                  </div>                                                                                           
                );                                                                                                 
              })}                                                                                                  
            </div>                                                                                                 
          )}                                                                                                       
        </div>                                                                                                     
      );                                                                                                           
    }                  