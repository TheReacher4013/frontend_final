import React, { useState, useEffect } from "react";
import api from "../../../../services/api";

function SalesmanBookings() {
  const [bookings, setBookings] = useState([]);
  const [salesmans, setSalesmans] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ salesman_id: "", lead_id: "", title: "", notes: "", booking_date: "", status: "pending" });

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [bData, sData] = await Promise.all([api.getSalesmanBookings(), api.getSalesmans()]);
      setBookings(bData.bookings || []);
      setSalesmans(sData.salesmans || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!formData.salesman_id) { alert("Select salesman"); return; }
    try {
      await api.createSalesmanBooking(formData.salesman_id, formData);
      await loadAll();
      setShowModal(false);
      setFormData({ salesman_id: "", lead_id: "", title: "", notes: "", booking_date: "", status: "pending" });
    } catch (err) { alert("Error saving booking"); }
  };

  const handleStatusUpdate = async (id, status) => {
    await api.updateBookingStatus(id, status); loadAll();
  };

  const statusColors = { pending: "bg-yellow-100 text-yellow-700", confirmed: "bg-green-100 text-green-700", cancelled: "bg-red-100 text-red-700", completed: "bg-blue-100 text-blue-700" };

  return (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-semibold dark:text-white">Salesman Bookings</h1>
          <p className="text-xs text-gray-400">Dashboard - User Management - Bookings</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Add Booking</button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow overflow-x-auto">
        {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-slate-300">
              <tr>
                <th className="p-3 text-left">#</th>
                <th className="p-3 text-left">Salesman</th>
                <th className="p-3 text-left">Title</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b, i) => (
                <tr key={b.id} className="border-t dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700">
                  <td className="p-3 text-gray-500">{i+1}</td>
                  <td className="p-3 font-medium dark:text-white">{b.salesman_name || "—"}</td>
                  <td className="p-3 dark:text-white">{b.title || "—"}</td>
                  <td className="p-3 text-gray-500">{b.booking_date?.substring(0,10) || "—"}</td>
                  <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[b.status]}`}>{b.status}</span></td>
                  <td className="p-3">
                    <select value={b.status} onChange={(e) => handleStatusUpdate(b.id, e.target.value)}
                      className="border dark:border-slate-600 rounded p-1 text-xs dark:bg-slate-700 dark:text-white outline-none">
                      {["pending","confirmed","cancelled","completed"].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && <tr><td colSpan="6" className="p-8 text-center text-gray-400">No bookings found</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold dark:text-white">New Booking</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 text-xl">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Salesman *</label>
                <select value={formData.salesman_id} onChange={(e) => setFormData({...formData, salesman_id: e.target.value})}
                  className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none">
                  <option value="">Select Salesman</option>
                  {salesmans.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              {[["title","Title","text"],["booking_date","Booking Date","date"],["notes","Notes","text"]].map(([field, label, type]) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{label}</label>
                  <input type={type} value={formData[field]} onChange={(e) => setFormData({...formData, [field]: e.target.value})}
                    className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none" />
                </div>
              ))}
              <button onClick={handleSubmit} className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2.5 rounded-lg font-medium mt-2">Save Booking</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SalesmanBookings;
