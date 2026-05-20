import { useEffect, useState } from 'react';
import { Car, Gauge, Calendar, FileText, Edit, Wrench, Fuel, Shield } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { createVehicle, getVehicleByUserId, getVehiclesByUserId, updateVehicle } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function VehicleDetails() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'view' | 'create' | 'edit'>('view');
  const [showAll, setShowAll] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    mileage: '',
    registrationNumber: '',
  });

  useEffect(() => {
    const loadVehicle = async () => {
      if (!user?.id) {
        return;
      }

      try {
        setLoading(true);
        setError(null);
        // Load the user's vehicles list and select the active vehicle.
        const list = await getVehiclesByUserId(user.id);
        const safeList = Array.isArray(list) ? list : (list ? [list] : []);
        // Normalize vehicle list to avoid map errors.
        console.log('Vehicles:', safeList);
        console.log('Length:', safeList.length);
        setVehicles(safeList);

        if (safeList.length === 0) {
          setMode('create');
          return;
        }

        const storedId = localStorage.getItem('selectedVehicleId');
        const storedIndex = storedId
          ? safeList.findIndex((item) => String(item.id) === storedId)
          : -1;
        const nextIndex = storedIndex >= 0 ? storedIndex : 0;
        setSelectedIndex(nextIndex);
        const nextVehicle = safeList[nextIndex];
        if (nextVehicle?.id !== undefined && nextVehicle?.id !== null) {
          localStorage.setItem('selectedVehicleId', String(nextVehicle.id));
        }
        setMode('view');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load vehicle');
      } finally {
        setLoading(false);
      }
    };

    loadVehicle();
  }, [user?.id]);

  useEffect(() => {
    if (vehicles.length > 0 && selectedIndex >= vehicles.length) {
      // Clamp selected index when the list size changes.
      setSelectedIndex(0);
    }
  }, [vehicles, selectedIndex]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'year' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      // Save the user's vehicle details, then reload for immediate UI update.
      if (mode === 'edit' && vehicle?.id) {
        await updateVehicle(vehicle.id, {
          make: formData.make,
          model: formData.model,
          year: formData.year,
          mileage: Number(formData.mileage),
          registrationNumber: formData.registrationNumber,
        });
      } else {
        await createVehicle({
          user_id: user.id,
          make: formData.make,
          model: formData.model,
          year: formData.year,
          mileage: Number(formData.mileage),
          registrationNumber: formData.registrationNumber,
        });
      }

      const list = await getVehiclesByUserId(user.id);
      const safeList = Array.isArray(list) ? list : (list ? [list] : []);
      console.log('Vehicles after save:', safeList);
      console.log('Length after save:', safeList.length);
      setVehicles(safeList);
      setSelectedIndex(0);
      const nextVehicle = safeList[0];
      if (nextVehicle?.id !== undefined && nextVehicle?.id !== null) {
        localStorage.setItem('selectedVehicleId', String(nextVehicle.id));
      }
      setMode('view');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save vehicle');
    } finally {
      setSubmitting(false);
    }
  };

  const vehicle = vehicles[selectedIndex] || null;

  const startEdit = () => {
    if (!vehicle) {
      return;
    }

    setFormData({
      make: vehicle.name || '',
      model: vehicle.model || '',
      year: vehicle.year || new Date().getFullYear(),
      mileage: vehicle.mileage?.toString() || '',
      registrationNumber: vehicle.plate_number || '',
    });
    setMode('edit');
  };

  const selectVehicle = (nextVehicle: any) => {
    const nextIndex = vehicles.findIndex((item) => item.id === nextVehicle.id);
    if (nextIndex >= 0) {
      setSelectedIndex(nextIndex);
    }
    if (nextVehicle?.id !== undefined && nextVehicle?.id !== null) {
      localStorage.setItem('selectedVehicleId', String(nextVehicle.id));
    }
  };

  const handlePrev = () => {
    if (vehicles.length < 2 || !vehicle) {
      return;
    }

    const nextIndex = (selectedIndex - 1 + vehicles.length) % vehicles.length;
    selectVehicle(vehicles[nextIndex]);
  };

  const handleNext = () => {
    if (vehicles.length < 2 || !vehicle) {
      return;
    }

    const nextIndex = (selectedIndex + 1) % vehicles.length;
    selectVehicle(vehicles[nextIndex]);
  };

  const startCreate = () => {
    setFormData({
      make: '',
      model: '',
      year: new Date().getFullYear(),
      mileage: '',
      registrationNumber: '',
    });
    setMode('create');
  };

  const cancelForm = () => {
    setError(null);
    setMode(vehicle ? 'view' : 'create');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <p className="text-gray-600">Loading vehicle data...</p>
      </div>
    );
  }

  if (mode === 'view' && vehicles.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-blue-50/40 backdrop-blur-sm rounded-2xl p-8 border border-blue-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">No vehicle added yet</h1>
          <p className="text-gray-600 mb-4">
            Add your vehicle to view details here.
          </p>
          <button
            onClick={startCreate}
            className="inline-flex items-center justify-center px-4 py-2 bg-gradient-to-r from-blue-600 to-green-600 text-white font-semibold rounded-xl hover:shadow-lg transition-shadow"
          >
            Add Vehicle
          </button>
        </div>
      </div>
    );
  }

  if (vehicles.length === 0 || mode !== 'view') {
    return (
      <div className="max-w-3xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {mode === 'edit' ? 'Edit Vehicle' : 'Add Your Vehicle'}
        </h1>
        <p className="text-gray-600 mb-6">
          {mode === 'edit'
            ? 'Update your vehicle details.'
            : 'Enter your vehicle details to continue.'}
        </p>

        {error && (
          <div className="rounded-lg bg-red-50 text-red-700 text-sm px-3 py-2 border border-red-200 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Make</label>
            <input
              name="make"
              value={formData.make}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Toyota"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
            <input
              name="model"
              value={formData.model}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Camry"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
            <input
              name="year"
              type="number"
              value={formData.year}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              min={1900}
              max={new Date().getFullYear() + 1}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mileage</label>
            <input
              name="mileage"
              type="number"
              value={formData.mileage}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              min={0}
              placeholder="45000"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Registration Number</label>
            <input
              name="registrationNumber"
              value={formData.registrationNumber}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="ABC-1234"
              required
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-green-600 text-white font-semibold rounded-xl hover:shadow-lg transition-shadow disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Vehicle'}
            </button>
            {vehicles.length > 0 && (
              <button
                type="button"
                onClick={cancelForm}
                className="flex-1 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    );
  }

  const vehicleAge = new Date().getFullYear() - Number(vehicle?.year ?? 0);
  const registrationExpiry = '2026-12-31';
  const insuranceExpiry = '2026-09-15';

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Vehicle Details</h1>
        <p className="text-gray-600">Manage your vehicle information and documents.</p>
      </div>

      {/* Vehicle Image Card */}
      <div className="bg-blue-50/40 backdrop-blur-sm rounded-2xl overflow-hidden border border-blue-200 mb-8 hover:shadow-lg hover:border-blue-300 transition-all">
        <div className="h-64 bg-gradient-to-br from-gray-800 to-gray-900 relative overflow-hidden">
          {vehicle?.imageUrl && (
            <ImageWithFallback
              src={vehicle.imageUrl}
              alt={`${vehicle?.year ?? ''} ${vehicle?.name ?? ''} ${vehicle?.model ?? ''}`}
              className="w-full h-full object-cover opacity-80"
            />
          )}
          <div className="absolute bottom-6 left-6 right-6">
            <h2 className="text-3xl font-bold text-white mb-2">
              {vehicle?.year ?? '—'} {vehicle?.name ?? ''} {vehicle?.model ?? ''}
            </h2>
            <p className="text-gray-200 text-lg">{vehicle?.plate_number ?? '—'}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <button
          onClick={startEdit}
          className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-5 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all text-center group"
        >
          <Edit className="w-7 h-7 text-blue-600 mx-auto mb-2 transition-all group-hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.7)]" />
          <p className="text-sm font-medium text-gray-900">Edit Details</p>
        </button>
        <button
          onClick={startCreate}
          className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-5 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all text-center group"
        >
          <Car className="w-7 h-7 text-blue-600 mx-auto mb-2 transition-all group-hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.7)]" />
          <p className="text-sm font-medium text-gray-900">Add Vehicle</p>
        </button>
        <button className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-5 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all text-center group">
          <FileText className="w-7 h-7 text-green-600 mx-auto mb-2 transition-all group-hover:drop-shadow-[0_0_10px_rgba(34,197,94,0.7)]" />
          <p className="text-sm font-medium text-gray-900">Documents</p>
        </button>
        <button className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-5 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all text-center group">
          <Wrench className="w-7 h-7 text-blue-600 mx-auto mb-2 transition-all group-hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.7)]" />
          <p className="text-sm font-medium text-gray-900">Service</p>
        </button>
        <button className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-5 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all text-center group">
          <Shield className="w-7 h-7 text-green-600 mx-auto mb-2 transition-all group-hover:drop-shadow-[0_0_10px_rgba(34,197,94,0.7)]" />
          <p className="text-sm font-medium text-gray-900">Insurance</p>
        </button>
      </div>

      {/* Vehicle Selector */}
      {vehicles.length > 1 && vehicle && (
        <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-6 border border-blue-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-sm text-gray-600">Selected Vehicle</p>
              <h3 className="text-lg font-semibold text-gray-900">
                {vehicle?.year ?? '—'} {vehicle?.name ?? ''} {vehicle?.model ?? ''}
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handlePrev}
                className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Prev
              </button>
              <button
                onClick={handleNext}
                className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Next
              </button>
              <button
                onClick={() => setShowAll(!showAll)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                {showAll ? 'Hide All' : 'Show All'}
              </button>
            </div>
          </div>

          {showAll && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {(Array.isArray(vehicles) ? vehicles : []).map((item) => (
                <button
                  key={item.id}
                  onClick={() => selectVehicle(item)}
                  className={`text-left p-4 rounded-lg border transition-all ${
                    vehicles[selectedIndex]?.id === item.id
                      ? 'border-blue-400 bg-blue-100/60'
                      : 'border-blue-200 bg-white'
                  }`}
                >
                  <div className="font-semibold text-gray-900">
                    {item.year ?? '—'} {item.name ?? ''} {item.model ?? ''}
                  </div>
                  <div className="text-sm text-gray-600">{item.plate_number}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vehicle Information */}
        <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-6 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Vehicle Information</h3>
          <div className="grid grid-cols-1 gap-5">
            <div className="flex items-start gap-4 group">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                <Car className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Make & Model</p>
                <p className="font-semibold text-gray-900">{vehicle?.name ?? ''} {vehicle?.model ?? ''}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 group">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                <Calendar className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Year / Age</p>
                <p className="font-semibold text-gray-900">{vehicle?.year ?? '—'} ({vehicleAge} years old)</p>
              </div>
            </div>

            <div className="flex items-start gap-4 group">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                <Gauge className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Current Mileage</p>
                <p className="font-semibold text-gray-900">{Number(vehicle?.mileage || 0).toLocaleString()} miles</p>
              </div>
            </div>

            <div className="flex items-start gap-4 group">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                <FileText className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">VIN</p>
                <p className="font-semibold text-gray-900 text-sm">{vehicle?.vin || 'Not provided'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Registration */}
          <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-6 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all group">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-6 h-6 text-blue-600 transition-all group-hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.7)]" />
              <h3 className="text-lg font-semibold text-gray-900">Registration</h3>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600 mb-1">License Plate</p>
                <p className="font-semibold text-gray-900">{vehicle?.plate_number ?? '—'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Expiration Date</p>
                <p className="font-semibold text-gray-900">
                  {new Date(registrationExpiry).toLocaleDateString()}
                </p>
                <div className="mt-2 inline-flex px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                  Valid
                </div>
              </div>
            </div>
          </div>

          {/* Insurance */}
          <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-6 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all group">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-6 h-6 text-green-600 transition-all group-hover:drop-shadow-[0_0_10px_rgba(34,197,94,0.7)]" />
              <h3 className="text-lg font-semibold text-gray-900">Insurance</h3>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600 mb-1">Provider</p>
                <p className="font-semibold text-gray-900">State Farm Insurance</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Policy Expiration</p>
                <p className="font-semibold text-gray-900">
                  {new Date(insuranceExpiry).toLocaleDateString()}
                </p>
                <div className="mt-2 inline-flex px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                  Active
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications */}
      <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-6 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all mt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Specifications</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-4 group">
            <Fuel className="w-6 h-6 text-gray-500 transition-all group-hover:drop-shadow-[0_0_8px_rgba(107,114,128,0.6)]" />
            <div>
              <p className="text-sm text-gray-600 mb-1">Fuel Type</p>
              <p className="font-semibold text-gray-900">Gasoline</p>
            </div>
          </div>

          <div className="flex items-center gap-4 group">
            <Car className="w-6 h-6 text-gray-500 transition-all group-hover:drop-shadow-[0_0_8px_rgba(107,114,128,0.6)]" />
            <div>
              <p className="text-sm text-gray-600 mb-1">Transmission</p>
              <p className="font-semibold text-gray-900">Automatic</p>
            </div>
          </div>

          <div className="flex items-center gap-4 group">
            <Wrench className="w-6 h-6 text-gray-500 transition-all group-hover:drop-shadow-[0_0_8px_rgba(107,114,128,0.6)]" />
            <div>
              <p className="text-sm text-gray-600 mb-1">Engine</p>
              <p className="font-semibold text-gray-900">2.5L 4-Cylinder</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}