import { useEffect, useState } from 'react';                                                                   
    import { Link } from 'react-router-dom';                                                                       
    import api from '../api/axios';                                                                                
    import ListingCard from '../components/ListingCard';                                                           
    import { getErrorMessage } from '../utils/error';                                                              
                                                                                                                   
    export default function WishlistsPage() {                                                                      
      const [items, setItems] = useState([]);                                                                      
      const [loading, setLoading] = useState(true);                                                                
      const [error, setError] = useState('');                                                                      
                                                                                                                   
      useEffect(() => {                                                                                            
        const fetchWishlists = async () => {                                                                       
          setLoading(true);                                                                                        
          setError('');                                                                                            
          try {                                                                                                    
            const res = await api.get('/listings/wishlists/');                                                     
            setItems(res.data);                                                                                    
          } catch (err) {                                                                                          
            setError(getErrorMessage(err, 'Failed to load your wishlists.'));                                      
          } finally {                                                                                              
            setLoading(false);                                                                                     
          }                                                                                                        
        };                                                                                                         
                                                                                                                   
        fetchWishlists();                                                                                          
      }, []);                                                                                                      
                                                                                                                   
      const handleToggleWishlist = async (listingId) => {                                                          
        setError('');                                                                                              
        try {                                                                                                      
          const res = await api.post(`/listings/${listingId}/wishlist/`);                                          
          if (!res.data.wishlisted) {                                                                              
            setItems((prev) => prev.filter((item) => item.listing.id !== listingId));                              
          }                                                                                                        
        } catch (err) {                                                                                            
          setError(getErrorMessage(err, 'Could not update wishlist.'));                                            
        }                                                                                                          
      };                                                                                                           
                                                                                                                   
      return (                                                                                                     
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">                                              
          <h1 className="text-3xl font-bold text-gray-900">Wishlists</h1>                                          
          <p className="mt-1 text-sm text-gray-500">Places you&apos;ve saved for later.</p>                        
                                                                                                                   
          {error && (                                                                                              
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">       
              {error}                                                                                              
            </div>                                                                                                 
          )}                                                                                                       
                                                                                                                   
          {loading ? (                                                                                             
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">                         
              {Array.from({ length: 4 }).map((_, idx) => (                                                         
                <div key={idx} className="h-72 animate-pulse rounded-2xl border border-gray-200 bg-white" />       
              ))}                                                                                                  
            </div>                                                                                                 
          ) : items.length === 0 ? (                                                                               
            <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <h2 className="text-lg font-semibold text-gray-900">No saved listings yet</h2>                       
              <p className="mt-1 text-sm text-gray-500">                                                           
                Tap the heart icon on any stay to save it here.                                                    
              </p>                                                                                                 
              <Link                                                                                                
                to="/"                                                                                             
                className="mt-5 inline-block rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white   
                hover:bg-rose-700"                                                                                 
              >                                                                                                    
                Explore listings                                                                                   
              </Link>                                                                                              
            </div>                                                                                                 
          ) : (                                                                                                    
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => (
                <ListingCard
                  key={item.id}
                  listing={{ ...item.listing, is_wishlisted: true }}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          )}
        </div>
      );
    }