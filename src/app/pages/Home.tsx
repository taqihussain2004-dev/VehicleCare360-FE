import { Link } from 'react-router';
import { Car, Calendar, Shield, TrendingUp, CheckCircle, Clock, DollarSign, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-green-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-20"></div>
        
        <div className="relative max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl font-bold mb-6 leading-tight">
                Complete Vehicle Care & Maintenance Management
              </h1>
              <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                Track, manage, and optimize your vehicle maintenance with VehicleCare360. 
                Stay on top of service schedules, monitor expenses, and keep your vehicle in perfect condition.
              </p>
              <div className="flex items-center gap-4">
                {user ? (
                  <Link 
                    to="/dashboard" 
                    className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:shadow-2xl transition-all hover:scale-105 group"
                  >
                    <span className="flex items-center gap-2">
                      Go to Dashboard
                      <Car className="w-5 h-5 transition-all group-hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
                    </span>
                  </Link>
                ) : (
                  <>
                    <Link 
                      to="/login?mode=signup" 
                      className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:shadow-2xl transition-all hover:scale-105 group"
                    >
                      Get Started Free
                    </Link>
                    <Link 
                      to="/login?mode=login" 
                      className="px-8 py-4 border-2 border-white text-white font-semibold rounded-xl hover:bg-white hover:text-blue-600 transition-all group"
                    >
                      Login
                    </Link>
                  </>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 mt-12 pt-12 border-t border-blue-400/30">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-5 h-5 text-blue-200" />
                    <p className="text-3xl font-bold">10K+</p>
                  </div>
                  <p className="text-sm text-blue-200">Active Users</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Car className="w-5 h-5 text-blue-200" />
                    <p className="text-3xl font-bold">25K+</p>
                  </div>
                  <p className="text-sm text-blue-200">Vehicles Tracked</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-5 h-5 text-blue-200" />
                    <p className="text-3xl font-bold">98%</p>
                  </div>
                  <p className="text-sm text-blue-200">Satisfaction Rate</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                <div className="bg-white rounded-xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">Your Dashboard</h3>
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                      All Good
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Next Service</p>
                        <p className="text-xs text-gray-600">Oil Change - Mar 28</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                      <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                        <Shield className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Insurance Status</p>
                        <p className="text-xs text-gray-600">Active - Valid til Sep 2026</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                      <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Total Spent</p>
                        <p className="text-xs text-gray-600">$213 this year</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Manage Your Vehicle
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Comprehensive tools to track maintenance, monitor expenses, and keep your vehicle running smoothly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="bg-white rounded-xl p-6 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all group">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                <Calendar className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.6)]" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Service Scheduling</h3>
              <p className="text-sm text-gray-600">
                Never miss a service with automated reminders and smart scheduling based on mileage and time.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-xl p-6 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all group">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600 mb-4">
                <TrendingUp className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_10px_rgba(34,197,94,0.6)]" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Expense Tracking</h3>
              <p className="text-sm text-gray-600">
                Monitor all maintenance costs with detailed analytics and visual reports.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-xl p-6 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all group">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 mb-4">
                <Clock className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_10px_rgba(147,51,234,0.6)]" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Service History</h3>
              <p className="text-sm text-gray-600">
                Complete records of all services and repairs with detailed notes and receipts.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white rounded-xl p-6 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all group">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 mb-4">
                <Shield className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_10px_rgba(249,115,22,0.6)]" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Document Storage</h3>
              <p className="text-sm text-gray-600">
                Store insurance, registration, and warranty documents securely in one place.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-blue-700 to-green-600 text-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Take Control of Your Vehicle Maintenance?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of satisfied users who trust VehicleCare360 for their vehicle management needs.
          </p>
          {user ? (
            <Link 
              to="/dashboard" 
              className="inline-block px-8 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:shadow-2xl transition-all hover:scale-105"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link 
              to="/login?mode=signup" 
              className="inline-block px-8 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:shadow-2xl transition-all hover:scale-105"
            >
              Get Started Free
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}