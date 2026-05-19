import { useEffect, useState } from 'react';
import { mockApi } from '../services/api';
import { PackageSearch, AlertTriangle, CheckCircle, Clock, TrendingUp, ArrowUpRight, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function getStatusBadge(status: string) {
  const base = "px-2.5 py-1 text-[11px] font-semibold rounded-lg";
  switch (status) {
    case 'Pending': return <span className={`${base} bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/20`}>Awaiting Supervisor</span>;
    case 'Approved_Supervisor': return <span className={`${base} bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/20`}>Awaiting Manager</span>;
    case 'Approved_Manager': return <span className={`${base} bg-purple-500/10 text-purple-600 dark:text-purple-400 ring-1 ring-purple-500/20`}>Awaiting Dept Head</span>;
    case 'Approved_DeptHead': return <span className={`${base} bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/20`}>Fully Approved</span>;
    case 'Rejected': return <span className={`${base} bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/20`}>Rejected</span>;
    default: return <span className={`${base} bg-slate-500/10 text-slate-600 ring-1 ring-slate-500/20`}>{status}</span>;
  }
}

export default function Dashboard() {
  const [stats, setStats] = useState({ totalMaterials: 0, lowStock: 0, pendingApprovals: 0, fullyApproved: 0 });
  const [chartData, setChartData] = useState<any[]>([]);
  const [recentRequests, setRecentRequests] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const [mats, reqs, usrs] = await Promise.all([
        mockApi.getMaterials(), mockApi.getRequests(), mockApi.getUsers()
      ]);
      setMaterials(mats);
      setUsers(usrs);
      const lowStockCount = mats.filter((m: any) => m.stock < m.minLevel).length;
      const pending = reqs.filter((r: any) => r.status === 'Pending' || r.status === 'Approved_Supervisor' || r.status === 'Approved_Manager').length;
      const approved = reqs.filter((r: any) => r.status === 'Approved_DeptHead').length;
      setStats({ totalMaterials: mats.length, lowStock: lowStockCount, pendingApprovals: pending, fullyApproved: approved });

      const sorted = [...mats].sort((a, b) => (a.stock / a.minLevel) - (b.stock / b.minLevel)).slice(0, 5);
      setChartData(sorted.map((m: any) => ({ name: m.description.split(' ').slice(0, 2).join(' '), Stock: m.stock, 'Min Level': m.minLevel, 'Max Level': m.maxLevel })));

      const recent = [...reqs].sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()).slice(0, 5);
      setRecentRequests(recent);
    };
    fetchData();
  }, []);

  const getMat = (id: string) => materials.find(m => m.id === id);
  const getUser = (id: string) => users.find(u => u.id === id);

  const statCards = [
    { label: 'Total Materials', value: stats.totalMaterials, icon: <PackageSearch size={20} />, gradient: 'from-indigo-500 to-blue-600', bgLight: 'bg-indigo-50 dark:bg-indigo-950/30', textColor: 'text-indigo-600 dark:text-indigo-400', change: '+3 this week' },
    { label: 'Low Stock Alert', value: stats.lowStock, icon: <AlertTriangle size={20} />, gradient: 'from-rose-500 to-pink-600', bgLight: 'bg-rose-50 dark:bg-rose-950/30', textColor: 'text-rose-600 dark:text-rose-400', change: 'Needs attention' },
    { label: 'Pending Approvals', value: stats.pendingApprovals, icon: <Clock size={20} />, gradient: 'from-amber-500 to-orange-600', bgLight: 'bg-amber-50 dark:bg-amber-950/30', textColor: 'text-amber-600 dark:text-amber-400', change: 'In progress' },
    { label: 'Fully Approved', value: stats.fullyApproved, icon: <CheckCircle size={20} />, gradient: 'from-emerald-500 to-teal-600', bgLight: 'bg-emerald-50 dark:bg-emerald-950/30', textColor: 'text-emerald-600 dark:text-emerald-400', change: 'Completed' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 rounded-2xl p-6 lg:p-8 text-white shadow-xl shadow-indigo-500/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-white/5 rounded-full blur-3xl -mb-20"></div>
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h2 className="text-xl lg:text-2xl font-extrabold tracking-tight mb-1">Enterprise Material Control System</h2>
            <p className="text-indigo-200 text-sm font-medium max-w-lg">Real-time inventory monitoring, MRP planning, and approval workflow — all integrated with SAP Business One.</p>
          </div>
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl ring-1 ring-white/10">
              <Activity size={16} className="text-emerald-300" />
              <span className="text-sm font-semibold">System Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(s => (
          <div key={s.label} className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 p-5 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-none transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center text-white shadow-lg shadow-${s.gradient.split('-')[1]}/20 group-hover:scale-110 transition-transform duration-300`}>
                {s.icon}
              </div>
              <div className={`flex items-center gap-1 text-[11px] font-semibold ${s.textColor}`}>
                <TrendingUp size={12} />
                {s.change}
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 font-medium mb-1">{s.label}</p>
            <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">{s.value}</h3>
          </div>
        ))}
      </div>

      {/* Charts & System Status Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Chart */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-800/50 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white text-[15px] flex items-center gap-2">
                <AlertTriangle className="text-amber-500" size={16} /> Low Stock Comparison
              </h3>
              <p className="text-[12px] text-slate-400 mt-0.5">Top 5 materials closest to depletion threshold</p>
            </div>
            <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-[11px] font-semibold text-amber-600 dark:text-amber-400 ring-1 ring-amber-200 dark:ring-amber-900/50">
              <ArrowUpRight size={12} /> Critical
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px -4px rgb(0 0 0 / 0.08)', fontSize: '12px', padding: '12px 16px' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', fontWeight: 600 }} />
                <Bar dataKey="Stock" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Min Level" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Max Level" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System Status */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800/50 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 p-6 space-y-4">
          <h3 className="font-bold text-slate-800 dark:text-white text-[15px]">System Status</h3>

          <div className="p-4 rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 border border-rose-200/50 dark:border-rose-800/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
              <h4 className="text-sm font-bold text-rose-800 dark:text-rose-300">Safety Stock Alert</h4>
            </div>
            <p className="text-[12px] text-rose-600 dark:text-rose-400 leading-relaxed">{stats.lowStock} material(s) are below minimum safety stock level. Navigate to MRP module for recommended orders.</p>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/20 dark:to-violet-950/20 border border-indigo-200/50 dark:border-indigo-800/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <h4 className="text-sm font-bold text-indigo-800 dark:text-indigo-300">SAP Integration</h4>
            </div>
            <p className="text-[12px] text-indigo-600 dark:text-indigo-400 leading-relaxed">Service Layer connected. Data cache is synchronized and operational.</p>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border border-emerald-200/50 dark:border-emerald-800/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">Approval Engine</h4>
            </div>
            <p className="text-[12px] text-emerald-600 dark:text-emerald-400 leading-relaxed">{stats.pendingApprovals} transaction(s) pending multi-level approval routing.</p>
          </div>
        </div>
      </div>

      {/* Recent Requests Table */}
      <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 overflow-hidden">
        <div className="p-5 lg:p-6 border-b border-slate-100 dark:border-slate-700/50">
          <h3 className="font-bold text-slate-800 dark:text-white text-[15px]">Recent Material Requests</h3>
          <p className="text-[12px] text-slate-400 mt-0.5">Latest 5 requests across the system with approval status</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700/50">
              <tr>
                <th className="px-6 py-3.5 font-semibold w-10 text-center">#</th>
                <th className="px-6 py-3.5 font-semibold">ID</th>
                <th className="px-6 py-3.5 font-semibold">Requester</th>
                <th className="px-6 py-3.5 font-semibold">Material</th>
                <th className="px-6 py-3.5 font-semibold">Qty</th>
                <th className="px-6 py-3.5 font-semibold">Date</th>
                <th className="px-6 py-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {recentRequests.map((req, idx) => {
                const mat = getMat(req.materialId);
                const reqUser = getUser(req.userId);
                return (
                  <tr key={req.id} className={`hover:bg-indigo-50/30 dark:hover:bg-slate-700/20 transition-colors ${idx % 2 === 0 ? '' : 'bg-slate-50/30 dark:bg-slate-800/30'}`}>
                    <td className="px-6 py-4 text-xs text-slate-400 font-medium text-center">{idx + 1}</td>
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-400 font-semibold">{req.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-[10px] shadow-sm">{reqUser?.name?.charAt(0) ?? '?'}</div>
                        <span className="font-semibold text-slate-700 dark:text-slate-200 text-[13px]">{reqUser?.name ?? '—'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 truncate max-w-[180px] text-[13px]">{mat?.description}</td>
                    <td className="px-6 py-4 font-bold text-indigo-600 dark:text-indigo-400 text-[13px]">{req.qty}</td>
                    <td className="px-6 py-4 text-[12px] text-slate-400">{new Date(req.requestedAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{getStatusBadge(req.status)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
