import { useEffect, useState } from 'react';
    import { Link, useNavigate, useParams } from 'react-router-dom';
    import {
      ArrowLeft,
      Bath, 
      BedDouble, 
      Check, 
      Heart,
      MapPin,
      Star,
      User,
      Users,
    } from 'lucide-react';
    import ReviewSection from '../components/ReviewSection';

    import api from '../api/axios';
    import { useAuth } from '../context/AuthContext';
    import BookingWidget from '../components/BookingWidget';
    import { getErrorMessage } from '../utils/error';
  
    export default function ListingDetailPage() { 
      const { id } = useParams();
      const { user } = useAuth(); 
      const navigate = useNavigate(); 
  
      const [listing, setListing] = useState(null);
      const [selectedImage, setSelectedImage] = useState(0);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState('');                                                                      
  
      const fetchListing = async () => {
        setLoading(true);
        setError('');
        try {
          const res = await api.get(`/listings/${id}/`);
          setListing(res.data);                                                                                    
  
          const coverIdx = res.data.images?.findIndex((img) => img.is_cover) ?? -1;
          setSelectedImage(coverIdx >= 0 ? coverIdx : 0);
        } catch (err) {
          setError(getErrorMessage(err, 'Listing not found.'));
        } finally {
          setLoading(false);                                                                                       
        }                                                                                                          
      };                                                                                                           
                                                                                                                   
      useEffect(() => {                                                                                            
        fetchListing();                                                                                            
      }, [id]);                                                                                                    
                                                                                                                   
      const handleToggleWishlist = async () => {                                                                   
        if (!user) {                                                                                               
          navigate('/login');                                                                                      
          return;                                                                                                  
        }                                                                                                          
                                                                                                                   
        try {                                                                                                      
          const res = await api.post(`/listings/${id}/wishlist/`);                                                 
          setListing((prev) => ({ ...prev, is_wishlisted: res.data.wishlisted }));                                 
        } catch (err) {                                                                                            
          setError(getErrorMessage(err, 'Could not update wishlist.'));                                            
        }                                                                                                          
      };                                                                                                           
                                                                                                                   
      if (loading) {                                                                                               
        return (                                                                                                   
          <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-gray-500">                         
            Loading listing...                                                                                     
          </div>                                                                                                   
        );                                                                                                         
      }                                                                                                            
                                                                                                                   
      if (error || !listing) {                                                                                     
        return (                                                                                                   
          <div className="mx-auto max-w-6xl px-4 py-12">                                                           
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">            
              {error || 'Listing not found.'}                                                                      
            </div>                                                                                                 
            <Link to="/" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-rose-600">      
              <ArrowLeft className="h-4 w-4" />                                                                    
              Back to Explore                                                                                      
            </Link>                                                                                                
          </div>                                                                                                   
        );                                                                                                         
      }                                                                                                            
                                                                                                                   
      const images = listing.images || [];                                                                         
      const activeImage = images[selectedImage]?.image;                                                            
                                                                                                                   
      return (                                                                                                     
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">                                              
          <Link                                                                                                    
            to="/"                                                                                                 
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
          >                                                                                                        
            <ArrowLeft className="h-4 w-4" />                                                                      
            Back to listings                                                                                       
          </Link>                                                                                                  
                                                                                                                   
          {/* Title row */}                                                                                        
          <div className="flex flex-wrap items-start justify-between gap-4">                                       
            <div>                                                                                                  
              <h1 className="text-3xl font-bold text-gray-900">{listing.title}</h1>                                
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-600">                       
                <span className="flex items-center gap-1">                                                         
                  <MapPin className="h-4 w-4 text-gray-400" />                                                     
                  {listing.address}, {listing.city}, {listing.country}                                             
                </span>                                                                                            
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium capitalize             
                text-gray-700">                                                                                    
                  {listing.property_type}                                                                          
                </span>                                                                                            
                {listing.average_rating !== null && (                                                              
                  <span className="flex items-center gap-1 text-gray-800">                                         
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />                                     
                    {listing.average_rating.toFixed(1)} ({listing.reviews_count} reviews)                          
                  </span>                                                                                          
                )}                                                                                                 
              </div>                                                                                               
            </div>                                                                                                 
                                                                                                                   
            <button                                                                                                
              type="button"                                                                                        
              onClick={handleToggleWishlist}                                                                       
              className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm      
              font-medium text-gray-700 hover:bg-gray-50"                                                          
            >                                                                                                      
              <Heart                                                                                               
                className={`h-4 w-4 ${                                                                             
                  listing.is_wishlisted ? 'fill-rose-500 text-rose-500' : 'text-gray-600'                          
                }`}                                                                                                
              />                                                                                                   
              {listing.is_wishlisted ? 'Saved' : 'Save'}                                                           
            </button>                                                                                              
          </div>                                                                                                   
                                                                                                                   
          {/* Image gallery */}                                                                                    
          <div className="mt-6">                                                                                   
       <div className="aspect-[16/10] max-h-[600px] w-full overflow-hidden rounded-2xl bg-gray-100">
      {activeImage ? (
        <img
          src={activeImage}
          alt={listing.title}
          className="h-full w-full object-cover object-center"
        />
      ) : (

                                                                                                
                <div className="flex h-full items-center justify-center text-gray-400">                            
                  No photos available                                                                              
                </div>                                                                                             
              )}                                                                                                   
            </div>                                                                                                 
                                                                                                                   
            {images.length > 1 && (                                                                                
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">                                               
                {images.map((img, idx) => (                                                                        
                  <button                                                                                          
                    key={img.id}                                                                                   
                    type="button"                                                                                  
                    onClick={() => setSelectedImage(idx)}                                                          
                    className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition ${               
                      idx === selectedImage ? 'border-rose-600' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}                                                                                            
                  >                                                                                                
                    <img src={img.image} alt="" className="h-full w-full object-cover" />                          
                  </button>                                                                                        
                ))}                                                                                                
              </div>                                                                                               
            )}                                                                                                     
          </div>                                                                                                   
                                                                                                                   
          {/* Main 2-column content */}                                                                            
          <div className="mt-8 grid gap-10 lg:grid-cols-3">                                                        
            {/* Left: details */}                                                                                  
            <div className="space-y-8 lg:col-span-2">                                                              
              {/* Quick stats */}                                                                                  
              <div className="flex flex-wrap gap-6 border-b border-gray-200 pb-6 text-sm text-gray-700">           
                <span className="flex items-center gap-2">                                                         
                  <Users className="h-4 w-4 text-gray-400" />                                                      
                  {listing.max_guests} guests                                                                      
                </span>                                                                                            
                <span className="flex items-center gap-2">                                                         
                  <BedDouble className="h-4 w-4 text-gray-400" />                                                  
                  {listing.bedrooms} bedrooms · {listing.beds} beds                                                
                </span>                                                                                            
                <span className="flex items-center gap-2">                                                         
                  <Bath className="h-4 w-4 text-gray-400" />                                                       
                  {listing.bathrooms} bathrooms                                                                    
                </span>                                                                                            
              </div>                                                                                               
                                                                                                                   
              {/* Host */}                                                                                         
              <div className="flex items-start gap-4 border-b border-gray-200 pb-6">                               
                {listing.host.avatar ? (                                                                           
                  <img                                                                                             
                    src={listing.host.avatar}                                                                      
                    alt={listing.host.username}                                                                    
                    className="h-12 w-12 rounded-full object-cover"                                                
                  />                                                                                               
                ) : (                                                                                              
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100              
                  text-gray-500">                                                                                  
                    <User className="h-6 w-6" />                                                                   
                  </div>                                                                                           
                )}                                                                                                 
                <div>                                                                                              
                  <h2 className="font-semibold text-gray-900">                                                     
                    Hosted by {listing.host.first_name || listing.host.username}{' '}                              
                    {listing.host.last_name || ''}                                                                 
                  </h2>                                                                                            
                  {listing.host.bio && (                                                                           
                    <p className="mt-1 text-sm text-gray-600">{listing.host.bio}</p>                               
                  )}                                                                                               
                </div>                                                                                             
              </div>                                                                                               
                                                                                                                   
              {/* Description */}                                                                                  
              <div className="border-b border-gray-200 pb-6">                                                      
                <h2 className="text-xl font-semibold text-gray-900">About this place</h2>                          
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-700">                     
                  {listing.description}                                                                            
                </p>                                                                                               
              </div>                                                                                               
                                                                                                                   
              {/* Amenities */}
              {listing.amenities?.length > 0 && (
                <div className="border-b border-gray-200 pb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Amenities</h2>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {listing.amenities.map((amenity, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <Check className="h-4 w-4 shrink-0 text-rose-600" />
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
  
              <ReviewSection
      listingId={listing.id}
      hostId={listing.host.id}
      onReviewChange={fetchListing}
    />
</div>

  
            {/* Right: booking widget */}
            <div className="lg:col-span-1">
              <BookingWidget listing={listing} />
            </div>
          </div>
        </div>
      );
    }
