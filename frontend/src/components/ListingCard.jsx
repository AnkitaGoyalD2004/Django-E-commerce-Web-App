 import { Link } from 'react-router-dom';
    import { Heart, Star, MapPin } from 'lucide-react';
  
    export default function ListingCard({ listing, onToggleWishlist }) {
      const handleWishlistClick = (e) => {
        e.preventDefault(); // don't navigate to detail page
        e.stopPropagation();
        onToggleWishlist?.(listing.id);
      };
  
      return (
        <Link
          to={`/listings/${listing.id}`}
          className="group block overflow-hidden rounded-2xl border border-gray-200 bg-white transition            
          hover:shadow-md"
        >
          {/* Image */}
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
            {listing.cover_image ? (
              <img
                src={listing.cover_image}
                alt={listing.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
                No image
              </div>
            )}
  
            <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium        
            capitalize text-gray-800 backdrop-blur">
              {listing.property_type}
            </span>
  
            {onToggleWishlist && (
              <button
                type="button"
                onClick={handleWishlistClick}
                aria-label={listing.is_wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-gray-700 shadow-sm
                backdrop-blur transition hover:scale-110"
              >
                <Heart
                  className={`h-4 w-4 ${
                    listing.is_wishlisted ? 'fill-rose-500 text-rose-500' : 'text-gray-700'
                  }`}
                />
              </button>
            )}
          </div>
  
          {/* Info */} 
          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate font-semibold text-gray-900">{listing.title}</h3>
              {listing.average_rating !== null && (
                <div className="flex shrink-0 items-center gap-1 text-sm text-gray-800">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span>{listing.average_rating.toFixed(1)}</span>
                </div>
              )}
            </div>
  
            <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {listing.city}, {listing.country}
              </span>
            </p>
  
            <p className="mt-1 text-xs text-gray-400">
              {listing.max_guests} guests · {listing.bedrooms} bd · {listing.beds} beds ·{' '}
              {listing.bathrooms} ba
            </p>
  
            <p className="mt-3 text-sm text-gray-900">
              <span className="text-base font-bold">${Number(listing.price_per_night).toFixed(0)}</span>{' '}
              <span className="text-gray-500">/ night</span>
            </p>
          </div>
        </Link>                                                                                                    
      );
    }
