import { useState, useEffect } from "react";
import api from "../../../../services/api";

export default function CallLogs() {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  useEffect(() => { loadLogs(); }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await api.getCallLogs();
      setLogs(data.logs || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const totalPages = Math.ceil(logs.length / recordsPerPage);
  const current    = logs.slice((currentPage-1)*recordsPerPage, currentPage*recordsPerPage);

  const statusColors = { answered: "bg-green-100 text-green-700", not_answered: "bg-red-100 text-red-700", busy: "bg-yellow-100 text-yellow-700", failed: "bg-gray-100 text-gray-700" };

  const formatDuration = (sec) => {
    if (!sec) return "—";
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-xl md:text-2xl font-bold mb-4 dark:text-white">Call Logs</h1>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow overflow-x-auto">
        {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-slate-300">
              <tr>
                <th className="p-3 text-left">#</th>
                <th className="p-3 text-left">Lead</th>
                <th className="p-3 text-left">Phone</th>
                <th className="p-3 text-left">Called By</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Duration</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Notes</th>
              </tr>
            </thead>
            <tbody>
              {current.map((log, i) => (
                <tr key={log.id} className="border-t dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700">
                  <td className="p-3 text-gray-500">{(currentPage-1)*recordsPerPage+i+1}</td>
                  <td className="p-3 dark:text-white">{log.lead_name || "—"}</td>
                  <td className="p-3 text-gray-500">{log.phone || "—"}</td>
                  <td className="p-3 dark:text-white">{log.called_by_name || "—"}</td>
                  <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[log.status] || "bg-gray-100 text-gray-700"}`}>{log.status}</span></td>
                  <td className="p-3 text-gray-500">{formatDuration(log.duration_sec)}</td>
                  <td className="p-3 text-gray-500">{log.called_at?.substring(0,10)}</td>
                  <td className="p-3 text-gray-500 dark:text-slate-300">{log.notes || "—"}</td>
                </tr>
              ))}
              {current.length === 0 && <tr><td colSpan="8" className="p-8 text-center text-gray-400">No call logs found</td></tr>}
            </tbody>
          </table>
        )}
        {totalPages > 1 && (
          <div className="flex justify-between items-center p-4 border-t dark:border-slate-700">
            <p className="text-sm text-gray-500">Page {currentPage} of {totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setCurrentPage(p => Math.max(1,p-1))} disabled={currentPage===1} className="px-3 py-1 border rounded text-sm disabled:opacity-40">Prev</button>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages,p+1))} disabled={currentPage===totalPages} className="px-3 py-1 border rounded text-sm disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
