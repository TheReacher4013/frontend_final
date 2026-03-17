import React, { useState, useEffect } from 'react';
import { Plus, Search, X, Trash2, DollarSign, Percent, Tag, Edit } from 'lucide-react';
import api from '../../../services/api';

function Products() {
  const [products, setProducts]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingId, setEditingId]       = useState(null);
  const [search, setSearch]             = useState("");
  const [formData, setFormData] = useState({ logo: '', type: 'Product', name: '', price: '', tax_label: '', tax_rate: '0' });

  useEffect(() => { loadProducts(); }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await api.getProducts();
      setProducts(data.products || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, logo: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.price) { alert("Name and price required!"); return; }
    try {
      if (editingId) {
        await api.updateProduct(editingId, formData);
      } else {
        await api.createProduct(formData);
      }
      await loadProducts();
      setFormData({ logo: '', type: 'Product', name: '', price: '', tax_label: '', tax_rate: '0' });
      setEditingId(null);
      setIsDrawerOpen(false);
    } catch (err) { alert("Error saving product"); }
  };

  const handleEdit = (p) => {
    setFormData({ logo: p.logo || '', type: p.type, name: p.name, price: p.price, tax_label: p.tax_label || '', tax_rate: p.tax_rate || '0' });
    setEditingId(p.id);
    setIsDrawerOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await api.deleteProduct(id);
    loadProducts();
  };

  const filtered = products.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-slate-900 pb-10">
      {isDrawerOpen && <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={() => { setIsDrawerOpen(false); setEditingId(null); }}></div>}

      {/* DRAWER */}
      <div className={`fixed top-0 right-0 h-full w-full sm:w-[500px] bg-white dark:bg-slate-800 shadow-2xl z-50 transform transition-transform duration-300 ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex justify-between items-center p-4 border-b dark:border-slate-700">
          <h2 className="text-lg font-semibold dark:text-white">{editingId ? "Edit Product" : "Add Product"}</h2>
          <button onClick={() => { setIsDrawerOpen(false); setEditingId(null); }} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <div className="p-4 space-y-4 overflow-y-auto h-[calc(100%-140px)]">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Type</label>
            <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}
              className="w-full border rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white dark:border-slate-600 outline-none">
              <option>Product</option><option>Service</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Name *</label>
            <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full border rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white dark:border-slate-600 outline-none" placeholder="Product name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Price *</label>
            <div className="relative">
              <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})}
                className="w-full border rounded-lg pl-9 p-2.5 text-sm dark:bg-slate-700 dark:text-white dark:border-slate-600 outline-none" placeholder="0.00" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Tax Label</label>
              <input type="text" value={formData.tax_label} onChange={(e) => setFormData({...formData, tax_label: e.target.value})}
                className="w-full border rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white dark:border-slate-600 outline-none" placeholder="GST" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Tax Rate %</label>
              <input type="number" value={formData.tax_rate} onChange={(e) => setFormData({...formData, tax_rate: e.target.value})}
                className="w-full border rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white dark:border-slate-600 outline-none" placeholder="18" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Logo (optional)</label>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="text-sm" />
            {formData.logo && <img src={formData.logo} className="mt-2 w-16 h-16 object-contain rounded border" alt="logo" />}
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t dark:border-slate-700 bg-white dark:bg-slate-800">
          <button onClick={handleSave} className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2.5 rounded-lg font-medium">
            {editingId ? "Update Product" : "Save Product"}
          </button>
        </div>
      </div>

      {/* HEADER */}
      <div className="p-4 md:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-xl font-semibold dark:text-white">Products</h1>
            <p className="text-xs text-gray-400">Dashboard - Products</p>
          </div>
          <button onClick={() => setIsDrawerOpen(true)} className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
            <Plus size={16} /> Add Product
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4 w-full sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm dark:bg-slate-800 dark:border-slate-600 dark:text-white outline-none" />
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-slate-300">
                <tr>
                  <th className="p-3 text-left">#</th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Price</th>
                  <th className="p-3 text-left">Tax</th>
                  <th className="p-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <tr key={p.id} className="border-t dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700">
                    <td className="p-3 text-gray-500">{i+1}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {p.logo ? <img src={p.logo} className="w-8 h-8 rounded object-contain border" alt="" /> : <div className="w-8 h-8 bg-gray-100 dark:bg-slate-600 rounded flex items-center justify-center"><Tag size={14} className="text-gray-400" /></div>}
                        <span className="font-medium dark:text-white">{p.name}</span>
                      </div>
                    </td>
                    <td className="p-3"><span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs">{p.type}</span></td>
                    <td className="p-3 font-medium dark:text-white">₹{Number(p.price).toLocaleString()}</td>
                    <td className="p-3 text-gray-500">{p.tax_label || "—"} {p.tax_rate > 0 ? `(${p.tax_rate}%)` : ""}</td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(p)} className="text-blue-500 hover:text-blue-700 p-1"><Edit size={15} /></button>
                        <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan="6" className="p-8 text-center text-gray-400">No products found</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default Products;
