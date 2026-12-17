import { createContext, useContext, useEffect, useState } from 'react';
    import api from '../api/axios';
  
    const AuthContext = createContext(null);
  
    export function AuthProvider({ children }) { 
      const [user, setUser] = useState(null);
      const [loading, setLoading] = useState(true);
  
      const fetchMe = async () => {
        try {
          const res = await api.get('/auth/me/');
          setUser(res.data);
        } catch {
          localStorage.removeItem('access');
          localStorage.removeItem('refresh');
          setUser(null);
        } finally {
          setLoading(false);
        } 
      };
  
      useEffect(() => { 
        const token = localStorage.getItem('access');
        if (token) {
          fetchMe();
        } else {
          setLoading(false);
        }
      }, []);
  
      const login = async (username, password) => {
        const res = await api.post('/auth/login/', { username, password });
        localStorage.setItem('access', res.data.access); 
        localStorage.setItem('refresh', res.data.refresh);
        await fetchMe();
      };
  
      const register = async (payload) => {
        const res = await api.post('/auth/register/', payload);
        localStorage.setItem('access', res.data.access);
        localStorage.setItem('refresh', res.data.refresh);
        setUser(res.data.user);
      }; 
  
      const logout = () => { 
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        setUser(null);
      };
  
      return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: fetchMe }}>            
          {children}
        </AuthContext.Provider>
      );
    }
  
    export function useAuth() {
      return useContext(AuthContext);
    }
