import React, { useState, useEffect } from "react";
import api from "../../../../services/api";

const avatarUrl = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=4F46E5&color=fff&size=60`;

function Salesman() {
  const [list, setList]             = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showDrawer, setShowDrawer] = useState(false);
  const [editId, setEditId]         = useState(null);
  const [formData, setFormData]     = useState({ name: "", email: "", phone: "", address: "", status: "Enabled" });

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try { const d = await api.getSalesmans(); setList(d.salesmans || []); }
    catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!formData.name) { alert("Name required"); return; }
    try {
      if (editId) { await api.updateSalesman(editId, formData); }
      else        { await api.createSalesman(formData); }
      await load();
      setShowDrawer(false); setEditId(null);
      setFormData({ name: "", email: "", phone: "", address: "", status: "Enabled" });
    } catch (err) { alert("Error saving"); }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setFormData({ name: item.name, email: item.email || "", phone: item.phone || "", address: item.address || "", status: item.status });
    setShowDrawer(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this salesman?")) return;
    await api.deleteSalesman(id); load();
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-semibold dark:text-white">Salesmans</h1>
          <p className="text-xs text-gray-400">Dashboard - User Management - Salesmans</p>
        </div>
        <button onClick={() => { setShowDrawer(true); setEditId(null); setFormData({ name: "", email: "", phone: "", address: "", status: "Enabled" }); }}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Add Salesman</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-3 p-8 text-center text-gray-400">Loading...</div>
        ) : list.length === 0 ? (
          <div className="col-span-3 p-8 text-center text-gray-400">No salesmans found</div>
        ) : list.map(item => (
          <div key={item.id} className="bg-white dark:bg-slate-800 rounded-xl shadow p-4 flex items-center gap-4">
            <img src={item.profile_image || avatarUrl(item.name)} className="w-14 h-14 rounded-full object-cover" alt="" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold dark:text-white truncate">{item.name}</h3>
              <p className="text-xs text-gray-400 truncate">{item.email || "—"}</p>
              <p className="text-xs text-gray-400">{item.phone || "—"}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${item.status === "Enabled" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{item.status}</span>
            </div>
            <div className="flex flex-col gap-2">
              <button onClick={() => handleEdit(item)} className="text-blue-500 text-xs border border-blue-200 px-2 py-1 rounded">Edit</button>
              <button onClick={() => handleDelete(item.id)} className="text-red-500 text-xs border border-red-200 px-2 py-1 rounded">Del</button>
            </div>
          </div>
        ))}
      </div>

      {showDrawer && (
        <div className="fixed inset-0 bg-black/40 z-40 flex justify-end">
          <div className="bg-white dark:bg-slate-800 w-full sm:w-[420px] h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold dark:text-white">{editId ? "Edit" : "Add"} Salesman</h2>
              <button onClick={() => setShowDrawer(false)} className="text-gray-400 text-xl">✕</button>
            </div>
            <div className="space-y-4">
              {[["name","Name"],["email","Email"],["phone","Phone"],["address","Address"]].map(([field, label]) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{label}</label>
                  <input type="text" value={formData[field]} onChange={(e) => setFormData({...formData, [field]: e.target.value})}
                    className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none" />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Status</label>
                <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none">
                  <option>Enabled</option><option>Disabled</option>
                </select>
              </div>
              <button onClick={handleSubmit} className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2.5 rounded-lg font-medium">
                {editId ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Salesman;
