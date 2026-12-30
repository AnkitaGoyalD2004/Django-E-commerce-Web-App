import { useState } from 'react';
    import { Link, useNavigate } from 'react-router-dom';
    import { Home, Heart, Briefcase, LayoutDashboard, User, LogOut, Menu, X } from 'lucide-react';
    import { useAuth } from '../context/AuthContext';
  
    export default function Navbar() {
      const { user, logout } = useAuth();
      const navigate = useNavigate();
      const [menuOpen, setMenuOpen] = useState(false);
  
      const handleLogout = () => {
        logout();
        setMenuOpen(false);
        navigate('/');
      };
  
      return (
        <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">          
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 text-xl font-bold text-rose-600"
            >
              <Home className="h-6 w-6" />
              <span>StayHub</span>
            </Link>
  
            {/* Desktop nav */}
            <nav className="hidden items-center gap-5 md:flex">
              <Link to="/" className="text-sm font-medium text-gray-700 hover:text-rose-600">
                Explore
              </Link>
                                                                                                                   
              {user ? (                                                                                            
                <>                                                                                                 
                  <Link                                                                                            
                    to="/trips"                                                                                    
                    className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-rose-600"    
                  >                                                                                                
                    <Briefcase className="h-4 w-4" />                                                              
                    My Trips                                                                                       
                  </Link>                                                                                          
                  <Link                                                                                            
                    to="/wishlists"                                                                                
                    className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-rose-600"    
                  >                                                                                                
                    <Heart className="h-4 w-4" />                                                                  
                    Wishlists                                                                                      
                  </Link>                                                                                          
                  <Link                                                                                            
                    to="/host"                                                                                     
                    className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-rose-600"    
                  >                                                                                                
                    <LayoutDashboard className="h-4 w-4" />                                                        
                    Host                                                                                           
                  </Link>                                                                                          
                  <Link                                                                                            
                    to="/profile"                                                                                  
                    className="flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1.5 text-sm     
                    font-medium text-gray-700 hover:border-gray-300"                                               
                  >                                                                                                
                    {user.avatar ? (                                                                               
                      <img                                                                                         
                        src={user.avatar}                                                                          
                        alt={user.username}                                                                        
                        className="h-6 w-6 rounded-full object-cover"                                              
                      />                                                                                           
                    ) : (                                                                                          
                      <User className="h-4 w-4" />                                                                 
                    )}                                                                                             
                    <span>{user.first_name || user.username}</span>                                                
                  </Link>                                                                                          
                  <button                                                                                          
                    onClick={handleLogout}                                                                         
                    className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-rose-600"      
                  >                                                                                                
                    <LogOut className="h-4 w-4" />                                                                 
                    Logout                                                                                         
                  </button>                                                                                        
                </>                                                                                                
              ) : (                                                                                                
                <div className="flex items-center gap-3">                                                          
                  <Link                                                                                            
                    to="/login"                                                                                    
                    className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"           
                  >                                                                                                
                    Log in                                                                                         
                  </Link>                                                                                          
                  <Link                                                                                            
                    to="/register"                                                                                 
                    className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"  
                  >                                                                                                
                    Sign up                                                                                        
                  </Link>                                                                                          
                </div>                                                                                             
              )}                                                                                                   
            </nav>                                                                                                 
                                                                                                                   
            {/* Mobile menu button */}                                                                             
            <button                                                                                                
              onClick={() => setMenuOpen((prev) => !prev)}                                                         
              className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"                                 
              aria-label="Toggle menu"                                                                             
            >                                                                                                      
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}                                
            </button>                                                                                              
          </div>                                                                                                   
                                                                                                                   
          {/* Mobile nav */}                                                                                       
          {menuOpen && (                                                                                           
            <div className="border-t border-gray-200 bg-white px-4 py-3 md:hidden">                                
              <div className="flex flex-col gap-3">                                                                
                <Link to="/" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-gray-700">     
                  Explore                                                                                          
                </Link>                                                                                            
                {user ? (                                                                                          
                  <>                                                                                               
                    <Link to="/trips" onClick={() => setMenuOpen(false)} className="text-sm font-medium            
                    text-gray-700">                                                                                
                      My Trips                                                                                     
                    </Link>                                                                                        
                    <Link to="/wishlists" onClick={() => setMenuOpen(false)} className="text-sm font-medium        
                    text-gray-700">                                                                                
                      Wishlists                                                                                    
                    </Link>                                                                                        
                    <Link to="/host" onClick={() => setMenuOpen(false)} className="text-sm font-medium             
                    text-gray-700">                                                                                
                      Host Dashboard                                                                               
                    </Link>                                                                                        
                    <Link to="/profile" onClick={() => setMenuOpen(false)} className="text-sm font-medium          
                    text-gray-700">                                                                                
                      Profile ({user.username})                                                                    
                    </Link>                                                                                        
                    <button                                                                                        
                      onClick={handleLogout}                                                                       
                      className="text-left text-sm font-medium text-rose-600"                                      
                    >                                                                                              
                      Logout                                                                                       
                    </button>                                                                                      
                  </>                                                                                              
                ) : (                                                                                              
                  <>                                                                                               
                    <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm font-medium            
                    text-gray-700">                                                                                
                      Log in                                                                                       
                    </Link>                                                                                        
                    <Link to="/register" onClick={() => setMenuOpen(false)} className="text-sm font-medium         
                    text-rose-600">                                                                                
                      Sign up                                                                                      
                    </Link>                                                                                        
                  </>                                                                                              
                )}                                                                                                 
              </div>                                                                                               
            </div>                                                                                                 
          )}                                                                                                       
        </header>                                                                                                  
      );                                                                                                           
    }         