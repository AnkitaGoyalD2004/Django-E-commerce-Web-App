 import axios from 'axios';
  
    const API_BASE_URL = 'http://localhost:8000/api';                                                              
                                                                                                                   
    const api = axios.create({
      baseURL: API_BASE_URL,
    });
  
    api.interceptors.request.use((config) => {
      const token = localStorage.getItem('access');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  
    api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
  
        if (
          error.response?.status === 401 &&
          !originalRequest._retry &&
          !originalRequest.url?.includes('/auth/login/') &&
          !originalRequest.url?.includes('/auth/refresh/')
        ) {
          originalRequest._retry = true;
          const refresh = localStorage.getItem('refresh');
  
          if (refresh) {
            try {
              const res = await axios.post(`${API_BASE_URL}/auth/refresh/`, { refresh });
              localStorage.setItem('access', res.data.access);
              originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
              return api(originalRequest);
            } catch {
              localStorage.removeItem('access');
              localStorage.removeItem('refresh');
            }
          }
        }
  
        return Promise.reject(error);
      }
    );
  
    export default api;
