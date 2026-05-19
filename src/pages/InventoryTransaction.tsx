/**
 * InventoryTransaction.tsx
 *
 * Implementasi alur kerja sesuai flow.md (EMCS Bridge Architecture):
 *
 *  GRPO  → Tarik PO dari SAP (OPOR+POR1) → Staging PENDING → Approved → Commit → POSTED
 *  GR    → Input manual → Staging PENDING → Approved → Commit InventoryGenEntries → POSTED
 *  GI    → Validasi stok SAP (OITW.OnHand) → Staging PENDING → Approved → Commit InventoryGenExits → POSTED
 *  Transfer → Input From/To Whs → Staging → Approved → Commit StockTransfers → POSTED
 *  SAS   → Stock Adjustment → Staging → Approved → Commit InventoryPostings → POSTED
 *
 *  Status lifecycle: PENDING → APPROVED → POSTED
 *  Jika commit SAP gagal → rollback ke APPROVED (flow.md checklist #1)
 */

import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { mockApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Plus, Search, X, CheckCircle, Clock, XCircle, ChevronDown,
  Package, ArrowLeftRight, ArrowDownToLine, ArrowUpFromLine, BarChart3,
  Filter, RefreshCw, Eye, CheckCheck, ServerCrash, Loader2, ArrowRight, Info
} from 'lucide-react';

/* ─────────────────────────────────────────────────────── constants ── */

const TYPE_MAP: Record<string, {
  type: string; label: string; color: string;
  icon: React.ReactNode; desc: string; sapObject: string;
}> = {
  '/inventory/grpo': {
    type: 'GRPO', label: 'Goods Receipt PO', color: 'blue',
    icon: <ArrowDownToLine size={18} />,
    desc: 'Penerimaan barang berdasarkan Purchase Order (PO) aktif di SAP B1.',
    sapObject: 'PurchaseDeliveryNotes → OPDN',
  },
  '/inventory/gr': {
    type: 'GR', label: 'Goods Receipt (Non-PO)', color: 'teal',
    icon: <ArrowDownToLine size={18} />,
    desc: 'Penerimaan barang tanpa PO — pembelian darurat, sampel, atau sisa proyek.',
    sapObject: 'InventoryGenEntries → OIGN',
  },
  '/inventory/gi': {
    type: 'GI', label: 'Goods Issue', color: 'orange',
    icon: <ArrowUpFromLine size={18} />,
    desc: 'Pengeluaran material dari gudang. Qty divalidasi terhadap stok SAP (OITW.OnHand).',
    sapObject: 'InventoryGenExits → OIGE',
  },
  '/inventory/transfer': {
    type: 'Transfer', label: 'Stock Transfer', color: 'purple',
    icon: <ArrowLeftRight size={18} />,
    desc: 'Mutasi stok antar gudang. OUT di asal → IN di tujuan dalam satu transaksi SAP.',
    sapObject: 'StockTransfers → OWTR',
  },
  '/inventory/sas': {
    type: 'SAS', label: 'Stock Adjustment (SAS)', color: 'rose',
    icon: <BarChart3 size={18} />,
    desc: 'Penyesuaian stok hasil stock opname atau koreksi sistem inventory.',
    sapObject: 'InventoryPostings → OIPF',
  },
};

const STATUS_BADGE: Record<string, string> = {
  Posted:   'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
  Approved: 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  Pending:  'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',
  Rejected: 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  Posted:   <CheckCheck size={12} />,
  Approved: <CheckCircle size={12} />,
  Pending:  <Clock size={12} />,
  Rejected: <XCircle size={12} />,
};

const COLORS: Record<string, { btn: string; header: string; ring: string; light: string }> = {
  blue:   { btn: 'bg-blue-600 hover:bg-blue-700',   header: 'from-blue-700 to-blue-900',    ring: 'focus:ring-blue-500',   light: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800' },
  teal:   { btn: 'bg-teal-600 hover:bg-teal-700',   header: 'from-teal-700 to-teal-900',    ring: 'focus:ring-teal-500',   light: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-900/20 dark:text-teal-400 dark:border-teal-800' },
  orange: { btn: 'bg-orange-600 hover:bg-orange-700', header: 'from-orange-700 to-orange-900', ring: 'focus:ring-orange-500', light: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800' },
  purple: { btn: 'bg-purple-600 hover:bg-purple-700', header: 'from-purple-700 to-purple-900', ring: 'focus:ring-purple-500', light: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800' },
  rose:   { btn: 'bg-rose-600 hover:bg-rose-700',   header: 'from-rose-700 to-rose-900',    ring: 'focus:ring-rose-500',   light: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-800' },
};

/* ─────────────────────────────────────────────────────── component ── */

export default function InventoryTransaction() {
  const location = useLocation();
  const navigate  = useNavigate();
  const { user } = useAuth();
  const config  = TYPE_MAP[location.pathname] ?? TYPE_MAP['/inventory/grpo'];
  const colors  = COLORS[config.color];

  /* list state */
  const [materials, setMaterials]       = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [search, setSearch]             = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage]                 = useState(1);
  const rowsPerPage = 10;

  /* Commit state */
  const [committingId, setCommittingId]   = useState<string | null>(null);
  const [approvingId, setApprovingId]     = useState<string | null>(null);
  const [viewTrx, setViewTrx]             = useState<any | null>(null);
  const [toast, setToast]                 = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);

  /* reset on route change */
  useEffect(() => {
    fetchData();
    setPage(1); setSearch(''); setStatusFilter('');
  }, [location.pathname]);

  const fetchData = async () => {
    const [mats, trxs] = await Promise.all([
      mockApi.getMaterials(),
      mockApi.getTransactionsByType(config.type),
    ]);
    setMaterials(mats);
    setTransactions(trxs);
  };

  const getMaterial = (id: string) => materials.find(m => m.id === id);

  /* ── Approve (flow.md: PENDING → APPROVED) ── */
  const handleApprove = async (trx: any) => {
    if (approvingId) return;
    setApprovingId(trx.id);
    try {
      await mockApi.approveTransaction(trx.id, user?.name ?? 'Approver', 'Diverifikasi dan disetujui.');
      showToast(`${trx.documentNo} disetujui. Status: APPROVED — siap commit ke SAP B1.`, 'ok');
      fetchData();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
    setApprovingId(null);
  };

  /* ── Commit to SAP (flow.md: APPROVED → POSTED) ── */
  const handleCommitToSAP = async (trx: any) => {
    if (committingId) return;
    setCommittingId(trx.id);
    try {
      // flow.md: Node.js POST ke SAP Service Layer → SAP update OITW.OnHand
      // → SAP return DocNum → Node.js update SQL Server ke POSTED
      const result = await mockApi.commitTransactionToSAP(trx.id);
      showToast(
        `COMMIT berhasil! SAP DocNum: ${result.sapDocNum}. Stok diperbarui. Status: POSTED.`,
        'ok'
      );
      fetchData();
    } catch (err: any) {
      // flow.md checklist #1: rollback ke APPROVED jika SAP gagal
      showToast(`Gagal commit ke SAP. Rollback ke APPROVED. Error: ${err.message}`, 'err');
      fetchData();
    }
    setCommittingId(null);
  };

  const showToast = (msg: string, type: 'ok' | 'err') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 5000);
  };

  /* ── filtered + paginated list ── */
  const filtered = useMemo(() => {
    return transactions
      .filter(t => {
        const mat = getMaterial(t.materialId);
        const s = search.toLowerCase();
        return (!s || t.documentNo.toLowerCase().includes(s) ||
          (mat?.description ?? '').toLowerCase().includes(s) ||
          (mat?.materialNo ?? '').toLowerCase().includes(s))
          && (!statusFilter || t.status === statusFilter);
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [transactions, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const paginated  = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const stats = useMemo(() => ({
    total:    transactions.length,
    pending:  transactions.filter(t => t.status === 'Pending').length,
    approved: transactions.filter(t => t.status === 'Approved').length,
    posted:   transactions.filter(t => t.status === 'Posted').length,
  }), [transactions]);

  // Note: form & validation moved to InventoryTransactionForm.tsx (/inventory/*/new)

  /* ═══════════════════════════════════════════════ RENDER ══ */
  return (
    <div className="space-y-5">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl border text-sm font-medium animate-fade-in max-w-md
          ${toast.type === 'ok'
            ? 'bg-gray-900 text-white border-white/10'
            : 'bg-red-600 text-white border-red-500'}`}>
          {toast.type === 'ok' ? <CheckCheck size={16} className="text-emerald-400 shrink-0" /> : <ServerCrash size={16} className="shrink-0" />}
          <span className="flex-1">{toast.msg}</span>
          <button onClick={() => setToast(null)} className="text-white/50 hover:text-white ml-1"><X size={13} /></button>
        </div>
      )}

      {/* ── Page Header ── */}
      <div className={`bg-gradient-to-r ${colors.header} rounded-2xl p-6 text-white shadow-lg`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center border border-white/20 shrink-0">
              {config.icon}
            </div>
            <div>
              <p className="text-white/60 text-xs font-semibold uppercase tracking-widest mb-0.5">Inventory Management</p>
              <h1 className="text-xl font-bold">{config.label}</h1>
              <p className="text-white/75 text-xs mt-0.5">{config.desc}</p>
            </div>
          </div>
          <button
            onClick={() => navigate(`${location.pathname}/new`)}
            className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-sm font-semibold rounded-xl transition-all">
            <Plus size={15} /> Buat {config.label}
          </button>
        </div>

        {/* SAP Object info */}
        <div className="mt-4 flex items-center gap-2 text-[11px] text-white/50 border-t border-white/10 pt-3">
          <Info size={11} />
          <span>SAP B1 Target Object: <code className="text-white/80 font-mono">{config.sapObject}</code></span>
          <span className="mx-2 text-white/20">·</span>
          <span>Flow: <code className="text-white/80">PENDING → APPROVED → POSTED</code></span>
        </div>

        {/* KPI pills */}
        <div className="flex gap-2 mt-3 flex-wrap">
          {[
            { label: 'Total', value: stats.total, bg: 'bg-white/10' },
            { label: 'Pending', value: stats.pending, bg: 'bg-amber-400/20' },
            { label: 'Approved', value: stats.approved, bg: 'bg-blue-400/20' },
            { label: 'Posted', value: stats.posted, bg: 'bg-emerald-400/20' },
          ].map(s => (
            <div key={s.label} className={`${s.bg} px-3 py-1.5 rounded-lg border border-white/15 text-xs font-semibold`}>
              <span className="text-white/65">{s.label}</span>
              <span className="ml-2 text-white text-sm font-bold">{s.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ══════════════════════════ FILTERS + SEARCH ══════════════════════════ */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 px-5 py-4 flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Cari dokumen, material..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-gray-400" />
        </div>
        <div className="flex gap-2 shrink-0">
          <div className="relative">
            <Filter size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
              className="pl-8 pr-7 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-700 dark:text-gray-300 appearance-none focus:ring-2 focus:ring-gray-400">
              <option value="">Semua Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Posted">Posted</option>
              <option value="Rejected">Rejected</option>
            </select>
            <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <button onClick={fetchData} className="p-2.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 hover:text-gray-800 dark:hover:text-white transition-colors">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* ══════════════════════════════ TABLE ════════════════════════════════ */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <th className="px-4 py-3.5 text-center w-10">#</th>
                <th className="px-4 py-3.5 text-left">No. Dokumen</th>
                <th className="px-4 py-3.5 text-left">Material</th>
                <th className="px-4 py-3.5 text-left">Plant / Loc</th>
                {config.type === 'Transfer' && <th className="px-4 py-3.5 text-left">Tujuan</th>}
                <th className="px-4 py-3.5 text-left">Qty</th>
                {config.type === 'GRPO' && <th className="px-4 py-3.5 text-left">PO / Vendor</th>}
                {config.type === 'GI'   && <th className="px-4 py-3.5 text-left">CC / WO</th>}
                {config.type === 'SAS'  && <th className="px-4 py-3.5 text-left">Adj / Alasan</th>}
                <th className="px-4 py-3.5 text-left">Tanggal</th>
                <th className="px-4 py-3.5 text-left">Status</th>
                <th className="px-4 py-3.5 text-left min-w-[200px]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {paginated.map((trx, idx) => {
                const mat    = getMaterial(trx.materialId);
                const rowNo  = (page - 1) * rowsPerPage + idx + 1;
                const isApproving   = approvingId  === trx.id;
                const isCommitting  = committingId === trx.id;

                return (
                  <tr key={trx.id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/40 transition-colors group">
                    <td className="px-4 py-3.5 text-xs text-gray-400 dark:text-gray-500 font-medium text-center">{rowNo}</td>
                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs font-semibold text-gray-800 dark:text-gray-200">{trx.documentNo}</span>
                      {trx.sapDocNum && (
                        <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">SAP: {trx.sapDocNum}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-gray-900 dark:text-white text-xs">{mat?.description ?? '—'}</div>
                      <div className="font-mono text-[11px] text-gray-400 mt-0.5">{mat?.materialNo}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded font-medium text-gray-600 dark:text-gray-400">{trx.plant} · {trx.location}</span>
                    </td>
                    {config.type === 'Transfer' && (
                      <td className="px-4 py-3.5 text-xs">
                        {trx.locationTo
                          ? <span className="bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded font-medium">{trx.locationTo}</span>
                          : '—'}
                      </td>
                    )}
                    <td className="px-4 py-3.5 font-bold text-gray-900 dark:text-white text-sm">
                      {trx.qty} <span className="text-xs font-normal text-gray-400">{mat?.uom}</span>
                    </td>
                    {config.type === 'GRPO' && (
                      <td className="px-4 py-3.5 text-xs text-gray-500">
                        <div className="font-medium text-gray-700 dark:text-gray-300">{trx.poNumber || '—'}</div>
                        <div className="text-gray-400">{trx.vendor || '—'}</div>
                      </td>
                    )}
                    {config.type === 'GI' && (
                      <td className="px-4 py-3.5 text-xs text-gray-500">
                        <div>{trx.costCenter || '—'}</div>
                        <div className="text-gray-400">{trx.workOrder || '—'}</div>
                      </td>
                    )}
                    {config.type === 'SAS' && (
                      <td className="px-4 py-3.5 text-xs">
                        <span className={`font-bold ${trx.adjustmentType === '+' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {trx.adjustmentType === '+' ? '+ Tambah' : '− Kurang'}
                        </span>
                        <div className="text-gray-400 mt-0.5 max-w-[140px] truncate">{trx.reason || '—'}</div>
                      </td>
                    )}
                    <td className="px-4 py-3.5 text-xs text-gray-500 whitespace-nowrap">{trx.date}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-full ${STATUS_BADGE[trx.status] ?? STATUS_BADGE['Pending']}`}>
                        {STATUS_ICON[trx.status]} {trx.status}
                      </span>
                    </td>
                    {/* ── Action Buttons — lifecycle flow.md ── */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {/* Approve: PENDING → APPROVED */}
                        {trx.status === 'Pending' && (
                          <button
                            onClick={() => handleApprove(trx)}
                            disabled={isApproving}
                            className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 disabled:opacity-50 transition-colors">
                            {isApproving ? <Loader2 size={11} className="animate-spin" /> : <CheckCircle size={11} />}
                            {isApproving ? 'Approving...' : 'Approve'}
                          </button>
                        )}

                        {/* Commit to SAP: APPROVED → POSTED */}
                        {trx.status === 'Approved' && (
                          <button
                            onClick={() => handleCommitToSAP(trx)}
                            disabled={isCommitting}
                            className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600 rounded-lg disabled:opacity-50 transition-colors">
                            {isCommitting ? <Loader2 size={11} className="animate-spin" /> : <ServerCrash size={11} />}
                            {isCommitting ? 'Commit ke SAP...' : 'Commit ke SAP'}
                          </button>
                        )}

                        {/* Posted: SAP DocNum badge */}
                        {trx.status === 'Posted' && trx.sapDocNum && (
                          <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 px-2 py-1 rounded-lg">
                            <CheckCheck size={10} /> {trx.sapDocNum}
                          </span>
                        )}

                        {/* View detail — always visible */}
                        <button
                          onClick={() => setViewTrx(trx)}
                          className="p-1.5 text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                          <Eye size={14} />
                        </button>
                      </div>
                      {trx.status === 'Approved' && (
                        <p className="text-[10px] text-blue-500 dark:text-blue-500 mt-1">
                          SAP Object: {trx.sapObject ?? config.sapObject}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
              {paginated.length === 0 && (
                <tr><td colSpan={13} className="px-4 py-16 text-center">
                  <Package size={32} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Belum ada transaksi {config.label}</p>
                  <p className="text-xs text-gray-400 mt-1">Buat transaksi baru lalu ikuti alur: Pending → Approve → Commit ke SAP</p>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > rowsPerPage && (
          <div className="px-5 py-3.5 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/30">
            <span className="text-xs text-gray-500">
              {(page - 1) * rowsPerPage + 1}–{Math.min(page * rowsPerPage, filtered.length)} dari {filtered.length}
            </span>
            <div className="flex gap-1.5">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors">Prev</button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${page === i + 1 ? `bg-gradient-to-r ${colors.header} text-white shadow-sm` : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50'}`}>
                  {i + 1}
                </button>
              ))}
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* ══════════════════════ DETAIL MODAL ════════════════════════════════ */}
      {viewTrx && (() => {
        const mat = getMaterial(viewTrx.materialId);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 dark:bg-black/60" onClick={() => setViewTrx(null)} />
            <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
              <div className={`bg-gradient-to-r ${colors.header} px-6 py-4 flex items-center justify-between text-white`}>
                <div>
                  <p className="text-xs text-white/70 font-semibold uppercase tracking-widest">{config.label}</p>
                  <h3 className="font-bold text-lg">{viewTrx.documentNo}</h3>
                </div>
                <button onClick={() => setViewTrx(null)} className="p-1.5 text-white/70 hover:text-white hover:bg-white/20 rounded-lg transition-colors">
                  <X size={16} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto space-y-4">

                {/* Status Flow Indicator */}
                <div className="flex items-center gap-2">
                  {['Pending', 'Approved', 'Posted'].map((s, i) => (
                    <div key={s} className="flex items-center gap-2">
                      <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border
                        ${viewTrx.status === s ? STATUS_BADGE[s] : 'bg-gray-100 text-gray-400 border-gray-200 dark:bg-gray-800 dark:text-gray-600 dark:border-gray-700'}`}>
                        {viewTrx.status === s ? STATUS_ICON[s] : null}
                        {s}
                      </div>
                      {i < 2 && <ArrowRight size={12} className="text-gray-300 dark:text-gray-600 shrink-0" />}
                    </div>
                  ))}
                </div>

                {/* Material */}
                <div className="p-3.5 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Material</p>
                  <p className="font-bold text-gray-900 dark:text-white text-sm">{mat?.description ?? '—'}</p>
                  <p className="font-mono text-xs text-gray-400 mt-0.5">{mat?.materialNo}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-600 dark:text-gray-400">
                    <span>Qty: <strong className="text-gray-900 dark:text-white">{viewTrx.qty} {mat?.uom}</strong></span>
                    <span>Plant: <strong className="text-gray-900 dark:text-white">{viewTrx.plant}</strong></span>
                    <span>Lokasi: <strong className="text-gray-900 dark:text-white">{viewTrx.location}</strong></span>
                    {viewTrx.locationTo && <span>→ Tujuan: <strong className="text-gray-900 dark:text-white">{viewTrx.locationTo}</strong></span>}
                  </div>
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { label: 'Tanggal', value: viewTrx.date },
                    { label: 'Dibuat Oleh', value: viewTrx.createdBy },
                    viewTrx.poNumber && { label: 'No. PO', value: viewTrx.poNumber },
                    viewTrx.vendor && { label: 'Vendor', value: viewTrx.vendor },
                    viewTrx.referenceDoc && { label: 'Ref Dok', value: viewTrx.referenceDoc },
                    viewTrx.costCenter && { label: 'Cost Center', value: viewTrx.costCenter },
                    viewTrx.workOrder && { label: 'Work Order', value: viewTrx.workOrder },
                    viewTrx.approvedBy && { label: 'Disetujui Oleh', value: viewTrx.approvedBy },
                    viewTrx.sapDocNum && { label: 'SAP DocNum', value: viewTrx.sapDocNum },
                    viewTrx.sapObject && { label: 'SAP Object', value: viewTrx.sapObject },
                    (config.type === 'SAS') && { label: 'Tipe Adj', value: viewTrx.adjustmentType === '+' ? 'Penambahan' : 'Pengurangan' },
                  ].filter(Boolean).map((item: any) => (
                    <div key={item.label} className="bg-gray-50 dark:bg-gray-800 p-2.5 rounded-lg">
                      <dt className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{item.label}</dt>
                      <dd className="text-gray-900 dark:text-white font-semibold mt-0.5 font-mono text-xs">{item.value}</dd>
                    </div>
                  ))}
                </div>

                {viewTrx.remarks && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl text-xs text-gray-600 dark:text-gray-300 italic">
                    "{viewTrx.remarks}"
                  </div>
                )}
                {viewTrx.reason && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl text-xs text-gray-600 dark:text-gray-300">
                    <strong>Alasan:</strong> {viewTrx.reason}
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button onClick={() => setViewTrx(null)} className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
