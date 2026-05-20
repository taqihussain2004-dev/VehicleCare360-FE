import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Car, Gauge, DollarSign, AlertTriangle, TrendingUp, Calendar, Loader, AlertCircle, Plus, CheckCircle2 } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { MaintenanceCard } from '../components/MaintenanceCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { getVehicleById, getVehicleByUserId, getMaintenanceTasks, getServiceHistory } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function Dashboard() {
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState<any | null>(null);
  const [loadingVehicle, setLoadingVehicle] = useState(true);
  const [vehicleError, setVehicleError] = useState<string | null>(null);

  // Maintenance data
  const [maintenanceTasks, setMaintenanceTasks] = useState<any[]>([]);
  const [serviceHistory, setServiceHistory] = useState<any[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [tasksError, setTasksError] = useState<string | null>(null);

  useEffect(() => {
    const loadVehicle = async () => {
      if (!user?.id) {
        return;
      }

      try {
        setLoadingVehicle(true);
        setVehicleError(null);
        // Load the selected vehicle if present; otherwise fall back to the latest.
        const selectedId = localStorage.getItem('selectedVehicleId');
        let data = null;

        if (selectedId) {
          try {
            data = await getVehicleById(selectedId);
          } catch {
            data = null;
          }
        }

        if (!data) {
          data = await getVehicleByUserId(user.id);
        }
        console.log('✅ [Dashboard] Vehicle loaded:', data);
        setVehicle(data);
      } catch (err) {
        setVehicleError(err instanceof Error ? err.message : 'Failed to load vehicle');
        console.error('❌ [Dashboard] Error loading vehicle:', err);
      } finally {
        setLoadingVehicle(false);
      }
    };

    loadVehicle();
  }, [user?.id]);

  // Fetch maintenance tasks when vehicle changes
  useEffect(() => {
    const loadMaintenanceTasks = async () => {
      if (!vehicle?.id) {
        setMaintenanceTasks([]);
        setServiceHistory([]);
        setLoadingTasks(false);
        return;
      }

      try {
        setLoadingTasks(true);
        setTasksError(null);
        
        console.log('📋 [Dashboard] Fetching tasks for vehicle:', vehicle.id);
        const tasks = await getMaintenanceTasks(vehicle.id);
        console.log('✅ [Dashboard] Tasks loaded:', tasks);
        setMaintenanceTasks(Array.isArray(tasks) ? tasks : []);

        console.log('📋 [Dashboard] Fetching service history...');
        const history = await getServiceHistory(vehicle.id);
        console.log('✅ [Dashboard] Service history loaded:', history);
        setServiceHistory(Array.isArray(history) ? history : []);
      } catch (err) {
        setTasksError(err instanceof Error ? err.message : 'Failed to load maintenance data');
        console.error('❌ [Dashboard] Error loading tasks:', err);
        setMaintenanceTasks([]);
        setServiceHistory([]);
      } finally {
        setLoadingTasks(false);
      }
    };

    loadMaintenanceTasks();
  }, [vehicle?.id]);

  // Calculate stats from real data
  const upcomingCount = maintenanceTasks.filter(t => t.status === 'upcoming').length;
  const overdueCount = maintenanceTasks.filter(t => t.status === 'overdue').length;
  const pendingCount = maintenanceTasks.filter(t => t.status === 'pending').length;
  const completedCount = maintenanceTasks.filter(t => t.status === 'completed').length;

  const highPriorityCount = maintenanceTasks.filter(t => t.priority === 'high').length;
  const mediumPriorityCount = maintenanceTasks.filter(t => t.priority === 'medium').length;
  const lowPriorityCount = maintenanceTasks.filter(t => t.priority === 'low').length;

  const totalEstimatedCost = Array.isArray(maintenanceTasks) ? maintenanceTasks.reduce((sum, task) => {
    const cost = Number(task?.estimated_cost);
    return sum + (Number.isNaN(cost) ? 0 : cost);
  }, 0) : 0;
  const totalCompletedCost = Array.isArray(serviceHistory) ? serviceHistory.reduce((sum, task) => {
    const cost = Number(task?.estimated_cost);
    return sum + (Number.isNaN(cost) ? 0 : cost);
  }, 0) : 0;
  const avgCompletedCost = serviceHistory && serviceHistory.length > 0 ? (totalCompletedCost / serviceHistory.length).toFixed(2) : '0.00';

  const nextDueDate = maintenanceTasks
    .filter(t => t.status !== 'completed')
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())[0]?.due_date;

  const mostRecentService = serviceHistory[0];
  const yearsOld = vehicle ? new Date().getFullYear() - Number(vehicle?.year ?? 0) : 0;

  // Generate mock monthly data for now (can be enhanced with real data later)
  const monthlyCosts = [
    { month: 'Aug', cost: 65 },
    { month: 'Sep', cost: 0 },
    { month: 'Oct', cost: 35 },
    { month: 'Nov', cost: 45 },
    { month: 'Dec', cost: 0 },
    { month: 'Jan', cost: 68 },
  ];

  const mileageData = [
    { month: 'Aug', miles: 37500 },
    { month: 'Sep', miles: 38500 },
    { month: 'Oct', miles: 39800 },
    { month: 'Nov', miles: 41200 },
    { month: 'Dec', miles: 42800 },
    { month: 'Jan', miles: 43500 },
    { month: 'Feb', miles: Number(vehicle?.mileage) || 45280 },
  ];

  if (loadingVehicle) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading vehicle data...</p>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-blue-50/40 backdrop-blur-sm rounded-2xl p-8 border border-blue-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">No vehicle added yet</h1>
          <p className="text-gray-600 mb-4">
            Add your vehicle to see personalized dashboard data.
          </p>
          {vehicleError && (
            <div className="rounded-lg bg-red-50 text-red-700 text-sm px-3 py-2 border border-red-200 mb-4">
              {vehicleError}
            </div>
          )}
          <Link
            to="/vehicle"
            className="inline-flex items-center justify-center px-4 py-2 bg-gradient-to-r from-blue-600 to-green-600 text-white font-semibold rounded-xl hover:shadow-lg transition-shadow"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Vehicle
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's an overview of your vehicle.</p>
      </div>

      {/* Error Alert */}
      {tasksError && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
          <p className="text-yellow-700">{tasksError}</p>
        </div>
      )}

      {/* Vehicle Header Card */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-green-600 rounded-2xl p-8 mb-8 text-white shadow-xl hover:shadow-2xl transition-shadow group">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-3">
              {vehicle?.year ?? '—'} {vehicle?.make ?? ''} {vehicle?.model ?? ''}
            </h2>
            <div className="flex items-center gap-6 text-blue-100">
              <div className="flex items-center gap-2">
                <Gauge className="w-5 h-5 transition-all group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                <span className="text-lg">{Number(vehicle.mileage || 0).toLocaleString()} miles</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 transition-all group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                <span className="text-lg">{yearsOld} years old</span>
              </div>
            </div>
          </div>
          <Car className="w-24 h-24 opacity-80 transition-all group-hover:opacity-100 group-hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.6)]" />
        </div>
      </div>

      {/* Stats Grid */}
      {loadingTasks ? (
        <div className="flex justify-center items-center py-12">
          <Loader className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Upcoming Tasks"
              value={upcomingCount.toString()}
              icon={AlertTriangle}
              subtitle={`${overdueCount > 0 ? overdueCount + ' overdue' : 'On track'}`}
              color="orange"
            />
            <StatCard
              title="Total Est. Cost"
              value={`$${Number(totalEstimatedCost).toFixed(2)}`}
              icon={DollarSign}
              subtitle={`${Array.isArray(maintenanceTasks) ? maintenanceTasks.length : 0} pending tasks`}
              color="green"
            />
            <StatCard
              title="High Priority"
              value={highPriorityCount.toString()}
              icon={AlertTriangle}
              subtitle={`${mediumPriorityCount} medium, ${lowPriorityCount} low`}
              color="red"
            />
            <StatCard
              title="Services Completed"
              value={completedCount.toString()}
              icon={CheckCircle2}
              subtitle={`$${Number(totalCompletedCost).toFixed(2)} spent`}
              color="green"
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Monthly Costs */}
            <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-6 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Costs</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyCosts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid #93c5fd', fontSize: '13px', backgroundColor: '#eff6ff' }}
                    formatter={(value) => [`$${value}`, 'Cost']}
                  />
                  <Bar dataKey="cost" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Mileage Tracking */}
            <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-6 border border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Mileage Tracking</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={mileageData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid #93c5fd', fontSize: '13px', backgroundColor: '#eff6ff' }}
                    formatter={(value) => [`${value} mi`, 'Mileage']}
                  />
                  <Line type="monotone" dataKey="miles" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Upcoming Maintenance */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">Upcoming Maintenance</h3>
                <Link to="/schedule" className="text-sm text-blue-600 font-medium hover:underline">
                  View All
                </Link>
              </div>

              {maintenanceTasks.filter(t => t.status !== 'completed').length === 0 ? (
                <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-8 border border-blue-200 text-center">
                  <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-2" />
                  <p className="text-gray-600">No upcoming maintenance!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {maintenanceTasks
                    .filter(t => t.status !== 'completed')
                    .slice(0, 3)
                    .map((item) => (
                      <MaintenanceCard key={item.id} item={item} />
                    ))}
                </div>
              )}
            </div>

            {/* Recent Service History */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">Recent Services</h3>
                <Link to="/history" className="text-sm text-blue-600 font-medium hover:underline">
                  View All
                </Link>
              </div>

              {serviceHistory.length === 0 ? (
                <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl p-8 border border-blue-200 text-center">
                  <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">No completed services yet</p>
                </div>
              ) : (
                <div className="bg-blue-50/40 backdrop-blur-sm rounded-xl border border-blue-200 divide-y divide-blue-100 hover:shadow-lg hover:border-blue-300 transition-all">
                  {serviceHistory.slice(0, 3).map((record) => (
                    <div key={record.id} className="p-4 hover:bg-blue-100/20 transition-colors group">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900">{record.task_name}</span>
                            <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
                              Completed
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{record.description || 'No description'}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>{record.completed_at ? new Date(record.completed_at).toLocaleDateString() : 'N/A'}</span>
                            {record.mileage_due && <span>{record.mileage_due.toLocaleString()} mi</span>}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-gray-900">${Number(record.estimated_cost ?? 0).toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats Summary */}
          <div className="mt-8 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-6 border border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">Total Tasks</p>
                <p className="text-2xl font-bold text-blue-600">{maintenanceTasks.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Cost (Completed)</p>
                <p className="text-2xl font-bold text-green-600">${avgCompletedCost}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Next Due Date</p>
                <p className="text-2xl font-bold text-red-600">
                  {nextDueDate ? new Date(nextDueDate).toLocaleDateString().split('/').slice(0, 2).join('/') : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}