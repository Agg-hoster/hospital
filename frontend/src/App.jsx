// src/App.jsx
import React, { useState } from 'react';
import Auth from './components/Auth';
import Patients from './components/Patients';
import Doctors from './components/Doctors';
import Appointments from './components/Appointments';
import Payments from './components/Payments';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('hospital_token'));
  const [tab, setTab] = useState('patients');

  if (!token) return <Auth setToken={setToken} />;

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('hospital_token');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Responsive Navigation Header */}
      <header className="bg-white border-b px-6 py-4 flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-xl font-black text-blue-600 tracking-wide">KIGALI MEDICAL CENTER</h1>
        <nav className="flex flex-wrap gap-2">
          {['patients', 'doctors', 'appointments', 'billing'].map((t) => (
            <button 
              key={t} 
              onClick={() => setTab(t)} 
              className={`px-4 py-2 rounded-lg text-sm font-bold uppercase transition ${tab === t ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              {t}
            </button>
          ))}
          <button onClick={handleLogout} className="px-4 py-2 bg-red-50 text-red-600 text-sm font-bold uppercase rounded-lg hover:bg-red-100 transition">Logout</button>
        </nav>
      </header>

      {/* Main Container View Panel Routing */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4">
        {tab === 'patients' && <Patients token={token} />}
        {tab === 'doctors' && <Doctors token={token} />}
        {tab === 'appointments' && <Appointments token={token} />}
        {tab === 'billing' && <Payments token={token} />}
      </main>
    </div>
  );
}