import React, { useEffect, useState } from "react";
import api from "../../../services/api";

const ExpenseCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [formData, setFormData]     = useState({ id: null, name: "", description: "" });

  useEffect(() => { loadCategories(); }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await api.getExpenseCategories();
      setCategories(data.categories || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!formData.name) { alert("Category name required"); return; }
    try {
      if (formData.id) {
        await api.updateExpenseCategory(formData.id, { name: formData.name, description: formData.description });
      } else {
        await api.createExpenseCategory({ name: formData.name, description: formData.description });
      }
      await loadCategories();
      setShowModal(false);
      setFormData({ id: null, name: "", description: "" });
    } catch (err) { alert("Error saving category"); }
  };

  const handleEdit   = (item) => { setFormData(item); setShowModal(true); };
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    await api.deleteExpenseCategory(id);
    loadCategories();
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold dark:text-white">Expense Categories</h2>
          <p className="text-xs text-gray-400">Dashboard - Expense Manager - Categories</p>
        </div>
        <button onClick={() => { setFormData({ id: null, name: "", description: "" }); setShowModal(true); }}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium w-full sm:w-auto">
          + Add Category
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-slate-300">
              <tr>
                <th className="p-3 text-left">#</th>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Description</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat, i) => (
                <tr key={cat.id} className="border-t dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700">
                  <td className="p-3 text-gray-500">{i+1}</td>
                  <td className="p-3 font-medium dark:text-white">{cat.name}</td>
                  <td className="p-3 text-gray-500 dark:text-slate-300">{cat.description || "—"}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(cat)} className="text-blue-500 hover:text-blue-700 text-xs border border-blue-200 px-2 py-1 rounded">Edit</button>
                      <button onClick={() => handleDelete(cat.id)} className="text-red-500 hover:text-red-700 text-xs border border-red-200 px-2 py-1 rounded">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && <tr><td colSpan="4" className="p-8 text-center text-gray-400">No categories found</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold dark:text-white mb-4">{formData.id ? "Edit" : "Add"} Category</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Name *</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none" />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Description</label>
              <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={3} className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none resize-none" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="flex-1 border dark:border-slate-600 rounded-lg py-2 text-sm dark:text-white">Cancel</button>
              <button onClick={handleSubmit} className="flex-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg py-2 text-sm font-medium">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseCategories;
