import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBullhorn, FaCalendarCheck, FaPhone, FaClock, FaCalendarAlt, FaChevronRight } from "react-icons/fa";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import api from "../../services/api";

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate]     = useState("");
  const [overview, setOverview]   = useState({});
  const [pieData, setPieData]     = useState([]);
  const [barData, setBarData]     = useState([]);
  const [callStats, setCallStats] = useState({});
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "manager") { navigate("/"); return; }
    loadData();
  }, [navigate]);

  const loadData = async () => {
    try {
      const [ov, statusData, perDay, calls] = await Promise.all([
        api.getOverview(),
        api.getLeadsByStatus(),
        api.getLeadsPerDay(),
        api.getCallStats(),
      ]);
      setOverview(ov);
      setCallStats(calls);
      const COLORS = ["#3f6212", "#4ade80", "#a3e635", "#f87171", "#60a5fa", "#fb923c"];
      setPieData((statusData || []).map((item, i) => ({ name: item.status, value: item.count, color: COLORS[i % COLORS.length] })));
      setBarData((perDay || []).map(item => ({ date: item.date?.substring(5) || item.date, leads: item.count })));
    } catch (err) { console.error("Dashboard error:", err); }
    setLoading(false);
  };

  const stats = [
    { label: "Total Leads",    val: overview.total_leads       || "0", icon: <FaBullhorn />,       color: "bg-[#14b8a6]" },
    { label: "Pending Followups", val: overview.pending_followups || "0", icon: <FaCalendarCheck />, color: "bg-[#22c55e]" },
    { label: "Calls Made",     val: callStats.total_calls      || "0", icon: <FaPhone />,           color: "bg-[#ea580c]" },
    { label: "Total Duration", val: callStats.total_duration   || "0H 0M", icon: <FaClock />,       color: "bg-[#f87171]" },
  ];

  if (loading) return <div className="flex items-center justify-center h-64"><div className="text-gray-500">Loading...</div></div>;

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-3">
        <h1 className="text-lg md:text-xl font-semibold dark:text-white">Manager Dashboard Overview</h1>
      </div>

      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-md px-3 md:px-4 py-2 shadow-sm w-fit">
          <input type="text" placeholder="Start Date"
            className="bg-transparent outline-none text-sm text-black font-semibold dark:text-white w-24"
            onFocus={(e) => (e.target.type = "date")} onBlur={(e) => (e.target.type = "text")}
            value={startDate} onChange={(e) => setStartDate(e.target.value)}
          />
          <span className="text-gray-300">→</span>
          <input type="text" placeholder="End Date"
            className="bg-transparent outline-none text-sm text-black font-semibold dark:text-white w-24"
            onFocus={(e) => (e.target.type = "date")} onBlur={(e) => (e.target.type = "text")}
            value={endDate} onChange={(e) => setEndDate(e.target.value)}
          />
          <FaCalendarAlt className="text-gray-300 ml-2" size={16} />
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((card, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border dark:border-slate-700 flex items-center gap-6">
            <div className={`${card.color} text-white p-4 rounded-xl shadow-md`}>{card.icon}</div>
            <div>
              <h2 className="text-2xl font-bold dark:text-white">{card.val}</h2>
              <p className="text-gray-400 text-xs font-medium uppercase tracking-tighter">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 p-6">
          <h3 className="font-semibold mb-6 dark:text-white text-sm uppercase">Leads By Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} dataKey="value" innerRadius={60} outerRadius={85} stroke="none">
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 p-6 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold dark:text-white text-sm uppercase">Leads Per Day</h3>
            <button onClick={() => navigate("/manager/leads")} className="text-blue-500 text-xs font-semibold flex items-center gap-1 hover:underline">
              View Leads <FaChevronRight size={10} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" /><YAxis allowDecimals={false} />
              <Tooltip /><Legend />
              <Bar dataKey="leads" fill="#10b981" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
