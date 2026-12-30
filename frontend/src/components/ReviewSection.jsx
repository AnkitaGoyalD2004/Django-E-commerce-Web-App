 import { useEffect, useState } from 'react';
    import { Link } from 'react-router-dom';
    import { Star, Trash2, User } from 'lucide-react';
    import api from '../api/axios';
    import { useAuth } from '../context/AuthContext';
    import { getErrorMessage } from '../utils/error';
  
    export default function ReviewSection({ listingId, hostId, onReviewChange }) {
      const { user } = useAuth();
  
      const [reviews, setReviews] = useState([]);
      const [loading, setLoading] = useState(true);
      const [rating, setRating] = useState(5);
      const [hoverRating, setHoverRating] = useState(0);
      const [comment, setComment] = useState('');
      const [error, setError] = useState('');
      const [submitting, setSubmitting] = useState(false);
  
      const isHost = user && user.id === hostId;
      const alreadyReviewed = user && reviews.some((r) => r.reviewer.id === user.id);
  
      const fetchReviews = async () => {
        setLoading(true);
        try {
          const res = await api.get(`/reviews/listing/${listingId}/`);
          setReviews(res.data); 
        } catch (err) {
          setError(getErrorMessage(err, 'Could not load reviews.'));
        } finally {
          setLoading(false);
        } 
      };
  
      useEffect(() => {
        fetchReviews(); 
      }, [listingId]);
  
      const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
  
        if (!comment.trim()) {
          setError('Please write a short comment.');
          return;
        }
  
        setSubmitting(true);
        try {
          const res = await api.post(`/reviews/listing/${listingId}/`, { 
            rating,
            comment: comment.trim(),
          }); 
          setReviews((prev) => [res.data, ...prev]);
          setComment(''); 
          setRating(5);
          onReviewChange?.();
        } catch (err) {
          setError(getErrorMessage(err, 'Could not submit review.')); 
        } finally {
          setSubmitting(false);
        }
      };
  
      const handleDelete = async (reviewId) => {
        setError('');
        try {
          await api.delete(`/reviews/${reviewId}/`);
          setReviews((prev) => prev.filter((r) => r.id !== reviewId));
          onReviewChange?.();
        } catch (err) { 
          setError(getErrorMessage(err, 'Could not delete review.'));
        }
      };
  
      return (
        <section>
          <h2 className="text-xl font-semibold text-gray-900">
            Reviews {reviews.length > 0 && <span className="text-gray-400">({reviews.length})</span>}
          </h2>
  
          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
  
          {/* Write a review form */}
          <div className="mt-4">
            {!user ? (
              <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-600">
                <Link to="/login" className="font-medium text-rose-600 hover:underline">
                  Log in
                </Link>{' '}
                to leave a review.
              </p> 
            ) : isHost ? ( 
              <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-500">
                Hosts cannot review their own listing.
              </p>
            ) : alreadyReviewed ? (
              <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-500">
                You&apos;ve already reviewed this listing. Delete your review below if you want to post a new one.
              </p> 
            ) : ( 
              <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700">Rating</label>
                  <div className="mt-1.5 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Rate ${star} stars`} 
                        className="p-0.5 transition hover:scale-110"
                      > 
                        <Star
                          className={`h-6 w-6 ${ 
                            star <= (hoverRating || rating)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-sm text-gray-500">{rating} / 5</span>
                  </div>
                </div>                                                                                             
                                                                                                                   
                <div>                                                                                              
                  <label htmlFor="review-comment" className="block text-sm font-medium text-gray-700">             
                    Your review                                                                                    
                  </label>                                                                                         
                  <textarea                                                                                        
                    id="review-comment"                                                                            
                    rows={3}                                                                                       
                    required                                                                                       
                    placeholder="Share what you liked about your stay..."                                          
                    value={comment}                                                                                
                    onChange={(e) => setComment(e.target.value)}                                                   
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none        
                    focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"                                     
                  />                                                                                               
                </div>                                                                                             
                                                                                                                   
                <button                                                                                            
                  type="submit"                                                                                    
                  disabled={submitting}                                                                            
                  className="rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700   
                  disabled:opacity-60"                                                                             
                >                                                                                                  
                  {submitting ? 'Posting...' : 'Post review'}                                                      
                </button>                                                                                          
              </form>                                                                                              
            )}                                                                                                     
          </div>                                                                                                   
                                                                                                                   
          {/* Reviews list */}                                                                                     
          <div className="mt-6 space-y-4">                                                                         
            {loading ? (                                                                                           
              <p className="text-sm text-gray-500">Loading reviews...</p>                                          
            ) : reviews.length === 0 ? (                                                                           
              <p className="text-sm text-gray-500">No reviews yet. Be the first to review!</p>                     
            ) : (                                                                                                  
              reviews.map((review) => {                                                                            
                const name =                                                                                       
                  [review.reviewer.first_name, review.reviewer.last_name]                                          
                    .filter(Boolean)                                                                               
                    .join(' ') || review.reviewer.username;                                                        
                const isOwner = user && user.id === review.reviewer.id;                                            
                                                                                                                   
                return (                                                                                           
                  <div                                                                                             
                    key={review.id}                                                                                
                    className="rounded-2xl border border-gray-200 bg-white p-5"                                    
                  >                                                                                                
                    <div className="flex items-start justify-between gap-3">                                       
                      <div className="flex items-center gap-3">                                                    
                        {review.reviewer.avatar ? (                                                                
                          <img                                                                                     
                            src={review.reviewer.avatar}                                                           
                            alt={name}                                                                             
                            className="h-10 w-10 rounded-full object-cover"                                        
                          />                                                                                       
                        ) : (                                                                                      
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100      
                          text-gray-500">                                                                          
                            <User className="h-5 w-5" />                                                           
                          </div>                                                                                   
                        )}                                                                                         
                        <div>                                                                                      
                          <p className="text-sm font-semibold text-gray-900">{name}</p>                            
                          <p className="text-xs text-gray-400">                                                    
                            {new Date(review.created_at).toLocaleDateString()}                                     
                          </p>                                                                                     
                        </div>                                                                                     
                      </div>                                                                                       
                                                                                                                   
                      <div className="flex items-center gap-3">                                                    
                        <div className="flex items-center gap-0.5">                                                
                          {[1, 2, 3, 4, 5].map((star) => (                                                         
                            <Star                                                                                  
                              key={star}                                                                           
                              className={`h-4 w-4 ${                                                               
                                star <= review.rating                                                              
                                  ? 'fill-amber-400 text-amber-400'                                                
                                  : 'text-gray-200'                                                                
                              }`}                                                                                  
                            />                                                                                     
                          ))}                                                                                      
                        </div>                                                                                     
                                                                                                                   
                        {isOwner && (                                                                              
                          <button                                                                                  
                            type="button"                                                                          
                            onClick={() => handleDelete(review.id)}
                            title="Delete review"
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"          
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
  
                    <p className="mt-3 text-sm leading-relaxed text-gray-700">{review.comment}</p>
                  </div>
                );
              })
            )}
          </div>
        </section>
      );
    }
