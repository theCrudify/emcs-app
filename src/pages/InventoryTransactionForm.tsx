/**
 * InventoryTransactionForm.tsx
 *
 * Halaman form tersendiri untuk setiap tipe transaksi inventory.
 * Sesuai flow.md: form ini adalah titik staging awal (EMCS DB → status PENDING).
 *
 * Routes:
 *   /inventory/grpo/new   → GRPO: PO Lookup (OPOR+POR1) → input aktual
 *   /inventory/gr/new     → GR Non-PO: manual item entry
 *   /inventory/gi/new     → GI: stock validation (OITW.OnHand)
 *   /inventory/transfer/new → Stock Transfer: FromWhs → ToWhs
 *   /inventory/sas/new    → Stock Adjustment
 */

import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { mockApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft, Send, Loader2, AlertTriangle, ShieldCheck,
  FileSearch, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight,
  BarChart3, Info, CheckCircle, ArrowRight, Package
} from 'lucide-react';

/* ────────────────────────────────────── config map ── */

const TYPE_MAP: Record<string, {
  type: string; label: string; color: string; headerColor: string;
  icon: React.ReactNode; desc: string; sapObject: string; baseRoute: string;
}> = {
  '/inventory/grpo/new': {
    type: 'GRPO', label: 'Goods Receipt PO', color: 'blue',
    headerColor: 'from-blue-700 to-blue-900',
    icon: <ArrowDownToLine size={20} />,
    desc: 'Catat penerimaan material berdasarkan Purchase Order aktif di SAP B1.',
    sapObject: 'PurchaseDeliveryNotes → OPDN/PDN1',
    baseRoute: '/inventory/grpo',
  },
  '/inventory/gr/new': {
    type: 'GR', label: 'Goods Receipt (Non-PO)', color: 'teal',
    headerColor: 'from-teal-700 to-teal-900',
    icon: <ArrowDownToLine size={20} />,
    desc: 'Masukkan barang ke gudang tanpa referensi PO — pembelian darurat, sampel, atau return.',
    sapObject: 'InventoryGenEntries → OIGN/IGN1',
    baseRoute: '/inventory/gr',
  },
  '/inventory/gi/new': {
    type: 'GI', label: 'Goods Issue', color: 'orange',
    headerColor: 'from-orange-700 to-orange-900',
    icon: <ArrowUpFromLine size={20} />,
    desc: 'Keluarkan material dari gudang. Qty divalidasi langsung terhadap stok SAP (OITW.OnHand).',
    sapObject: 'InventoryGenExits → OIGE/IGE1',
    baseRoute: '/inventory/gi',
  },
  '/inventory/transfer/new': {
    type: 'Transfer', label: 'Stock Transfer', color: 'purple',
    headerColor: 'from-purple-700 to-purple-900',
    icon: <ArrowLeftRight size={20} />,
    desc: 'Mutasi stok antar gudang. OUT di gudang asal dan IN di gudang tujuan dalam satu transaksi.',
    sapObject: 'StockTransfers → OWTR/WTR1',
    baseRoute: '/inventory/transfer',
  },
  '/inventory/sas/new': {
    type: 'SAS', label: 'Stock Adjustment (SAS)', color: 'rose',
    headerColor: 'from-rose-700 to-rose-900',
    icon: <BarChart3 size={20} />,
    desc: 'Sesuaikan stok berdasarkan hasil stock opname fisik atau koreksi sistem.',
    sapObject: 'InventoryPostings → OIPF',
    baseRoute: '/inventory/sas',
  },
};

const RING: Record<string, string> = {
  blue: 'focus:ring-blue-500', teal: 'focus:ring-teal-500',
  orange: 'focus:ring-orange-500', purple: 'focus:ring-purple-500', rose: 'focus:ring-rose-500',
};

function genDocNo(type: string) {
  return `${type}-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
}

/* ────────────────────────────────────── component ── */

export default function InventoryTransactionForm() {
  const location = useLocation();
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const config    = TYPE_MAP[location.pathname] ?? TYPE_MAP['/inventory/grpo/new'];
  const ring      = RING[config.color];

  const [materials, setMaterials] = useState<any[]>([]);

  /* GRPO state */
  const [poInput, setPoInput]     = useState('');
  const [poData, setPoData]       = useState<any | null>(null);
  const [poLoading, setPoLoading] = useState(false);
  const [poError, setPoError]     = useState('');
  const [grpoLines, setGrpoLines] = useState<any[]>([]);

  /* GI stock validation */
  const [stockValidating, setStockValidating] = useState(false);
  const [stockError, setStockError]           = useState('');
  const [availableStock, setAvailableStock]   = useState<number | null>(null);

  /* form values */
  const [form, setForm] = useState({
    materialId: '', qty: '', plant: 'PL01', location: '', locationTo: '',
    date: new Date().toISOString().split('T')[0],
    remarks: '', referenceDoc: '',
    costCenter: '', workOrder: '',
    adjustmentType: '+', reason: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => { mockApi.getMaterials().then(setMaterials); }, []);

  const dropdownLocations = useMemo(() =>
    Array.from(new Set(materials.map((m: any) => m.location))).filter(Boolean).sort() as string[],
    [materials]);
  const dropdownPlants = useMemo(() =>
    Array.from(new Set(materials.map((m: any) => m.plant))).filter(Boolean).sort() as string[],
    [materials]);

  const selectedMat = materials.find(m => m.id === form.materialId);
  const giBlocked   = config.type === 'GI' && !!stockError;

  /* ── helpers ── */
  const f = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const handleMaterialChange = async (id: string) => {
    const mat = materials.find(m => m.id === id);
    setForm(prev => ({ ...prev, materialId: id, location: mat?.location ?? '', plant: mat?.plant ?? 'PL01' }));
    setStockError(''); setAvailableStock(null);
    if (config.type === 'GI' && id && form.qty) {
      await checkStock(id, form.qty);
    }
  };

  const checkStock = async (materialId: string, qty: string) => {
    if (!materialId || !qty) return;
    setStockValidating(true); setStockError('');
    const result = await mockApi.getStockFromSAP(materialId);
    setStockValidating(false);
    if (!result) { setStockError('Gagal membaca stok dari SAP.'); return; }
    setAvailableStock(result.onHand);
    if (Number(qty) > result.onHand) {
      setStockError(`STOCKOUT: Qty diminta (${qty}) melebihi stok SAP OnHand (${result.onHand}). Transaksi diblokir.`);
    }
  };

  const handlePOLookup = async () => {
    if (!poInput.trim()) return;
    setPoLoading(true); setPoError(''); setPoData(null); setGrpoLines([]);
    const result = await mockApi.getPurchaseOrderByDocNum(poInput.trim());
    if (!result) {
      setPoError(`PO "${poInput}" tidak ditemukan di SAP. Coba: PO-2026-001, PO-2026-015, PO-2026-022, PO-2026-030`);
    } else {
      setPoData(result);
      setGrpoLines(result.lines.map((l: any) => ({ ...l, actualQty: '' })));
      f('location', result.lines[0]?.whsCode ?? '');
    }
    setPoLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (giBlocked) return;
    setSubmitting(true);

    let materialId = form.materialId;
    let qty        = Number(form.qty);

    if (config.type === 'GRPO') {
      const validLines = grpoLines.filter(l => l.actualQty && Number(l.actualQty) > 0);
      if (!validLines.length) {
        alert('Masukkan minimal satu qty aktual penerimaan.');
        setSubmitting(false); return;
      }
      materialId = validLines[0].materialId;
      qty        = Number(validLines[0].actualQty);
    }

    const trx = {
      id:              'TRX' + Date.now(),
      type:            config.type,
      documentNo:      genDocNo(config.type),
      materialId,
      qty,
      plant:           form.plant,
      location:        form.location,
      locationTo:      form.locationTo,
      date:            form.date,
      remarks:         form.remarks,
      poNumber:        config.type === 'GRPO' ? poData?.docNum ?? '' : '',
      vendor:          config.type === 'GRPO' ? poData?.vendor ?? '' : '',
      referenceDoc:    form.referenceDoc,
      costCenter:      form.costCenter,
      workOrder:       form.workOrder,
      adjustmentType:  form.adjustmentType,
      reason:          form.reason,
      status:          'Pending',
      createdBy:       user?.name ?? 'System',
      createdByUserId: user?.id ?? '1',
      createdAt:       new Date().toISOString(),
      sapObject:       config.sapObject,
    };

    await mockApi.createTransaction(trx);
    setSuccessMsg(`Dokumen ${trx.documentNo} berhasil disimpan ke staging dengan status PENDING.`);
    setSubmitting(false);
    // Kembali ke list setelah 1.5 detik
    setTimeout(() => navigate(config.baseRoute), 1500);
  };

  /* ── input class helper ── */
  const inputCls = (extra = '') =>
    `w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700
     rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 ${ring} focus:border-transparent
     transition-shadow ${extra}`;

  const labelCls = 'block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide';

  /* ══════════════════════════════════════════ RENDER ══ */
  return (
    <div className="space-y-6">

      {/* ── Back button + breadcrumb ── */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(config.baseRoute)}
          className="flex items-center gap-1.5 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors">
          <ArrowLeft size={16} /> Kembali ke Daftar {config.label}
        </button>
        <span className="text-gray-300 dark:text-gray-600">/</span>
        <span className="text-sm font-semibold text-gray-800 dark:text-white">Buat Baru</span>
      </div>

      {/* ── Page header card ── */}
      <div className={`bg-gradient-to-r ${config.headerColor} rounded-2xl p-6 text-white shadow-lg`}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center border border-white/20 shrink-0">
            {config.icon}
          </div>
          <div>
            <p className="text-white/60 text-xs font-semibold uppercase tracking-widest">Buat Dokumen Baru</p>
            <h1 className="text-2xl font-bold mt-0.5">{config.label}</h1>
            <p className="text-white/70 text-sm mt-1 max-w-xl">{config.desc}</p>
          </div>
        </div>

        {/* Flow indicator */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs">
          {['Submit Form', 'PENDING (Staging)', 'APPROVED', 'Commit ke SAP', 'POSTED'].map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-lg font-semibold border
                ${i === 0
                  ? 'bg-white text-gray-800 border-white'
                  : 'bg-white/10 text-white/70 border-white/20'}`}>
                {step}
              </span>
              {i < 4 && <ArrowRight size={11} className="text-white/30 shrink-0" />}
            </div>
          ))}
          <span className="ml-auto text-white/40 font-mono text-[10px]">SAP: {config.sapObject}</span>
        </div>
      </div>

      {/* ── Success banner ── */}
      {successMsg && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
          <CheckCircle size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">{successMsg}</p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">Mengalihkan ke daftar transaksi...</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ══════════════════ GRPO: PO Lookup ══════════════════════════════ */}
        {config.type === 'GRPO' && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-blue-50/50 dark:bg-blue-900/10">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">1</div>
                <h3 className="font-bold text-gray-900 dark:text-white text-sm">Tarik Referensi PO dari SAP</h3>
                <span className="ml-auto text-[10px] font-mono text-gray-400">Query: OPOR + POR1 (SAP Service Layer)</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 ml-8">Masukkan nomor Purchase Order aktif di SAP B1 untuk memuat data baris PO secara otomatis.</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Masukkan nomor PO, contoh: PO-2026-001"
                  value={poInput}
                  onChange={e => setPoInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handlePOLookup())}
                  className={inputCls('flex-1')}
                />
                <button
                  type="button"
                  onClick={handlePOLookup}
                  disabled={poLoading || !poInput.trim()}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold text-sm rounded-xl transition-colors shrink-0">
                  {poLoading ? <Loader2 size={15} className="animate-spin" /> : <FileSearch size={15} />}
                  {poLoading ? 'Querying SAP...' : 'Cari PO'}
                </button>
              </div>

              <p className="text-[11px] text-gray-400 flex items-center gap-1.5">
                <Info size={11} />
                PO tersedia untuk demo: <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">PO-2026-001</code>
                <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">PO-2026-015</code>
                <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">PO-2026-022</code>
                <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">PO-2026-030</code>
              </p>

              {poError && (
                <div className="flex items-start gap-2.5 p-3.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                  <AlertTriangle size={15} className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700 dark:text-red-400">{poError}</p>
                </div>
              )}

              {poData && (
                <div className="space-y-4">
                  {/* PO Summary */}
                  <div className="flex flex-wrap gap-4 p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-xl text-sm">
                    <div><span className="text-gray-500 text-xs">No. PO</span><p className="font-bold text-gray-900 dark:text-white font-mono">{poData.docNum}</p></div>
                    <div><span className="text-gray-500 text-xs">Vendor</span><p className="font-bold text-gray-900 dark:text-white">{poData.vendor}</p></div>
                    <div><span className="text-gray-500 text-xs">Tanggal PO</span><p className="font-bold text-gray-900 dark:text-white">{poData.docDate}</p></div>
                  </div>

                  {/* Step 2 - PO Lines */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">2</div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm">Input Qty Aktual Penerimaan</h4>
                      <span className="ml-auto text-[10px] font-mono text-gray-400">POR1 Lines</span>
                    </div>
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-800 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                          <tr>
                            <th className="px-4 py-3 text-left w-8">#</th>
                            <th className="px-4 py-3 text-left">Material</th>
                            <th className="px-4 py-3 text-left">Gudang</th>
                            <th className="px-4 py-3 text-right">Qty PO</th>
                            <th className="px-4 py-3 text-right">Sdh Diterima</th>
                            <th className="px-4 py-3 text-right">Qty Aktual *</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                          {grpoLines.map((line, i) => {
                            const remaining = line.orderedQty - line.receivedQty;
                            return (
                              <tr key={i} className="bg-white dark:bg-gray-900">
                                <td className="px-4 py-3.5 text-xs text-gray-400">{i + 1}</td>
                                <td className="px-4 py-3.5">
                                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{line.description}</p>
                                  <p className="font-mono text-xs text-gray-400 mt-0.5">{line.materialNo}</p>
                                </td>
                                <td className="px-4 py-3.5 text-xs text-gray-500">
                                  <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded font-medium">{line.whsCode}</span>
                                </td>
                                <td className="px-4 py-3.5 text-right font-mono text-sm text-gray-700 dark:text-gray-300">{line.orderedQty} {line.uom}</td>
                                <td className="px-4 py-3.5 text-right font-mono text-sm text-gray-500">{line.receivedQty} {line.uom}</td>
                                <td className="px-4 py-3.5 text-right">
                                  <input
                                    type="number"
                                    min="0"
                                    max={remaining}
                                    placeholder="0"
                                    value={line.actualQty}
                                    onChange={e => {
                                      const updated = [...grpoLines];
                                      updated[i] = { ...updated[i], actualQty: e.target.value };
                                      setGrpoLines(updated);
                                    }}
                                    className="w-28 px-3 py-2 text-right bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 text-sm"
                                  />
                                  <p className="text-[10px] text-gray-400 mt-0.5">Maks: {remaining}</p>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══════════════════ SECTION: Detail Transaksi ════════════════════ */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0
                bg-gradient-to-br ${config.headerColor}`}>
                {config.type === 'GRPO' ? '3' : '1'}
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white text-sm">Detail Dokumen</h3>
            </div>
            <p className="text-xs text-gray-400 mt-1 ml-8">Lengkapi informasi dokumen sebelum submit ke staging.</p>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* Material — for non-GRPO */}
              {config.type !== 'GRPO' && (
                <div className="md:col-span-2">
                  <label className={labelCls}>Material <span className="text-red-500">*</span></label>
                  <select
                    required
                    value={form.materialId}
                    onChange={e => handleMaterialChange(e.target.value)}
                    className={inputCls()}>
                    <option value="" disabled>Pilih material dari master data...</option>
                    {materials.map((m: any) => (
                      <option key={m.id} value={m.id}>
                        {m.materialNo} — {m.description}  (Stok SAP: {m.stock} {m.uom})
                      </option>
                    ))}
                  </select>
                  {selectedMat && (
                    <div className="mt-2 flex flex-wrap gap-4 text-xs px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl">
                      <span className="text-gray-500">Plant: <strong className="text-gray-800 dark:text-gray-200">{selectedMat.plant}</strong></span>
                      <span className="text-gray-500">Lokasi: <strong className="text-gray-800 dark:text-gray-200">{selectedMat.location}</strong></span>
                      <span className="text-gray-500">Stok SAP (OnHand):
                        <strong className={`ml-1 ${selectedMat.stock < selectedMat.minLevel ? 'text-red-600' : 'text-emerald-600'}`}>
                          {selectedMat.stock} {selectedMat.uom}
                        </strong>
                      </span>
                      <span className="text-gray-500">Min: <strong>{selectedMat.minLevel}</strong> / Max: <strong>{selectedMat.maxLevel}</strong></span>
                    </div>
                  )}
                </div>
              )}

              {/* Qty */}
              {config.type !== 'GRPO' && (
                <div>
                  <label className={labelCls}>
                    {config.type === 'SAS' ? 'Tipe & Qty Penyesuaian' : 'Qty'} <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    {config.type === 'SAS' && (
                      <select
                        value={form.adjustmentType}
                        onChange={e => f('adjustmentType', e.target.value)}
                        className="px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 w-28 shrink-0">
                        <option value="+">+ Tambah</option>
                        <option value="-">− Kurang</option>
                      </select>
                    )}
                    <div className="relative flex-1">
                      <input
                        type="number" required min="1"
                        placeholder="0"
                        value={form.qty}
                        onChange={e => {
                          f('qty', e.target.value);
                          if (config.type === 'GI') checkStock(form.materialId, e.target.value);
                        }}
                        className={inputCls(`${giBlocked ? 'border-red-400 dark:border-red-600 bg-red-50 dark:bg-red-900/10' : ''}`)}
                      />
                      {stockValidating && <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 animate-spin" />}
                    </div>
                  </div>

                  {/* GI: stock validation feedback */}
                  {config.type === 'GI' && availableStock !== null && !stockError && form.qty && (
                    <div className="mt-2 flex items-center gap-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck size={13} className="shrink-0" />
                      Stok SAP cukup — OnHand: <strong>{availableStock}</strong>, Diminta: <strong>{form.qty}</strong>
                    </div>
                  )}
                  {config.type === 'GI' && stockError && (
                    <div className="mt-2 flex items-start gap-2 px-3 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-700 dark:text-red-400">
                      <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                      <span>{stockError}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Tanggal */}
              <div>
                <label className={labelCls}>Tanggal Posting <span className="text-red-500">*</span></label>
                <input
                  type="date" required
                  value={form.date}
                  onChange={e => f('date', e.target.value)}
                  className={inputCls()}
                />
              </div>

              {/* Plant */}
              <div>
                <label className={labelCls}>Plant</label>
                <select value={form.plant} onChange={e => f('plant', e.target.value)} className={inputCls()}>
                  {dropdownPlants.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              {/* Location */}
              <div>
                <label className={labelCls}>
                  {config.type === 'Transfer' ? 'Gudang Pengirim (FromWhs)' : 'Storage Location'}
                </label>
                <select value={form.location} onChange={e => f('location', e.target.value)} className={inputCls()}>
                  <option value="">Pilih lokasi gudang...</option>
                  {dropdownLocations.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>

              {/* Transfer: ToWhs */}
              {config.type === 'Transfer' && (
                <div>
                  <label className={labelCls}>Gudang Penerima (ToWhs) <span className="text-red-500">*</span></label>
                  <select
                    required
                    value={form.locationTo}
                    onChange={e => f('locationTo', e.target.value)}
                    className={inputCls()}>
                    <option value="">Pilih gudang tujuan...</option>
                    {dropdownLocations.filter(l => l !== form.location).map(l => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* GR: Ref Doc */}
              {config.type === 'GR' && (
                <div>
                  <label className={labelCls}>Referensi Dokumen</label>
                  <input type="text" value={form.referenceDoc} onChange={e => f('referenceDoc', e.target.value)}
                    placeholder="REF-EM-XXX" className={inputCls()} />
                </div>
              )}

              {/* GRPO: No. Surat Jalan Vendor */}
              {config.type === 'GRPO' && (
                <div>
                  <label className={labelCls}>No. Surat Jalan Vendor</label>
                  <input type="text" value={form.referenceDoc} onChange={e => f('referenceDoc', e.target.value)}
                    placeholder="SJ-VENDOR-XXX" className={inputCls()} />
                </div>
              )}

              {/* GI: Cost Center + Work Order */}
              {config.type === 'GI' && (
                <>
                  <div>
                    <label className={labelCls}>Cost Center</label>
                    <input type="text" value={form.costCenter} onChange={e => f('costCenter', e.target.value)}
                      placeholder="CC-DEPT-XX" className={inputCls()} />
                  </div>
                  <div>
                    <label className={labelCls}>Work Order</label>
                    <input type="text" value={form.workOrder} onChange={e => f('workOrder', e.target.value)}
                      placeholder="WO-2026-XXX" className={inputCls()} />
                  </div>
                </>
              )}

              {/* SAS: Reason */}
              {config.type === 'SAS' && (
                <div className="md:col-span-2">
                  <label className={labelCls}>Alasan Penyesuaian <span className="text-red-500">*</span></label>
                  <input required type="text" value={form.reason} onChange={e => f('reason', e.target.value)}
                    placeholder="Contoh: Hasil stock opname — surplus ditemukan" className={inputCls()} />
                </div>
              )}

              {/* Remarks */}
              <div className="md:col-span-2">
                <label className={labelCls}>Keterangan / Catatan</label>
                <textarea
                  rows={3}
                  value={form.remarks}
                  onChange={e => f('remarks', e.target.value)}
                  placeholder="Catatan tambahan, kondisi barang, instruksi khusus..."
                  className={inputCls('resize-none')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════════ Submit Bar ════════════════════════════════════ */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0 mt-0.5">
              <Package size={15} className="text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">Dokumen akan disimpan ke EMCS Staging DB</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Status awal: <code className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-1.5 rounded">PENDING</code>.
                Atasan akan menerima notifikasi approval di <strong>Approval Inbox</strong>.
                Commit ke SAP B1 hanya terjadi setelah status <code className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-1.5 rounded">APPROVED</code>.
              </p>
            </div>
          </div>
          <div className="flex gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate(config.baseRoute)}
              className="px-5 py-2.5 text-sm font-semibold text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || giBlocked || (config.type === 'GRPO' && !poData)}
              className={`flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white rounded-xl
                bg-gradient-to-r ${config.headerColor} hover:opacity-90
                disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm`}>
              {submitting
                ? <><Loader2 size={15} className="animate-spin" /> Menyimpan...</>
                : <><Send size={15} /> Submit ke Staging (PENDING)</>
              }
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}
