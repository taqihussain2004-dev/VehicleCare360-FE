import { useEffect, useState } from 'react';
import { Plus, Filter, Search, AlertCircle, Loader, Trash2, CheckCircle2, Edit2, Calendar, Gauge } from 'lucide-react';
import { MaintenanceForm } from '../components/MaintenanceForm';
import {
  getMaintenanceTasks,
  createMaintenanceTask,
  updateMaintenanceTask,
  deleteMaintenanceTask,
  completeMaintenanceTask,
} from '../services/api';
import { useAuth } from '../context/AuthContext';

interface MaintenanceTask {
  id: number;
  task_name: string;
  description?: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'completed' | 'overdue' | 'upcoming';
  due_date: string;
  mileage_due?: number;
  estimated_cost?: number;
  vehicle_id: number;
}

export function MaintenanceSchedule() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<MaintenanceTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'upcoming' | 'overdue' | 'completed'>('all');
  const [filterPriority, setFilterPriority] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<MaintenanceTask | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);

  // Load selected vehicle from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('selectedVehicleId');
    console.log('🔍 [Schedule] Checking localStorage for selectedVehicleId:', {
      stored,
      parsed: stored ? Number(stored) : null,
      type: typeof stored
    });
    if (stored) {
      const vehicleId = Number(stored);
      console.log('✅ [Schedule] Setting vehicle ID:', vehicleId);
      setSelectedVehicleId(vehicleId);
    } else {
      console.log('❌ [Schedule] No vehicle ID found in localStorage!');
    }
  }, []);

  // Fetch maintenance tasks
  useEffect(() => {
    if (!selectedVehicleId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    fetchTasks();
  }, [selectedVehicleId]);

  // Apply filters
  useEffect(() => {
    let result = tasks;

    // Filter by status
    if (filterStatus !== 'all') {
      result = result.filter(task => task.status === filterStatus);
    }

    // Filter by priority
    if (filterPriority !== 'all') {
      result = result.filter(task => task.priority === filterPriority);
    }

    // Search by task name or description
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      result = result.filter(
        task =>
          task.task_name.toLowerCase().includes(search) ||
          (task.description && task.description.toLowerCase().includes(search))
      );
    }

    // Sort by due date
    result.sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());

    setFilteredTasks(result);
  }, [tasks, filterStatus, filterPriority, searchTerm]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError('');
      if (!selectedVehicleId) {
        console.log('⚠️ [Schedule] No vehicle ID selected');
        return;
      }
      
      console.log('📋 [Schedule] Fetching tasks for vehicle:', selectedVehicleId);
      const data = await getMaintenanceTasks(selectedVehicleId);
      
      console.log('✅ [Schedule] Tasks received:', {
        count: data?.length || 0,
        isArray: Array.isArray(data),
        data: data
      });
      
      if (!Array.isArray(data)) {
        console.error('❌ [Schedule] Response is not an array:', data);
        setTasks([]);
      } else {
        setTasks(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load maintenance tasks');
      console.error('❌ [Schedule] Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (taskData: any) => {
    try {
      setFormLoading(true);
      console.log('✏️ [Schedule] Adding task with data:', {
        selectedVehicleId,
        taskData
      });
      
      if (!selectedVehicleId || selectedVehicleId <= 0) {
        const msg = `Invalid vehicle ID: ${selectedVehicleId}`;
        alert(msg);
        throw new Error(msg);
      }
      
      const result = await createMaintenanceTask(taskData);
      console.log('✅ [Schedule] Task created:', result);
      setShowForm(false);
      console.log('📋 [Schedule] Refetching tasks after creation...');
      await fetchTasks();
      console.log('✅ [Schedule] Tasks refetched after creation');
    } catch (err: any) {
      console.error('❌ [Schedule] Error adding task:', err);
      alert('Error creating task: ' + err.message);
      throw err;
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateTask = async (taskData: any) => {
    try {
      setFormLoading(true);
      if (!editingTask) return;
      await updateMaintenanceTask(editingTask.id, taskData);
      setEditingTask(null);
      await fetchTasks();
    } catch (err: any) {
      throw err;
    } finally {
      setFormLoading(false);
    }
  };

  const handleCompleteTask = async (taskId: number) => {
    try {
      await completeMaintenanceTask(taskId);
      await fetchTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to complete task');
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await deleteMaintenanceTask(taskId);
      await fetchTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to delete task');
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'overdue':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'upcoming':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'pending':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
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

  if (!selectedVehicleId) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No Vehicle Selected</h2>
          <p className="text-gray-600">Please select a vehicle to view its maintenance schedule.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Maintenance Schedule</h1>
        <p className="text-gray-600">Track and manage all your vehicle maintenance tasks.</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Top Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-8">
        {/* Search */}
        <div className="lg:col-span-2">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search maintenance tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-blue-200 bg-blue-50/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="w-full px-4 py-3 border border-blue-200 bg-blue-50/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="upcoming">Upcoming</option>
            <option value="overdue">Overdue</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Add Button */}
        <div>
          <button
            onClick={() => setShowForm(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Task
          </button>
        </div>
      </div>

      {/* Priority Filter */}
      <div className="mb-6 flex gap-2 flex-wrap">
        {['all', 'high', 'medium', 'low'].map(priority => (
          <button
            key={priority}
            onClick={() => setFilterPriority(priority as any)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filterPriority === priority
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {priority.charAt(0).toUpperCase() + priority.slice(1)} Priority
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <Loader className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      )}

      {/* Tasks List or Empty State */}
      {!loading && (
        <>
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                {tasks.length === 0 ? 'No Maintenance Tasks' : 'No Tasks Match Your Filters'}
              </h3>
              <p className="text-gray-600 mb-6">
                {tasks.length === 0
                  ? 'Add your first maintenance task to get started.'
                  : 'Try adjusting your search or filters.'}
              </p>
              {tasks.length === 0 && (
                <button
                  onClick={() => setShowForm(true)}
                  className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                >
                  <Plus className="w-5 h-5" />
                  Add Your First Task
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredTasks.map(task => (
                <div
                  key={task.id}
                  className={`p-5 rounded-xl border-2 transition-all ${
                    task.status === 'overdue'
                      ? 'bg-red-50 border-red-200'
                      : 'bg-white border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    {/* Task Info */}
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-gray-900 mb-1">{task.task_name}</h3>
                          {task.description && (
                            <p className="text-gray-600 text-sm mb-3">{task.description}</p>
                          )}

                          {/* Task Details */}
                          <div className="flex flex-wrap gap-4 mb-3">
                            <div className="flex items-center gap-2 text-gray-700">
                              <Calendar className="w-4 h-4 text-gray-500" />
                              <span className="text-sm font-medium">{formatDate(task.due_date)}</span>
                            </div>

                            {task.mileage_due && (
                              <div className="flex items-center gap-2 text-gray-700">
                                <Gauge className="w-4 h-4 text-gray-500" />
                                <span className="text-sm font-medium">{task.mileage_due} miles/km</span>
                              </div>
                            )}

                            {task.estimated_cost !== null && task.estimated_cost !== undefined &&
                              !Number.isNaN(Number(task.estimated_cost)) && (
                              <div className="text-sm font-medium text-gray-700">
                                Est. Cost: ${Number(task.estimated_cost).toFixed(2)}
                              </div>
                            )}
                          </div>

                          {/* Badges */}
                          <div className="flex flex-wrap gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(
                                task.priority
                              )}`}
                            >
                              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                            </span>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                                task.status
                              )}`}
                            >
                              {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 sm:flex-col">
                      {task.status !== 'completed' && (
                        <button
                          onClick={() => handleCompleteTask(task.id)}
                          className="flex items-center justify-center gap-2 px-4 py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors font-medium"
                          title="Mark as completed"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="hidden sm:inline">Complete</span>
                        </button>
                      )}

                      <button
                        onClick={() => setEditingTask(task)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                        title="Edit task"
                      >
                        <Edit2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>

                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 transition-colors font-medium"
                        title="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Forms */}
      {showForm && (
        <MaintenanceForm
          vehicleId={selectedVehicleId!}
          onSubmit={handleAddTask}
          onCancel={() => setShowForm(false)}
          isLoading={formLoading}
        />
      )}

      {editingTask && (
        <MaintenanceForm
          vehicleId={selectedVehicleId!}
          onSubmit={handleUpdateTask}
          onCancel={() => setEditingTask(null)}
          initialData={editingTask}
          isLoading={formLoading}
        />
      )}
    </div>
  );
}