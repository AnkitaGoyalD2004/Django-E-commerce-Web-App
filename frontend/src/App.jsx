                                                                                                               
    import { Route, Routes } from 'react-router-dom';                                                              
    import Navbar from './components/Navbar';                                                                      
    import ProtectedRoute from './components/ProtectedRoute';                                                      
    import LoginPage from './pages/LoginPage';
    import RegisterPage from './pages/RegisterPage'; 
    import HomePage from './pages/HomePage';
    import ListingDetailPage from './pages/ListingDetailPage';
    import MyTripsPage from './pages/MyTripsPage';
    import WishlistsPage from './pages/WishlistsPage';
    import HostDashboardPage from './pages/HostDashboardPage';             
    import ListingFormPage from './pages/ListingFormPage';
    import ProfilePage from "./pages/ProfilePage"

    function Placeholder({ title }) {                                                                              
      return (                                                                                                     
        <div className="mx-auto max-w-7xl px-4 py-12">                                                             
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>                                            
        </div>                                                                                                     
      );                                                                                                           
    }                                                                                                              
                                                                                                                   
    export default function App() {                                                                                
      return (                                                                                                     
        <div className="flex min-h-screen flex-col">                                                               
          <Navbar />                                                                                               
                                                                                                                   
          <main className="flex-1">                                                                                
            <Routes>                                                                                               
              {/* Public routes */}                                                                                
              <Route path="/" element={<HomePage />} />           
               <Route path="/listings/:id" element={<ListingDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
                                                                                                     
              {/* Protected routes */}                                                                             
           <Route
      path="/trips"
      element={
        <ProtectedRoute>
          <MyTripsPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/wishlists"
      element={
        <ProtectedRoute>
          <WishlistsPage />
        </ProtectedRoute>
      }
    />
                                                                                                   
              <Route                                                                 
      path="/host"                                                         
      element={                                                            
        <ProtectedRoute>                                                   
          <HostDashboardPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/host/listings/new"
      element={
        <ProtectedRoute>
          <ListingFormPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/host/listings/:id/edit"
      element={
        <ProtectedRoute>
          <ListingFormPage />
        </ProtectedRoute>
      }
    />

           <Route
      path="/profile"
      element={
        <ProtectedRoute>
          <ProfilePage />
        </ProtectedRoute>
      }
    />

  
              {/* 404 fallback */}
              <Route path="*" element={<Placeholder title="Page Not Found" />} />
            </Routes>
          </main>
  
          <footer className="border-t border-gray-200 bg-white py-6 text-center text-sm text-gray-500">            
            © {new Date().getFullYear()} StayHub
          </footer>
        </div>
      );
    }
