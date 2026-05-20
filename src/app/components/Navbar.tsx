import { Link, useNavigate } from 'react-router';
import { LogOut, User, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logo from 'figma:asset/3e27a9fb0bbf041ba02cd2e416022f5fddd4c09f.png';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-blue-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img 
              src={logo} 
              alt="VehicleCare360" 
              className="h-10 w-auto transition-all group-hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
            />
            <div>
              <h1 className="font-bold text-gray-900 text-lg">VehicleCare360</h1>
              <p className="text-xs text-gray-500">Complete Vehicle Care</p>
            </div>
          </Link>

          {/* Navigation Links - Only show if user is logged in */}
          {user ? (
            <>
              <div className="hidden md:flex items-center gap-8">
                <Link 
                  to="/" 
                  className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors relative group"
                >
                  Home
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all group-hover:w-full"></span>
                </Link>
                <Link 
                  to="/dashboard" 
                  className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors relative group"
                >
                  Dashboard
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all group-hover:w-full"></span>
                </Link>
                <Link 
                  to="/schedule" 
                  className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors relative group"
                >
                  Schedule
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all group-hover:w-full"></span>
                </Link>
                <Link 
                  to="/history" 
                  className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors relative group"
                >
                  Service History
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all group-hover:w-full"></span>
                </Link>
                <Link 
                  to="/vehicle" 
                  className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors relative group"
                >
                  My Vehicle
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all group-hover:w-full"></span>
                </Link>
              </div>

              {/* User Actions */}
              <div className="flex items-center gap-4">
                <button className="p-2 text-gray-600 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-all group">
                  <Bell className="w-5 h-5 transition-all group-hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
                </button>
                
                <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-all group"
                >
                  <LogOut className="w-4 h-4 transition-all group-hover:drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link 
                to="/login?mode=login" 
                className="px-6 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-all group"
              >
                <span className="relative">
                  Login
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all group-hover:w-full"></span>
                </span>
              </Link>
              <Link 
                to="/login?mode=signup" 
                className="px-6 py-2 text-sm font-medium bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg hover:shadow-lg hover:scale-105 transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}