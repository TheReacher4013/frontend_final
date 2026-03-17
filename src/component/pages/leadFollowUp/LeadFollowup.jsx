import { useState, useEffect } from "react";
import { FaCalendarCheck, FaTrash } from "react-icons/fa";
import { MdKeyboardDoubleArrowRight } from "react-icons/md";
import api from "../../../services/api";

export default function LeadFollowup() {
  const [followups, setFollowups] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => { loadFollowups(); }, []);

  const loadFollowups = async () => {
    setLoading(true);
    try {
      const data = await api.getTodayFollowUps();
      setFollowups(data.followups || data || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleDone = async (id) => {
    try {
      await api.markFollowUpDone(id);
      loadFollowups();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold mb-4 dark:text-white">Lead Follow Up</h1>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:justify-end gap-3 mb-4">
        <div className="flex border rounded-lg overflow-hidden">
          <input type="date" className="px-3 py-2 text-sm outline-none dark:bg-slate-800 dark:text-white" />
          <span className="px-2 flex items-center text-gray-400">→</span>
          <input type="date" className="px-3 py-2 text-sm outline-none dark:bg-slate-800 dark:text-white" />
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-400">Loading...</div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white dark:bg-slate-800 rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b text-gray-500 dark:text-slate-300">
                <tr>
                  <th className="p-3"><input type="checkbox" /></th>
                  <th className="p-3 text-left">Lead Name</th>
                  <th className="p-3 text-left">Follow Up Date</th>
                  <th className="p-3 text-left">Note</th>
                  <th className="p-3 text-left">Assigned To</th>
                  <th className="p-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {followups.map((item) => (
                  <tr key={item.id} className="border-t dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700">
                    <td className="p-3"><input type="checkbox" /></td>
                    <td className="p-3 dark:text-white">{item.lead_name || "—"}</td>
                    <td className="p-3 text-gray-500">{item.follow_up_date?.substring(0,10)}</td>
                    <td className="p-3 text-gray-500 dark:text-slate-300">{item.note || "—"}</td>
                    <td className="p-3 text-gray-500">{item.assigned_to_name || "—"}</td>
                    <td className="p-3">
                      {!item.is_done && (
                        <button onClick={() => handleDone(item.id)}
                          className="flex items-center gap-1 text-green-600 hover:text-green-800 text-xs border border-green-200 px-2 py-1 rounded">
                          <FaCalendarCheck /> Mark Done
                        </button>
                      )}
                      {item.is_done && <span className="text-xs text-green-600 font-medium">✓ Done</span>}
                    </td>
                  </tr>
                ))}
                {followups.length === 0 && (
                  <tr><td colSpan="6" className="p-8 text-center text-gray-400">No follow-ups for today</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {followups.map((item) => (
              <div key={item.id} className="bg-white dark:bg-slate-800 rounded-xl shadow p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium dark:text-white">{item.lead_name || "—"}</p>
                    <p className="text-xs text-gray-400 mt-1">{item.follow_up_date?.substring(0,10)}</p>
                    <p className="text-xs text-gray-500 mt-1">{item.note || "—"}</p>
                  </div>
                  {!item.is_done && (
                    <button onClick={() => handleDone(item.id)} className="text-green-600 text-xs border border-green-200 px-2 py-1 rounded">Done</button>
                  )}
                </div>
              </div>
            ))}
            {followups.length === 0 && <div className="p-8 text-center text-gray-400">No follow-ups for today</div>}
          </div>
        </>
      )}
    </div>
  );
}
