import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';

interface MaintenanceFormProps {
  vehicleId: number;
  onSubmit: (taskData: any) => Promise<void>;
  onCancel: () => void;
  initialData?: {
    id?: number;
    task_name: string;
    description?: string;
    priority: 'high' | 'medium' | 'low';
    due_date: string;
    mileage_due?: number;
    estimated_cost?: number;
  };
  isLoading?: boolean;
}

export function MaintenanceForm({
  vehicleId,
  onSubmit,
  onCancel,
  initialData,
  isLoading = false,
}: MaintenanceFormProps) {
  const [formData, setFormData] = useState({
    task_name: initialData?.task_name || '',
    description: initialData?.description || '',
    priority: initialData?.priority || 'medium',
    due_date: initialData?.due_date || '',
    mileage_due: initialData?.mileage_due || '',
    estimated_cost: initialData?.estimated_cost || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.task_name.trim()) {
      newErrors.task_name = 'Task name is required';
    }

    if (!formData.due_date) {
      newErrors.due_date = 'Due date is required';
    } else {
      // Ensure date is not in the past
      const selectedDate = new Date(formData.due_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today && !initialData?.id) {
        newErrors.due_date = 'Due date cannot be in the past';
      }
    }

    if (formData.mileage_due && isNaN(Number(formData.mileage_due))) {
      newErrors.mileage_due = 'Mileage must be a number';
    }

    if (formData.estimated_cost && isNaN(Number(formData.estimated_cost))) {
      newErrors.estimated_cost = 'Cost must be a number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    console.log('🔍 [Form] Submit button clicked', {
      vehicleId,
      formData
    });

    if (!validateForm()) {
      console.log('❌ [Form] Validation failed');
      return;
    }

    try {
      const taskData = {
        vehicle_id: vehicleId,
        task_name: formData.task_name.trim(),
        description: formData.description.trim() || null,
        priority: formData.priority,
        due_date: formData.due_date,
        mileage_due: formData.mileage_due ? Number(formData.mileage_due) : null,
        estimated_cost: formData.estimated_cost ? Number(formData.estimated_cost) : null,
      };

      await onSubmit(taskData);
    } catch (error: any) {
      setSubmitError(error.message || 'Failed to save task');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 p-6 flex justify-between items-center text-white">
          <h2 className="text-2xl font-bold">
            {initialData?.id ? 'Edit Maintenance Task' : 'Add Maintenance Task'}
          </h2>
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Error Alert */}
          {submitError && (
            <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700">{submitError}</p>
            </div>
          )}

          {/* Task Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Task Name *
            </label>
            <input
              type="text"
              name="task_name"
              value={formData.task_name}
              onChange={handleChange}
              placeholder="e.g., Oil Change, Tire Rotation"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                errors.task_name
                  ? 'border-red-300 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
              disabled={isLoading}
            />
            {errors.task_name && (
              <p className="text-red-600 text-sm mt-1">{errors.task_name}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Add any notes or details..."
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              disabled={isLoading}
            />
          </div>

          {/* Due Date and Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Due Date *
              </label>
              <input
                type="date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                  errors.due_date
                    ? 'border-red-300 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
                disabled={isLoading}
              />
              {errors.due_date && (
                <p className="text-red-600 text-sm mt-1">{errors.due_date}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {/* Mileage Due and Cost */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mileage Due (miles/km)
              </label>
              <input
                type="number"
                name="mileage_due"
                value={formData.mileage_due}
                onChange={handleChange}
                placeholder="e.g., 50000"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                  errors.mileage_due
                    ? 'border-red-300 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
                disabled={isLoading}
              />
              {errors.mileage_due && (
                <p className="text-red-600 text-sm mt-1">{errors.mileage_due}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Estimated Cost ($)
              </label>
              <input
                type="number"
                name="estimated_cost"
                value={formData.estimated_cost}
                onChange={handleChange}
                placeholder="e.g., 150"
                step="0.01"
                min="0"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                  errors.estimated_cost
                    ? 'border-red-300 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
                disabled={isLoading}
              />
              {errors.estimated_cost && (
                <p className="text-red-600 text-sm mt-1">{errors.estimated_cost}</p>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : initialData?.id ? 'Update Task' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
