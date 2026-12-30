 import { useState } from 'react';                                                                              
    import { Link, Navigate, useNavigate } from 'react-router-dom';                                                
    import { useAuth } from '../context/AuthContext';                                                              
    import { getErrorMessage } from '../utils/error';                                                              
                                                                                                                   
    export default function RegisterPage() {                                                                       
      const { user, register } = useAuth();                                                                        
      const navigate = useNavigate();                                                                              
                                                                                                                   
      const [form, setForm] = useState({                                                                           
        username: '',                                                                                              
        email: '',                                                                                                 
        first_name: '',                                                                                            
        last_name: '',                                                                                             
        password: '',                                                                                              
      });                                                                                                          
      const [error, setError] = useState('');                                                                      
      const [submitting, setSubmitting] = useState(false);                                                         
                                                                                                                   
      if (user) {                                                                                                  
        return <Navigate to="/" replace />;                                                                        
      }                                                                                                            
                                                                                                                   
      const handleChange = (e) => {                                                                                
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));                                         
      };                                                                                                           
                                                                                                                   
      const handleSubmit = async (e) => {                                                                          
        e.preventDefault();                                                                                        
        setError('');                                                                                              
        setSubmitting(true);                                                                                       
                                                                                                                   
        try {                                                                                                      
          await register({                                                                                         
            ...form,                                                                                               
            username: form.username.trim(),                                                                        
            email: form.email.trim(),                                                                              
          });                                                                                                      
          navigate('/');                                                                                           
        } catch (err) {                                                                                            
          setError(getErrorMessage(err, 'Could not create account. Please check your details.'));                  
        } finally {                                                                                                
          setSubmitting(false);                                                                                    
        }                                                                                                          
      };                                                                                                           
                                                                                                                   
      return (                                                                                                     
        <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">                               
          <div className="w-full rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">                       
            <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>                              
            <p className="mt-1 text-sm text-gray-500">Join StayHub to book or host unique stays.</p>               
                                                                                                                   
            {error && (                                                                                            
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">     
                {error}                                                                                            
              </div>                                                                                               
            )}                                                                                                     
                                                                                                                   
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">                                              
              <div className="grid grid-cols-2 gap-3">                                                             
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
              </div>                                                                                               
                                                                                                                   
              <div>                                                                                                
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">                     
                  Username *                                                                                       
                </label>                                                                                           
                <input                                                                                             
                  id="username"                                                                                    
                  name="username"                                                                                  
                  type="text"                                                                                      
                  required                                                                                         
                  autoComplete="username"                                                                          
                  value={form.username}                                                                            
                  onChange={handleChange}                                                                          
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none          
                  focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"                                       
                />                                                                                                 
              </div>                                                                                               
                                                                                                                   
              <div>                                                                                                
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">                        
                  Email *                                                                                          
                </label>                                                                                           
                <input                                                                                             
                  id="email"                                                                                       
                  name="email"                                                                                     
                  type="email"                                                                                     
                  required                                                                                         
                  autoComplete="email"                                                                             
                  value={form.email}                                                                               
                  onChange={handleChange}                                                                          
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none          
                  focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"                                       
                />                                                                                                 
              </div>                                                                                               
                                                                                                                   
              <div>                                                                                                
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">                     
                  Password *                                                                                       
                </label>                                                                                           
                <input                                                                                             
                  id="password"                                                                                    
                  name="password"                                                                                  
                  type="password"                                                                                  
                  required                                                                                         
                  autoComplete="new-password"                                                                      
                  value={form.password}                                                                            
                  onChange={handleChange}                                                                          
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none          
                  focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"                                       
                />                                                                                                 
                <p className="mt-1 text-xs text-gray-400">                                                         
                  Must be at least 8 characters and not too common.                                                
                </p>                                                                                               
              </div>                                                                                               
  
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 
                disabled:opacity-60"
              >
                {submitting ? 'Creating account...' : 'Sign up'}                                                   
              </button>
            </form>
  
            <p className="mt-6 text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-rose-600 hover:underline">
                Log in
              </Link>
            </p>
          </div>
        </div>
      );
    }
