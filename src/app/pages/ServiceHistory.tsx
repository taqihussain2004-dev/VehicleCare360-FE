import { useEffect, useState } from 'react';
import { Download, Filter, TrendingUp, DollarSign, Search, AlertCircle, Loader, Calendar } from 'lucide-react';
import { getServiceHistory } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface ServiceRecord {
  id: number;
  task_name: string;
  description?: string;
  priority: 'high' | 'medium' | 'low';
  due_date: string;
  estimated_cost?: number;
  completed_at?: string | null;
  created_at?: string | null;
  status?: 'pending' | 'upcoming' | 'overdue' | 'completed';
  vehicle_id: number;
}

export function ServiceHistory() {
  const { user } = useAuth();
  const [records, setRecords] = useState<ServiceRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'cost'>('date');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);

  // Load selected vehicle from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('selectedVehicleId');
    if (stored) {
      setSelectedVehicleId(Number(stored));
    }
  }, []);

  // Fetch service history
  useEffect(() => {
    fetchServiceHistory();
  }, [selectedVehicleId]);

  // Apply filters and sorting
  useEffect(() => {
    let result = records;

    // Filter by search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      result = result.filter(
        record =>
          record.task_name.toLowerCase().includes(search) ||
          (record.description && record.description.toLowerCase().includes(search))
      );
    }

    // Sort results
    result = [...result].sort((a, b) => {
      if (sortBy === 'date') {
        const dateA = a.completed_at || a.due_date || a.created_at || '';
        const dateB = b.completed_at || b.due_date || b.created_at || '';
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      }
      return (b.estimated_cost || 0) - (a.estimated_cost || 0);
    });

    setFilteredRecords(result);
  }, [records, sortBy, searchTerm]);

  const fetchServiceHistory = async () => {
    try {
      setLoading(true);
      setError('');
      
      const data = await getServiceHistory(selectedVehicleId || undefined, true);
      setRecords(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load service history');
      console.error('Error fetching service history:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalSpent = records.reduce((sum, record) => {
    const cost = Number(record.estimated_cost);
    return sum + (Number.isNaN(cost) ? 0 : cost);
  }, 0);
  const averageCost = records.length > 0 ? Math.round(totalSpent / records.length) : 0;
  const servicesThisYear = records.filter(record => {
    const dateValue = record.completed_at || record.due_date || record.created_at;
    if (!dateValue) {
      return false;
    }
    return new Date(dateValue).getFullYear() === new Date().getFullYear();
  }).length;

  const formatDate = (dateString: string) => {
    if (!dateString) {
      return '—';
    }
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'medium':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusStyle = (status?: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200 text-green-700';
      case 'overdue':
        return 'bg-red-50 border-red-200 text-red-700';
      case 'upcoming':
        return 'bg-orange-50 border-orange-200 text-orange-700';
      case 'pending':
        return 'bg-blue-50 border-blue-200 text-blue-700';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const downloadRecords = () => {
    const csv = [
      ['Task Name', 'Description', 'Due Date', 'Completion Date', 'Status', 'Priority', 'Estimated Cost'],
      ...filteredRecords.map(record => [
        record.task_name,
        record.description || '',
        record.due_date,
        record.completed_at || '',
        record.status || 'pending',
        record.priority,
        record.estimated_cost !== null && record.estimated_cost !== undefined &&
          !Number.isNaN(Number(record.estimated_cost))
          ? `$${Number(record.estimated_cost).toFixed(2)}`
          : 'N/A',
      ]),
    ]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `service-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Service History</h1>
        <p className="text-gray-600">View and analyze all your completed maintenance records.</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Summary Stats */}
      {!loading && records.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                  <span className="text-sm opacity-90">Total Spent</span>
                </div>
                <div className="text-4xl font-bold">${totalSpent.toFixed(2)}</div>
                <div className="text-sm opacity-80 mt-1">All time maintenance</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                  <span className="text-sm opacity-90">Average Cost</span>
                </div>
                <div className="text-4xl font-bold">${averageCost.toFixed(2)}</div>
                <div className="text-sm opacity-80 mt-1">Per service</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all group">
            <div className="flex items-center gap-2 mb-2">
              <Filter className="w-6 h-6 transition-all group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
              <span className="text-sm opacity-90">Services This Year</span>
            </div>
            <div className="text-4xl font-bold">{servicesThisYear}</div>
            <div className="text-sm opacity-80 mt-1">Completed in {new Date().getFullYear()}</div>
          </div>
        </div>
      )}

      {/* Search and Sort Controls */}
      <div className="mb-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search service records..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-blue-200 bg-blue-50/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Sort and Export Options */}
        {!loading && records.length > 0 && (
          <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-4 border border-blue-200 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">Sort by:</span>
              <button
                onClick={() => setSortBy('date')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortBy === 'date'
                    ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Date
              </button>
              <button
                onClick={() => setSortBy('cost')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortBy === 'cost'
                    ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Cost
              </button>
            </div>
            <button
              onClick={downloadRecords}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-200 transition-colors group"
            >
              <Download className="w-4 h-4 transition-all group-hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
              Export Records
            </button>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <Loader className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      )}

      {/* Service Records or Empty State */}
      {!loading && (
        <>
          {filteredRecords.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                {records.length === 0 ? 'No Service History' : 'No Records Match Your Search'}
              </h3>
              <p className="text-gray-600">
                {records.length === 0
                  ? 'Maintenance tasks will appear here as you add them.'
                  : 'Try adjusting your search terms.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRecords.map(record => (
                <div
                  key={record.id}
                  className="p-5 rounded-xl bg-white border border-gray-200 hover:border-blue-300 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    {/* Record Info */}
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{record.task_name}</h3>
                      {record.description && (
                        <p className="text-gray-600 text-sm mb-3">{record.description}</p>
                      )}

                      {/* Record Details */}
                      <div className="flex flex-wrap gap-4 mb-3 text-sm">
                        <div className="flex items-center gap-2 text-gray-700">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="font-medium">
                            {record.completed_at ? 'Completed' : 'Scheduled'}: {formatDate(record.completed_at || record.due_date)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-gray-700">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="font-medium">
                            Due: {formatDate(record.due_date)}
                          </span>
                        </div>

                        {record.estimated_cost !== null && record.estimated_cost !== undefined &&
                          !Number.isNaN(Number(record.estimated_cost)) && (
                          <div className="text-gray-700 font-medium">
                            Cost: ${Number(record.estimated_cost).toFixed(2)}
                          </div>
                        )}
                      </div>

                      {/* Badge */}
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border inline-block ${getPriorityColor(
                          record.priority
                        )}`}
                      >
                        {record.priority.charAt(0).toUpperCase() + record.priority.slice(1)} Priority
                      </span>
                    </div>

                    {/* Status Badge */}
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${getStatusStyle(record.status)}`}>
                      <div className="w-2 h-2 rounded-full bg-current"></div>
                      <span className="text-sm font-semibold">
                        {(record.status || 'pending').charAt(0).toUpperCase() + (record.status || 'pending').slice(1)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}