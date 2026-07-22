import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Routes, Route } from 'react-router-dom';
import { Search, RefreshCw, Sparkles, AlertCircle } from 'lucide-react';
import api from './api';
import Navbar from './components/Navbar';
import VehicleCard from './components/VehicleCard';
import AuthModal from './components/AuthModal';
import VehicleModal from './components/VehicleModal';
import RestockModal from './components/RestockModal';
import Toast from './components/Toast';

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [vehicles, setVehicles] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  // Modal states
  const isAuthPath = location.pathname === '/login' || location.pathname === '/register';
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [selectedVehicleForEdit, setSelectedVehicleForEdit] = useState(null);
  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const [selectedVehicleForRestock, setSelectedVehicleForRestock] = useState(null);

  // Toast notification state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Load user profile from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
    fetchVehicles();
  }, []);

  // Fetch all vehicles or apply search filters
  const fetchVehicles = async (query = '', category = 'All', minP = '', maxP = '') => {
    setLoading(true);
    try {
      let url = '/vehicles';
      const params = new URLSearchParams();

      if (query.trim()) params.append('make', query.trim());
      if (category !== 'All') params.append('category', category);
      if (minP) params.append('minPrice', minP);
      if (maxP) params.append('maxPrice', maxP);

      if (params.toString()) {
        url = `/vehicles/search?${params.toString()}`;
      }

      const res = await api.get(url);
      setVehicles(res.data.vehicles || []);
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to fetch vehicle inventory', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Trigger search on input change or filter click
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchVehicles(searchQuery, selectedCategory, minPrice, maxPrice);
  };

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    fetchVehicles(searchQuery, cat, minPrice, maxPrice);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setMinPrice('');
    setMaxPrice('');
    fetchVehicles('', 'All', '', '');
  };

  // Purchase vehicle action
  const handlePurchase = async (vehicle) => {
    if (!user) {
      navigate('/login');
      showToast('Please sign in to purchase vehicles', 'error');
      return;
    }

    try {
      const res = await api.post(`/vehicles/${vehicle._id}/purchase`);
      showToast(res.data.message || `Purchased ${vehicle.make} ${vehicle.model}!`, 'success');
      // Update local state
      setVehicles(vehicles.map(v => v._id === vehicle._id ? res.data.vehicle : v));
    } catch (err) {
      showToast(err.response?.data?.message || 'Purchase failed', 'error');
    }
  };

  // Delete vehicle action
  const handleDeleteVehicle = async (vehicle) => {
    if (!window.confirm(`Are you sure you want to delete ${vehicle.make} ${vehicle.model}?`)) return;

    try {
      await api.delete(`/vehicles/${vehicle._id}`);
      showToast(`${vehicle.make} ${vehicle.model} removed from inventory`, 'success');
      setVehicles(vehicles.filter(v => v._id !== vehicle._id));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete vehicle', 'error');
    }
  };

  // Auth logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    showToast('Logged out successfully', 'success');
    navigate('/');
  };

  const categories = ['All', 'Sports', 'Sedan', 'SUV', 'Electric', 'Wagon', 'Hypercar'];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* Toast Notification */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      {/* Navbar */}
      <Navbar 
        user={user} 
        onLogout={handleLogout}
        onOpenAddModal={() => {
          setSelectedVehicleForEdit(null);
          setIsVehicleModalOpen(true);
        }}
      />

      {/* Hero Banner */}
      <section className="relative overflow-hidden pt-12 pb-16 bg-gradient-to-b from-slate-900/80 via-slate-950 to-slate-950 border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TDD Kata Dealership Inventory Application</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight font-serif">
            Drive Excellence With <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-amber-300">Apex Inventory</span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
            Browse premium luxury sports, electric, and executive vehicles. Real-time availability, secure purchase system, and complete inventory management.
          </p>

          {/* Search & Filter Bar */}
          <div className="mt-10 max-w-4xl mx-auto bg-slate-900/90 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-2xl backdrop-blur-xl">
            <form onSubmit={handleSearchSubmit} className="space-y-4">
              
              {/* Search input & button */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by Make or Model (e.g. Porsche, Tesla, BMW)..."
                    className="w-full pl-12 pr-4 py-3 rounded-xl glass-input text-sm"
                  />
                </div>
                
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </button>
              </div>

              {/* Category Pills & Price Filter */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
                <div className="flex flex-wrap items-center gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategorySelect(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        selectedCategory === cat
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                          : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Price range inputs */}
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min $"
                    className="w-24 px-2.5 py-1.5 rounded-lg glass-input text-xs"
                  />
                  <span className="text-slate-500 text-xs">-</span>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max $"
                    className="w-24 px-2.5 py-1.5 rounded-lg glass-input text-xs"
                  />
                  
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
                    title="Reset Filters"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </form>
          </div>

        </div>
      </section>

      {/* Main Vehicle Showcase Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Available Vehicles</h2>
            <p className="text-xs text-slate-400 mt-1">
              Showing {vehicles.length} vehicle models in catalog
            </p>
          </div>

          {user && user.role === 'admin' && (
            <div className="text-xs font-medium text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl">
              Admin Mode Active: Edit, Restock & Delete Enabled
            </div>
          )}
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm text-slate-400">Loading inventory catalog...</p>
          </div>
        ) : vehicles.length === 0 ? (
          <div className="py-20 text-center rounded-2xl border border-slate-800 bg-slate-900/40 p-8">
            <AlertCircle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-200">No Vehicles Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              No vehicles match your current search query or filter criteria. Try adjusting your search keywords or resetting filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-4 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              Reset Search Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle._id}
                vehicle={vehicle}
                user={user}
                onPurchase={handlePurchase}
                onOpenRestock={(v) => {
                  setSelectedVehicleForRestock(v);
                  setIsRestockOpen(true);
                }}
                onEdit={(v) => {
                  setSelectedVehicleForEdit(v);
                  setIsVehicleModalOpen(true);
                }}
                onDelete={handleDeleteVehicle}
              />
            ))}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Apex Motors Car Dealership System. Built with Node.js, Express, MongoDB & React Router.</p>
        </div>
      </footer>

      {/* Auth Modal bound to /login & /register routes */}
      <AuthModal 
        isOpen={isAuthPath}
        onClose={() => navigate('/')}
        onAuthSuccess={(userData) => {
          setUser(userData);
          showToast(`Welcome back, ${userData.name}!`, 'success');
        }}
      />

      <VehicleModal 
        isOpen={isVehicleModalOpen}
        onClose={() => setIsVehicleModalOpen(false)}
        vehicle={selectedVehicleForEdit}
        onSaved={(updatedOrNewVehicle, msg) => {
          showToast(msg, 'success');
          fetchVehicles(searchQuery, selectedCategory, minPrice, maxPrice);
        }}
      />

      <RestockModal 
        isOpen={isRestockOpen}
        onClose={() => setIsRestockOpen(false)}
        vehicle={selectedVehicleForRestock}
        onRestockSuccess={(updatedVehicle, msg) => {
          showToast(msg, 'success');
          setVehicles(vehicles.map(v => v._id === updatedVehicle._id ? updatedVehicle : v));
        }}
      />

    </div>
  );
}

export default App;
