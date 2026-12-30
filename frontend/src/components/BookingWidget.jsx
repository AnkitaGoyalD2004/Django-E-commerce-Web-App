    import { useEffect, useMemo, useState } from 'react';
    import { Link, useNavigate } from 'react-router-dom';
    import { Calendar, Star } from 'lucide-react';
    import api from '../api/axios';
    import { useAuth } from '../context/AuthContext';
    import { getErrorMessage } from '../utils/error';
  
    export default function BookingWidget({ listing }) {
      const { user } = useAuth();
      const navigate = useNavigate(); 
  
      const [bookedRanges, setBookedRanges] = useState([]);
      const [checkIn, setCheckIn] = useState('');
      const [checkOut, setCheckOut] = useState('');
      const [guestsCount, setGuestsCount] = useState(1); 
      const [error, setError] = useState('');
      const [success, setSuccess] = useState('');
      const [submitting, setSubmitting] = useState(false); 
  
      const today = new Date().toISOString().split('T')[0];
      const isHost = user && user.id === listing.host.id;
  
      const fetchBookedDates = async () => {
        try {
          const res = await api.get(`/bookings/listing/${listing.id}/dates/`);
          setBookedRanges(res.data);
        } catch {
          // Backend still validates overlap on submit 
        }
      };
  
      useEffect(() => {
        fetchBookedDates();
      }, [listing.id]);
  
      const nights = useMemo(() => {
        if (!checkIn || !checkOut) return 0;
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const diff = (end - start) / (1000 * 60 * 60 * 24);
        return diff > 0 ? Math.round(diff) : 0; 
      }, [checkIn, checkOut]); 
  
      const hasOverlap = useMemo(() => {
        if (!checkIn || !checkOut || nights === 0) return false;
        return bookedRanges.some( 
          (range) => range.check_in < checkOut && range.check_out > checkIn
        );
      }, [bookedRanges, checkIn, checkOut, nights]);
  
      const totalPrice = nights * Number(listing.price_per_night); 
  
      const handleSubmit = async (e) => { 
        e.preventDefault(); 
        setError('');
        setSuccess('');
  
        if (!user) {
          navigate('/login'); 
          return;
        }
  
        if (nights <= 0) {
          setError('Check-out date must be after check-in.');
          return;
        }
  
        if (hasOverlap) {
          setError('Selected dates overlap with an existing booking.');
          return;
        }
  
        setSubmitting(true);
        try {
          await api.post('/bookings/', {
            listing: listing.id,
            check_in: checkIn,
            check_out: checkOut,
            guests_count: Number(guestsCount), 
          }); 
          setSuccess('Booking request sent! It is currently pending host confirmation.');
          setCheckIn(''); 
          setCheckOut(''); 
          setGuestsCount(1); 
          await fetchBookedDates();
        } catch (err) {
          setError(getErrorMessage(err, 'Could not complete booking.')); 
        } finally {
          setSubmitting(false);
        }
      };
  
      return (
        <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-bold text-gray-900">
                ${Number(listing.price_per_night).toFixed(0)}
              </span>
              <span className="text-sm text-gray-500"> / night</span>
            </div>
  
            {listing.average_rating !== null && (
              <div className="flex items-center gap-1 text-sm text-gray-800">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> 
                <span className="font-medium">{listing.average_rating.toFixed(1)}</span>
                <span className="text-gray-400">({listing.reviews_count})</span>
              </div>
            )}
          </div>
  
          {isHost ? (
            <div className="mt-6 space-y-3">
              <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
                This is your listing. You can&apos;t book your own property.
              </p>
              <Link
                to={`/host/listings/${listing.id}/edit`}
                className="block w-full rounded-xl border border-gray-900 py-2.5 text-center text-sm font-semibold
                text-gray-900 hover:bg-gray-50"
              >
                Edit listing
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-gray-300">
                <div className="border-r border-gray-300 p-3">
                  <label htmlFor="check_in" className="block text-[10px] font-bold uppercase text-gray-500">
                    Check-in
                  </label>
                  <input 
                    id="check_in"
                    type="date"
                    min={today}
                    required
                    value={checkIn} 
                    onChange={(e) => setCheckIn(e.target.value)} 
                    className="mt-1 w-full text-sm text-gray-900 outline-none"
                  />
                </div>
  
                <div className="p-3">
                  <label htmlFor="check_out" className="block text-[10px] font-bold uppercase text-gray-500">
                    Check-out
                  </label>
                  <input 
                    id="check_out"
                    type="date"
                    min={checkIn || today} 
                    required
                    value={checkOut} 
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="mt-1 w-full text-sm text-gray-900 outline-none"
                  />
                </div>
              </div>
  
              <div className="rounded-xl border border-gray-300 p-3">
                <label htmlFor="guests" className="block text-[10px] font-bold uppercase text-gray-500">
                  Guests (max {listing.max_guests})
                </label>
                <input 
                  id="guests"
                  type="number"
                  min={1}
                  max={listing.max_guests}
                  required
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(e.target.value)}
                  className="mt-1 w-full text-sm text-gray-900 outline-none"
                /> 
              </div>
                                                                                                                   
              {hasOverlap && (
                <p className="text-xs font-medium text-red-600">
                  Those dates are unavailable. Please pick another range.
                </p>
              )}
  
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">        
                  {error}
                </div>
              )}
  
              {success && (
                <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700">  
                  {success}{' '}
                  <Link to="/trips" className="font-semibold underline">
                    View My Trips
                  </Link>
                </div>
              )}
  
              <button
                type="submit"
                disabled={submitting || hasOverlap || !listing.is_active}
                className="w-full rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white hover:bg-rose-700   
                disabled:opacity-60"
              >
                {!listing.is_active
                  ? 'Listing unavailable'
                  : submitting
                    ? 'Booking...'
                    : user
                      ? 'Reserve'
                      : 'Log in to reserve'}
              </button>
  
              {nights > 0 && (
                <div className="space-y-2 border-t border-gray-200 pt-4 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>
                      ${Number(listing.price_per_night).toFixed(0)} × {nights}{' '}
                      {nights === 1 ? 'night' : 'nights'}
                    </span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-gray-900">     
                    <span>Total</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </form>
          )} 
  
          {/* Booked dates reference */}
          {bookedRanges.length > 0 && ( 
            <div className="mt-6 border-t border-gray-200 pt-4">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide      
              text-gray-500">
                <Calendar className="h-3.5 w-3.5" />
                Already booked dates
              </h4>
              <ul className="mt-2 space-y-1 text-xs text-gray-600">
                {bookedRanges.map((range, idx) => ( 
                  <li key={idx}>
                    {range.check_in} → {range.check_out} 
                  </li>
                ))} 
              </ul>
            </div>
          )}
        </div>
      );
    }
