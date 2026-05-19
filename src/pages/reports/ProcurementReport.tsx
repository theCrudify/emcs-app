import { useState, useEffect, useMemo } from 'react';
import { mockApi } from '../../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import {
  ClipboardList, CheckCircle2, Clock, TrendingUp,
  Download, Filter, Search, RefreshCw, ChevronDown, Package
} from 'lucide-react';

const STATUS_COLOR: Record<string, string> = {
  Posted:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  Approved: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  Pending:  'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  Rejected: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400',
};

const TYPE_COLOR: Record<string, string> = {
  GRPO:     '#6366f1',
  GR:       '#0ea5e9',
  GI:       '#f59e0b',
  Transfer: '#8b5cf6',
  SAS:      '#ef4444',
};

const PIE_COLORS = ['#6366f1', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ef4444'];

export default function ProcurementReport() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [requests, setRequests]         = useState<any[]>([]);
  const [materials, setMaterials]       = useState<any[]>([]);
  const [users, setUsers]               = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);

  const [filterType, setFilterType]     = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterUser, setFilterUser]     = useState('');
  const [search, setSearch]             = useState('');
  const [activeTab, setActiveTab]       = useState<'transactions' | 'requests'>('transactions');
  const [page, setPage]                 = useState(1);
  const rowsPerPage = 12;

  const load = async () => {
    setLoading(true);
    const [trxs, reqs, mats, usrs] = await Promise.all([
      mockApi.getTransactions(),
      mockApi.getRequests(),
      mockApi.getMaterials(),
      mockApi.getUsers(),
    ]);
    setTransactions(trxs);
    setRequests(reqs);
    setMaterials(mats);
    setUsers(usrs);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const getMat  = (id: string) => materials.find(m => m.id === id);
  const getUser = (id: string) => users.find(u => u.id === id);

  // ── KPI (Transactions) ───────────────────────────────────
  const kpi = useMemo(() => ({
    total:    transactions.length,
    posted:   transactions.filter(t => t.status === 'Posted').length,
    pending:  transactions.filter(t => t.status === 'Pending').length,
    approved: transactions.filter(t => t.status === 'Approved').length,
  }), [transactions]);

  const reqKpi = useMemo(() => ({
    total:    requests.length,
    approved: requests.filter(r => r.status === 'Approved_DeptHead').length,
    pending:  requests.filter(r => ['Pending', 'Approved_Supervisor', 'Approved_Manager'].includes(r.status)).length,
    rejected: requests.filter(r => r.status === 'Rejected').length,
  }), [requests]);

  // ── Chart: Transaction by Type ───────────────────────────
  const typeChart = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.forEach(t => { map[t.type] = (map[t.type] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  // ── Chart: Transaction by Status ────────────────────────
  const statusChart = useMemo(() => {
    const map: Record<string, number> = { Posted: 0, Approved: 0, Pending: 0, Rejected: 0 };
    transactions.forEach(t => { if (map[t.status] !== undefined) map[t.status]++; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  // ── Chart: Request Approval Trend (by date) ──────────────
  const requestTrend = useMemo(() => {
    const map: Record<string, { submitted: number; approved: number }> = {};
    requests.forEach(r => {
      const d = new Date(r.requestedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
      if (!map[d]) map[d] = { submitted: 0, approved: 0 };
      map[d].submitted++;
      if (r.status === 'Approved_DeptHead') map[d].approved++;
    });
    return Object.entries(map)
      .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
      .map(([date, v]) => ({ date, ...v }));
  }, [requests]);

  // ── Filtered: Transactions ───────────────────────────────
  const filteredTrx = useMemo(() => {
    const s = search.toLowerCase();
    return transactions
      .filter(t => {
        const mat = getMat(t.materialId);
        const matchSearch = !s ||
          t.documentNo.toLowerCase().includes(s) ||
          (mat?.description ?? '').toLowerCase().includes(s) ||
          (mat?.materialNo ?? '').toLowerCase().includes(s);
        return matchSearch
          && (!filterType   || t.type   === filterType)
          && (!filterStatus || t.status === filterStatus);
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [transactions, search, filterType, filterStatus, materials]);

  // ── Filtered: Requests ───────────────────────────────────
  const filteredReq = useMemo(() => {
    const s = search.toLowerCase();
    return requests
      .filter(r => {
        const mat  = getMat(r.materialId);
        const user = getUser(r.userId);
        const matchSearch = !s ||
          r.id.toLowerCase().includes(s) ||
          (mat?.description ?? '').toLowerCase().includes(s) ||
          (user?.name ?? '').toLowerCase().includes(s);
        return matchSearch
          && (!filterStatus || r.status === filterStatus)
          && (!filterUser   || r.userId === filterUser);
      })
      .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }, [requests, search, filterStatus, filterUser, materials, users]);

  const activeList  = activeTab === 'transactions' ? filteredTrx : filteredReq;
  const totalPages  = Math.ceil(activeList.length / rowsPerPage);
  const paginated   = activeList.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const trxStatuses  = ['Posted', 'Approved', 'Pending', 'Rejected'];
  const reqStatuses  = ['Pending', 'Approved_Supervisor', 'Approved_Manager', 'Approved_DeptHead', 'Rejected'];
  const trxTypes     = ['GRPO', 'GR', 'GI', 'Transfer', 'SAS'];
  const allUsers     = useMemo(() => users.filter(u => u.status === 'Active'), [users]);

  // Export CSV
  const exportCSV = () => {
    let headers: string[];
    let rows: string[];
    if (activeTab === 'transactions') {
      headers = ['Document No', 'Type', 'Material No', 'Description', 'Qty', 'UOM', 'Plant', 'Location', 'Date', 'Status', 'Created By'];
      rows = filteredTrx.map(t => {
        const mat = getMat(t.materialId);
        return [t.documentNo, t.type, mat?.materialNo, `"${mat?.description}"`, t.qty, mat?.uom, t.plant, t.location, t.date, t.status, t.createdBy].join(',');
      });
    } else {
      headers = ['Request ID', 'Date', 'Requester', 'Material No', 'Description', 'Qty', 'Status', 'Comment'];
      rows = filteredReq.map(r => {
        const mat = getMat(r.materialId);
        const usr = getUser(r.userId);
        return [r.id, new Date(r.requestedAt).toLocaleDateString(), usr?.name, mat?.materialNo, `"${mat?.description}"`, r.qty, r.status, `"${r.comment ?? ''}"`].join(',');
      });
    }
    const csv = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const a = document.createElement('a');
    a.setAttribute('href', encodeURI(csv));
    a.setAttribute('download', `EMCS_Procurement_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  const reqStatusLabel: Record<string, { label: string; color: string }> = {
    Pending:          { label: 'Awaiting SPV',      color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' },
    Approved_Supervisor: { label: 'Awaiting Mgr',  color: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' },
    Approved_Manager: { label: 'Awaiting Dept Head', color: 'bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400' },
    Approved_DeptHead:{ label: 'Fully Approved',    color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' },
    Rejected:         { label: 'Rejected',          color: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400' },
  };

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Procurement Report</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Monitoring transaksi inventory dan approval request material</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors">
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* ── KPI ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Transaksi', value: kpi.total,    icon: <ClipboardList size={18} />, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10' },
          { label: 'Posted',          value: kpi.posted,   icon: <CheckCircle2 size={18} />,  color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' },
          { label: 'Pending',         value: kpi.pending,  icon: <Clock size={18} />,          color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10' },
          { label: 'Request Disetujui', value: reqKpi.approved, icon: <TrendingUp size={18} />, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10' },
        ].map(c => (
          <div key={c.label} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>{c.icon}</div>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{c.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 font-medium">{c.label}</p>
          </div>
        ))}
      </div>

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Request Approval Trend */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-1">Tren Request Material</h3>
          <p className="text-xs text-gray-400 mb-4">Jumlah request yang disubmit vs disetujui per tanggal</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={requestTrend} margin={{ top: 0, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-gray-700" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: 12 }} />
                <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="submitted" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} name="Disubmit" />
                <Line type="monotone" dataKey="approved"  stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Disetujui" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transaction Type Pie */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-1">Transaksi per Tipe</h3>
          <p className="text-xs text-gray-400 mb-4">Distribusi volume transaksi berdasarkan tipe</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={typeChart} cx="50%" cy="45%" outerRadius={65} dataKey="value"
                  label={({ name, percent }: any) => `${name} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                  labelLine={false} style={{ fontSize: 10 }}>
                  {typeChart.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Transaction Status Bar */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
        <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-1">Distribusi Status Transaksi</h3>
        <p className="text-xs text-gray-400 mb-4">Jumlah transaksi berdasarkan status approval</p>
        <div className="h-36">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusChart} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" className="dark:stroke-gray-700" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} tickLine={false} axisLine={false} width={60} />
              <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: 12 }} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 11, fill: '#6b7280' }}>
                {statusChart.map((entry) => (
                  <Cell key={entry.name} fill={
                    entry.name === 'Posted'   ? '#10b981' :
                    entry.name === 'Approved' ? '#6366f1' :
                    entry.name === 'Pending'  ? '#f59e0b' : '#ef4444'
                  } />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Tab selector & Filters ── */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 space-y-3">
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
          {(['transactions', 'requests'] as const).map(t => (
            <button key={t} onClick={() => { setActiveTab(t); setPage(1); setSearch(''); setFilterType(''); setFilterStatus(''); setFilterUser(''); }}
              className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-colors ${activeTab === t ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}>
              {t === 'transactions' ? 'Transaksi Inventory' : 'Material Requests'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Cari dokumen, material..."
              value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white" />
          </div>

          {activeTab === 'transactions' && (
            <div className="relative">
              <Filter size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }}
                className="pl-7 pr-7 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 appearance-none">
                <option value="">Semua Tipe</option>
                {trxTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          )}

          <div className="relative">
            <Filter size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
              className="pl-7 pr-7 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 appearance-none">
              <option value="">Semua Status</option>
              {(activeTab === 'transactions' ? trxStatuses : reqStatuses).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          {activeTab === 'requests' && (
            <div className="relative">
              <Filter size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <select value={filterUser} onChange={e => { setFilterUser(e.target.value); setPage(1); }}
                className="pl-7 pr-7 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 appearance-none">
                <option value="">Semua User</option>
                {allUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          )}

          <span className="ml-auto text-xs text-gray-400">{activeList.length} record</span>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          {activeTab === 'transactions' ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                  <th className="px-4 py-3 text-center w-10">#</th>
                  <th className="px-4 py-3 text-left">No. Dokumen</th>
                  <th className="px-4 py-3 text-left">Tipe</th>
                  <th className="px-4 py-3 text-left">Material</th>
                  <th className="px-4 py-3 text-left">Qty</th>
                  <th className="px-4 py-3 text-left">Plant / Loc</th>
                  <th className="px-4 py-3 text-left">Keterangan</th>
                  <th className="px-4 py-3 text-left">Tanggal</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Dibuat Oleh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {(paginated as any[]).map((t: any, idx: number) => {
                  const mat = getMat(t.materialId);
                  const rowNo = (page - 1) * rowsPerPage + idx + 1;
                  return (
                    <tr key={t.id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3 text-xs text-gray-400 dark:text-gray-500 font-medium text-center">{rowNo}</td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-700 dark:text-gray-300">{t.documentNo}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: (TYPE_COLOR[t.type] ?? '#94a3b8') + '18', color: TYPE_COLOR[t.type] ?? '#94a3b8' }}>
                          {t.type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-white text-xs">{mat?.description ?? '—'}</div>
                        <div className="font-mono text-[11px] text-gray-400">{mat?.materialNo}</div>
                      </td>
                      <td className="px-4 py-3 font-bold text-gray-900 dark:text-white">{t.qty} <span className="text-xs font-normal text-gray-400">{mat?.uom}</span></td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded font-medium text-gray-600 dark:text-gray-400">{t.plant} · {t.location}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 max-w-[140px] truncate">{t.remarks || t.reason || '—'}</td>
                      <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{t.date}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${STATUS_COLOR[t.status] ?? ''}`}>{t.status}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{t.createdBy}</td>
                    </tr>
                  );
                })}
                {paginated.length === 0 && (
                  <tr><td colSpan={10} className="px-4 py-16 text-center text-sm text-gray-400">
                    <Package size={28} className="mx-auto text-gray-200 dark:text-gray-700 mb-2" />
                    Tidak ada transaksi sesuai filter.
                  </td></tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                  <th className="px-4 py-3 text-center w-10">#</th>
                  <th className="px-4 py-3 text-left">Request ID</th>
                  <th className="px-4 py-3 text-left">Tanggal</th>
                  <th className="px-4 py-3 text-left">Requester</th>
                  <th className="px-4 py-3 text-left">Material</th>
                  <th className="px-4 py-3 text-left">Qty</th>
                  <th className="px-4 py-3 text-left">Justifikasi</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Komentar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {(paginated as any[]).map((r: any, idx: number) => {
                  const mat  = getMat(r.materialId);
                  const rowNo = (page - 1) * rowsPerPage + idx + 1;
                  const user = getUser(r.userId);
                  const st   = reqStatusLabel[r.status] ?? { label: r.status, color: 'bg-gray-100 text-gray-600' };
                  return (
                    <tr key={r.id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3 text-xs text-gray-400 dark:text-gray-500 font-medium text-center">{rowNo}</td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-600 dark:text-gray-400">{r.id}</td>
                      <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{new Date(r.requestedAt).toLocaleDateString('id-ID')}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-700 dark:text-indigo-400 text-[10px] font-bold shrink-0">
                            {user?.name?.charAt(0) ?? '?'}
                          </div>
                          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{user?.name ?? '—'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-white text-xs">{mat?.description ?? '—'}</div>
                        <div className="font-mono text-[11px] text-gray-400">{mat?.materialNo}</div>
                      </td>
                      <td className="px-4 py-3 font-bold text-gray-900 dark:text-white">{r.qty} <span className="text-xs font-normal text-gray-400">{mat?.uom}</span></td>
                      <td className="px-4 py-3 text-xs text-gray-500 max-w-[160px] truncate italic">{r.justification || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${st.color}`}>{st.label}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400 italic max-w-[140px] truncate">{r.comment || '—'}</td>
                    </tr>
                  );
                })}
                {paginated.length === 0 && (
                  <tr><td colSpan={9} className="px-4 py-16 text-center text-sm text-gray-400">
                    Tidak ada request sesuai filter.
                  </td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/30">
            <span className="text-xs text-gray-500">{(page - 1) * rowsPerPage + 1}–{Math.min(page * rowsPerPage, activeList.length)} dari {activeList.length}</span>
            <div className="flex gap-1.5">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors">Prev</button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${page === i + 1 ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50'}`}>
                  {i + 1}
                </button>
              ))}
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
