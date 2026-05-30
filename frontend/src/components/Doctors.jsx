// src/components/Doctors.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Doctors({ token }) {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ Name: '', Specialization: '' });
  const [editingId, setEditingId] = useState(null);
  
  // Validation and API error state
  const [errors, setErrors] = useState({});

  useEffect(() => { 
    fetchDoctors(); 
  }, []);

  const fetchDoctors = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/doctors');
      setDoctors(res.data);
    } catch (err) {
      console.error("Failed to retrieve doctors list:", err);
    }
  };

  // --- Validation Logic ---
  const validateForm = () => {
    const newErrors = {};

    // 1. Doctor Name Validation (Must not contain numbers, min 3 characters)
    // Allows letters, dots (for Dr.), spaces, and hyphens
    const nameRegex = /^[a-zA-Z\s\.\-']{3,100}$/;
    if (!form.Name.trim()) {
      newErrors.Name = "Doctor's name is required.";
    } else if (!nameRegex.test(form.Name.trim())) {
      newErrors.Name = "Name must be at least 3 characters and cannot contain numbers or special symbols.";
    }

    // 2. Specialization Validation (Min 2 characters, alphabet/spaces only)
    const specRegex = /^[a-zA-Z\s\-',]{2,100}$/;
    if (!form.Specialization.trim()) {
      newErrors.Specialization = "Medical specialization field is required.";
    } else if (!specRegex.test(form.Specialization.trim())) {
      newErrors.Specialization = "Specialization must be valid text (e.g., General Medicine, Pediatrics).";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({}); // Reset error states

    // Trigger validation rules
    if (!validateForm()) return;

    const config = { headers: { Authorization: `Bearer ${token}` } };
    
    try {
      if (editingId) {
        // NOTE: Ensure your express backend implements app.put('/api/doctors/:id')!
        await axios.put(`http://localhost:5000/api/doctors/${editingId}`, form, config);
      } else {
        await axios.post('http://localhost:5000/api/doctors', form, config);
      }
      
      // Clear form and states on successful operation
      setForm({ Name: '', Specialization: '' });
      setEditingId(null);
      fetchDoctors();
    } catch (err) {
      // Catch unauthorized token errors or missing backend route details
      setErrors({ 
        server: err.response?.data?.error || 'Authorization failed. Please check if your login session has expired.' 
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      
      {/* Dynamic Validation Form Container */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm space-y-4 h-fit">
        <h3 className="text-lg font-bold text-gray-800">
          {editingId ? 'Modify Doctor Profile' : 'Add Medical Staff'}
        </h3>
        
        {/* Server/Permission error block */}
        {errors.server && (
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200">{errors.server}</p>
        )}

        {/* Doctor Name Field */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Doctor's Full Name</label>
          <input 
            type="text" 
            placeholder="e.g., Dr. Mukamana Marie" 
            value={form.Name} 
            onChange={e => setForm({...form, Name: e.target.value})} 
            className={`w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 ${
              errors.Name ? 'border-red-500 bg-red-50' : 'border-gray-200'
            }`} 
          />
          {errors.Name && <p className="text-xs text-red-500 mt-1 font-medium">{errors.Name}</p>}
        </div>

        {/* Specialization Field */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Medical Specialization</label>
          <input 
            type="text" 
            placeholder="e.g., Pediatrics, General Surgery" 
            value={form.Specialization} 
            onChange={e => setForm({...form, Specialization: e.target.value})} 
            className={`w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 ${
              errors.Specialization ? 'border-red-500 bg-red-50' : 'border-gray-200'
            }`} 
          />
          {errors.Specialization && <p className="text-xs text-red-500 mt-1 font-medium">{errors.Specialization}</p>}
        </div>

        <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 transition text-white p-2 rounded-lg font-medium">
          {editingId ? 'Update Medical Record' : 'Save Record'}
        </button>

        {editingId && (
          <button 
            type="button" 
            onClick={() => {
              setEditingId(null);
              setForm({ Name: '', Specialization: '' });
              setErrors({});
            }}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-lg font-medium transition"
          >
            Cancel Modification
          </button>
        )}
      </form>

      {/* Grid Display Listing Registry */}
      <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
        <h3 className="text-lg font-bold mb-4 text-gray-800">Assigned Specialists</h3>
        
        {doctors.length === 0 ? (
          <p className="text-center p-6 text-gray-400 text-sm bg-gray-50 rounded-xl border border-dashed">
            No doctors have been registered in the system registry yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {doctors.map(d => (
              <div key={d.DoctorID} className="border border-gray-100 p-4 rounded-xl flex justify-between items-center bg-gray-50/50 hover:bg-gray-50 transition">
                <div>
                  <p className="font-bold text-gray-800">{d.Name}</p>
                  <p className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full w-fit mt-1.5 font-bold tracking-wide">
                    {d.Specialization}
                  </p>
                </div>
                <button 
                  onClick={() => { 
                    setForm(d); 
                    setEditingId(d.DoctorID); 
                    setErrors({}); // Reset error highlights on edit switch
                  }} 
                  className="text-blue-600 text-sm font-semibold hover:underline bg-white shadow-sm border border-gray-100 px-3 py-1 rounded-lg"
                >
                  Modify
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}