import { useState, useEffect, useMemo } from 'react';
import { mockApi } from '../services/api';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Check, X, Clock, FileText, ChevronRight, Search } from 'lucide-react';


const APPROVAL_LEVELS = ['User', 'Supervisor', 'Manager', 'Dept Head'];

function getTimelineStep(status: string) {
  if (status === 'Pending') return 2; // Supervisor is active
  if (status === 'Approved_Supervisor') return 3; // Manager is active
  if (status === 'Approved_Manager') return 4; // Dept Head is active
  if (status === 'Approved_DeptHead') return 5; // Finished
  if (status === 'Rejected') return -1;
  return 1; // User/Submission step
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'Pending': return <span className="px-2.5 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full dark:bg-yellow-900/30 dark:text-yellow-400">Awaiting Supervisor</span>;
    case 'Approved_Supervisor': return <span className="px-2.5 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full dark:bg-blue-900/30 dark:text-blue-400">Awaiting Manager</span>;
    case 'Approved_Manager': return <span className="px-2.5 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full dark:bg-purple-900/30 dark:text-purple-400">Awaiting Dept Head</span>;
    case 'Approved_DeptHead': return <span className="px-2.5 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full dark:bg-green-900/30 dark:text-green-400">Fully Approved</span>;
    case 'Rejected': return <span className="px-2.5 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full dark:bg-red-900/30 dark:text-red-400">Rejected</span>;
    default: return <span className="px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">{status}</span>;
  }
}

export default function ApprovalInbox() {
  const [requests, setRequests] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') ?? 'inbox');

  useEffect(() => {
    setTab(searchParams.get('tab') ?? 'inbox');
  }, [searchParams]);
  const [selectedReq, setSelectedReq] = useState<any | null>(null);
  const [comment, setComment] = useState('');
  const [rejectComment, setRejectComment] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  // Pagination, Search & Sort States
  const [pendingPage, setPendingPage] = useState(1);
  const [pendingSearch, setPendingSearch] = useState('');
  const [pendingSort, setPendingSort] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);

  const [historyPage, setHistoryPage] = useState(1);
  const [historySearch, setHistorySearch] = useState('');
  const [historySort, setHistorySort] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);
  const rowsPerPage = 10;

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const [reqs, mats, usrs] = await Promise.all([
      mockApi.getRequests(),
      mockApi.getMaterials(),
      mockApi.getUsers()
    ]);
    setRequests(reqs);
    setMaterials(mats);
    setUsers(usrs);
  };

  const handleApprove = async (req: any) => {
    let newStatus = req.status;
    if (user?.role === 'Supervisor') newStatus = 'Approved_Supervisor';
    else if (user?.role === 'Manager') newStatus = 'Approved_Manager';
    else if (user?.role === 'Dept Head') newStatus = 'Approved_DeptHead';
    
    await mockApi.updateRequest(req.id, { status: newStatus, comment: comment || 'Approved.' });
    setSelectedReq(null); setComment('');
    fetchData();
  };

  const handleReject = async (req: any) => {
    if (!rejectComment.trim()) return alert('Rejection comment is required.');
    await mockApi.updateRequest(req.id, { status: 'Rejected', comment: rejectComment });
    setSelectedReq(null); setRejectComment(''); setShowRejectForm(false);
    fetchData();
  };

  const getMat = (id: string) => materials.find(m => m.id === id);
  const getUser = (id: string) => users.find(u => u.id === id);

  const getPendingForRole = () => requests.filter(req => {
    if (user?.role === 'Supervisor' && req.status === 'Pending') return true;
    if (user?.role === 'Manager' && req.status === 'Approved_Supervisor') return true;
    if (user?.role === 'Dept Head' && req.status === 'Approved_Manager') return true;
    return false;
  });

  const getHistory = () => {
    return requests.filter(req => user?.role === 'User' ? req.userId === user.id : true);
  };

  const pendingList = getPendingForRole();
  const historyListRaw = getHistory();

  // Process Pending List
  const processedPending = useMemo(() => {
    let result = pendingList.filter(req => {
      const mat = getMat(req.materialId);
      const reqUser = getUser(req.userId);
      const searchLower = pendingSearch.toLowerCase();
      return (
        req.id.toLowerCase().includes(searchLower) ||
        (mat?.description || '').toLowerCase().includes(searchLower) ||
        (reqUser?.name || '').toLowerCase().includes(searchLower)
      );
    });

    if (pendingSort) {
      result.sort((a, b) => {
        let aVal = a[pendingSort.key];
        let bVal = b[pendingSort.key];
        if (pendingSort.key === 'materialId') {
          aVal = getMat(a.materialId)?.description || '';
          bVal = getMat(b.materialId)?.description || '';
        } else if (pendingSort.key === 'userId') {
          aVal = getUser(a.userId)?.name || '';
          bVal = getUser(b.userId)?.name || '';
        }
        if (aVal < bVal) return pendingSort.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return pendingSort.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [pendingList, pendingSearch, pendingSort, materials, users]);

  const paginatedPending = processedPending.slice((pendingPage - 1) * rowsPerPage, pendingPage * rowsPerPage);
  const pendingTotalPages = Math.ceil(processedPending.length / rowsPerPage);

  // Process History List
  const processedHistory = useMemo(() => {
    let result = historyListRaw.filter(req => {
      const mat = getMat(req.materialId);
      const reqUser = getUser(req.userId);
      const searchLower = historySearch.toLowerCase();
      return (
        req.id.toLowerCase().includes(searchLower) ||
        (mat?.description || '').toLowerCase().includes(searchLower) ||
        (reqUser?.name || '').toLowerCase().includes(searchLower)
      );
    });

    if (historySort) {
      result.sort((a, b) => {
        let aVal = a[historySort.key];
        let bVal = b[historySort.key];
        if (historySort.key === 'materialId') {
          aVal = getMat(a.materialId)?.description || '';
          bVal = getMat(b.materialId)?.description || '';
        } else if (historySort.key === 'userId') {
          aVal = getUser(a.userId)?.name || '';
          bVal = getUser(b.userId)?.name || '';
        }
        if (aVal < bVal) return historySort.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return historySort.direction === 'asc' ? 1 : -1;
        return 0;
      });
    } else {
      result.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
    }
    return result;
  }, [historyListRaw, historySearch, historySort, materials, users]);

  const paginatedHistory = processedHistory.slice((historyPage - 1) * rowsPerPage, historyPage * rowsPerPage);
  const historyTotalPages = Math.ceil(processedHistory.length / rowsPerPage);

  const requestPendingSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (pendingSort && pendingSort.key === key && pendingSort.direction === 'asc') direction = 'desc';
    setPendingSort({ key, direction });
  };

  const requestHistorySort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (historySort && historySort.key === key && historySort.direction === 'asc') direction = 'desc';
    setHistorySort({ key, direction });
  };

  const tabs = [
    { id: 'inbox', label: `Action Required (${pendingList.length})`, icon: <Clock size={15} /> },
    { id: 'history', label: 'Approval History', icon: <FileText size={15} /> },
  ];

  return (
    <div className="space-y-5">
      {/* Tab Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-1 flex gap-1">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'}`}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* Action Required Tab */}
      {tab === 'inbox' && user?.role !== 'User' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex flex-col md:flex-row justify-between gap-4">
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">Pending Approvals</h2>
              <p className="text-sm text-gray-500 mt-0.5">Click a row to review details and approve/reject</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" placeholder="Search requests..." value={pendingSearch} onChange={e => {setPendingSearch(e.target.value); setPendingPage(1);}}
                className="pl-9 pr-4 py-2 w-full md:w-64 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-5 py-3 text-center w-10">#</th>
                  <th onClick={() => requestPendingSort('id')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Request ID {pendingSort?.key === 'id' ? (pendingSort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => requestPendingSort('userId')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Requester {pendingSort?.key === 'userId' ? (pendingSort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => requestPendingSort('materialId')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Material {pendingSort?.key === 'materialId' ? (pendingSort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => requestPendingSort('qty')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Qty {pendingSort?.key === 'qty' ? (pendingSort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => requestPendingSort('requestedAt')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Date {pendingSort?.key === 'requestedAt' ? (pendingSort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => requestPendingSort('status')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Status {pendingSort?.key === 'status' ? (pendingSort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {paginatedPending.map((req, idx) => {
                  const mat = getMat(req.materialId);
                  const reqUser = getUser(req.userId);
                  const rowNo = (pendingPage - 1) * rowsPerPage + idx + 1;
                  return (
                    <tr key={req.id} className="hover:bg-blue-50/40 dark:hover:bg-gray-700/30 transition-colors cursor-pointer" onClick={() => { setSelectedReq(req); setShowRejectForm(false); setComment(''); setRejectComment(''); }}>
                      <td className="px-5 py-3.5 text-xs text-gray-400 dark:text-gray-500 font-medium text-center">{rowNo}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-600 dark:text-gray-400">{req.id}</td>
                      <td className="px-5 py-3.5 font-medium text-gray-900 dark:text-white">{reqUser?.name}</td>
                      <td className="px-5 py-3.5">
                        <div className="text-xs font-medium text-gray-900 dark:text-white">{mat?.materialNo}</div>
                        <div className="text-xs text-gray-400 truncate max-w-[160px]">{mat?.description}</div>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-blue-600 dark:text-blue-400">{req.qty} <span className="text-xs font-normal text-gray-400">{mat?.uom}</span></td>
                      <td className="px-5 py-3.5 text-xs text-gray-400">{new Date(req.requestedAt).toLocaleDateString()}</td>
                      <td className="px-5 py-3.5">{getStatusBadge(req.status)}</td>
                      <td className="px-5 py-3.5 text-gray-400"><ChevronRight size={16} /></td>
                    </tr>
                  );
                })}
                {paginatedPending.length === 0 && (
                  <tr><td colSpan={8} className="px-5 py-10 text-center text-gray-400 text-sm">No pending requests found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {processedPending.length > 0 && (
            <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-700/30">
              <div className="text-xs text-gray-500">
                Showing <span className="font-semibold text-gray-900 dark:text-white">{(pendingPage - 1) * rowsPerPage + 1}</span> to <span className="font-semibold text-gray-900 dark:text-white">{Math.min(pendingPage * rowsPerPage, processedPending.length)}</span> of <span className="font-semibold text-gray-900 dark:text-white">{processedPending.length}</span> items
              </div>
              <div className="flex gap-2">
                <button disabled={pendingPage === 1} onClick={() => setPendingPage(p => p - 1)} className="px-3 py-1 text-xs font-medium bg-white border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300">Prev</button>
                <button disabled={pendingPage === pendingTotalPages} onClick={() => setPendingPage(p => p + 1)} className="px-3 py-1 text-xs font-medium bg-white border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300">Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'inbox' && user?.role === 'User' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-10 text-center shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-gray-500 text-sm">As a User, you do not have approval privileges. Switch to the <strong>Approval History</strong> tab to track your requests.</p>
        </div>
      )}

      {/* History Tab */}
      {tab === 'history' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex flex-col md:flex-row justify-between gap-4">
            <h2 className="font-bold text-gray-900 dark:text-white">Approval Audit Trail</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" placeholder="Search history..." value={historySearch} onChange={e => {setHistorySearch(e.target.value); setHistoryPage(1);}}
                className="pl-9 pr-4 py-2 w-full md:w-64 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-5 py-3 text-center w-10">#</th>
                  <th onClick={() => requestHistorySort('id')} className="px-5 py-3 cursor-pointer hover:text-blue-600">ID {historySort?.key === 'id' ? (historySort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => requestHistorySort('requestedAt')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Date {historySort?.key === 'requestedAt' ? (historySort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => requestHistorySort('userId')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Requester {historySort?.key === 'userId' ? (historySort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => requestHistorySort('materialId')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Material {historySort?.key === 'materialId' ? (historySort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => requestHistorySort('qty')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Qty {historySort?.key === 'qty' ? (historySort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => requestHistorySort('status')} className="px-5 py-3 cursor-pointer hover:text-blue-600">Status {historySort?.key === 'status' ? (historySort.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th className="px-5 py-3">Comment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {paginatedHistory.map((req, idx) => {
                  const mat = getMat(req.materialId);
                  const reqUser = getUser(req.userId);
                  const rowNo = (historyPage - 1) * rowsPerPage + idx + 1;
                  return (
                    <tr key={req.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                      <td className="px-5 py-3.5 text-xs text-gray-400 dark:text-gray-500 font-medium text-center">{rowNo}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{req.id}</td>
                      <td className="px-5 py-3.5 text-xs text-gray-400">{new Date(req.requestedAt).toLocaleString()}</td>
                      <td className="px-5 py-3.5 font-medium text-gray-900 dark:text-white">{reqUser?.name}</td>
                      <td className="px-5 py-3.5 text-xs text-gray-500">{mat?.materialNo}</td>
                      <td className="px-5 py-3.5">{req.qty}</td>
                      <td className="px-5 py-3.5">{getStatusBadge(req.status)}</td>
                      <td className="px-5 py-3.5 text-xs text-gray-400 italic max-w-[200px] truncate">{req.comment || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {processedHistory.length > 0 && (
            <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-700/30">
              <div className="text-xs text-gray-500">
                Showing <span className="font-semibold text-gray-900 dark:text-white">{(historyPage - 1) * rowsPerPage + 1}</span> to <span className="font-semibold text-gray-900 dark:text-white">{Math.min(historyPage * rowsPerPage, processedHistory.length)}</span> of <span className="font-semibold text-gray-900 dark:text-white">{processedHistory.length}</span> items
              </div>
              <div className="flex gap-2">
                <button disabled={historyPage === 1} onClick={() => setHistoryPage(p => p - 1)} className="px-3 py-1 text-xs font-medium bg-white border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300">Prev</button>
                <button disabled={historyPage === historyTotalPages} onClick={() => setHistoryPage(p => p + 1)} className="px-3 py-1 text-xs font-medium bg-white border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300">Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Approval Detail Modal — centered */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60" onClick={() => { setSelectedReq(null); setShowRejectForm(false); setComment(''); setRejectComment(''); }} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Request Detail</p>
                <h2 className="text-base font-bold text-gray-900 dark:text-white mt-0.5">{selectedReq.id}</h2>
              </div>
              <button onClick={() => { setSelectedReq(null); setShowRejectForm(false); setComment(''); setRejectComment(''); }}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6 space-y-5">
              {/* Material block */}
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">Material</p>
                <p className="font-bold text-gray-900 dark:text-white">{getMat(selectedReq.materialId)?.description}</p>
                <p className="font-mono text-xs text-gray-400 mt-0.5">{getMat(selectedReq.materialId)?.materialNo}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-600 dark:text-gray-400">
                  <span>Tipe: <strong className="text-indigo-600 dark:text-indigo-400">{selectedReq.type || 'Request'}</strong></span>
                  <span>Qty: <strong className="text-gray-900 dark:text-white">{selectedReq.qty} {getMat(selectedReq.materialId)?.uom}</strong></span>
                  <span>Plant: <strong className="text-gray-900 dark:text-white">{getMat(selectedReq.materialId)?.plant}</strong></span>
                </div>
              </div>

              {/* Requester */}
              <div>
                <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">Requester</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold text-sm shrink-0">
                    {getUser(selectedReq.userId)?.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{getUser(selectedReq.userId)?.name}</p>
                    <p className="text-xs text-gray-400">{getUser(selectedReq.userId)?.department} · {new Date(selectedReq.requestedAt).toLocaleString()}</p>
                  </div>
                </div>
                {selectedReq.justification && (
                  <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg text-xs text-gray-600 dark:text-gray-300 italic">
                    "{selectedReq.justification}"
                  </div>
                )}
              </div>

              {/* Approval Timeline */}
              <div>
                <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">Approval Timeline</p>
                <div className="flex items-center gap-1">
                  {APPROVAL_LEVELS.map((level, i) => {
                    const step = getTimelineStep(selectedReq.status);
                    const done = step > i + 1 || step === 5;
                    const active = step === i + 1;
                    return (
                      <div key={level} className="flex items-center flex-1">
                        <div className="flex flex-col items-center flex-1">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors
                            ${done ? 'bg-emerald-500 border-emerald-500 text-white' :
                              active ? 'bg-indigo-500 border-indigo-500 text-white' :
                              'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-400'}`}>
                            {done ? <Check size={12} /> : i + 1}
                          </div>
                          <p className="text-[10px] text-gray-400 mt-1 text-center">{level}</p>
                        </div>
                        {i < APPROVAL_LEVELS.length - 1 && (
                          <div className={`h-0.5 flex-1 -mt-5 ${done ? 'bg-emerald-400' : 'bg-gray-200 dark:bg-gray-700'}`} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Komentar (opsional)</label>
                  <textarea rows={2} value={comment} onChange={e => setComment(e.target.value)} placeholder="Tambahkan komentar..."
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white resize-none" />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleApprove(selectedReq)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors">
                    <Check size={15} /> Approve
                  </button>
                  <button onClick={() => setShowRejectForm(v => !v)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-colors">
                    <X size={15} /> Reject
                  </button>
                </div>
                {showRejectForm && (
                  <div className="p-4 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-xl space-y-2">
                    <label className="block text-xs font-semibold text-red-700 dark:text-red-400">Alasan Penolakan *</label>
                    <textarea rows={2} value={rejectComment} onChange={e => setRejectComment(e.target.value)} placeholder="Wajib diisi..."
                      className="w-full p-2.5 text-sm border border-red-200 dark:border-red-500/30 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none" />
                    <button onClick={() => handleReject(selectedReq)}
                      className="w-full py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors">
                      Konfirmasi Penolakan
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

