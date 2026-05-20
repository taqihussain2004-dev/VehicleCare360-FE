/**
 * AddUserForm Component - Example showing form submission
 * 
 * Demonstrates:
 * - Handling form input with state
 * - Submitting data via POST request
 * - Managing loading/error states during submission
 * - Proper error handling and user feedback
 * - Form validation and clearing after submission
 */

import { useState } from 'react';
import { createUser } from '../services/api';

export default function AddUserForm() {
  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  /**
   * Handle input changes
   * Updates form state as user types
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing again
    setError(null);
  };

  /**
   * Handle form submission
   * Validates input, sends to API, handles response
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!formData.email || !formData.password || !formData.name) {
      setError('All fields are required');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Make POST request to create user
      const newUser = await createUser(formData);

      // Show success message
      setSuccess(true);
      console.log('User created:', newUser);

      // Clear form
      setFormData({
        email: '',
        password: '',
        name: '',
      });

      // Hide success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      // Handle error
      setError(err.message);
      console.error('Failed to create user:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-6">Add New User</h2>

      {/* Success Message */}
      {success && (
        <div className="mb-4 p-4 bg-green-100 border border-green-400 rounded">
          <p className="text-green-700 font-semibold">✓ User created successfully!</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 rounded">
          <p className="text-red-700 font-semibold">✗ Error</p>
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="john@example.com"
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            disabled={loading}
          />
        </div>

        {/* Name Field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="John Doe"
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            disabled={loading}
          />
        </div>

        {/* Password Field */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            placeholder="••••••••"
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            disabled={loading}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full px-4 py-2 rounded text-white font-semibold transition ${
            loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {loading ? 'Creating User...' : 'Create User'}
        </button>
      </form>

      {/* Note about the API */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded text-sm text-gray-700">
        <p>
          <strong>What happens:</strong>
        </p>
        <ol className="list-decimal list-inside mt-2 space-y-1">
          <li>Form data is validated</li>
          <li>POST request sent to: <code className="bg-white px-1 py-0.5 rounded">http://localhost:3000/api/users</code></li>
          <li>Backend processes and stores user</li>
          <li>Success message displayed on response</li>
        </ol>
      </div>
    </div>
  );
}
