# Frontend-Backend API Integration Guide

## Overview
This guide explains how to connect your React frontend to your Node.js/Express backend using REST APIs, with complete examples for CRUD operations, error handling, and state management.

---

## Table of Contents
1. [Architecture](#architecture)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [API Service Layer](#api-service-layer)
5. [Using API in Components](#using-api-in-components)
6. [Complete End-to-End Examples](#complete-end-to-end-examples)
7. [Error Handling](#error-handling)
8. [State Management](#state-management)
9. [Best Practices](#best-practices)
10. [Troubleshooting](#troubleshooting)

---

## Architecture

### Project Structure
```
Vehicle Maintenance App (3)/           # Frontend (React + Vite)
├── src/
│   ├── app/
│   │   ├── services/
│   │   │   └── api.js                # ✨ Centralized API service
│   │   ├── components/
│   │   │   └── examples/
│   │   │       ├── UsersList.tsx      # Example: Fetch & display
│   │   │       ├── AddUserForm.tsx    # Example: POST/Create
│   │   │       └── VehicleManager.tsx # Example: Full CRUD
│   │   └── pages/
│   └── main.tsx
│
vehiclecare360/backend/                # Backend (Node.js + Express)
├── server.js                          # CORS enabled ✨
├── package.json
├── routes/
│   ├── users.js      # GET, POST, PUT, DELETE /api/users
│   ├── vehicles.js   # GET, POST, PUT, DELETE /api/vehicles
│   └── services.js   # GET, POST, PUT, DELETE /api/services
└── controllers/
```

### Communication Flow
```
React Component
       ↓
   [User Action]
       ↓
   API Service Layer (axios)
       ↓
   HTTP Request → http://localhost:3000/api/...
       ↓
   Express Backend (CORS enabled)
       ↓
   Route Handler
       ↓
   Controller
       ↓
   Database
       ↓
   HTTP Response ← JSON data
       ↓
   API Service (interceptors)
       ↓
   Update Component State
       ↓
   UI Re-renders
```

---

## Backend Setup

### 1. CORS Configuration (✓ Already Done)

The backend has been configured with CORS in `server.js`:

```javascript
const cors = require("cors");

app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
```

**What this enables:**
- Frontend running on `localhost:5173` (Vite) can make requests
- CORS preflight requests are handled automatically
- Custom headers are allowed (useful for authentication)
- Credentials (cookies, auth tokens) can be sent

### 2. Verify Backend is Running

```bash
# Terminal in backend folder
cd vehiclecare360/backend
node server.js
# Output: Server running on port 3000
```

### 3. Test Backend Endpoints

Test if your endpoints are working:

```bash
# Test GET all users
curl http://localhost:3000/api/users

# Test GET single user
curl http://localhost:3000/api/users/1

# Test POST (create user)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123","name":"John"}'
```

---

## Frontend Setup

### 1. Install axios (✓ Already Done)

```bash
# Already added to package.json
npm install
```

### 2. Create API Service Layer

File: `src/app/services/api.js`

This is the **central point** for all API communication. Benefits:
- ✅ Single source of truth for API URLs
- ✅ Automatic error handling
- ✅ Authentication token management
- ✅ Request/response interceptors
- ✅ Consistent error messages
- ✅ Easy to test and maintain

---

## API Service Layer

### What's in `api.js`?

#### 1. Axios Instance with Base Configuration
```javascript
const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});
```

#### 2. Request Interceptor (for authentication)
```javascript
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

#### 3. Response Interceptor (for error handling)
```javascript
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      // Could redirect to login here
    }
    return Promise.reject(error);
  }
);
```

#### 4. CRUD Functions for Each Resource

**Users:**
- `getUsers()` - Fetch all users
- `getUserById(id)` - Fetch single user
- `createUser(data)` - Create new user
- `updateUser(id, data)` - Update user
- `deleteUser(id)` - Delete user

**Vehicles:**
- `getVehicles()` - Fetch all vehicles
- `getVehicleById(id)` - Fetch single vehicle
- `createVehicle(data)` - Create new vehicle
- `updateVehicle(id, data)` - Update vehicle
- `deleteVehicle(id)` - Delete vehicle

**Services (Maintenance):**
- `getServices()`, `getServiceById()`, `createService()`, `updateService()`, `deleteService()`

Each function:
- Uses `async/await`
- Wraps API call in `try/catch`
- Throws descriptive errors
- Logs errors to console

---

## Using API in Components

### Pattern 1: Fetch Data on Mount

```javascript
import { useState, useEffect } from 'react';
import { getUsers } from '../services/api';

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Run once when component mounts
  useEffect(() => {
    fetchUsers();
  }, []);

  // 2. Fetch function
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 3. Render based on states
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <ul>
      {users.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### Pattern 2: Form Submission

```javascript
import { useState } from 'react';
import { createUser } from '../services/api';

export default function AddUserForm() {
  const [formData, setFormData] = useState({ email: '', name: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      await createUser(formData);
      setFormData({ email: '', name: '' });
      alert('User created!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create'}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
```

### Pattern 3: Update/Delete Actions

```javascript
import { updateUser, deleteUser } from '../services/api';

const handleUpdate = async (userId, newData) => {
  try {
    const updated = await updateUser(userId, newData);
    // Update UI with returned data
    console.log('Updated:', updated);
  } catch (err) {
    alert(`Failed to update: ${err.message}`);
  }
};

const handleDelete = async (userId) => {
  if (!window.confirm('Delete user?')) return;
  try {
    await deleteUser(userId);
    // Remove from UI
    setUsers(users.filter(u => u.id !== userId));
  } catch (err) {
    alert(`Failed to delete: ${err.message}`);
  }
};
```

---

## Complete End-to-End Examples

### Example 1: View All Users

**Frontend Flow:**
```
1. UserList component loads
   ↓
2. useEffect runs on mount
   ↓
3. fetchUsers() is called
   ↓
4. API Service calls getUsers()
   ↓
5. axios makes GET request to http://localhost:3000/api/users
   ↓
[BACKEND PROCESSES]
   ↓
6. Response comes back with user array
   ↓
7. setUsers(data) updates component state
   ↓
8. Component re-renders with user list in a table
```

**Backend Flow:**
```
GET /api/users
  ↓
users.js route handler
  ↓
userController.getAll()
  ↓
db.query("SELECT * FROM users")
  ↓
Returns JSON: [{ id: 1, name: 'John', email: 'john@example.com' }, ...]
```

**Code Used:**
- File: [`UsersList.tsx`](src/app/components/examples/UsersList.tsx)
- API Function: `getUsers()`
- HTTP Method: `GET`
- Endpoint: `http://localhost:3000/api/users`

---

### Example 2: Create a New User (Form Submission)

**Frontend Flow:**
```
1. User fills out form and clicks "Create"
   ↓
2. Form validation runs
   ↓
3. handleSubmit prevents default and calls createUser()
   ↓
4. Loading state set to true
   ↓
5. API Service calls createUser(formData)
   ↓
6. axios makes POST request with body: { email, name, password }
   ↓
[BACKEND PROCESSES]
   ↓
7. Response: { id: 5, email, name, createdAt }
   ↓
8. Success message shown, form cleared
   ↓
9. Component state updated or page redirects
```

**Backend Flow:**
```
POST /api/users with body: { email, name, password }
  ↓
users.js route handler: router.post('/', userController.create)
  ↓
userController.create()
  ↓
Validate input
  ↓
Hash password with bcrypt
  ↓
db.query("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)")
  ↓
Returns: { id: 5, email, name, createdAt }
```

**Code Used:**
- File: [`AddUserForm.tsx`](src/app/components/examples/AddUserForm.tsx)
- API Function: `createUser(userData)`
- HTTP Method: `POST`
- Endpoint: `http://localhost:3000/api/users`
- Body: `{ email, name, password }`

---

### Example 3: Full CRUD Vehicle Management

**Features:**
- View list of all vehicles
- Select vehicle to edit
- Create new vehicle
- Update existing vehicle
- Delete vehicle

**Code Used:**
- File: [`VehicleManager.tsx`](src/app/components/examples/VehicleManager.tsx)
- API Functions: `getVehicles()`, `createVehicle()`, `updateVehicle()`, `deleteVehicle()`
- HTTP Methods: `GET`, `POST`, `PUT`, `DELETE`
- Endpoint: `http://localhost:3000/api/vehicles`

---

## Error Handling

### API Level (in `api.js`)

```javascript
export const getUsers = async () => {
  try {
    const response = await apiClient.get('/users');
    return response.data;
  } catch (error) {
    // Extract error message from backend response
    const message = error.response?.data?.message || 'Failed to fetch users';
    console.error('Error fetching users:', error);
    throw new Error(message); // Re-throw for component to handle
  }
};
```

### Component Level (in components)

```javascript
const handleFetch = async () => {
  try {
    setError(null);
    const data = await getUsers(); // API function already has try/catch
    setUsers(data);
  } catch (err) {
    // Handle error from API function
    setError(err.message);
    console.error('Component error handling:', err);
  }
};
```

### Error States in UI

```javascript
// Show loading
if (loading) return <p>Loading...</p>;

// Show error with retry
if (error) return (
  <div className="error">
    <p>Error: {error}</p>
    <button onClick={fetchUsers}>Retry</button>
  </div>
);

// Show empty state
if (users.length === 0) return <p>No users found</p>;

// Show success
return <UserTable users={users} />;
```

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `Cannot POST http://localhost:3000/api/users` | Backend not running | Start backend: `node server.js` |
| `Network Error` | CORS issue | Check CORS config in backend |
| `401 Unauthorized` | Invalid/missing auth token | Check token in localStorage |
| `400 Bad Request` | Invalid data sent | Validate form data before sending |
| `404 Not Found` | Wrong endpoint URL | Check API endpoint in `api.js` |
| `500 Internal Server Error` | Backend error | Check backend logs/database |

---

## State Management

### Local Component State (Good for simple cases)

```javascript
const [data, setData] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  fetchData();
}, []);
```

**When to use:** Single component, simple data, no sharing needed

### Context API (Better for shared state)

```javascript
// AuthContext.tsx
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch user on mount
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// Use in component
const { user, loading } = useContext(AuthContext);
```

**When to use:** Multiple components need same data (user, auth, theme)

### Global State (for complex apps)

You could add Redux/Zustand later if needed, but start with local state or Context API.

---

## Best Practices

### 1. **Centralize API Calls**
❌ Don't scatter API calls in components
```javascript
// BAD
const response = await axios.get('http://localhost:3000/api/users');
```

✅ Use API service layer
```javascript
// GOOD
import { getUsers } from '../services/api';
const data = await getUsers();
```

### 2. **Always Handle Loading and Error States**
```javascript
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

try {
  setLoading(true);
  setError(null);
  const data = await getUsers();
} catch (err) {
  setError(err.message);
} finally {
  setLoading(false);
}
```

### 3. **Use try/catch with async/await**
❌ Don't use `.then().catch()`
```javascript
// OLD
getUsers().then(data => setUsers(data)).catch(err => console.log(err));
```

✅ Use async/await
```javascript
// NEW
try {
  const data = await getUsers();
  setUsers(data);
} catch (err) {
  console.error(err);
}
```

### 4. **Validate Form Data Before Sending**
```javascript
const handleSubmit = (e) => {
  e.preventDefault();
  
  // Validate
  if (!email || !password) {
    setError('All fields required');
    return;
  }
  
  // Then send
  createUser(formData);
};
```

### 5. **Show User Feedback During Async Operations**
```javascript
<button disabled={loading}>
  {loading ? 'Creating...' : 'Create User'}
</button>
```

### 6. **Clear Error Messages When User Takes Action**
```javascript
const handleInputChange = (e) => {
  setFormData(...);
  setError(null); // Clear error
};
```

### 7. **Use Proper HTTP Methods**
- `GET` - Fetch data (read-only)
- `POST` - Create new resource
- `PUT` - Replace entire resource
- `PATCH` - Partial update
- `DELETE` - Remove resource

### 8. **Organize Code by Feature**
```
components/
├── examples/          # Learning examples
├── features/
│   ├── users/
│   │   ├── UserList.tsx
│   │   └── UserForm.tsx
│   └── vehicles/
│       ├── VehicleList.tsx
│       └── VehicleForm.tsx
├── common/            # Reusable components
│   ├── Button.tsx
│   └── LoadingSpinner.tsx
```

---

## Troubleshooting

### Issue: "Cannot GET http://localhost:3000/api/users"

**Cause:** Backend not running

**Solution:**
```bash
cd vehiclecare360/backend
node server.js
# Should output: Server running on port 3000
```

### Issue: "Access to XMLHttpRequest blocked by CORS"

**Cause:** CORS not properly configured

**Solution:** 
1. Verify CORS is in `server.js`
2. Check allowed origins include your frontend URL
3. Restart backend

```javascript
// In server.js
app.use(cors({
  origin: ["http://localhost:5173"],
  credentials: true,
}));
```

### Issue: 404 Not Found on API call

**Cause:** Wrong endpoint URL

**Solution:**
1. Check endpoint in `api.js` matches backend routes
2. Check backend route is defined (e.g., `app.use('/api', userRoutes)`)
3. Test with curl:
```bash
curl http://localhost:3000/api/users
```

### Issue: Form submission hangs, shows "Creating..." forever

**Cause:** API call never completes (error or timeout)

**Solution:**
1. Check browser console for errors (F12 → Console)
2. Check backend logs for errors
3. Add timeout to axios:
```javascript
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000, // 5 second timeout
});
```

### Issue: Data updates but UI doesn't re-render

**Cause:** State not updated correctly

**Solution:**
```javascript
// Create new array instead of mutating
setUsers([...users, newUser]);  // ✓ Correct
setUsers(users.push(newUser));  // ✗ Wrong
```

### Issue: Form shows error but form data is correct

**Cause:** Backend validation failing

**Solution:**
1. Check what the backend expects
2. Review backend controller/route for validation rules
3. Test with curl:
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"John","password":"123"}'
```

---

## Quick Reference

### Import API Functions

```javascript
// In any component
import { 
  getUsers, getUserById, createUser, updateUser, deleteUser,
  getVehicles, getVehicleById, createVehicle, updateVehicle, deleteVehicle,
  getServices, getServiceById, createService, updateService, deleteService
} from '../services/api';
```

### Common Patterns

**Fetch on mount:**
```javascript
useEffect(() => {
  fetchData();
}, []);
```

**Fetch with dependency:**
```javascript
useEffect(() => {
  fetchUserDetails(userId);
}, [userId]);
```

**Poll data (refresh every X seconds):**
```javascript
useEffect(() => {
  const interval = setInterval(fetchData, 5000);
  return () => clearInterval(interval);
}, []);
```

**Cancel pending requests:**
```javascript
const controller = new AbortController();

// In cleanup
useEffect(() => {
  return () => controller.abort();
}, []);
```

---

## Next Steps

1. ✅ Backend CORS is configured
2. ✅ API service layer created
3. ✅ Example components provided
4. 📝 Study the example components
5. 🧪 Test with your own data
6. 🚀 Build your own components using the patterns
7. 🔐 Add authentication (JWT tokens)
8. 📊 Consider state management library if app grows

---

## Resources

- [Axios Documentation](https://axios-http.com/)
- [React Hooks Documentation](https://react.dev/reference/react)
- [Express Middleware](https://expressjs.com/en/guide/using-middleware.html)
- [CORS Explained](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [REST API Best Practices](https://restfulapi.net/)
