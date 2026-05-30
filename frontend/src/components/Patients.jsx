// src/components/Patients.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Patients({ token }) {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ Name: '', Age: '', Phone: '', IDCard: '', InsuranceCard: 'Mituelle de Sante' });
  const [editingId, setEditingId] = useState(null);
  
  // Validation error state
  const [errors, setErrors] = useState({});

  useEffect(() => { 
    fetchPatients(); 
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/patients');
      setPatients(res.data);
    } catch (err) {
      console.error("Failed to fetch patients:", err);
    }
  };

  // --- Validation Logic ---
  const validateForm = () => {
    const newErrors = {};
    
    // 1. Name Validation (Letters, spaces, hyphens only, min 3 chars)
    const nameRegex = /^[a-zA-Z\s\-']{3,100}$/;
    if (!form.Name.trim()) {
      newErrors.Name = 'Patient full name is required.';
    } else if (!nameRegex.test(form.Name)) {
      newErrors.Name = 'Name must be at least 3 characters and contain only letters.';
    }

    // 2. Age Validation (Reasonable human range: 0 - 125)
    const ageNum = parseInt(form.Age, 10);
    if (!form.Age) {
      newErrors.Age = 'Age is required.';
    } else if (isNaN(ageNum) || ageNum < 0 || ageNum > 125) {
      newErrors.Age = 'Please enter a valid age between 0 and 125.';
    }

    // 3. Phone Validation (Rwandan formats e.g., 078..., +25079..., 25072... or standard digits)
    const phoneRegex = /^(?:\+250|250|0)?7[2389]\d{7}$/;
    if (!form.Phone.trim()) {
      newErrors.Phone = 'Phone number is required.';
    } else if (!phoneRegex.test(form.Phone.replace(/\s/g, ''))) {
      newErrors.Phone = 'Invalid Rwandan phone number format (e.g., 078XXXXXXX).';
    }

    // 4. National ID Card Validation (Only validate format if they are not opting for Cash without ID)
    // Rwandan National IDs are exactly 16 digits
    const idRegex = /^\d{16}$/;
    if (form.InsuranceCard !== 'Private Cash' && !form.IDCard.trim()) {
      newErrors.IDCard = 'National ID is mandatory for insurance verification.';
    } else if (form.IDCard.trim() && !idRegex.test(form.IDCard.trim())) {
      newErrors.IDCard = 'National ID Card must be exactly 16 digits.';
    }

    setErrors(newErrors);
    // Returns true if errors object is empty
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clear errors and check validation rules
    setErrors({});
    if (!validateForm()) return;

    const config = { headers: { Authorization: `Bearer ${token}` } };
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/patients/${editingId}`, form, config);
      } else {
        await axios.post('http://localhost:5000/api/patients', form, config);
      }
      
      // Reset layout states on success
      setForm({ Name: '', Age: '', Phone: '', IDCard: '', InsuranceCard: 'Mituelle de Sante' });
      setEditingId(null);
      fetchPatients();
    } catch (err) {
      setErrors({ server: err.response?.data?.error || 'Failed to save patient database entry.' });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to completely delete this patient profile?")) {
      try {
        await axios.delete(`http://localhost:5000/api/patients/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        fetchPatients();
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to delete entry');
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      {/* Input Verification Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm space-y-4 h-fit">
        <h3 className="text-lg font-bold text-gray-800">{editingId ? 'Edit Profile' : 'Reception Verification'}</h3>
        
        {errors.server && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{errors.server}</p>}

        {/* Name Input */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Patient Full Name</label>
          <input 
            type="text" 
            placeholder="Patient Full Name" 
            value={form.Name} 
            onChange={e => setForm({...form, Name: e.target.value})} 
            className={`w-full border p-2 rounded-lg ${errors.Name ? 'border-red-500 bg-red-50' : 'border-gray-200'}`} 
          />
          {errors.Name && <p className="text-xs text-red-500 mt-1">{errors.Name}</p>}
        </div>

        {/* Age Input */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Age</label>
          <input 
            type="number" 
            placeholder="Age" 
            value={form.Age} 
            onChange={e => setForm({...form, Age: e.target.value})} 
            className={`w-full border p-2 rounded-lg ${errors.Age ? 'border-red-500 bg-red-50' : 'border-gray-200'}`} 
          />
          {errors.Age && <p className="text-xs text-red-500 mt-1">{errors.Age}</p>}
        </div>

        {/* Phone Input */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Phone Number</label>
          <input 
            type="text" 
            placeholder="Phone Number (e.g., 0788000000)" 
            value={form.Phone} 
            onChange={e => setForm({...form, Phone: e.target.value})} 
            className={`w-full border p-2 rounded-lg ${errors.Phone ? 'border-red-500 bg-red-50' : 'border-gray-200'}`} 
          />
          {errors.Phone && <p className="text-xs text-red-500 mt-1">{errors.Phone}</p>}
        </div>

        {/* National ID Card Input */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">National ID Card Number (16 Digits)</label>
          <input 
            type="text" 
            placeholder="National ID Card Number" 
            value={form.IDCard} 
            onChange={e => setForm({...form, IDCard: e.target.value})} 
            className={`w-full border p-2 rounded-lg ${errors.IDCard ? 'border-red-500 bg-red-50' : 'border-gray-200'}`} 
          />
          {errors.IDCard && <p className="text-xs text-red-500 mt-1">{errors.IDCard}</p>}
        </div>

        {/* Insurance Tier Pick list */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Insurance Classification</label>
          <select 
            value={form.InsuranceCard} 
            onChange={e => setForm({...form, InsuranceCard: e.target.value})} 
            className="w-full border p-2 rounded-lg bg-white border-gray-200"
          >
            <option value="Mituelle de Sante">Mituelle de Santé</option>
            <option value="RAMA / RSSB">RAMA / RSSB</option>
            <option value="MMI">MMI</option>
            <option value="Private Cash">Private/Cash</option>
          </select>
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded-lg font-medium hover:bg-blue-700 transition">
          {editingId ? 'Update Profile' : 'Verify & Save Patient'}
        </button>
        
        {editingId && (
          <button 
            type="button" 
            onClick={() => { setEditingId(null); setForm({ Name: '', Age: '', Phone: '', IDCard: '', InsuranceCard: 'Mituelle de Sante' }); setErrors({}); }} 
            className="w-full bg-gray-100 text-gray-700 p-2 rounded-lg font-medium hover:bg-gray-200 transition"
          >
            Cancel Edit
          </button>
        )}
      </form>

      {/* Verified Patient Registry Table Display */}
      <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm overflow-x-auto">
        <h3 className="text-lg font-bold mb-4 text-gray-800">Verified Patient Registry</h3>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="p-3">Patient Name</th>
              <th className="p-3">ID Number</th>
              <th className="p-3">Insurance Card</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-400 text-sm">No registered records available.</td>
              </tr>
            ) : (
              patients.map(p => (
                <tr key={p.PatientID} className="border-b hover:bg-gray-50 text-sm">
                  <td className="p-3 font-semibold">{p.Name} <span className="block text-xs text-gray-400">Age: {p.Age} | Tel: {p.Phone}</span></td>
                  <td className="p-3 font-mono text-xs">{p.IDCard || <span className="text-gray-400 italic">None Provided</span>}</td>
                  <td className="p-3"><span className="px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded-full font-bold">{p.InsuranceCard}</span></td>
                  <td className="p-3 text-right space-x-2">
                    <button onClick={() => { setForm(p); setEditingId(p.PatientID); setErrors({}); }} className="text-blue-600 font-medium hover:underline">Edit</button>
                    <button onClick={() => handleDelete(p.PatientID)} className="text-red-600 font-medium hover:underline">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}