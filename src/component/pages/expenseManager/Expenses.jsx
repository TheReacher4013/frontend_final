import React, { useEffect, useState } from "react";
import api from "../../../services/api";

function Expenses() {
  const [expenses, setExpenses]       = useState([]);
  const [categories, setCategories]   = useState([]);
  const [users, setUsers]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showDrawer, setShowDrawer]   = useState(false);
  const [editId, setEditId]           = useState(null);
  const [formData, setFormData] = useState({ category_id: "", user_id: "", amount: "", date: "", notes: "" });

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [expData, catData, usrData] = await Promise.all([
        api.getExpenses(),
        api.getExpenseCategories(),
        api.getUsers(),
      ]);
      setExpenses(expData.expenses || []);
      setCategories(catData.categories || []);
      setUsers(usrData.users || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!formData.category_id || !formData.user_id || !formData.amount || !formData.date) {
      alert("All required fields are mandatory"); return;
    }
    try {
      if (editId) { await api.updateExpense(editId, formData); }
      else        { await api.createExpense(formData); }
      await loadAll();
      setShowDrawer(false);
      setEditId(null);
      setFormData({ category_id: "", user_id: "", amount: "", date: "", notes: "" });
    } catch (err) { alert("Error saving expense"); }
  };

  const handleEdit = (exp) => {
    setEditId(exp.id);
    setFormData({ category_id: exp.category_id, user_id: exp.user_id, amount: exp.amount, date: exp.date?.substring(0,10), notes: exp.notes || "" });
    setShowDrawer(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    await api.deleteExpense(id);
    loadAll();
  };

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold dark:text-white">Expenses</h2>
          <p className="text-xs text-gray-400">Total: ₹{total.toLocaleString()}</p>
        </div>
        <button onClick={() => { setShowDrawer(true); setEditId(null); setFormData({ category_id: "", user_id: "", amount: "", date: "", notes: "" }); }}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium w-full sm:w-auto">
          + Add Expense
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow overflow-x-auto">
        {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-slate-300">
              <tr>
                <th className="p-3 text-left">#</th>
                <th className="p-3 text-left">Category</th>
                <th className="p-3 text-left">User</th>
                <th className="p-3 text-left">Amount</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Notes</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp, i) => (
                <tr key={exp.id} className="border-t dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700">
                  <td className="p-3 text-gray-500">{i+1}</td>
                  <td className="p-3 dark:text-white">{exp.category_name || "—"}</td>
                  <td className="p-3 text-gray-500 dark:text-slate-300">{exp.user_name || "—"}</td>
                  <td className="p-3 font-medium dark:text-white">₹{Number(exp.amount).toLocaleString()}</td>
                  <td className="p-3 text-gray-500">{exp.date?.substring(0,10)}</td>
                  <td className="p-3 text-gray-500 dark:text-slate-300">{exp.notes || "—"}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(exp)} className="text-blue-500 text-xs border border-blue-200 px-2 py-1 rounded">Edit</button>
                      <button onClick={() => handleDelete(exp.id)} className="text-red-500 text-xs border border-red-200 px-2 py-1 rounded">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && <tr><td colSpan="7" className="p-8 text-center text-gray-400">No expenses found</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {showDrawer && (
        <div className="fixed inset-0 bg-black/40 z-40 flex justify-end">
          <div className="bg-white dark:bg-slate-800 w-full sm:w-[420px] h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold dark:text-white">{editId ? "Edit" : "Add"} Expense</h2>
              <button onClick={() => setShowDrawer(false)} className="text-gray-400 text-xl">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Category *</label>
                <select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                  className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none">
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">User *</label>
                <select value={formData.user_id} onChange={(e) => setFormData({...formData, user_id: e.target.value})}
                  className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none">
                  <option value="">Select User</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Amount *</label>
                <input type="number" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none" placeholder="0" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Date *</label>
                <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Notes</label>
                <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  rows={3} className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none resize-none" />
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

export default Expenses;
