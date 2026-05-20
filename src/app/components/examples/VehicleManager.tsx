/**
 * VehicleManager Component - Advanced example with CRUD operations
 * 
 * Demonstrates:
 * - Fetching list of items (GET)
 * - Fetching individual item (GET by ID)
 * - Creating new item (POST)
 * - Updating existing item (PUT)
 * - Deleting item (DELETE)
 * - Conditional rendering based on states
 * - Managing multiple related state values
 */

import { useState, useEffect } from 'react';
import { getVehicles, createVehicle, updateVehicle, deleteVehicle } from '../services/api';

export default function VehicleManager() {
  // Data state
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    licensePlate: '',
  });

  // UI state
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [mode, setMode] = useState('view'); // 'view', 'create', 'edit'

  /**
   * Fetch vehicles on component mount
   */
  useEffect(() => {
    fetchVehicles();
  }, []);

  /**
   * Load selected vehicle data into form when editing
   */
  useEffect(() => {
    if (selectedVehicle && mode === 'edit') {
      setFormData(selectedVehicle);
    } else if (mode === 'create') {
      resetForm();
    }
  }, [selectedVehicle, mode]);

  /**
   * Fetch all vehicles from API
   */
  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getVehicles();
      setVehicles(data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch vehicles:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset form to initial state
   */
  const resetForm = () => {
    setFormData({
      make: '',
      model: '',
      year: new Date().getFullYear(),
      licensePlate: '',
    });
    setSelectedVehicle(null);
  };

  /**
   * Handle input changes
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'year' ? parseInt(value) : value,
    }));
  };

  /**
   * Handle form submission for create or update
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.make || !formData.model || !formData.licensePlate) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      if (mode === 'create') {
        // Create new vehicle
        const newVehicle = await createVehicle(formData);
        setVehicles([...vehicles, newVehicle]);
        alert('Vehicle created successfully!');
      } else if (mode === 'edit' && selectedVehicle) {
        // Update existing vehicle
        const updatedVehicle = await updateVehicle(selectedVehicle.id, formData);
        setVehicles(vehicles.map(v => v.id === selectedVehicle.id ? updatedVehicle : v));
        alert('Vehicle updated successfully!');
      }

      // Reset form and go back to view mode
      setMode('view');
      resetForm();
    } catch (err) {
      setError(err.message);
      alert(`Error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Handle vehicle deletion
   */
  const handleDelete = async (vehicleId) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) {
      return;
    }

    try {
      await deleteVehicle(vehicleId);
      setVehicles(vehicles.filter(v => v.id !== vehicleId));
      if (selectedVehicle?.id === vehicleId) {
        setMode('view');
        resetForm();
      }
      alert('Vehicle deleted successfully!');
    } catch (err) {
      setError(err.message);
      alert(`Error: ${err.message}`);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-lg text-gray-600">Loading vehicles...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Vehicle Manager</h1>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 rounded">
          <p className="text-red-700 font-semibold">✗ Error</p>
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Vehicle List */}
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Vehicles</h2>
            <button
              onClick={() => {
                setMode('create');
                setSelectedVehicle(null);
              }}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              + Add Vehicle
            </button>
          </div>

          {vehicles.length === 0 ? (
            <p className="text-gray-600 p-4">No vehicles found. Create one to get started.</p>
          ) : (
            <div className="space-y-2">
              {vehicles.map((vehicle) => (
                <div
                  key={vehicle.id}
                  onClick={() => {
                    setSelectedVehicle(vehicle);
                    setMode('edit');
                  }}
                  className={`p-4 border rounded cursor-pointer transition ${
                    selectedVehicle?.id === vehicle.id
                      ? 'bg-blue-50 border-blue-500'
                      : 'bg-white border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                      <p className="text-sm text-gray-600">License: {vehicle.licensePlate}</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(vehicle.id);
                      }}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Form */}
        {mode !== 'view' && (
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 rounded p-6">
              <h3 className="text-lg font-bold mb-4">
                {mode === 'create' ? 'Add New Vehicle' : 'Edit Vehicle'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Make */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Make (e.g., Toyota)
                  </label>
                  <input
                    type="text"
                    name="make"
                    value={formData.make}
                    onChange={handleInputChange}
                    placeholder="Toyota"
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                    disabled={submitting}
                  />
                </div>

                {/* Model */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Model (e.g., Camry)
                  </label>
                  <input
                    type="text"
                    name="model"
                    value={formData.model}
                    onChange={handleInputChange}
                    placeholder="Camry"
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                    disabled={submitting}
                  />
                </div>

                {/* Year */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Year
                  </label>
                  <input
                    type="number"
                    name="year"
                    value={formData.year}
                    onChange={handleInputChange}
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                    disabled={submitting}
                  />
                </div>

                {/* License Plate */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    License Plate
                  </label>
                  <input
                    type="text"
                    name="licensePlate"
                    value={formData.licensePlate}
                    onChange={handleInputChange}
                    placeholder="ABC123"
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                    disabled={submitting}
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-2 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className={`flex-1 px-4 py-2 rounded text-white font-semibold transition ${
                      submitting
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {submitting ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('view');
                      resetForm();
                    }}
                    disabled={submitting}
                    className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded">
        <p className="font-semibold mb-2">How this works:</p>
        <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
          <li><strong>View:</strong> Click a vehicle to select it for editing</li>
          <li><strong>Create:</strong> Click "+ Add Vehicle" to create new vehicle (POST request)</li>
          <li><strong>Update:</strong> Modify form and click Save (PUT request)</li>
          <li><strong>Delete:</strong> Click Delete button for any vehicle (DELETE request)</li>
          <li><strong>All requests</strong> go to http://localhost:3000/api/vehicles</li>
        </ul>
      </div>
    </div>
  );
}
