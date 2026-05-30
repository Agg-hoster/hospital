// src/components/Auth.jsx
import React, { useState } from 'react';
import axios from 'axios'; // Fixed: Changed import from 'react' to 'axios'

export default function Auth({ setToken }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // New profile states for registration
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Staff'); // Default role
  
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isLogin ? 'http://localhost:5000/api/auth/login' : 'http://localhost:5000/api/auth/register';
    
    // Dynamically build payload based on action type
    const payload = isLogin 
      ? { username, password } 
      : { full_name: fullName, username, email, password, phone, role };

    try {
      const res = await axios.post(url, payload);
      if (isLogin) {
        setToken(res.data.token);
        localStorage.setItem('hospital_token', res.data.token);
        // Optional metadata storage:
        localStorage.setItem('hospital_role', res.data.role);
        localStorage.setItem('hospital_name', res.data.full_name);
      } else {
        setMessage('Registration successful! Please login.');
        setIsLogin(true);
        // Clear registration specific inputs
        setFullName('');
        setEmail('');
        setPhone('');
        setRole('Staff');
      }
    } catch (err) {
      setMessage(err.response?.data?.error || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 py-10">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-md w-full max-w-md space-y-4">
        <h2 className="text-2xl font-bold text-center text-blue-600">
          {isLogin ? 'Hospital Login' : 'Register Account'}
        </h2>
        
        {message && <p className="text-center text-sm text-amber-600 bg-amber-50 p-2 rounded">{message}</p>}
        
        {/* --- EXTRA FIELDS FOR REGISTER ONLY --- */}
        {!isLogin && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input 
                type="text" 
                value={fullName} 
                onChange={e => setFullName(e.target.value)} 
                className="w-full mt-1 border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email Address</label>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="w-full mt-1 border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input 
                type="text" 
                value={phone} 
                onChange={e => setPhone(e.target.value)} 
                className="w-full mt-1 border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">System Role</label>
              <select 
                value={role} 
                onChange={e => setRole(e.target.value)} 
                className="w-full mt-1 border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="Staff">Staff / Receptionist</option>
                <option value="Doctor">Doctor</option>
                <option value="Admin">System Administrator</option>
              </select>
            </div>
          </>
        )}

        {/* --- BASE FIELDS (BOTH LOGIN & REGISTER) --- */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Username</label>
          <input 
            type="text" 
            value={username} 
            onChange={e => setUsername(e.target.value)} 
            className="w-full mt-1 border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" 
            required 
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            className="w-full mt-1 border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" 
            required 
          />
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded-lg font-semibold hover:bg-blue-700 transition mt-2">
          {isLogin ? 'Sign In' : 'Register'}
        </button>
        
        <p 
          className="text-center text-sm text-gray-600 cursor-pointer hover:underline pt-2" 
          onClick={() => {
            setIsLogin(!isLogin);
            setMessage('');
          }}
        >
          {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
        </p>
      </form>
    </div>
  );
}