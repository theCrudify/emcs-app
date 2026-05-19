import { useState, useEffect, useMemo, useRef } from 'react';
import { mockApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Search, Download, FilterX, SlidersHorizontal, X, Box, Info,
  UploadCloud, RefreshCw, AlertTriangle, CheckCircle2, Database,
  Plus, Trash2, FileSpreadsheet, History, Edit2, Save, Lock,
  Sparkles, Check, FileText, Settings, Layers
} from 'lucide-react';

export default function MasterData() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'list' | 'upload' | 'fields' | 'history'>('list');
  const [materials, setMaterials] = useState<any[]>([]);
  const [customFields, setCustomFields] = useState<any[]>([]);
  const [changeLogs, setChangeLogs] = useState<any[]>([]);
  const [draftRequests, setDraftRequests] = useState<any[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<any | null>(null);

  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [filters, setFilters] = useState<Record<string, string>>({
    materialNo: '',
    description: '',
    plant: '',
    location: '',
    uom: '',
    batch: '',
    serial: '',
    minStock: '',
    maxStock: ''
  });

  // Dynamic values added for custom field searches
  const [customFieldFilters, setCustomFieldFilters] = useState<Record<string, string>>({});

  // SAP Integration Status simulation
  const [syncMode, setSyncMode] = useState<'realtime' | 'batch'>('realtime');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStep, setSyncStep] = useState(0);
  const [syncSteps, setSyncSteps] = useState<string[]>([]);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>('5 minutes ago');
  const [syncedCount, setSyncedCount] = useState<number>(0);
  const [syncHistory, setSyncHistory] = useState<any[]>([
    { timestamp: new Date(Date.now() - 300000).toLocaleString(), mode: 'Real-Time API', status: 'Success', items: 25 },
    { timestamp: new Date(Date.now() - 3600000 * 4).toLocaleString(), mode: 'Data Warehouse Sync', status: 'Success', items: 25 }
  ]);

  // Upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [uploadStatusMessage, setUploadStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Add Custom Field form state
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState('text');
  const [newFieldOptions, setNewFieldOptions] = useState('');
  const [newFieldDefault, setNewFieldDefault] = useState('');
  const [fieldError, setFieldError] = useState('');

  // Editing Material in Detail view
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});

  // Sorting & Pagination
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // Fetch initial data
  const fetchData = async () => {
    try {
      const [mats, fields, logs, drafts] = await Promise.all([
        mockApi.getMaterials(),
        mockApi.getCustomFieldConfigs(),
        mockApi.getMaterialChangeLogs(),
        mockApi.getDraftRequests()
      ]);
      setMaterials(mats);
      setCustomFields(fields);
      setChangeLogs(logs);
      setDraftRequests(drafts);
    } catch (e) {
      console.error("Error loading master data", e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update relative sync time display
  useEffect(() => {
    const timer = setInterval(() => {
      // Just a mock increment
      setLastSyncedTime(prev => {
        if (prev.includes('seconds')) {
          const secs = parseInt(prev) + 15;
          return `${secs} seconds ago`;
        }
        if (prev.includes('minute')) {
          const mins = parseInt(prev);
          return mins >= 10 ? '11 minutes ago' : `${mins + 1} minutes ago`;
        }
        return '1 minute ago';
      });
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Helper for SAP synchronization simulation
  const handleSyncSap = async () => {
    setIsSyncing(true);
    setSyncStep(0);
    setSyncSteps([
      'Establishing secure handshake with SAP Business One Service Layer...',
      'Validating read-only API access keys (Prevention Level 100%)...',
      'Retrieving OITM / OIBT Master Material Tables...',
      'Mapping custom property schemas to cache layers...',
      'Writing data updates to local storage cache...'
    ]);

    // Animate through sync steps
    for (let i = 0; i < 5; i++) {
      setSyncStep(i);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    try {
      const result = await mockApi.syncSapCache(syncMode);
      setSyncedCount(result.syncedCount);
      setLastSyncedTime('Just now');
      setSyncHistory(prev => [
        {
          timestamp: new Date().toLocaleString(),
          mode: syncMode === 'realtime' ? 'Real-Time API' : 'Data Warehouse Sync',
          status: 'Success',
          items: result.syncedCount
        },
        ...prev.slice(0, 4)
      ]);
      await fetchData();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Dynamic dropdown lists for filtering
  const dropdownValues = useMemo(() => {
    return {
      plants: Array.from(new Set(materials.map(m => m.plant))).filter(Boolean).sort(),
      locations: Array.from(new Set(materials.map(m => m.location))).filter(Boolean).sort(),
      uoms: Array.from(new Set(materials.map(m => m.uom))).filter(Boolean).sort()
    };
  }, [materials]);

  // Fuzzy matching and wildcard helper (* and %)
  const matchWildcardAndFuzzy = (str: string, pattern: string) => {
    const val = String(str || '').trim().toLowerCase();
    const pat = String(pattern || '').trim().toLowerCase();
    if (!pat) return true;

    // Wildcard Search logic
    if (pat.includes('*') || pat.includes('%')) {
      const regexPattern = pat
        .replace(/[.+^${}()|[\]\\]/g, '\\$&') // escape regex special chars
        .replace(/[*%]/g, '.*');
      const regex = new RegExp(`^${regexPattern}$`, 'i');
      return regex.test(val);
    }

    // Default: Fuzzy substring search
    return val.includes(pat);
  };

  // Filter materials based on search terms
  const filteredMaterials = useMemo(() => {
    let result = materials.filter(m => {
      // 1. Quick search fuzzy matching
      const matchesQuick = !searchTerm ? true : (
        m.materialNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.batch.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.serial.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.customValues && Object.values(m.customValues).some((cv: any) => 
          String(cv).toLowerCase().includes(searchTerm.toLowerCase())
        ))
      );

      // 2. Advanced Search specific inputs
      const matchesMatNo = matchWildcardAndFuzzy(m.materialNo, filters.materialNo);
      const matchesDesc = matchWildcardAndFuzzy(m.description, filters.description);
      const matchesPlant = !filters.plant ? true : m.plant === filters.plant;
      const matchesLocation = !filters.location ? true : m.location === filters.location;
      const matchesUom = !filters.uom ? true : m.uom === filters.uom;
      const matchesBatch = matchWildcardAndFuzzy(m.batch, filters.batch);
      const matchesSerial = matchWildcardAndFuzzy(m.serial, filters.serial);

      // Min-Max range matching
      const stockVal = Number(m.stock) || 0;
      const matchesMinStock = !filters.minStock ? true : stockVal >= Number(filters.minStock);
      const matchesMaxStock = !filters.maxStock ? true : stockVal <= Number(filters.maxStock);

      // Custom fields filter matching
      let matchesCustom = true;
      Object.keys(customFieldFilters).forEach(fieldName => {
        const filterVal = customFieldFilters[fieldName];
        if (filterVal) {
          const itemVal = m.customValues ? m.customValues[fieldName] : '';
          if (!matchWildcardAndFuzzy(itemVal, filterVal)) {
            matchesCustom = false;
          }
        }
      });

      return matchesQuick && matchesMatNo && matchesDesc && matchesPlant && 
             matchesLocation && matchesUom && matchesBatch && matchesSerial && 
             matchesMinStock && matchesMaxStock && matchesCustom;
    });

    // Apply Sorting
    if (sortConfig) {
      result.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        // Handle custom values sorting
        if (sortConfig.key.startsWith('cf_')) {
          const fieldName = sortConfig.key.replace('cf_', '');
          aValue = a.customValues ? a.customValues[fieldName] : '';
          bValue = b.customValues ? b.customValues[fieldName] : '';
        }

        if (aValue === undefined || aValue === null) aValue = '';
        if (bValue === undefined || bValue === null) bValue = '';

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }

        const aStr = String(aValue).toLowerCase();
        const bStr = String(bValue).toLowerCase();
        if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [materials, searchTerm, filters, customFieldFilters, sortConfig]);

  // Suggestions for autocomplete search
  const suggestions = useMemo(() => {
    if (!searchTerm) return [];
    return materials
      .filter(m => 
        m.materialNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .slice(0, 5);
  }, [materials, searchTerm]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredMaterials.length / rowsPerPage);
  const paginatedMaterials = filteredMaterials.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const requestSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIconClass = (key: string) => {
    if (!sortConfig || sortConfig.key !== key) return "text-gray-300 dark:text-gray-600";
    return "text-blue-600 dark:text-blue-400 font-bold";
  };

  // Reset pagination on search
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters, customFieldFilters]);

  // Details drawer interactions
  const handleOpenDetails = (material: any) => {
    setSelectedMaterial(material);
    setEditForm({ ...material, customValues: { ...(material.customValues || {}) } });
    setIsEditing(false);
  };

  const handleSaveMaterial = async () => {
    if (!selectedMaterial || !user) return;
    try {
      const updated = await mockApi.updateMaterial(
        selectedMaterial.id,
        {
          description: editForm.description,
          plant: editForm.plant,
          location: editForm.location,
          uom: editForm.uom,
          batch: editForm.batch,
          serial: editForm.serial,
          stock: Number(editForm.stock),
          minLevel: Number(editForm.minLevel),
          maxLevel: Number(editForm.maxLevel),
          customValues: editForm.customValues
        },
        user.name
      );
      
      // Update local state
      setMaterials(prev => prev.map(m => m.id === updated.id ? updated : m));
      setSelectedMaterial(updated);
      setIsEditing(false);
      fetchData(); // reload logs and materials
      
      alert("Material updated successfully. A local change log has been audited.");
    } catch (e) {
      console.error(e);
      alert("Failed to update material.");
    }
  };

  // Export to CSV Function
  const handleExportData = () => {
    const csvHeaders = [
      'Material No', 'Description', 'Plant', 'Location', 'UOM', 'Batch', 'Serial', 'Stock', 'Min Level', 'Max Level',
      ...customFields.map(cf => cf.fieldName)
    ];

    const csvRows = filteredMaterials.map(m => {
      const standardFields = [
        m.materialNo,
        `"${m.description.replace(/"/g, '""')}"`,
        m.plant,
        m.location,
        m.uom,
        m.batch,
        m.serial,
        m.stock,
        m.minLevel,
        m.maxLevel
      ];
      
      const customValuesRow = customFields.map(cf => {
        const val = m.customValues ? m.customValues[cf.fieldName] : '';
        return `"${String(val || '').replace(/"/g, '""')}"`;
      });

      return [...standardFields, ...customValuesRow].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [csvHeaders.join(','), ...csvRows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EMCS_Master_Data_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Download CSV Excel Template
  const handleDownloadTemplate = () => {
    const headers = [
      'materialNo', 'description', 'plant', 'location', 'uom', 'batch', 'serial', 'stock', 'minLevel', 'maxLevel',
      ...customFields.map(cf => `cf_${cf.fieldName}`)
    ];
    
    const sampleRow = [
      '100-200-999', 'Water Pump Motor 10HP', 'PL01', 'WH-A', 'PCS', 'B2026', 'SN-PUMP99', '12', '10', '50',
      ...customFields.map(cf => cf.defaultValue || '-')
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), sampleRow.join(',')].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "EMCS_Master_Data_Upload_Template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // File Upload parsing logic
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadFile(file);
      processUploadedFile(file);
    }
  };

  const processUploadedFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      parseCSVContent(text);
    };
    reader.readAsText(file);
  };

  const parseCSVContent = (text: string) => {
    try {
      const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
      if (lines.length === 0) {
        setUploadStatusMessage("Error: The file is empty.");
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
      const rows: any[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
        if (values.length < 10) continue; // skip incomplete rows

        const rowObj: any = {};
        headers.forEach((h, idx) => {
          rowObj[h] = values[idx];
        });

        // Validation logic
        const validations: { type: 'success' | 'warning' | 'error', message: string }[] = [];
        
        if (!rowObj.materialNo) {
          validations.push({ type: 'error', message: 'Missing material number.' });
        } else if (!/^[A-Za-z0-9-%*#_]+(-[A-Za-z0-9-%*#_]+)*$/.test(rowObj.materialNo)) {
          validations.push({ type: 'warning', message: 'Material No format is non-standard.' });
        }

        if (!rowObj.description) {
          validations.push({ type: 'error', message: 'Description cannot be blank.' });
        }

        const stockNum = Number(rowObj.stock);
        const minNum = Number(rowObj.minLevel);
        const maxNum = Number(rowObj.maxLevel);

        if (isNaN(stockNum)) {
          validations.push({ type: 'error', message: 'Stock must be a valid number.' });
        }
        if (isNaN(minNum) || isNaN(maxNum)) {
          validations.push({ type: 'error', message: 'Min/Max levels must be numbers.' });
        } else if (minNum > maxNum) {
          validations.push({ type: 'warning', message: 'Min Level is higher than Max Level.' });
        }

        // Map custom fields
        const customValues: Record<string, string> = {};
        customFields.forEach(cf => {
          const colName = `cf_${cf.fieldName}`;
          customValues[cf.fieldName] = rowObj[colName] || cf.defaultValue || '-';
        });

        rows.push({
          materialNo: rowObj.materialNo || '',
          description: rowObj.description || '',
          plant: rowObj.plant || 'PL01',
          location: rowObj.location || 'WH-A',
          uom: rowObj.uom || 'PCS',
          batch: rowObj.batch || '-',
          serial: rowObj.serial || '-',
          stock: isNaN(stockNum) ? 0 : stockNum,
          minLevel: isNaN(minNum) ? 0 : minNum,
          maxLevel: isNaN(maxNum) ? 0 : maxNum,
          customValues,
          validations,
          isValid: !validations.some(v => v.type === 'error')
        });
      }

      setParsedRows(rows);
      setUploadStatusMessage(`Successfully parsed ${rows.length} records. Please review the validation logs below.`);
    } catch (e) {
      console.error(e);
      setUploadStatusMessage("Failed to parse CSV. Make sure it is formatted correctly with commas.");
    }
  };

  // Simulated button for demo loading CSV if user doesn't want to create a real one
  const handleLoadDemoCSV = () => {
    const demoData = `materialNo,description,plant,location,uom,batch,serial,stock,minLevel,maxLevel,cf_Brand,cf_Criticality
100-200-999,Water Pump Motor 10HP,PL01,WH-A,PCS,B2026,SN-PUMP99,12,10,50,Grundfos,High
100-200-101,V-Belt Standard A-32,PL01,WH-B,PCS,-,-,-5,10,100,Bando,Low
200-100-888,Pressure Transmitter 4-20mA,PL02,WH-M,PCS,T2026,SN-TX888,8,5,2,Yokogawa,High
500-600-700,Industrial Gearbox Assembly,PL01,WH-G,UNIT,GB-01,SN-GB334,1,1,5,SEW Eurodrive,Medium`;

    parseCSVContent(demoData);
    setUploadStatusMessage("Loaded 4 demo rows containing layout structures. Check errors on Row 2 (negative stock) and Row 3 (Min Level > Max Level).");
  };

  // Submit parsed drafts to draft database
  const handleSubmitDrafts = async () => {
    const validRows = parsedRows.filter(r => r.isValid);
    if (validRows.length === 0) {
      alert("No valid rows to submit. Please correct errors and re-upload.");
      return;
    }

    try {
      const draftsToSubmit = validRows.map(r => ({
        materialNo: r.materialNo,
        description: r.description,
        plant: r.plant,
        location: r.location,
        uom: r.uom,
        batch: r.batch,
        serial: r.serial,
        stock: r.stock,
        minLevel: r.minLevel,
        maxLevel: r.maxLevel,
        customValues: r.customValues,
        uploadedBy: user?.name || 'Authorized User'
      }));

      await mockApi.createDraftRequests(draftsToSubmit);
      alert(`Successfully submitted ${validRows.length} items to Draft Requests database! Note: Direct updates to the SAP database are blocked.`);
      
      // Reset upload state
      setUploadFile(null);
      setParsedRows([]);
      setUploadStatusMessage(null);
      fetchData(); // reload drafts
    } catch (e) {
      console.error(e);
      alert("Failed to submit drafts.");
    }
  };

  const handleDeleteDraft = async (id: string) => {
    if (confirm("Are you sure you want to discard this draft?")) {
      await mockApi.deleteDraftRequest(id);
      fetchData();
    }
  };

  const handleClearDrafts = async () => {
    if (confirm("Are you sure you want to delete all drafts in draft requests?")) {
      await mockApi.clearDraftRequests();
      fetchData();
    }
  };

  // Custom Fields configuration actions
  const handleAddCustomField = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError('');
    if (!newFieldName.trim()) {
      setFieldError('Field Name is required.');
      return;
    }
    // format to clean alphanumeric field name
    const formattedName = newFieldName.trim().replace(/[^a-zA-Z0-9 ]/g, '');
    if (customFields.some(cf => cf.fieldName.toLowerCase() === formattedName.toLowerCase())) {
      setFieldError('A field with this name already exists.');
      return;
    }

    try {
      const options = newFieldType === 'select'
        ? newFieldOptions.split(',').map(o => o.trim()).filter(Boolean)
        : [];
      
      await mockApi.createCustomFieldConfig({
        fieldName: formattedName,
        fieldType: newFieldType,
        options,
        defaultValue: newFieldDefault || '-'
      });

      // Reset
      setNewFieldName('');
      setNewFieldType('text');
      setNewFieldOptions('');
      setNewFieldDefault('');
      fetchData();
      alert(`Custom field "${formattedName}" added and applied to all materials successfully.`);
    } catch (err) {
      console.error(err);
      setFieldError('Failed to save custom field.');
    }
  };

  const handleDeleteCustomField = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete custom field "${name}"? This will permanently erase this field value for all materials.`)) {
      await mockApi.deleteCustomFieldConfig(id);
      fetchData();
    }
  };

  return (
    <div className="space-y-5">

      {/* ── SAP Sync Banner ── */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Database size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-gray-900 dark:text-white">SAP Business One Integration</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 rounded-full border border-red-100 dark:border-red-900">
                  <Lock size={9} /> Read-Only
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">Cache synced {lastSyncedTime} · {materials.length} items mirrored</p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" checked={syncMode === 'realtime'} onChange={() => setSyncMode('realtime')} className="accent-blue-600" />
                <span className={syncMode === 'realtime' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}>Live API</span>
              </label>
              <span className="text-gray-300 dark:text-gray-600">|</span>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" checked={syncMode === 'batch'} onChange={() => setSyncMode('batch')} className="accent-blue-600" />
                <span className={syncMode === 'batch' ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''}>ETL Batch</span>
              </label>
            </div>
            <button onClick={handleSyncSap} disabled={isSyncing}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-xl shadow-sm transition-colors">
              <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
              {isSyncing ? 'Syncing...' : 'Sync SAP Cache'}
            </button>
          </div>
        </div>
        {isSyncing && (
          <div className="px-6 pb-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1.5">
              <span className="font-mono">{syncSteps[syncStep]}</span>
              <span className="text-blue-600 font-semibold">{syncStep + 1}/5</span>
            </div>
            <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${(syncStep + 1) * 20}%` }} />
            </div>
          </div>
        )}
        {!isSyncing && syncedCount > 0 && (
          <div className="px-6 pb-3 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
            <Check size={13} /> Synced {syncedCount} items · {syncHistory[0]?.timestamp}
          </div>
        )}
      </div>

      {/* ── Tabs ── */}
      <div className="flex bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-1.5 gap-1">
        {([
          { id: 'list' as const, label: 'Inventory Master', icon: <Layers size={14} />, badge: null as number | null },
          { id: 'upload' as const, label: 'Upload Template', icon: <UploadCloud size={14} />, badge: draftRequests.length > 0 ? draftRequests.length : null as number | null },
          { id: 'fields' as const, label: 'Custom Fields', icon: <Settings size={14} />, badge: null as number | null },
          { id: 'history' as const, label: 'Change Logs', icon: <History size={14} />, badge: null as number | null },
        ]).map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === t.id ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-800 dark:hover:text-white'}`}>
            {t.icon}
            {t.label}
            {t.badge && <span className="ml-1 bg-amber-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{t.badge}</span>}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════
          TAB 1 — Inventory Master List
      ════════════════════════════════════════ */}
      {activeTab === 'list' && (
        <div className="space-y-4">

          {/* Search & Filter Bar */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 space-y-3">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari Material No, Deskripsi, Batch, Serial..."
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={e => { setSearchTerm(e.target.value); setShowSuggestions(true); }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                />
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-30 overflow-hidden">
                    <div className="px-3 py-1.5 border-b border-gray-100 dark:border-gray-700 text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                      <Sparkles size={9} className="text-yellow-500" /> Autocomplete
                    </div>
                    {suggestions.map(s => (
                      <button key={s.id} onMouseDown={() => { setSearchTerm(s.description); handleOpenDetails(s); }}
                        className="w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between gap-3 transition-colors">
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{s.description}</p>
                          <p className="text-xs font-mono text-gray-400">{s.materialNo}</p>
                        </div>
                        <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-lg shrink-0">{s.plant} · {s.location}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={() => setShowAdvanced(!showAdvanced)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-all ${showAdvanced ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800' : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50'}`}>
                <SlidersHorizontal size={15} /> Filter
              </button>
              <button onClick={handleExportData}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors">
                <Download size={15} /> Export CSV
              </button>
            </div>

            {showAdvanced && (
              <div className="pt-3 border-t border-gray-100 dark:border-gray-700 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {[
                  { key: 'materialNo', label: 'Material No', placeholder: '100-200-*' },
                  { key: 'description', label: 'Description', placeholder: '*bearing*' },
                  { key: 'batch', label: 'Batch', placeholder: 'B20%' },
                  { key: 'serial', label: 'Serial', placeholder: 'SN-%' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{f.label}</label>
                    <input type="text" placeholder={f.placeholder} value={filters[f.key]}
                      onChange={e => setFilters({ ...filters, [f.key]: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Plant</label>
                  <select value={filters.plant} onChange={e => setFilters({ ...filters, plant: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                    <option value="">Semua Plant</option>
                    {dropdownValues.plants.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Location</label>
                  <select value={filters.location} onChange={e => setFilters({ ...filters, location: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                    <option value="">Semua Lokasi</option>
                    {dropdownValues.locations.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">UOM</label>
                  <select value={filters.uom} onChange={e => setFilters({ ...filters, uom: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                    <option value="">Semua UOM</option>
                    {dropdownValues.uoms.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Min Stok</label>
                    <input type="number" placeholder="0" value={filters.minStock} onChange={e => setFilters({ ...filters, minStock: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Max Stok</label>
                    <input type="number" placeholder="9999" value={filters.maxStock} onChange={e => setFilters({ ...filters, maxStock: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
                {customFields.map(cf => (
                  <div key={cf.id}>
                    <label className="block text-xs font-semibold text-blue-500 dark:text-blue-400 mb-1">{cf.fieldName}</label>
                    {cf.fieldType === 'select' ? (
                      <select value={customFieldFilters[cf.fieldName] || ''} onChange={e => setCustomFieldFilters({ ...customFieldFilters, [cf.fieldName]: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                        <option value="">Semua</option>
                        {cf.options?.map((o: string) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input type="text" placeholder={`Filter ${cf.fieldName}...`} value={customFieldFilters[cf.fieldName] || ''} onChange={e => setCustomFieldFilters({ ...customFieldFilters, [cf.fieldName]: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
                    )}
                  </div>
                ))}
                <div className="flex items-end">
                  <button onClick={() => { setFilters({ materialNo: '', description: '', plant: '', location: '', uom: '', batch: '', serial: '', minStock: '', maxStock: '' }); setCustomFieldFilters({}); setSearchTerm(''); }}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors">
                    <FilterX size={14} /> Reset Filter
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
              <span>Menampilkan <strong className="text-gray-700 dark:text-gray-300">{filteredMaterials.length}</strong> dari <strong className="text-gray-700 dark:text-gray-300">{materials.length}</strong> material</span>
              <span className="text-[10px]">Gunakan <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">%</code> atau <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">*</code> untuk wildcard</span>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                    {[
                      { key: null, label: '#' },
                      { key: 'materialNo', label: 'Material No' },
                      { key: 'description', label: 'Deskripsi' },
                      { key: 'plant', label: 'Plant / Lokasi' },
                      { key: 'stock', label: 'Stok' },
                      { key: null, label: 'Min / Max' },
                    ].map(col => (
                      <th key={col.label} className={`px-5 py-3.5 text-left ${col.key ? 'cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 select-none' : ''}`}
                        onClick={() => col.key && requestSort(col.key)}>
                        <span className="flex items-center gap-1">
                          {col.label}
                          {col.key && <span className={`text-xs ${getSortIconClass(col.key)}`}>↕</span>}
                        </span>
                      </th>
                    ))}
                    {customFields.map(cf => (
                      <th key={cf.id} onClick={() => requestSort(`cf_${cf.fieldName}`)}
                        className="px-5 py-3.5 text-left text-blue-500 dark:text-blue-400 cursor-pointer select-none">
                        <span className="flex items-center gap-1">{cf.fieldName} <span className={`text-xs ${getSortIconClass(`cf_${cf.fieldName}`)}`}>↕</span></span>
                      </th>
                    ))}
                    <th className="px-5 py-3.5 text-right">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                  {paginatedMaterials.map((item, idx) => {
                    const belowMin = item.stock < item.minLevel;
                    const pct = Math.min(Math.round((item.stock / item.maxLevel) * 100), 100);
                    const rowNo = (currentPage - 1) * rowsPerPage + idx + 1;
                    return (
                      <tr key={item.id} onClick={() => handleOpenDetails(item)}
                        className="hover:bg-blue-50/30 dark:hover:bg-gray-700/30 cursor-pointer transition-colors group">
                        <td className="px-5 py-3.5 text-xs text-gray-400 dark:text-gray-500 font-medium w-10 text-center">{rowNo}</td>
                        <td className="px-5 py-3.5">
                          <span className="font-mono text-xs font-bold text-gray-800 dark:text-gray-200">{item.materialNo}</span>
                        </td>
                        <td className="px-5 py-3.5 font-medium text-gray-900 dark:text-white max-w-[200px]">
                          <div className="truncate">{item.description}</div>
                          {item.batch !== '-' && <div className="text-xs text-gray-400 font-mono mt-0.5">Batch: {item.batch}</div>}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-lg">
                            {item.plant} · {item.location}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className={`font-bold text-sm ${belowMin ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'} flex items-center gap-1`}>
                            {belowMin && <AlertTriangle size={12} className="shrink-0" />}
                            {item.stock} <span className="text-xs font-normal text-gray-400 ml-0.5">{item.uom}</span>
                          </div>
                          <div className="w-20 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full mt-1.5 overflow-hidden">
                            <div className={`h-full rounded-full ${belowMin ? 'bg-red-500' : pct < 50 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-mono text-gray-500 dark:text-gray-400">{item.minLevel} / {item.maxLevel}</td>
                        {customFields.map(cf => (
                          <td key={cf.id} className="px-5 py-3.5 text-xs text-gray-600 dark:text-gray-400">
                            {item.customValues?.[cf.fieldName] || '—'}
                          </td>
                        ))}
                        <td className="px-5 py-3.5 text-right">
                          <button onClick={e => { e.stopPropagation(); handleOpenDetails(item); }}
                            className="opacity-0 group-hover:opacity-100 text-xs font-semibold text-blue-600 dark:text-blue-400 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900 rounded-lg hover:bg-blue-100 transition-all">
                            Detail
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredMaterials.length === 0 && (
                    <tr><td colSpan={7 + customFields.length} className="px-5 py-16 text-center">
                      <Box size={32} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Tidak ada material yang cocok</p>
                      <p className="text-xs text-gray-400 mt-1">Coba reset filter atau sync dari SAP</p>
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="px-5 py-3.5 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/50">
                <span className="text-xs text-gray-500">
                  {(currentPage - 1) * rowsPerPage + 1}–{Math.min(currentPage * rowsPerPage, filteredMaterials.length)} dari {filteredMaterials.length}
                </span>
                <div className="flex gap-1.5">
                  <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}
                    className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors">Prev</button>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
                    <button key={i} onClick={() => setCurrentPage(i + 1)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${currentPage === i + 1 ? 'bg-blue-600 text-white shadow-sm' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50'}`}>
                      {i + 1}
                    </button>
                  ))}
                  <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}
                    className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors">Next</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════
          TAB 2 — Upload Template
      ════════════════════════════════════════ */}
      {activeTab === 'upload' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 space-y-5">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 text-base">
                  <FileSpreadsheet size={16} className="text-blue-600" /> Mass Material Upload Request
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">Upload data material via template CSV. Tidak ada perubahan langsung ke SAP — semua baris diproses sebagai draft request untuk diaudit.</p>
              </div>
              <div className="flex gap-3">
                <button onClick={handleDownloadTemplate}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                  <Download size={15} /> Download Template
                </button>
                <button onClick={handleLoadDemoCSV}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors">
                  <Sparkles size={15} /> Load Demo Data
                </button>
              </div>
              <div onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-8 text-center hover:border-blue-400 dark:hover:border-blue-600 cursor-pointer transition-colors group bg-gray-50/50 dark:bg-gray-700/20">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".csv,.txt" className="hidden" />
                <UploadCloud size={36} className="mx-auto text-gray-300 dark:text-gray-600 group-hover:text-blue-500 transition-colors mb-3" />
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">{uploadFile ? uploadFile.name : 'Klik atau drag & drop file CSV'}</p>
                <p className="text-xs text-gray-400 mt-1">Format: CSV dengan kolom sesuai template</p>
              </div>
              {uploadStatusMessage && (
                <div className="flex items-start gap-2.5 p-3.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900 rounded-xl text-xs text-blue-700 dark:text-blue-300">
                  <Info size={14} className="shrink-0 mt-0.5" /> {uploadStatusMessage}
                </div>
              )}
            </div>

            {/* Validation Grid */}
            {parsedRows.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white">Validation Result — {parsedRows.length} rows</h4>
                    <p className="text-xs text-gray-400 mt-0.5">{parsedRows.filter(r => r.isValid).length} valid · {parsedRows.filter(r => !r.isValid).length} error</p>
                  </div>
                  <button onClick={handleSubmitDrafts}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors">
                    <CheckCircle2 size={14} /> Submit Draft Requests
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                      <tr>
                        <th className="px-4 py-3">#</th>
                        <th className="px-4 py-3">Material No</th>
                        <th className="px-4 py-3">Deskripsi</th>
                        <th className="px-4 py-3">Plant/Loc</th>
                        <th className="px-4 py-3">Stok</th>
                        <th className="px-4 py-3">Min/Max</th>
                        {customFields.map(cf => <th key={cf.id} className="px-4 py-3 text-blue-500">{cf.fieldName}</th>)}
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                      {parsedRows.map((r, idx) => (
                        <tr key={idx} className={r.isValid ? '' : 'bg-red-50/40 dark:bg-red-900/10'}>
                          <td className="px-4 py-3 text-xs text-gray-400 font-semibold">{idx + 1}</td>
                          <td className="px-4 py-3 font-mono text-xs font-bold text-gray-800 dark:text-gray-200">{r.materialNo || <span className="text-red-500">KOSONG</span>}</td>
                          <td className="px-4 py-3 text-xs font-medium text-gray-700 dark:text-gray-300 max-w-[160px] truncate">{r.description}</td>
                          <td className="px-4 py-3 text-xs text-gray-500">{r.plant} · {r.location}</td>
                          <td className="px-4 py-3 text-xs">{r.stock} <span className="text-gray-400">({r.uom})</span></td>
                          <td className="px-4 py-3 font-mono text-xs text-gray-500">{r.minLevel}–{r.maxLevel}</td>
                          {customFields.map(cf => <td key={cf.id} className="px-4 py-3 text-xs text-gray-500">{r.customValues[cf.fieldName] || '—'}</td>)}
                          <td className="px-4 py-3">
                            {r.validations.length === 0 ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                                <CheckCircle2 size={10} /> Valid
                              </span>
                            ) : (
                              <div className="space-y-1">
                                {r.validations.map((v: any, vi: number) => (
                                  <span key={vi} className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${v.type === 'error' ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'}`}>
                                    {v.type === 'error' ? <X size={9} /> : <AlertTriangle size={9} />} {v.message}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Draft List */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Database size={14} className="text-amber-500" /> Draft Material Requests
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">{draftRequests.length} pending request — belum dikirim ke SAP</p>
                </div>
                {draftRequests.length > 0 && (
                  <button onClick={handleClearDrafts}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900 rounded-lg hover:bg-red-100 transition-colors">
                    <Trash2 size={12} /> Hapus Semua
                  </button>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                    <tr>
                      <th className="px-5 py-3 w-10 text-center">#</th>
                      <th className="px-5 py-3">Material No</th>
                      <th className="px-5 py-3">Deskripsi</th>
                      <th className="px-5 py-3">Plant/Loc</th>
                      <th className="px-5 py-3">Min/Max</th>
                      <th className="px-5 py-3">Diupload Oleh</th>
                      <th className="px-5 py-3">Waktu</th>
                      <th className="px-5 py-3 text-right"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                    {draftRequests.map((d, idx) => (
                      <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                        <td className="px-5 py-3 text-xs text-gray-400 dark:text-gray-500 font-medium text-center">{idx + 1}</td>
                        <td className="px-5 py-3 font-mono text-xs font-bold text-amber-600 dark:text-amber-400">{d.materialNo}</td>
                        <td className="px-5 py-3 text-sm font-medium text-gray-800 dark:text-white">{d.description}</td>
                        <td className="px-5 py-3 text-xs text-gray-500">{d.plant} · {d.location}</td>
                        <td className="px-5 py-3 font-mono text-xs text-gray-500">{d.minLevel}–{d.maxLevel}</td>
                        <td className="px-5 py-3 text-xs text-gray-500">{d.uploadedBy}</td>
                        <td className="px-5 py-3 text-xs text-gray-400">{new Date(d.uploadedAt).toLocaleString()}</td>
                        <td className="px-5 py-3 text-right">
                          <button onClick={() => handleDeleteDraft(d.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {draftRequests.length === 0 && (
                      <tr><td colSpan={8} className="px-5 py-10 text-center text-xs text-gray-400">
                        <FileText size={24} className="mx-auto text-gray-200 dark:text-gray-700 mb-2" />
                        Tidak ada draft request. Upload CSV untuk membuat request.
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Side notice */}
          <div className="space-y-4">
            <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/40 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-amber-700 dark:text-amber-400">
                <AlertTriangle size={18} className="shrink-0" />
                <h4 className="font-bold text-sm">SAP Upload Regulations</h4>
              </div>
              <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">Upload template hanya bersifat <strong>Request Only</strong>. Tidak ada penulisan langsung ke database SAP.</p>
              <ul className="text-xs text-amber-600 dark:text-amber-400 space-y-1.5">
                <li className="flex items-start gap-1.5"><Check size={10} className="mt-0.5 shrink-0" /> File di-parse client-side untuk validasi field</li>
                <li className="flex items-start gap-1.5"><Check size={10} className="mt-0.5 shrink-0" /> Data disimpan sebagai draft — harus disetujui supervisor</li>
                <li className="flex items-start gap-1.5"><Check size={10} className="mt-0.5 shrink-0" /> SAP write-lock aktif: 100% read-only</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════
          TAB 3 — Custom Fields
      ════════════════════════════════════════ */}
      {activeTab === 'fields' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 space-y-4">
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Plus size={16} className="text-blue-600" /> Tambah Custom Field
              </h3>
              <p className="text-xs text-gray-400 mt-1">Field kustom akan muncul di tabel, filter, dan template CSV.</p>
            </div>
            <form onSubmit={handleAddCustomField} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Nama Field</label>
                <input type="text" placeholder="Contoh: Brand, Weight, Region" value={newFieldName} onChange={e => setNewFieldName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Tipe Data</label>
                <select value={newFieldType} onChange={e => setNewFieldType(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                  <option value="text">Free Text</option>
                  <option value="select">Dropdown</option>
                </select>
              </div>
              {newFieldType === 'select' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Pilihan (pisahkan koma)</label>
                  <input type="text" placeholder="High, Medium, Low" value={newFieldOptions} onChange={e => setNewFieldOptions(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Nilai Default</label>
                <input type="text" placeholder="Contoh: - atau N/A" value={newFieldDefault} onChange={e => setNewFieldDefault(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
              </div>
              {fieldError && <p className="text-xs text-red-600 font-semibold">{fieldError}</p>}
              <button type="submit" className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors">
                Simpan Custom Field
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Settings size={15} className="text-blue-600" /> Custom Fields Aktif
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">Field ini diterapkan ke semua material secara otomatis.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                  <tr>
                    <th className="px-5 py-3 w-10 text-center">#</th>
                    <th className="px-5 py-3">Nama Field</th>
                    <th className="px-5 py-3">Tipe</th>
                    <th className="px-5 py-3">Pilihan Dropdown</th>
                    <th className="px-5 py-3">Default</th>
                    <th className="px-5 py-3 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                  {customFields.map((cf, idx) => (
                    <tr key={cf.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td className="px-5 py-3 text-xs text-gray-400 dark:text-gray-500 font-medium text-center">{idx + 1}</td>
                      <td className="px-5 py-3 font-semibold text-gray-900 dark:text-white text-sm">{cf.fieldName}</td>
                      <td className="px-5 py-3">
                        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded-full">{cf.fieldType}</span>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-500 max-w-[200px] truncate">
                        {cf.fieldType === 'select' ? cf.options?.join(', ') : <span className="italic text-gray-300 dark:text-gray-600">N/A</span>}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-gray-500">{cf.defaultValue || '—'}</td>
                      <td className="px-5 py-3 text-right">
                        <button onClick={() => handleDeleteCustomField(cf.id, cf.fieldName)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {customFields.length === 0 && (
                    <tr><td colSpan={6} className="px-5 py-12 text-center text-xs text-gray-400">
                      Belum ada custom field. Tambahkan di panel kiri.
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════
          TAB 4 — Change Logs
      ════════════════════════════════════════ */}
      {activeTab === 'history' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700">
            <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <History size={15} className="text-blue-600" /> Master Material Change Logs
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Rekam jejak semua perubahan field material untuk keperluan audit.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                <tr>
                  <th className="px-5 py-3 w-10 text-center">#</th>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Material No</th>
                  <th className="px-5 py-3">Field</th>
                  <th className="px-5 py-3">Nilai Lama</th>
                  <th className="px-5 py-3">Nilai Baru</th>
                  <th className="px-5 py-3">Diubah Oleh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                {changeLogs.map((log, idx) => (
                  <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                    <td className="px-5 py-3.5 text-xs text-gray-400 dark:text-gray-500 font-medium text-center">{idx + 1}</td>
                    <td className="px-5 py-3.5 text-xs font-mono text-gray-400 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-blue-600 dark:text-blue-400">{log.materialNo}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-gray-700 dark:text-gray-300">{log.fieldName}</td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs font-mono text-red-600 dark:text-red-400 line-through">{log.oldValue || '—'}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">{log.newValue || '—'}</span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-600 dark:text-gray-300">{log.updatedBy}</td>
                  </tr>
                ))}
                {changeLogs.length === 0 && (
                  <tr><td colSpan={7} className="px-5 py-12 text-center text-xs text-gray-400">Tidak ada log perubahan.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════ MATERIAL DETAIL MODAL (centered) ════ */}
      {selectedMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60" onClick={() => { setSelectedMaterial(null); setIsEditing(false); }} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">

            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Material Detail</p>
                <h2 className="text-base font-bold text-gray-900 dark:text-white mt-0.5">{selectedMaterial.description}</h2>
                <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mt-0.5">{selectedMaterial.materialNo}</p>
              </div>
              <div className="flex items-center gap-2">
                {user?.role === 'Admin' && !isEditing && (
                  <button onClick={() => setIsEditing(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors">
                    <Edit2 size={12} /> Edit
                  </button>
                )}
                {isEditing && (
                  <>
                    <button onClick={() => setIsEditing(false)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                      Batal
                    </button>
                    <button onClick={handleSaveMaterial}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors">
                      <Save size={12} /> Simpan
                    </button>
                  </>
                )}
                <button onClick={() => { setSelectedMaterial(null); setIsEditing(false); }}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Modal Body — scrollable */}
            <div className="overflow-y-auto flex-1 p-6 space-y-5">

              {/* Low stock alert */}
              {selectedMaterial.stock < selectedMaterial.minLevel && !isEditing && (
                <div className="flex items-start gap-3 p-3.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl">
                  <AlertTriangle size={15} className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-red-700 dark:text-red-400">Stok Di Bawah Safety Level</p>
                    <p className="text-xs text-red-600 dark:text-red-300 mt-0.5 leading-relaxed">Stok sudah melewati batas minimum. Cek modul MRP untuk rekomendasi reorder.</p>
                  </div>
                </div>
              )}

              {/* Stock & Min/Max */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                  <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">Stok Saat Ini</p>
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <input type="number" value={editForm.stock} onChange={e => setEditForm({ ...editForm, stock: e.target.value })}
                        className="w-20 px-2.5 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm font-bold text-gray-900 dark:text-white" />
                      <span className="text-xs text-gray-400">{editForm.uom}</span>
                    </div>
                  ) : (
                    <p className={`text-2xl font-black ${selectedMaterial.stock < selectedMaterial.minLevel ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                      {selectedMaterial.stock}
                      <span className="text-sm font-normal text-gray-400 ml-1">{selectedMaterial.uom}</span>
                    </p>
                  )}
                </div>
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                  <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">Level Min / Max</p>
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <input type="number" value={editForm.minLevel} onChange={e => setEditForm({ ...editForm, minLevel: e.target.value })}
                        className="w-16 px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white" placeholder="Min" />
                      <span className="text-gray-400 text-xs">/</span>
                      <input type="number" value={editForm.maxLevel} onChange={e => setEditForm({ ...editForm, maxLevel: e.target.value })}
                        className="w-16 px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white" placeholder="Max" />
                    </div>
                  ) : (
                    <p className="text-xl font-bold text-gray-900 dark:text-white">
                      {selectedMaterial.minLevel}
                      <span className="text-xs font-normal text-gray-400 mx-1">min /</span>
                      {selectedMaterial.maxLevel}
                      <span className="text-xs font-normal text-gray-400 ml-1">max</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Logistics fields */}
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Data Logistik</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { label: 'Plant', key: 'plant' },
                    { label: 'Lokasi', key: 'location' },
                    { label: 'UOM', key: 'uom' },
                    { label: 'Batch', key: 'batch' },
                    { label: 'Serial No', key: 'serial' },
                  ].map(f => (
                    <div key={f.key} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                      <dt className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{f.label}</dt>
                      <dd className="mt-1">
                        {isEditing ? (
                          <input type="text" value={editForm[f.key] || ''}
                            onChange={e => setEditForm({ ...editForm, [f.key]: e.target.value })}
                            className="w-full px-2 py-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded text-sm font-semibold text-gray-900 dark:text-white" />
                        ) : (
                          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{selectedMaterial[f.key] || '—'}</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom Fields */}
              {customFields.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-3">Custom Fields</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {customFields.map(cf => (
                      <div key={cf.id} className="p-3 rounded-lg bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-100 dark:border-indigo-500/20">
                        <dt className="text-[10px] font-semibold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider">{cf.fieldName}</dt>
                        <dd className="mt-1">
                          {isEditing ? (
                            cf.fieldType === 'select' ? (
                              <select value={editForm.customValues?.[cf.fieldName] || ''}
                                onChange={e => setEditForm({ ...editForm, customValues: { ...editForm.customValues, [cf.fieldName]: e.target.value } })}
                                className="w-full px-2 py-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded text-sm font-semibold text-gray-900 dark:text-white">
                                {cf.options?.map((o: string) => <option key={o} value={o}>{o}</option>)}
                              </select>
                            ) : (
                              <input type="text" value={editForm.customValues?.[cf.fieldName] || ''}
                                onChange={e => setEditForm({ ...editForm, customValues: { ...editForm.customValues, [cf.fieldName]: e.target.value } })}
                                className="w-full px-2 py-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded text-sm font-semibold text-gray-900 dark:text-white" />
                            )
                          ) : (
                            <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{selectedMaterial.customValues?.[cf.fieldName] || '—'}</span>
                          )}
                        </dd>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
