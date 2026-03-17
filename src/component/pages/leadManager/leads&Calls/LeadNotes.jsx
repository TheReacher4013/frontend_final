import { useState, useEffect } from "react";
import api from "../../../../services/api";

export default function LeadNotes() {
  const [notes, setNotes]       = useState([]);
  const [leads, setLeads]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selectedLead, setSelectedLead] = useState("");
  const [newNote, setNewNote]   = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  useEffect(() => {
    loadLeads();
  }, []);

  useEffect(() => {
    if (selectedLead) loadNotes(selectedLead);
  }, [selectedLead]);

  const loadLeads = async () => {
    try {
      const data = await api.getLeads({ limit: 100 });
      setLeads(data.leads || []);
      if (data.leads?.length > 0) {
        setSelectedLead(data.leads[0].id);
      }
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const loadNotes = async (leadId) => {
    setLoading(true);
    try {
      const data = await api.getNotes(leadId);
      setNotes(data.notes || data || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleAddNote = async () => {
    if (!newNote.trim() || !selectedLead) return;
    try {
      await api.addNote(selectedLead, newNote);
      setNewNote("");
      loadNotes(selectedLead);
    } catch (err) { alert("Error adding note"); }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Delete this note?")) return;
    try {
      await api.deleteNote(selectedLead, noteId);
      loadNotes(selectedLead);
    } catch (err) { alert("Error deleting note"); }
  };

  const totalPages = Math.ceil(notes.length / recordsPerPage);
  const current    = notes.slice((currentPage-1)*recordsPerPage, currentPage*recordsPerPage);

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-xl md:text-2xl font-bold mb-4 dark:text-white">Lead Notes</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <select value={selectedLead} onChange={(e) => { setSelectedLead(e.target.value); setCurrentPage(1); }}
          className="border dark:border-slate-600 rounded-lg px-3 py-2 text-sm dark:bg-slate-800 dark:text-white outline-none w-full sm:w-64">
          <option value="">Select Lead...</option>
          {leads.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>

      {selectedLead && (
        <div className="mb-4 flex gap-2">
          <input type="text" value={newNote} onChange={(e) => setNewNote(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddNote()}
            placeholder="Write a note and press Enter..."
            className="flex-1 border dark:border-slate-600 rounded-lg px-3 py-2 text-sm dark:bg-slate-800 dark:text-white outline-none" />
          <button onClick={handleAddNote} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">Add</button>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow overflow-x-auto">
        {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-slate-300">
              <tr>
                <th className="p-3 text-left">#</th>
                <th className="p-3 text-left">Note</th>
                <th className="p-3 text-left">Added By</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {current.map((note, i) => (
                <tr key={note.id} className="border-t dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700">
                  <td className="p-3 text-gray-500">{(currentPage-1)*recordsPerPage+i+1}</td>
                  <td className="p-3 dark:text-white">{note.note}</td>
                  <td className="p-3 text-gray-500">{note.created_by_name || "—"}</td>
                  <td className="p-3 text-gray-500">{note.created_at?.substring(0,10)}</td>
                  <td className="p-3">
                    <button onClick={() => handleDeleteNote(note.id)} className="text-red-500 hover:text-red-700 text-xs border border-red-200 px-2 py-1 rounded">Delete</button>
                  </td>
                </tr>
              ))}
              {current.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-gray-400">No notes found</td></tr>}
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
