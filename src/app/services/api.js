/**
 * API Service - Centralized API communication layer
 * 
 * This module handles all HTTP requests to the backend.
 * It provides reusable functions for CRUD operations with:
 * - Automatic error handling
 * - Request/response formatting
 * - Consistent error messages
 */

import axios from 'axios';

// Base configuration for axios
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Create an axios instance with default configuration
 * This ensures consistent headers and error handling across all requests
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor - add auth token if available
 * This automatically includes authentication headers for protected routes
 */
apiClient.interceptors.request.use(
  (config) => {
    // Get token from localStorage if it exists
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor - handle common errors
 * This handles 401 errors by clearing auth and redirecting to login if needed
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and could redirect to login
      localStorage.removeItem('authToken');
    }
    return Promise.reject(error);
  }
);

// ==========================================
// USERS API FUNCTIONS
// ==========================================

/**
 * Fetch all users from the backend
 * @returns {Promise<Array>} Array of user objects
 * @throws {Error} If the request fails
 */
export const getUsers = async () => {
  try {
    const response = await apiClient.get('/users');
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch users');
  }
};

/**
 * Fetch a single user by ID
 * @param {string|number} userId - The user's ID
 * @returns {Promise<Object>} User object
 * @throws {Error} If the request fails
 */
export const getUserById = async (userId) => {
  try {
    const response = await apiClient.get(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching user ${userId}:`, error);
    throw new Error(error.response?.data?.message || `Failed to fetch user ${userId}`);
  }
};

/**
 * Create a new user
 * @param {Object} userData - User data (email, password, name, etc.)
 * @returns {Promise<Object>} Created user object with ID
 * @throws {Error} If the request fails
 */
export const createUser = async (userData) => {
  try {
    const response = await apiClient.post('/users/add-user', userData);
    return response.data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw new Error(error.response?.data?.message || 'Failed to create user');
  }
};

/**
 * Register a new user
 * @param {Object} userData - User data (name, email, password)
 * @returns {Promise<Object>} Created user info
 * @throws {Error} If the request fails
 */
export const registerUser = async (userData) => {
  try {
    const response = await apiClient.post('/users/add-user', userData);
    return response.data;
  } catch (error) {
    console.error('Error registering user:', error);
    throw new Error(error.response?.data?.message || 'Failed to register user');
  }
};

/**
 * Register a new user and initial vehicle
 * @param {Object} payload - User and vehicle payload
 * @returns {Promise<Object>} Created user and vehicle info
 * @throws {Error} If the request fails
 */
export const registerUserWithVehicle = async (payload) => {
  try {
    const response = await apiClient.post('/users/register-with-vehicle', payload);
    return response.data;
  } catch (error) {
    console.error('Error registering user with vehicle:', error);
    throw new Error(error.response?.data?.message || 'Failed to register user with vehicle');
  }
};

/**
 * Log in a user
 * @param {Object} credentials - Login credentials (email, password)
 * @returns {Promise<Object>} Login response with token/user
 * @throws {Error} If the request fails
 */
export const loginUser = async (credentials) => {
  try {
    const response = await apiClient.post('/users/login', credentials);
    return response.data;
  } catch (error) {
    console.error('Error logging in:', error);
    throw new Error(error.response?.data?.message || 'Failed to log in');
  }
};

/**
 * Update an existing user
 * @param {string|number} userId - The user's ID
 * @param {Object} userData - Updated user data
 * @returns {Promise<Object>} Updated user object
 * @throws {Error} If the request fails
 */
export const updateUser = async (userId, userData) => {
  try {
    const response = await apiClient.put(`/users/${userId}`, userData);
    return response.data;
  } catch (error) {
    console.error(`Error updating user ${userId}:`, error);
    throw new Error(error.response?.data?.message || `Failed to update user ${userId}`);
  }
};

/**
 * Delete a user
 * @param {string|number} userId - The user's ID
 * @returns {Promise<Object>} Confirmation message
 * @throws {Error} If the request fails
 */
export const deleteUser = async (userId) => {
  try {
    const response = await apiClient.delete(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting user ${userId}:`, error);
    throw new Error(error.response?.data?.message || `Failed to delete user ${userId}`);
  }
};

// ==========================================
// VEHICLES API FUNCTIONS
// ==========================================

/**
 * Fetch all vehicles
 * @returns {Promise<Array>} Array of vehicle objects
 * @throws {Error} If the request fails
 */
export const getVehicles = async () => {
  try {
    const response = await apiClient.get('/vehicles');
    return response.data;
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch vehicles');
  }
};

/**
 * Fetch a single vehicle by ID
 * @param {string|number} vehicleId - The vehicle's ID
 * @returns {Promise<Object>} Vehicle object
 * @throws {Error} If the request fails
 */
export const getVehicleById = async (vehicleId) => {
  try {
    const response = await apiClient.get(`/vehicles/${vehicleId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching vehicle ${vehicleId}:`, error);
    throw new Error(error.response?.data?.message || `Failed to fetch vehicle ${vehicleId}`);
  }
};

/**
 * Create a new vehicle
 * @param {Object} vehicleData - Vehicle data (make, model, year, etc.)
 * @returns {Promise<Object>} Created vehicle object with ID
 * @throws {Error} If the request fails
 */
export const createVehicle = async (vehicleData) => {
  try {
    const payload = {
      user_id: vehicleData.user_id,
      make: vehicleData.make || vehicleData.name,
      model: vehicleData.model,
      year: vehicleData.year,
      mileage: vehicleData.mileage,
      registrationNumber: vehicleData.registrationNumber || vehicleData.licensePlate || vehicleData.plate_number,
    };

    const response = await apiClient.post('/vehicles', payload);
    return response.data;
  } catch (error) {
    console.error('Error creating vehicle:', error);
    throw new Error(error.response?.data?.message || 'Failed to create vehicle');
  }
};

/**
 * Fetch a vehicle by user ID
 * @param {string|number} userId - The user ID
 * @returns {Promise<Object>} Vehicle object
 * @throws {Error} If the request fails
 */
export const getVehicleByUserId = async (userId) => {
  try {
    const response = await apiClient.get(`/vehicles/user/${userId}/latest`);
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      return null;
    }
    console.error(`Error fetching vehicle for user ${userId}:`, error);
    throw new Error(error.response?.data?.message || 'Failed to fetch vehicle');
  }
};

/**
 * Fetch all vehicles for a user
 * @param {string|number} userId - The user ID
 * @returns {Promise<Array>} Vehicle list
 * @throws {Error} If the request fails
 */
export const getVehiclesByUserId = async (userId) => {
  try {
    const response = await apiClient.get(`/vehicles/user/${userId}`);
    const data = response.data;
    return Array.isArray(data) ? data : (data ? [data] : []);
  } catch (error) {
    console.error(`Error fetching vehicles for user ${userId}:`, error);
    throw new Error(error.response?.data?.message || 'Failed to fetch vehicles');
  }
};

/**
 * Update an existing vehicle
 * @param {string|number} vehicleId - The vehicle's ID
 * @param {Object} vehicleData - Updated vehicle data
 * @returns {Promise<Object>} Updated vehicle object
 * @throws {Error} If the request fails
 */
export const updateVehicle = async (vehicleId, vehicleData) => {
  try {
    const payload = {
      make: vehicleData.make || vehicleData.name,
      model: vehicleData.model,
      year: vehicleData.year,
      mileage: vehicleData.mileage,
      registrationNumber: vehicleData.registrationNumber || vehicleData.licensePlate || vehicleData.plate_number,
      plate_number: vehicleData.plate_number,
    };

    const response = await apiClient.put(`/vehicles/${vehicleId}`, payload);
    return response.data;
  } catch (error) {
    console.error(`Error updating vehicle ${vehicleId}:`, error);
    throw new Error(error.response?.data?.message || `Failed to update vehicle ${vehicleId}`);
  }
};

/**
 * Delete a vehicle
 * @param {string|number} vehicleId - The vehicle's ID
 * @returns {Promise<Object>} Confirmation message
 * @throws {Error} If the request fails
 */
export const deleteVehicle = async (vehicleId) => {
  try {
    const response = await apiClient.delete(`/vehicles/${vehicleId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting vehicle ${vehicleId}:`, error);
    throw new Error(error.response?.data?.message || `Failed to delete vehicle ${vehicleId}`);
  }
};

// ==========================================
// SERVICES API FUNCTIONS (Maintenance Services)
// ==========================================

/**
 * Fetch all maintenance services
 * @returns {Promise<Array>} Array of service objects
 * @throws {Error} If the request fails
 */
export const getServices = async () => {
  try {
    const response = await apiClient.get('/services');
    return response.data;
  } catch (error) {
    console.error('Error fetching services:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch services');
  }
};

/**
 * Fetch a single service by ID
 * @param {string|number} serviceId - The service's ID
 * @returns {Promise<Object>} Service object
 * @throws {Error} If the request fails
 */
export const getServiceById = async (serviceId) => {
  try {
    const response = await apiClient.get(`/services/${serviceId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching service ${serviceId}:`, error);
    throw new Error(error.response?.data?.message || `Failed to fetch service ${serviceId}`);
  }
};

/**
 * Create a new maintenance service
 * @param {Object} serviceData - Service data (name, description, cost, etc.)
 * @returns {Promise<Object>} Created service object with ID
 * @throws {Error} If the request fails
 */
export const createService = async (serviceData) => {
  try {
    const response = await apiClient.post('/services', serviceData);
    return response.data;
  } catch (error) {
    console.error('Error creating service:', error);
    throw new Error(error.response?.data?.message || 'Failed to create service');
  }
};

/**
 * Update an existing service
 * @param {string|number} serviceId - The service's ID
 * @param {Object} serviceData - Updated service data
 * @returns {Promise<Object>} Updated service object
 * @throws {Error} If the request fails
 */
export const updateService = async (serviceId, serviceData) => {
  try {
    const response = await apiClient.put(`/services/${serviceId}`, serviceData);
    return response.data;
  } catch (error) {
    console.error(`Error updating service ${serviceId}:`, error);
    throw new Error(error.response?.data?.message || `Failed to update service ${serviceId}`);
  }
};

/**
 * Delete a service
 * @param {string|number} serviceId - The service's ID
 * @returns {Promise<Object>} Confirmation message
 * @throws {Error} If the request fails
 */
export const deleteService = async (serviceId) => {
  try {
    const response = await apiClient.delete(`/services/${serviceId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting service ${serviceId}:`, error);
    throw new Error(error.response?.data?.message || `Failed to delete service ${serviceId}`);
  }
};

// ==========================================
// MAINTENANCE TASKS API FUNCTIONS
// ==========================================

/**
 * Fetch all maintenance tasks for a user's vehicle
 * @param {string|number} vehicleId - The vehicle ID
 * @param {string} status - Optional status filter (pending, completed, overdue)
 * @returns {Promise<Array>} Array of maintenance tasks
 * @throws {Error} If the request fails
 */
export const getMaintenanceTasks = async (vehicleId, status = null) => {
  try {
    console.log('📋 [API] Fetching maintenance tasks:', { vehicleId, status });
    
    let url = `/maintenance?vehicle_id=${vehicleId}`;
    if (status && status !== 'all') {
      url += `&status=${status}`;
    }
    
    const response = await apiClient.get(url);
    
    console.log('✅ [API] Tasks fetched successfully:', {
      count: response.data?.length || 0,
      data: response.data
    });
    
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    console.error(`❌ [API] Error fetching tasks for vehicle ${vehicleId}:`, {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    throw new Error(error.response?.data?.message || 'Failed to fetch maintenance tasks');
  }
};

/**
 * Get a single maintenance task by ID
 * @param {string|number} taskId - The task ID
 * @returns {Promise<Object>} Task object
 * @throws {Error} If the request fails
 */
export const getMaintenanceTaskById = async (taskId) => {
  try {
    const response = await apiClient.get(`/maintenance/${taskId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching task ${taskId}:`, error);
    throw new Error(error.response?.data?.message || 'Failed to fetch task');
  }
};

/**
 * Create a new maintenance task
 * @param {Object} taskData - Task data (vehicle_id, task_name, due_date, etc.)
 * @returns {Promise<Object>} Created task object with ID
 * @throws {Error} If the request fails
 */
export const createMaintenanceTask = async (taskData) => {
  try {
    console.log('✏️ [API] Creating maintenance task:', taskData);
    console.log('   Validating task data...');
    
    // Validate required fields on client side
    if (!taskData.vehicle_id) {
      throw new Error('Vehicle ID is required');
    }
    if (!taskData.task_name || !taskData.task_name.trim()) {
      throw new Error('Task name is required');
    }
    if (!taskData.due_date) {
      throw new Error('Due date is required');
    }
    
    console.log('   ✅ Client validation passed');
    console.log('   Sending to backend...');
    
    const response = await apiClient.post('/maintenance', taskData);
    
    console.log('✅ [API] Task created successfully:', {
      taskId: response.data?.taskId,
      response: response.data
    });
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || 
                        error.response?.data?.message || 
                        error.message || 
                        'Failed to create maintenance task';
    
    console.error('❌ [API] Error creating maintenance task:');
    console.error('   Message:', errorMessage);
    console.error('   Status:', error.response?.status);
    console.error('   Details:', error.response?.data?.details);
    console.error('   Task Data:', taskData);
    console.error('   Full Error:', error);
    
    throw new Error(errorMessage);
  }
};

/**
 * Update an existing maintenance task
 * @param {string|number} taskId - The task ID
 * @param {Object} taskData - Updated task data
 * @returns {Promise<Object>} Updated task object
 * @throws {Error} If the request fails
 */
export const updateMaintenanceTask = async (taskId, taskData) => {
  try {
    const response = await apiClient.put(`/maintenance/${taskId}`, taskData);
    return response.data;
  } catch (error) {
    console.error(`Error updating task ${taskId}:`, error);
    throw new Error(error.response?.data?.message || 'Failed to update task');
  }
};

/**
 * Mark a maintenance task as completed
 * @param {string|number} taskId - The task ID
 * @returns {Promise<Object>} Completion confirmation
 * @throws {Error} If the request fails
 */
export const completeMaintenanceTask = async (taskId) => {
  try {
    const response = await apiClient.patch(`/maintenance/${taskId}/complete`);
    return response.data;
  } catch (error) {
    console.error(`Error completing task ${taskId}:`, error);
    throw new Error(error.response?.data?.message || 'Failed to complete task');
  }
};

/**
 * Delete a maintenance task
 * @param {string|number} taskId - The task ID
 * @returns {Promise<Object>} Deletion confirmation
 * @throws {Error} If the request fails
 */
export const deleteMaintenanceTask = async (taskId) => {
  try {
    const response = await apiClient.delete(`/maintenance/${taskId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting task ${taskId}:`, error);
    throw new Error(error.response?.data?.message || 'Failed to delete task');
  }
};

/**
 * Get service history (completed maintenance tasks)
 * @param {string|number} vehicleId - The vehicle ID (optional)
 * @returns {Promise<Array>} Array of completed tasks
 * @throws {Error} If the request fails
 */
export const getServiceHistory = async (vehicleId = null, includeAll = false) => {
  try {
    console.log('📋 [API] Fetching service history:', { vehicleId, includeAll });
    
    let url = '/maintenance/history/completed';
    const params = [];
    if (vehicleId) {
      params.push(`vehicle_id=${vehicleId}`);
    }
    if (includeAll) {
      params.push('include_all=true');
    }
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }
    
    const response = await apiClient.get(url);
    
    console.log('✅ [API] Service history fetched:', {
      count: response.data?.length || 0,
      data: response.data
    });
    
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    console.error('❌ [API] Error fetching service history:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    throw new Error(error.response?.data?.message || 'Failed to fetch service history');
  }
};

// ==========================================
// EXPORT API CLIENT (for custom requests)
// ==========================================
/**
 * Export the configured axios instance for custom requests
 * Use this only when you need more control over the request
 */
export default apiClient;
