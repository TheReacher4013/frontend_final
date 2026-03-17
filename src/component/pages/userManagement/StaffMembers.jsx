import React, { useState, useEffect } from "react";
import api from "../../../services/api";

const avatarUrl = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=80&bold=true`;

function StaffMembers() {
  const [staffList, setStaffList]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showDrawer, setShowDrawer] = useState(false);
  const [editId, setEditId]         = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", role: "member", password: "", status: "Enabled", address: "" });
  const [error, setError] = useState("");

  useEffect(() => { loadStaff(); }, []);

  const loadStaff = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      setStaffList(data.users || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCreate = async () => {
    setError("");
    try {
      if (editId) {
        await api.updateUser(editId, formData);
      } else {
        if (!formData.password) { setError("Password required"); return; }
        await api.createUser(formData);
      }
      await loadStaff();
      setShowDrawer(false);
      setEditId(null);
      setFormData({ name: "", email: "", phone: "", role: "member", password: "", status: "Enabled", address: "" });
    } catch (err) { setError("Error saving staff member"); }
  };

  const handleEdit = (staff) => {
    setEditId(staff.id);
    setFormData({ name: staff.name, email: staff.email, phone: staff.phone || "", role: staff.role, password: "", status: staff.is_active ? "Enabled" : "Disabled", address: staff.address || "" });
    setShowDrawer(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this staff member?")) return;
    await api.deleteUser(id);
    loadStaff();
  };

  const total = staffList.length;
  const totalPages = Math.ceil(total / recordsPerPage);
  const current = staffList.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

  return (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-semibold dark:text-white">Staff Members</h1>
          <p className="text-xs text-gray-400">Dashboard - User Management - Staff Members</p>
        </div>
        <button onClick={() => { setShowDrawer(true); setEditId(null); setFormData({ name: "", email: "", phone: "", role: "member", password: "", status: "Enabled", address: "" }); }}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
          + Add Staff
        </button>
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
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Phone</th>
                <th className="p-3 text-left">Role</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {current.map((staff, i) => (
                <tr key={staff.id} className="border-t dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700">
                  <td className="p-3 text-gray-500">{(currentPage - 1) * recordsPerPage + i + 1}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img src={avatarUrl(staff.name)} className="w-8 h-8 rounded-full" alt="" />
                      <span className="font-medium dark:text-white">{staff.name}</span>
                    </div>
                  </td>
                  <td className="p-3 text-gray-500 dark:text-slate-300">{staff.email}</td>
                  <td className="p-3 text-gray-500 dark:text-slate-300">{staff.phone || "—"}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${staff.role === "admin" ? "bg-blue-100 text-blue-700" : staff.role === "manager" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                      {staff.role}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${staff.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {staff.is_active ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(staff)} className="text-blue-500 hover:text-blue-700 text-xs border border-blue-200 px-2 py-1 rounded">Edit</button>
                      <button onClick={() => handleDelete(staff.id)} className="text-red-500 hover:text-red-700 text-xs border border-red-200 px-2 py-1 rounded">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {current.length === 0 && <tr><td colSpan="7" className="p-8 text-center text-gray-400">No staff members found</td></tr>}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center p-4 border-t dark:border-slate-700">
            <p className="text-sm text-gray-500">Showing {(currentPage - 1) * recordsPerPage + 1}–{Math.min(currentPage * recordsPerPage, total)} of {total}</p>
            <div className="flex gap-2">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                className="px-3 py-1 border rounded text-sm disabled:opacity-40">Prev</button>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                className="px-3 py-1 border rounded text-sm disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* DRAWER */}
      {showDrawer && (
        <div className="fixed inset-0 bg-black/40 z-40 flex justify-end">
          <div className="bg-white dark:bg-slate-800 w-full sm:w-[420px] h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold dark:text-white">{editId ? "Edit Staff" : "Add Staff"}</h2>
              <button onClick={() => setShowDrawer(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
            {[["name","Name","text"],["email","Email","email"],["phone","Phone","text"],["address","Address","text"]].map(([field, label, type]) => (
              <div key={field} className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{label}</label>
                <input type={type} name={field} value={formData[field]} onChange={handleChange}
                  className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none" />
              </div>
            ))}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Role</label>
              <select name="role" value={formData.role} onChange={handleChange}
                className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none">
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="member">Member</option>
              </select>
            </div>
            {!editId && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Password</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange}
                  className="w-full border dark:border-slate-600 rounded-lg p-2.5 text-sm dark:bg-slate-700 dark:text-white outline-none" />
              </div>
            )}
            <button onClick={handleCreate} className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2.5 rounded-lg font-medium mt-2">
              {editId ? "Update" : "Create"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StaffMembers;
