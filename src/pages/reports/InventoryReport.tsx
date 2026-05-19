import { useState, useEffect, useMemo } from 'react';
import { mockApi } from '../../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  Package, AlertTriangle, TrendingDown, CheckCircle2,
  Download, Filter, Search, RefreshCw, ChevronDown
} from 'lucide-react';

const STATUS_LABEL = (m: any) => {
  if (m.stock === 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400' };
  if (m.stock < m.minLevel) return { label: 'Below Min', color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' };
  if (m.stock >= m.maxLevel * 0.9) return { label: 'Near Max', color: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' };
  return { label: 'Normal', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' };
};

export default function InventoryReport() {
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [filterPlant, setFilterPlant]       = useState('');
  const [filterLoc, setFilterLoc]           = useState('');
  const [filterStatus, setFilterStatus]     = useState('');
  const [search, setSearch]                 = useState('');
  const [sortKey, setSortKey]               = useState('description');
  const [sortDir, setSortDir]               = useState<'asc' | 'desc'>('asc');
  const [page, setPage]                     = useState(1);
  const rowsPerPage = 15;

  const load = async () => {
    setLoading(true);
    const mats = await mockApi.getMaterials();
    setMaterials(mats);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const plants = useMemo(() =>
    Array.from(new Set(materials.map(m => m.plant))).sort(), [materials]);
  const locs = useMemo(() =>
    Array.from(new Set(materials.map(m => m.location))).sort(), [materials]);

  // ── KPI ──────────────────────────────────────────────────
  const kpi = useMemo(() => ({
    total:    materials.length,
    outStock: materials.filter(m => m.stock === 0).length,
    belowMin: materials.filter(m => m.stock > 0 && m.stock < m.minLevel).length,
    normal:   materials.filter(m => m.stock >= m.minLevel).length,
  }), [materials]);

  // ── Chart: Top 10 Low Stock ───────────────────────────────
  const lowStockChart = useMemo(() =>
    [...materials]
      .filter(m => m.stock < m.minLevel)
      .sort((a, b) => (a.stock / a.minLevel) - (b.stock / b.minLevel))
      .slice(0, 10)
      .map(m => ({
        name: m.description.split(' ').slice(0, 3).join(' '),
        Stok: m.stock,
        Min: m.minLevel,
      })), [materials]);

  // ── Chart: Stok per Plant ─────────────────────────────────
  const plantChart = useMemo(() => {
    const map: Record<string, number> = {};
    materials.forEach(m => { map[m.plant] = (map[m.plant] || 0) + m.stock; });
    return Object.entries(map).map(([plant, total]) => ({ plant, total }));
  }, [materials]);

  // ── Chart: Distribusi Stok per Lokasi ─────────────────────
  const locChart = useMemo(() => {
    const map: Record<string, number> = {};
    materials.forEach(m => { map[m.location] = (map[m.location] || 0) + m.stock; });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([location, total]) => ({ location, total }));
  }, [materials]);

  // ── Filtered Table ────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = materials.filter(m => {
      const s = search.toLowerCase();
      const matchSearch = !s ||
        m.materialNo.toLowerCase().includes(s) ||
        m.description.toLowerCase().includes(s) ||
        m.location.toLowerCase().includes(s);
      const matchPlant  = !filterPlant  || m.plant === filterPlant;
      const matchLoc    = !filterLoc    || m.location === filterLoc;
      const st = STATUS_LABEL(m).label;
      const matchStatus = !filterStatus || st === filterStatus;
      return matchSearch && matchPlant && matchLoc && matchStatus;
    });
    result.sort((a, b) => {
      const aVal = a[sortKey] ?? '';
      const bVal = b[sortKey] ?? '';
      if (typeof aVal === 'number' && typeof bVal === 'number')
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      return sortDir === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
    return result;
  }, [materials, search, filterPlant, filterLoc, filterStatus, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const paginated  = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  };

  // ── Export CSV ────────────────────────────────────────────
  const exportCSV = () => {
    const headers = ['Material No','Description','Plant','Location','UOM','Stock','Min Level','Max Level','Stock %','Status'];
    const rows = filtered.map(m => [
      m.materialNo, `"${m.description}"`, m.plant, m.location, m.uom,
      m.stock, m.minLevel, m.maxLevel,
      Math.round((m.stock / m.maxLevel) * 100),
      STATUS_LABEL(m).label,
    ].join(','));
    const csv = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const a = document.createElement('a');
    a.setAttribute('href', encodeURI(csv));
    a.setAttribute('download', `EMCS_Inventory_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  const SortIcon = ({ col }: { col: string }) =>
    sortKey === col
      ? <span className="text-indigo-600 dark:text-indigo-400">{sortDir === 'asc' ? '↑' : '↓'}</span>
      : <span className="text-gray-300 dark:text-gray-600">↕</span>;

  return (
    <div className="space-y-5">

      {/* ── Page Header ──────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Inventory Report</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Real-time stock level monitoring per plant, lokasi, dan kategori material</p>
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

      {/* ── KPI Cards ────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Material',   value: kpi.total,    icon: <Package size={18} />,       color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10' },
          { label: 'Out of Stock',     value: kpi.outStock, icon: <AlertTriangle size={18} />,  color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10' },
          { label: 'Below Min Level',  value: kpi.belowMin, icon: <TrendingDown size={18} />,   color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10' },
          { label: 'Stock Normal',     value: kpi.normal,   icon: <CheckCircle2 size={18} />,   color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' },
        ].map(c => (
          <div key={c.label} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>{c.icon}</div>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{c.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 font-medium">{c.label}</p>
          </div>
        ))}
      </div>

      {/* ── Charts Row ───────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Low Stock Bar */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-1 flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-500" /> Material Stok Kritis (Top 10)
          </h3>
          <p className="text-xs text-gray-400 mb-4">Perbandingan stok saat ini vs level minimum</p>
          {lowStockChart.length === 0 ? (
            <div className="h-52 flex items-center justify-center">
              <p className="text-sm text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-2"><CheckCircle2 size={16} /> Semua stok dalam kondisi normal</p>
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={lowStockChart} margin={{ top: 0, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-gray-700" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: 12 }} />
                  <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Stok" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Min" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Stok per Lokasi Pie */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-1">Distribusi Stok per Lokasi</h3>
          <p className="text-xs text-gray-400 mb-4">Proporsi total stok per warehouse location</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={locChart} cx="50%" cy="45%" outerRadius={70} dataKey="total" nameKey="location"
                  label={({ location, percent }: any) => `${location} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                  labelLine={false} style={{ fontSize: 10 }}>
                  {locChart.map((_, i) => (
                    <Cell key={i} fill={['#6366f1','#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6','#14b8a6','#f97316'][i % 8]} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Stok per Plant */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
        <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-1">Total Stok per Plant</h3>
        <p className="text-xs text-gray-400 mb-4">Agregasi jumlah stok dari semua material per plant</p>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={plantChart} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" className="dark:stroke-gray-700" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="plant" tick={{ fontSize: 12, fill: '#6b7280' }} tickLine={false} axisLine={false} width={40} />
              <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: 12 }} />
              <Bar dataKey="total" fill="#6366f1" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 11, fill: '#6b7280' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Filters ──────────────────────────────────── */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Cari material, nomor, lokasi..."
              value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white" />
          </div>
          {[
            { label: 'Plant', value: filterPlant, opts: plants, set: (v: string) => { setFilterPlant(v); setPage(1); } },
            { label: 'Lokasi', value: filterLoc, opts: locs, set: (v: string) => { setFilterLoc(v); setPage(1); } },
            { label: 'Status', value: filterStatus, opts: ['Normal', 'Below Min', 'Out of Stock', 'Near Max'], set: (v: string) => { setFilterStatus(v); setPage(1); } },
          ].map(f => (
            <div key={f.label} className="relative">
              <Filter size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <select value={f.value} onChange={e => f.set(e.target.value)}
                className="pl-7 pr-7 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 appearance-none">
                <option value="">Semua {f.label}</option>
                {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          ))}
          {(search || filterPlant || filterLoc || filterStatus) && (
            <button onClick={() => { setSearch(''); setFilterPlant(''); setFilterLoc(''); setFilterStatus(''); setPage(1); }}
              className="text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 underline">
              Reset
            </button>
          )}
          <span className="ml-auto text-xs text-gray-400">{filtered.length} material</span>
        </div>
      </div>

      {/* ── Table ────────────────────────────────────── */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                {[
                  { key: null, label: '#' },
                  { key: 'materialNo', label: 'Material No' },
                  { key: 'description', label: 'Deskripsi' },
                  { key: 'plant', label: 'Plant' },
                  { key: 'location', label: 'Lokasi' },
                  { key: 'stock', label: 'Stok' },
                  { key: 'uom', label: 'UOM' },
                  { key: null, label: 'Utilisasi' },
                  { key: 'minLevel', label: 'Min' },
                  { key: 'maxLevel', label: 'Max' },
                  { key: null, label: 'Status' },
                ].map(col => (
                  <th key={col.label}
                    className={`px-4 py-3 text-left ${col.key ? 'cursor-pointer select-none hover:text-indigo-600 dark:hover:text-indigo-400' : ''}`}
                    onClick={() => col.key && toggleSort(col.key)}>
                    <span className="flex items-center gap-1">
                      {col.label}
                      {col.key && <SortIcon col={col.key} />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {paginated.map((m, idx) => {
                const pct = Math.min(Math.round((m.stock / m.maxLevel) * 100), 100);
                const status = STATUS_LABEL(m);
                const rowNo = (page - 1) * rowsPerPage + idx + 1;
                return (
                  <tr key={m.id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3 text-xs text-gray-400 dark:text-gray-500 font-medium text-center">{rowNo}</td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-700 dark:text-gray-300">{m.materialNo}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white max-w-[180px]">
                      <div className="truncate">{m.description}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded font-medium">{m.plant}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">{m.location}</td>
                    <td className="px-4 py-3">
                      <span className={`font-bold text-sm ${m.stock < m.minLevel ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                        {m.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 font-mono">{m.uom}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${pct < 30 ? 'bg-red-500' : pct < 60 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[11px] text-gray-400 w-8 text-right">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-500 dark:text-gray-400">{m.minLevel}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-500 dark:text-gray-400">{m.maxLevel}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${status.color}`}>{status.label}</span>
                    </td>
                  </tr>
                );
              })}
              {paginated.length === 0 && (
                <tr><td colSpan={10} className="px-4 py-16 text-center text-sm text-gray-400">
                  Tidak ada material sesuai filter.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/30">
            <span className="text-xs text-gray-500">{(page - 1) * rowsPerPage + 1}–{Math.min(page * rowsPerPage, filtered.length)} dari {filtered.length}</span>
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
