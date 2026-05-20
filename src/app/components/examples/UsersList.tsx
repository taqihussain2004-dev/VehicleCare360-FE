/**
 * UsersList Component - Example showing how to fetch and display data
 * 
 * Demonstrates:
 * - Using useEffect hook to fetch data on component mount
 * - Loading and error state handling
 * - Displaying fetched data in UI
 * - Proper async/await error handling
 */

import { useState, useEffect } from 'react';
import { getUsers, deleteUser } from '../services/api';

export default function UsersList() {
  // State management
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetch users when component mounts
   * useEffect with empty dependency array = runs once on mount
   */
  useEffect(() => {
    fetchUsers();
  }, []);

  /**
   * Async function to fetch users from backend
   * Uses try/catch for error handling
   */
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      // Error is caught and displayed to user
      setError(err.message);
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle user deletion
   * Shows confirmation and updates UI after deletion
   */
  const handleDeleteUser = async (userId) => {
    // Confirm before deletion
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await deleteUser(userId);
      // Remove deleted user from state
      setUsers(users.filter(user => user.id !== userId));
      alert('User deleted successfully');
    } catch (err) {
      setError(err.message);
      alert(`Failed to delete user: ${err.message}`);
    }
  };

  // Loading state - show spinner or message
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-lg text-gray-600">Loading users...</p>
      </div>
    );
  }

  // Error state - show error message
  if (error) {
    return (
      <div className="p-4 bg-red-100 border border-red-400 rounded">
        <p className="text-red-700 font-semibold">Error</p>
        <p className="text-red-600">{error}</p>
        <button
          onClick={fetchUsers}
          className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  // No data state
  if (users.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">No users found</p>
      </div>
    );
  }

  // Success state - display users in a table
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Users</h2>
        <button
          onClick={fetchUsers}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border border-gray-300 p-3 text-left">ID</th>
              <th className="border border-gray-300 p-3 text-left">Email</th>
              <th className="border border-gray-300 p-3 text-left">Name</th>
              <th className="border border-gray-300 p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="border border-gray-300 p-3">{user.id}</td>
                <td className="border border-gray-300 p-3">{user.email}</td>
                <td className="border border-gray-300 p-3">{user.name}</td>
                <td className="border border-gray-300 p-3">
                  <button
                    onClick={() => handleDeleteUser(user.id)}
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
