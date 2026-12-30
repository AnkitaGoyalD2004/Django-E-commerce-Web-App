    import { useEffect, useState } from 'react';                           
    import { Link, useNavigate, useParams } from 'react-router-dom';       
    import { ArrowLeft, Trash2, Upload } from 'lucide-react';              
    import api from '../api/axios';                                        
    import { useAuth } from '../context/AuthContext';                      
    import { getErrorMessage } from '../utils/error';                      
                                                                           
    const INITIAL_FORM = {                                                 
      title: '',                                                           
      description: '',                                                     
      property_type: 'apartment',                                          
      country: '',                                                         
      city: '',                                                            
      address: '',                                                         
      price_per_night: '',                                                 
      max_guests: 1,                                                       
      bedrooms: 1,                                                         
      beds: 1,                                                             
      bathrooms: 1,                                                        
      amenitiesText: '',                                                   
      is_active: true,                                                     
    };                                                                     
                                                                           
    export default function ListingFormPage() {                            
      const { id } = useParams();                                          
      const isEdit = Boolean(id);                                          
      const navigate = useNavigate();                                      
      const { refreshUser } = useAuth();                                   
                                                                           
      const [form, setForm] = useState(INITIAL_FORM);                      
      const [existingImages, setExistingImages] = useState([]);            
      const [selectedFiles, setSelectedFiles] = useState([]);              
      const [loading, setLoading] = useState(isEdit);                      
      const [saving, setSaving] = useState(false);                         
      const [error, setError] = useState('');                              
                                                                           
      useEffect(() => {                                                    
        if (!isEdit) return;                                               
                                                                           
        const fetchListing = async () => {                                 
          setLoading(true);                                                
          setError('');                                                    
          try {                                                            
            const res = await api.get(`/listings/${id}/`);                 
            const data = res.data;                                         
            setForm({                                                      
              title: data.title,                                           
              description: data.description,                               
              property_type: data.property_type,                           
              country: data.country,                                       
              city: data.city,                                             
              address: data.address,                                       
              price_per_night: data.price_per_night,                       
              max_guests: data.max_guests,                                 
              bedrooms: data.bedrooms,                                     
              beds: data.beds,                                             
              bathrooms: data.bathrooms,                                   
              amenitiesText: (data.amenities || []).join(', '),            
              is_active: data.is_active,                                   
            });                                                            
            setExistingImages(data.images || []);                          
          } catch (err) {                                                  
            setError(getErrorMessage(err, 'Could not load listing.'));     
          } finally {                                                      
            setLoading(false);                                             
          }                                                                
        };                                                                 
                                                                           
        fetchListing();                                                    
      }, [id, isEdit]);                                                    
                                                                           
      const handleChange = (e) => {                                        
        const { name, value, type, checked } = e.target;                   
        setForm((prev) => ({                                               
          ...prev,                                                         
          [name]: type === 'checkbox' ? checked : value,                   
        }));                                                               
      };                                                                   
                                                                           
       const handleFilesChange = (e) => {
      const newFiles = Array.from(e.target.files || []);
      if (newFiles.length === 0) return;
  
      setSelectedFiles((prev) => [...prev, ...newFiles]);
      e.target.value = ''; // allows selecting the same file again after removing it
    };
  
    const handleRemoveSelectedFile = (indexToRemove) => {
      setSelectedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    };
                                                               
                                                                           
      const handleDeleteExistingImage = async (imageId) => {               
        setError('');                                                      
        try {                                                              
          await api.delete(`/listings/${id}/images/${imageId}/`);          
          setExistingImages((prev) => prev.filter((img) => img.id !==      
          imageId));                                                       
        } catch (err) {                                                    
          setError(getErrorMessage(err, 'Could not delete image.'));       
        }                                                                  
      };                                                                   
                                                                           
      const handleSubmit = async (e) => {                                  
        e.preventDefault();                                                
        setError('');                                                      
        setSaving(true);                                                   
                                                                           
        const payload = {                                                  
          title: form.title.trim(),                                        
          description: form.description.trim(),                            
          property_type: form.property_type,                               
          country: form.country.trim(),                                    
          city: form.city.trim(),                                          
          address: form.address.trim(),                                    
          price_per_night: Number(form.price_per_night),                   
          max_guests: Number(form.max_guests),                             
          bedrooms: Number(form.bedrooms),                                 
          beds: Number(form.beds),                                         
          bathrooms: Number(form.bathrooms),                               
          amenities: form.amenitiesText                                    
            .split(',')                                                    
            .map((item) => item.trim())                                    
            .filter(Boolean),                                              
          is_active: form.is_active,                                       
        };                                                                 
                                                                           
        try {                                                              
          let listingId = id;                                              
                                                                           
          if (isEdit) {                                                    
            await api.patch(`/listings/${id}/`, payload);                  
          } else {                                                         
            const res = await api.post('/listings/', payload);             
            listingId = res.data.id;                                       
          }                                                                
                                                                           
          // Upload new images if any were selected                        
          if (selectedFiles.length > 0) {                                  
            const formData = new FormData();                               
            selectedFiles.forEach((file) => formData.append('images',      
            file));                                                        
            await api.post(`/listings/${listingId}/images/`, formData);    
          }                                                                
                                                                           
          if (!isEdit) {                                                   
            await refreshUser(); // sync is_host flag from backend         
          }                                                                
                                                                           
          navigate('/host');                                               
        } catch (err) {                                                    
          setError(getErrorMessage(err, 'Could not save listing.'));       
        } finally {                                                        
          setSaving(false);                                                
        }                                                                  
      };                                                                   
                                                                           
      if (loading) {                                                       
        return (                                                           
          <div className="mx-auto max-w-3xl px-4 py-12 text-center text-sm 
          text-gray-500">                                                  
            Loading listing...                                             
          </div>                                                           
        );                                                                 
      }                                                                    
                                                                           
      return (                                                             
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">      
          <Link                                                            
            to="/host"                                                     
            className="mb-4 inline-flex items-center gap-1.5 text-sm       
            font-medium text-gray-600 hover:text-gray-900"                 
          >                                                                
            <ArrowLeft className="h-4 w-4" />                              
            Back to Host Dashboard                                         
          </Link>                                                          
                                                                           
          <h1 className="text-3xl font-bold text-gray-900">                
            {isEdit ? 'Edit Listing' : 'Create a New Listing'}             
          </h1>                                                            
          <p className="mt-1 text-sm text-gray-500">                       
            Share your property details and upload photos.                 
          </p>                                                             
                                                                           
          {error && (                                                      
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50
            px-4 py-3 text-sm text-red-700">                               
              {error}                                                      
            </div>                                                         
          )}                                                               
                                                                           
          <form                                                            
            onSubmit={handleSubmit}                                        
            className="mt-6 space-y-6 rounded-2xl border border-gray-200   
            bg-white p-6 shadow-sm"                                        
          >                                                                
            <div className="grid gap-4 sm:grid-cols-2">                    
              <div className="sm:col-span-2">                              
                <label className="block text-sm font-medium                
                text-gray-700">Title *</label>                             
                <input                                                     
                  name="title"                                             
                  type="text"                                              
                  required                                                 
                  value={form.title}                                       
                  onChange={handleChange}                                  
                  placeholder="e.g. Cozy Seaside Villa"                    
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  px-3 py-2 text-sm outline-none focus:border-rose-500     
                  focus:ring-2 focus:ring-rose-500/20"                     
                />                                                         
              </div>                                                       
                                                                           
              <div className="sm:col-span-2">                              
                <label className="block text-sm font-medium                
                text-gray-700">Description *</label>                       
                <textarea                                                  
                  name="description"                                       
                  rows={4}                                                 
                  required                                                 
                  value={form.description}                                 
                  onChange={handleChange}                                  
                  placeholder="Describe the space, neighborhood, and       
                  highlights..."                                           
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  px-3 py-2 text-sm outline-none focus:border-rose-500     
                  focus:ring-2 focus:ring-rose-500/20"                     
                />                                                         
              </div>                                                       
                                                                           
              <div>                                                        
                <label className="block text-sm font-medium                
                text-gray-700">Property type *</label>                     
                <select                                                    
                  name="property_type"                                     
                  value={form.property_type}                               
                  onChange={handleChange}                                  
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  bg-white px-3 py-2 text-sm outline-none                  
                  focus:border-rose-500"                                   
                >                                                          
                  <option value="apartment">Apartment</option>             
                  <option value="house">House</option>                     
                  <option value="villa">Villa</option>                     
                  <option value="cabin">Cabin</option>                     
                  <option value="studio">Studio</option>                   
                </select>                                                  
              </div>                                                       
                                                                           
              <div>                                                        
                <label className="block text-sm font-medium text-gray-700">
                  Price per night ($) *                                    
                </label>                                                   
                <input                                                     
                  name="price_per_night"                                   
                  type="number"                                            
                  min="1"                                                  
                  step="0.01"                                              
                  required                                                 
                  value={form.price_per_night}                             
                  onChange={handleChange}                                  
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  px-3 py-2 text-sm outline-none focus:border-rose-500"    
                />                                                         
              </div>                                                       
                                                                           
              <div>                                                        
                <label className="block text-sm font-medium                
                text-gray-700">City *</label>                              
                <input                                                     
                  name="city"                                              
                  type="text"                                              
                  required                                                 
                  value={form.city}                                        
                  onChange={handleChange}                                  
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  px-3 py-2 text-sm outline-none focus:border-rose-500"    
                />                                                         
              </div>                                                       
                                                                           
              <div>                                                        
                <label className="block text-sm font-medium                
                text-gray-700">Country *</label>                           
                <input                                                     
                  name="country"                                           
                  type="text"                                              
                  required                                                 
                  value={form.country}                                     
                  onChange={handleChange}                                  
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  px-3 py-2 text-sm outline-none focus:border-rose-500"    
                />                                                         
              </div>                                                       
                                                                           
              <div className="sm:col-span-2">                              
                <label className="block text-sm font-medium                
                text-gray-700">Address *</label>                           
                <input                                                     
                  name="address"                                           
                  type="text"                                              
                  required                                                 
                  value={form.address}                                     
                  onChange={handleChange}                                  
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  px-3 py-2 text-sm outline-none focus:border-rose-500"    
                />                                                         
              </div>                                                       
            </div>                                                         
                                                                           
            {/* Capacity */}                                               
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">        
              <div>                                                        
                <label className="block text-sm font-medium                
                text-gray-700">Max guests</label>                          
                <input                                                     
                  name="max_guests"                                        
                  type="number"                                            
                  min="1"                                                  
                  required                                                 
                  value={form.max_guests}                                  
                  onChange={handleChange}                                  
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  px-3 py-2 text-sm outline-none focus:border-rose-500"    
                />                                                         
              </div>                                                       
              <div>                                                        
                <label className="block text-sm font-medium                
                text-gray-700">Bedrooms</label>                            
                <input                                                     
                  name="bedrooms"                                          
                  type="number"                                            
                  min="1"                                                  
                  required                                                 
                  value={form.bedrooms}                                    
                  onChange={handleChange}                                  
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  px-3 py-2 text-sm outline-none focus:border-rose-500"    
                />                                                         
              </div>                                                       
              <div>                                                        
                <label className="block text-sm font-medium                
                text-gray-700">Beds</label>                                
                <input                                                     
                  name="beds"                                              
                  type="number"                                            
                  min="1"                                                  
                  required                                                 
                  value={form.beds}                                        
                  onChange={handleChange}                                  
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  px-3 py-2 text-sm outline-none focus:border-rose-500"    
                />                                                         
              </div>                                                       
              <div>                                                        
                <label className="block text-sm font-medium                
                text-gray-700">Bathrooms</label>                           
                <input                                                     
                  name="bathrooms"                                         
                  type="number"                                            
                  min="1"                                                  
                  required                                                 
                  value={form.bathrooms}                                   
                  onChange={handleChange}                                  
                  className="mt-1 w-full rounded-lg border border-gray-300 
                  px-3 py-2 text-sm outline-none focus:border-rose-500"    
                />                                                         
              </div>                                                       
            </div>                                                         
                                                                           
            {/* Amenities */}                                              
            <div>                                                          
              <label className="block text-sm font-medium text-gray-700">  
                Amenities (comma-separated)                                
              </label>                                                     
              <input                                                       
                name="amenitiesText"                                       
                type="text"                                                
                value={form.amenitiesText}                                 
                onChange={handleChange}                                    
                placeholder="WiFi, Kitchen, Air Conditioning, Free Parking"
                className="mt-1 w-full rounded-lg border border-gray-300   
                px-3 py-2 text-sm outline-none focus:border-rose-500"      
              />                                                           
            </div>                                                         
                                                                           
            {/* Existing images (edit mode) */}                            
            {isEdit && existingImages.length > 0 && (                      
              <div>                                                        
                <label className="block text-sm font-medium                
                text-gray-700">Current photos</label>                      
                <div className="mt-2 grid grid-cols-3 gap-3                
                sm:grid-cols-4">                                           
                  {existingImages.map((img) => (                           
                    <div key={img.id} className="group relative            
                    aspect-square overflow-hidden rounded-xl bg-gray-100"> 
                      <img src={img.image} alt="" className="h-full w-full 
                      object-cover" />                                     
                      <button                                              
                        type="button"                                      
                        onClick={() => handleDeleteExistingImage(img.id)}  
                        className="absolute right-1.5 top-1.5 rounded-full 
                        bg-white/90 p-1.5 text-red-600 shadow              
                        hover:bg-white"                                    
                        title="Delete photo"                               
                      >                                                    
                        <Trash2 className="h-3.5 w-3.5" />                 
                      </button>                                            
                    </div>                                                 
                  ))}                                                      
                </div>                                                     
              </div>                                                       
            )}                                                             
                                                                           
            {/* Upload new photos */}                                      
            <div>                                                          
              <label className="block text-sm font-medium text-gray-700">  
                {isEdit ? 'Upload more photos' : 'Photos'}                 
              </label>                                                     
              <label className="mt-1 flex cursor-pointer items-center      
              justify-center gap-2 rounded-xl border border-dashed         
              border-gray-300 bg-gray-50 px-4 py-6 text-sm text-gray-600   
              hover:border-rose-400 hover:bg-rose-50/40">                  
                <Upload className="h-4 w-4" />                             
                <span>                                                     
                  {selectedFiles.length > 0                                
                    ? `${selectedFiles.length} file(s) selected`           
                    : 'Click to select images'}                            
                </span>                                                    
                <input                                                     
                  type="file"                                              
                  accept="image/*"                                         
                  multiple                                                 
                  onChange={handleFilesChange}                             
                  className="hidden"                                       
                />                                                         
              </label>   
              {selectedFiles.length > 0 && (
      <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {selectedFiles.map((file, idx) => (
          <div
            key={`${file.name}-${idx}`}
            className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
          >
            <img
              src={URL.createObjectURL(file)}
              alt={file.name}
              className="aspect-square w-full object-cover"
            />
            <button
              type="button"
              onClick={() => handleRemoveSelectedFile(idx)}
              className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1.5 text-red-600 shadow             
              hover:bg-white"
              title="Remove photo"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <p className="truncate bg-white px-2 py-1 text-[11px] text-gray-600">
              {file.name} 
            </p> 
          </div>
        ))}
      </div>
    )}
                                                  
            </div>                                                         
                                                                           
            {/* Active checkbox */}                                        
            <label className="flex items-center gap-2 text-sm              
            text-gray-700">                                                
              <input                                                       
                name="is_active"                                           
                type="checkbox"                                            
                checked={form.is_active}                                   
                onChange={handleChange}                                    
                className="h-4 w-4 rounded border-gray-300 text-rose-600   
                focus:ring-rose-500"                                       
              />                                                           
              Listing is active and visible to guests                      
            </label>                                                       
                                                                           
            <div className="flex items-center justify-end gap-3 border-t   
            border-gray-100 pt-4">                                         
              <Link                                                        
                to="/host"                                                 
                className="rounded-xl border border-gray-300 px-5 py-2.5   
                text-sm font-medium text-gray-700 hover:bg-gray-50"        
              >                                                            
                Cancel                                                     
              </Link>                                                      
              <button                                                      
                type="submit"                                              
                disabled={saving}                                          
                className="rounded-xl bg-rose-600 px-6 py-2.5 text-sm      
                font-semibold text-white hover:bg-rose-700                 
                disabled:opacity-60"                                       
              >                                                            
                {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Publish listing'}                                                  
              </button>                                                    
            </div>                                                         
          </form>                                                          
        </div>                                                             
      );                                                                   
    } 