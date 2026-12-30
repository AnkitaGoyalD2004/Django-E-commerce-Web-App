import { useEffect, useState } from 'react';
    import { useNavigate } from 'react-router-dom';
    import { Search, SlidersHorizontal, X } from 'lucide-react';
    import api from '../api/axios';
    import { useAuth } from '../context/AuthContext';
    import ListingCard from '../components/ListingCard';
    import { getErrorMessage } from '../utils/error';
  
    const PROPERTY_TYPES = [
      { value: '', label: 'All' },
      { value: 'apartment', label: 'Apartment' },
      { value: 'house', label: 'House' },
      { value: 'villa', label: 'Villa' },
      { value: 'cabin', label: 'Cabin' },
      { value: 'studio', label: 'Studio' },
    ];
  
    const INITIAL_FILTERS = {
      search: '',
      property_type: '',
      guests: '',
      min_price: '',
      max_price: '',
      check_in: '',
      check_out: '',
      ordering: '-created_at',
    };
  
    export default function HomePage() {
      const { user } = useAuth();
      const navigate = useNavigate();
  
      const [listings, setListings] = useState([]);
      const [filters, setFilters] = useState(INITIAL_FILTERS);
      const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
      const [showFilters, setShowFilters] = useState(false);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState('');
  
      useEffect(() => {
        const fetchListings = async () => {
          setLoading(true);
          setError('');
  
          try {
            const params = {};
            Object.entries(appliedFilters).forEach(([key, value]) => {
              if (value !== '' && value !== null && value !== undefined) {
                params[key] = value;
              }
            });
  
            // Only send dates if both are chosen (backend requires both) 
            if (!(params.check_in && params.check_out)) {
              delete params.check_in;
              delete params.check_out;
            }
  
            const res = await api.get('/listings/', { params });
            setListings(res.data);
          } catch (err) {
            setError(getErrorMessage(err, 'Failed to load listings.'));
          } finally { 
            setLoading(false);
          }
        };
  
        fetchListings();
      }, [appliedFilters]);
  
      const handleChange = (e) => { 
        setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
      };
  
      const handleSearchSubmit = (e) => { 
        e.preventDefault(); 
        if ((filters.check_in && !filters.check_out) || (!filters.check_in && filters.check_out)) { 
          setError('Please select both check-in and check-out dates.');
          return;
        }
        setAppliedFilters({ ...filters });
      }; 
  
      const handleTypeSelect = (type) => {
        const next = { ...filters, property_type: type };
        setFilters(next);
        setAppliedFilters(next); 
      };
  
      const handleOrderingChange = (e) => {
        const next = { ...filters, ordering: e.target.value };
        setFilters(next);
        setAppliedFilters(next); 
      };
  
      const handleReset = () => { 
        setFilters(INITIAL_FILTERS);
        setAppliedFilters(INITIAL_FILTERS);
        setError('');
      };
  
      const handleToggleWishlist = async (listingId) => {
        if (!user) { 
          navigate('/login');
          return;
        }
  
        try {
          const res = await api.post(`/listings/${listingId}/wishlist/`);                                          
          setListings((prev) =>                                                                                    
            prev.map((item) =>                                                                                     
              item.id === listingId ? { ...item, is_wishlisted: res.data.wishlisted } : item
            )
          );
        } catch (err) {
          setError(getErrorMessage(err, 'Could not update wishlist.'));                                            
        }
      };
  
      return (                                                                                                     
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">                                              
          {/* Header + Search bar */}                                                                              
          <div className="mb-6">                                                                                   
            <h1 className="text-3xl font-bold text-gray-900">Find your next stay</h1>                              
            <p className="mt-1 text-sm text-gray-500">                                                             
              Discover apartments, houses, villas, cabins, and studios around the world.                           
            </p>                                                                                                   
                                                                                                                   
            <form onSubmit={handleSearchSubmit} className="mt-5 space-y-3">                                        
              <div className="flex flex-col gap-3 sm:flex-row">                                                    
                <div className="relative flex-1">                                                                  
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2          
                  text-gray-400" />                                                                                
                  <input                                                                                           
                    name="search"                                                                                  
                    type="text"                                                                                    
                    placeholder="Search by city, country, or title..."                                             
                    value={filters.search}                                                                         
                    onChange={handleChange}                                                                        
                    className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm         
                    outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"                        
                  />                                                                                               
                </div>                                                                                             
                                                                                                                   
                <button                                                                                            
                  type="button"                                                                                    
                  onClick={() => setShowFilters((prev) => !prev)}                                                  
                  className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4
                  py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"                                       
                >                                                                                                  
                  <SlidersHorizontal className="h-4 w-4" />                                                        
                  Filters                                                                                          
                </button>                                                                                          
                                                                                                                   
                <button                                                                                            
                  type="submit"                                                                                    
                  className="rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
                >                                                                                                  
                  Search                                                                                           
                </button>                                                                                          
              </div>                                                                                               
                                                                                                                   
              {showFilters && (                                                                                    
                <div className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:grid-cols-2          
                lg:grid-cols-5">                                                                                   
                  <div>                                                                                            
                    <label className="block text-xs font-medium text-gray-600">Check-in</label>                    
                    <input                                                                                         
                      name="check_in"                                                                              
                      type="date"                                                                                  
                      value={filters.check_in}                                                                     
                      onChange={handleChange}                                                                      
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none      
                      focus:border-rose-500"                                                                       
                    />                                                                                             
                  </div>                                                                                           
                                                                                                                   
                  <div>                                                                                            
                    <label className="block text-xs font-medium text-gray-600">Check-out</label>                   
                    <input                                                                                         
                      name="check_out"                                                                             
                      type="date"                                                                                  
                      value={filters.check_out}                                                                    
                      onChange={handleChange}                                                                      
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none      
                      focus:border-rose-500"                                                                       
                    />                                                                                             
                  </div>                                                                                           
                                                                                                                   
                  <div>                                                                                            
                    <label className="block text-xs font-medium text-gray-600">Guests</label>                      
                    <input                                                                                         
                      name="guests"                                                                                
                      type="number"                                                                                
                      min="1"                                                                                      
                      placeholder="Any"                                                                            
                      value={filters.guests}                                                                       
                      onChange={handleChange}                                                                      
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none      
                      focus:border-rose-500"                                                                       
                    />                                                                                             
                  </div>                                                                                           
                                                                                                                   
                  <div>                                                                                            
                    <label className="block text-xs font-medium text-gray-600">Min price ($)</label>               
                    <input                                                                                         
                      name="min_price"                                                                             
                      type="number"                                                                                
                      min="0"                                                                                      
                      placeholder="0"                                                                              
                      value={filters.min_price}                                                                    
                      onChange={handleChange}                                                                      
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none      
                      focus:border-rose-500"                                                                       
                    />                                                                                             
                  </div>                                                                                           
                                                                                                                   
                  <div>                                                                                            
                    <label className="block text-xs font-medium text-gray-600">Max price ($)</label>               
                    <input                                                                                         
                      name="max_price"                                                                             
                      type="number"                                                                                
                      min="0"                                                                                      
                      placeholder="Any"                                                                            
                      value={filters.max_price}                                                                    
                      onChange={handleChange}                                                                      
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none      
                      focus:border-rose-500"                                                                       
                    />                                                                                             
                  </div>                                                                                           
                </div>                                                                                             
              )}                                                                                                   
            </form>                                                                                                
          </div>                                                                                                   
                                                                                                                   
          {/* Category pills + Sort */}                                                                            
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">                                 
            <div className="flex flex-wrap items-center gap-2">                                                    
              {PROPERTY_TYPES.map((type) => {                                                                      
                const active = filters.property_type === type.value;                                               
                return (                                                                                           
                  <button                                                                                          
                    key={type.value || 'all'}                                                                      
                    type="button"                                                                                  
                    onClick={() => handleTypeSelect(type.value)}                                                   
                    className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${                  
                      active                                                                                       
                        ? 'border-gray-900 bg-gray-900 text-white'                                                 
                        : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'                           
                    }`}                                                                                            
                  >                                                                                                
                    {type.label}                                                                                   
                  </button>                                                                                        
                );                                                                                                 
              })}                                                                                                  
            </div>                                                                                                 
                                                                                                                   
            <div className="flex items-center gap-3">                                                              
              <select                                                                                              
                name="ordering"                                                                                    
                value={filters.ordering}                                                                           
                onChange={handleOrderingChange}                                                                    
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700            
                outline-none focus:border-rose-500"                                                                
              >                                                                                                    
                <option value="-created_at">Newest</option>                                                        
                <option value="price_per_night">Price: Low to High</option>                                        
                <option value="-price_per_night">Price: High to Low</option>                                       
              </select>                                                                                            
                                                                                                                   
              <button                                                                                              
                type="button"                                                                                      
                onClick={handleReset}                                                                              
                className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-800"          
              >                                                                                                    
                <X className="h-4 w-4" />                                                                          
                Clear                                                                                              
              </button>                                                                                            
            </div>                                                                                                 
          </div>                                                                                                   
                                                                                                                   
          {/* Error */}                                                                                            
          {error && (                                                                                              
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">       
              {error}                                                                                              
            </div>                                                                                                 
          )}                                                                                                       
                                                                                                                   
          {/* Results */}                                                                                          
          {loading ? (                                                                                             
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">                              
              {Array.from({ length: 8 }).map((_, idx) => (                                                         
                <div key={idx} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">            
                  <div className="aspect-[4/3] animate-pulse bg-gray-200" />                                       
                  <div className="space-y-2 p-4">                                                                  
                    <div className="h-4 w-2/3 animate-pulse rounded bg-gray-200" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-1/4 animate-pulse rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">     
              <h2 className="text-lg font-semibold text-gray-900">No listings found</h2>
              <p className="mt-1 text-sm text-gray-500">
                Try adjusting your filters, or add a listing from Django Admin to get started.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          )}
        </div>
      );
    }
