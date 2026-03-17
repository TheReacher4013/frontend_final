import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBullhorn, FaCalendarCheck, FaPhone, FaClock, FaCalendarAlt, FaChevronRight } from "react-icons/fa";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import api from "../../services/api";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate]     = useState("");
  const [role, setRole]           = useState("admin");
  const [overview, setOverview]   = useState({});
  const [pieData, setPieData]     = useState([]);
  const [barData, setBarData]     = useState([]);
  const [callStats, setCallStats] = useState({});
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const r = localStorage.getItem("role");
    if (!["admin", "manager", "member"].includes(r)) { navigate("/"); return; }
    setRole(r);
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

      // Pie chart — leads by status
      const COLORS = ["#3f6212", "#4ade80", "#a3e635", "#f87171", "#60a5fa", "#fb923c"];
      setPieData((statusData || []).map((item, i) => ({
        name: item.status,
        value: item.count,
        color: COLORS[i % COLORS.length],
      })));

      // Bar chart — leads per day
      setBarData((perDay || []).map(item => ({
        date: item.date?.substring(5) || item.date,
        leads: item.count,
      })));

    } catch (err) {
      console.error("Dashboard load error:", err);
    }
    setLoading(false);
  };

  const stats = [
    { label: "Active Campaigns", val: overview.total_leads    || "0", icon: <FaBullhorn />,       color: "bg-[#14b8a6]" },
    { label: "Total Follow Ups", val: overview.pending_followups || "0", icon: <FaCalendarCheck />, color: "bg-[#22c55e]" },
    { label: "Calls Made",       val: callStats.total_calls   || "0", icon: <FaPhone />,           color: "bg-[#ea580c]" },
    { label: "Total Duration",   val: callStats.total_duration|| "0H 0M", icon: <FaClock />,       color: "bg-[#f87171]" },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-500 text-lg">Loading dashboard...</div>
    </div>
  );

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-semibold dark:text-white">Dashboard Overview</h1>
      </div>

      {/* DATE FILTER */}
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-md px-4 py-2 shadow-sm">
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

      {/* STATS CARDS */}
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* PIE */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 p-6">
          <h3 className="font-semibold mb-6 dark:text-white text-sm uppercase tracking-wider">Leads By Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} dataKey="value" innerRadius={60} outerRadius={85} stroke="none">
                {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* BAR */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border dark:border-slate-700 p-6 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold dark:text-white text-sm uppercase tracking-wider">Leads Per Day (Last 30 Days)</h3>
            <button onClick={() => navigate(`/${role}/leads`)}
              className="text-blue-500 text-xs font-semibold flex items-center gap-1 hover:underline">
              View Leads <FaChevronRight size={10} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="leads" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* OVERVIEW STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Leads",     val: overview.total_leads     || 0 },
          { label: "Hot Leads",       val: overview.hot_leads        || 0 },
          { label: "Converted",       val: overview.converted_leads  || 0 },
          { label: "Total Revenue",   val: `₹${overview.total_revenue || 0}` },
        ].map((item, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border dark:border-slate-700 text-center">
            <h2 className="text-2xl font-bold dark:text-white">{item.val}</h2>
            <p className="text-gray-400 text-xs mt-1 uppercase">{item.label}</p>
          </div>
        ))}
      </div>
    </>
  );
}
