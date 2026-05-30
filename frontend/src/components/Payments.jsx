// src/components/Payments.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Payments({ token }) {
  const [payments, setPayments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ AppointmentID: '', Amount: '', Date: '' });

  useEffect(() => {
    fetchPayments();
    axios.get('http://localhost:5000/api/appointments').then(res => setAppointments(res.data));
  }, []);

  const fetchPayments = async () => {
    const res = await axios.get('http://localhost:5000/api/payments');
    setPayments(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/payments', form, { headers: { Authorization: `Bearer ${token}` } });
    setForm({ AppointmentID: '', Amount: '', Date: '' });
    fetchPayments();
  };

  const totalRevenue = payments.reduce((sum, item) => sum + parseFloat(item.Amount), 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      <div className="space-y-4">
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Process Billing</h3>
          <select value={form.AppointmentID} onChange={e => setForm({...form, AppointmentID: e.target.value})} className="w-full border p-2 rounded-lg bg-white" required>
            <option value="">Select Appointment Ref</option>
            {appointments.map(a => <option key={a.AppointmentID} value={a.AppointmentID}>Ref #{a.AppointmentID} - {a.PatientName}</option>)}
          </select>
          <input type="number" placeholder="Total Fees (Rwf)" value={form.Amount} onChange={e => setForm({...form, Amount: e.target.value})} className="w-full border p-2 rounded-lg" required />
          <input type="date" value={form.Date} onChange={e => setForm({...form, Date: e.target.value})} className="w-full border p-2 rounded-lg" required />
          <button type="submit" className="w-full bg-amber-600 text-white p-2 rounded-lg font-medium">Issue Invoice</button>
        </form>

        <div className="bg-slate-800 text-white p-6 rounded-xl shadow-md">
          <h4 className="text-sm uppercase tracking-wider text-slate-400 font-bold">Total Gross Collections</h4>
          <p className="text-3xl font-mono font-bold mt-2 text-amber-400">{totalRevenue.toLocaleString()} Rwf</p>
        </div>
      </div>

      <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
        <h3 className="text-lg font-bold mb-4 text-gray-800">Settled Invoices Ledger</h3>
        <div className="space-y-3">
          {payments.map(py => (
            <div key={py.PaymentID} className="flex justify-between items-center border-b pb-2">
              <div>
                <p className="font-bold text-gray-800">{py.PatientName}</p>
                <p className="text-xs text-gray-500">Paid on: {new Date(py.Date).toLocaleDateString()} via {py.InsuranceCard}</p>
              </div>
              <span className="font-mono text-emerald-600 font-bold text-lg">+{parseFloat(py.Amount).toLocaleString()} Rwf</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}