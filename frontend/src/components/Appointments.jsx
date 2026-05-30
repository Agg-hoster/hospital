// src/components/Appointments.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Appointments({ token }) {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ 
    PatientID: '', 
    DoctorID: '', 
    Date: '', 
    AvailabilityStatus: 'Available Now', 
    ReturnNotes: 'Proceed directly to consultation room' 
  });

  useEffect(() => {
    fetchAppointments();
    axios.get('http://localhost:5000/api/patients').then(res => setPatients(res.data));
    axios.get('http://localhost:5000/api/doctors').then(res => setDoctors(res.data));
  }, []);

  const fetchAppointments = async () => {
    const res = await axios.get('http://localhost:5000/api/appointments');
    setAppointments(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/appointments', form, { headers: { Authorization: `Bearer ${token}` } });
    setForm({ 
      PatientID: '', 
      DoctorID: '', 
      Date: '', 
      AvailabilityStatus: 'Available Now', 
      ReturnNotes: 'Proceed directly to consultation room' 
    });
    fetchAppointments();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm space-y-4 h-fit">
        <h3 className="text-lg font-bold text-gray-800">Check Availability & Schedule</h3>
        
        <label className="block text-xs font-semibold text-gray-500">Select Patient (Verified ID/Card)</label>
        <select value={form.PatientID} onChange={e => setForm({...form, PatientID: e.target.value})} className="w-full border p-2 rounded-lg bg-white" required>
          <option value="">Choose Registered Patient</option>
          {patients.map(p => <option key={p.PatientID} value={p.PatientID}>{p.Name} ({p.InsuranceCard})</option>)}
        </select>

        <label className="block text-xs font-semibold text-gray-500">Assign Doctor</label>
        <select value={form.DoctorID} onChange={e => setForm({...form, DoctorID: e.target.value})} className="w-full border p-2 rounded-lg bg-white" required>
          <option value="">Choose Doctor</option>
          {doctors.map(d => <option key={d.DoctorID} value={d.DoctorID}>{d.Name} - {d.Specialization}</option>)}
        </select>

        <label className="block text-xs font-semibold text-gray-500">Appointment Date/Time</label>
        <input type="datetime-local" value={form.Date} onChange={e => setForm({...form, Date: e.target.value})} className="w-full border p-2 rounded-lg" required />

        <label className="block text-xs font-semibold text-gray-500">Doctor Availability Announcement</label>
        <select value={form.AvailabilityStatus} onChange={e => setForm({...form, AvailabilityStatus: e.target.value})} className="w-full border p-2 rounded-lg bg-white" required>
          <option value="Available Now">Available Now (Walk-In Consultation)</option>
          <option value="Come Back Later">Full / Come Back Later</option>
        </select>

        <label className="block text-xs font-semibold text-gray-500">Instructions for Patient</label>
        <input type="text" placeholder="e.g., Come back tomorrow at 9 AM" value={form.ReturnNotes} onChange={e => setForm({...form, ReturnNotes: e.target.value})} className="w-full border p-2 rounded-lg" required />
        
        <button type="submit" className="w-full bg-indigo-600 text-white p-2 rounded-lg font-medium">Register Consultation</button>
      </form>

      <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
        <h3 className="text-lg font-bold mb-4 text-gray-800">Live Hospital Schedule & Status</h3>
        <div className="space-y-3">
          {appointments.map(a => (
            <div key={a.AppointmentID} className="border bg-slate-50 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <p className="font-bold text-gray-800">Patient: {a.PatientName}</p>
                <p className="text-xs text-gray-500 font-mono">ID: {a.IDCard} | Card: {a.InsuranceCard}</p>
                <p className="text-sm text-gray-700 mt-1">Doctor Assigned: <span className="font-semibold text-indigo-600">{a.DoctorName}</span></p>
                <p className="text-xs mt-2 bg-white border p-2 rounded text-amber-700 font-medium">📢 Instruction: {a.ReturnNotes}</p>
              </div>
              <div className="text-right flex flex-col items-end gap-2 w-full md:w-auto">
                <span className={`px-2 py-1 text-xs font-bold rounded-full ${a.AvailabilityStatus === 'Available Now' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                  {a.AvailabilityStatus}
                </span>
                <p className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2 py-1 rounded w-fit">{new Date(a.Date).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}