 import { useEffect, useState } from 'react';
    import { Camera, CheckCircle2, User } from 'lucide-react';
    import api from '../api/axios';
    import { useAuth } from '../context/AuthContext';
    import { getErrorMessage } from '../utils/error';
  
    export default function ProfilePage() {
      const { user, refreshUser } = useAuth(); 
  
      const [form, setForm] = useState({ 
        first_name: '',
        last_name: '',
        email: '',
        phone: '', 
        bio: '', 
      });
      const [avatarFile, setAvatarFile] = useState(null);
      const [avatarPreview, setAvatarPreview] = useState('');
      const [saving, setSaving] = useState(false);
      const [error, setError] = useState('');
      const [success, setSuccess] = useState(''); 
  
      useEffect(() => {
        if (!user) return;
        setForm({ 
          first_name: user.first_name || '',
          last_name: user.last_name || '',
          email: user.email || '',
          phone: user.phone || '',
          bio: user.bio || '', 
        });
        setAvatarPreview(user.avatar || ''); 
      }, [user]);
  
      const handleChange = (e) => { 
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value })); 
      };
  
      const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
      };
  
      const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); 
        setSuccess('');
        setSaving(true);
  
        try {
          if (avatarFile) {
            const formData = new FormData();
            Object.entries(form).forEach(([key, value]) => {
              formData.append(key, value);
            });
            formData.append('avatar', avatarFile);
            await api.patch('/auth/me/', formData);
          } else { 
            await api.patch('/auth/me/', form);
          }
  
          await refreshUser(); // updates Navbar avatar & name immediately
          setAvatarFile(null);
          setSuccess('Profile updated successfully.');
        } catch (err) {
          setError(getErrorMessage(err, 'Could not update profile.')); 
        } finally {
          setSaving(false);
        }
      };
  
      if (!user) return null;
  
      return (
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
              <p className="mt-1 text-sm text-gray-500">
                Update your personal details and profile photo.
              </p>
            </div>
  
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                user.is_host
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {user.is_host ? 'Host' : 'Guest'}
            </span>
          </div>
  
          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
  
          {success && (
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3
            text-sm text-green-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {success}
            </div>
          )}
  
          <form 
            onSubmit={handleSubmit}
            className="mt-6 space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            {/* Avatar */}
            <div className="flex items-center gap-5">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-gray-200 
              bg-gray-100">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt={user.username}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-gray-400">
                    <User className="h-8 w-8" />
                  </div>
                )}
              </div>
  
              <div>
                <p className="text-sm font-semibold text-gray-900">@{user.username}</p>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border   
                border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                  <Camera className="h-3.5 w-3.5" />
                  Change photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"                                                                             
                  />                                                                                               
                </label>
              </div>
            </div>
  
            {/* Fields */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-700">
                  First name
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"                                                                                      
                  value={form.first_name}                                                                          
                  onChange={handleChange}                                                                          
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none          
                  focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"                                       
                />                                                                                                 
              </div>                                                                                               
                                                                                                                   
              <div>                                                                                                
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-700">                    
                  Last name                                                                                        
                </label>                                                                                           
                <input                                                                                             
                  id="last_name"                                                                                   
                  name="last_name"                                                                                 
                  type="text"                                                                                      
                  value={form.last_name}                                                                           
                  onChange={handleChange}                                                                          
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none          
                  focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"                                       
                />                                                                                                 
              </div>                                                                                               
                                                                                                                   
              <div>                                                                                                
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">                        
                  Email                                                                                            
                </label>                                                                                           
                <input                                                                                             
                  id="email"                                                                                       
                  name="email"                                                                                     
                  type="email"                                                                                     
                  required                                                                                         
                  value={form.email}                                                                               
                  onChange={handleChange}                                                                          
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none          
                  focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"                                       
                />                                                                                                 
              </div>                                                                                               
                                                                                                                   
              <div>                                                                                                
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">                        
                  Phone                                                                                            
                </label>                                                                                           
                <input                                                                                             
                  id="phone"                                                                                       
                  name="phone"                                                                                     
                  type="text"                                                                                      
                  value={form.phone}                                                                               
                  onChange={handleChange}                                                                          
                  placeholder="+91 98765 43210"                                                                    
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none          
                  focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"                                       
                />                                                                                                 
              </div>                                                                                               
                                                                                                                   
              <div className="sm:col-span-2">                                                                      
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700">                          
                  Bio                                                                                              
                </label>                                                                                           
                <textarea                                                                                          
                  id="bio"                                                                                         
                  name="bio"                                                                                       
                  rows={4}                                                                                         
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Tell guests or hosts a little about yourself..."
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none          
                  focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>
  
            <div className="flex justify-end border-t border-gray-100 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-rose-700   
                disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      );
    }
