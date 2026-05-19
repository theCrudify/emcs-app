const INITIAL_DATA = {
  "users": [
    { "id": "1", "name": "Budi Santoso", "role": "User", "email": "user@emcs.local", "password": "password123", "department": "Maintenance", "status": "Active" },
    { "id": "2", "name": "Agus Pratama", "role": "Supervisor", "email": "spv@emcs.local", "password": "password123", "department": "Maintenance", "status": "Active" },
    { "id": "3", "name": "Rina Wijaya", "role": "Dept Head", "email": "head@emcs.local", "password": "password123", "department": "Maintenance", "status": "Active" },
    { "id": "4", "name": "Dewi Lestari", "role": "User", "email": "dewi@emcs.local", "password": "password123", "department": "Warehouse", "status": "Active" },
    { "id": "5", "name": "Eko Purnomo", "role": "Supervisor", "email": "eko@emcs.local", "password": "password123", "department": "Warehouse", "status": "Active" },
    { "id": "6", "name": "Sari Indah", "role": "User", "email": "sari@emcs.local", "password": "password123", "department": "Production", "status": "Inactive" },
    { "id": "7", "name": "Hendra Wijaya", "role": "Manager", "email": "hendra@emcs.local", "password": "password123", "department": "Procurement", "status": "Active" },
    { "id": "8", "name": "Lusi Aprilia", "role": "User", "email": "lusi@emcs.local", "password": "password123", "department": "Quality", "status": "Active" },
    { "id": "9", "name": "Taufik Hidayat", "role": "Supervisor", "email": "taufik@emcs.local", "password": "password123", "department": "Production", "status": "Active" },
    { "id": "10", "name": "Admin EMCS", "role": "Admin", "email": "admin@emcs.local", "password": "password123", "department": "IT", "status": "Active" }
  ],
  // Field standar sesuai SAP Material Master:
  // Material No, Description, Plant, Location, UOM, Batch, Serial, Min Level, Max Level, Stock
  // customValues dimulai kosong {} — field tambahan didefinisikan Admin via Custom Field Add-ons
  "materials": [
    { "id": "M001", "materialNo": "100-200-300", "description": "Bearing SKF 6204",          "plant": "PL01", "location": "WH-A", "uom": "PCS",   "batch": "B2023",  "serial": "-",        "stock": 15,   "minLevel": 20,  "maxLevel": 100,  "customValues": {} },
    { "id": "M002", "materialNo": "100-200-301", "description": "V-Belt B-42",               "plant": "PL01", "location": "WH-B", "uom": "PCS",   "batch": "B2023",  "serial": "-",        "stock": 50,   "minLevel": 10,  "maxLevel": 100,  "customValues": {} },
    { "id": "M003", "materialNo": "200-100-500", "description": "Hydraulic Oil ISO 68",      "plant": "PL02", "location": "WH-L", "uom": "LITER", "batch": "B2024",  "serial": "S-991",    "stock": 5,    "minLevel": 50,  "maxLevel": 200,  "customValues": {} },
    { "id": "M004", "materialNo": "300-400-100", "description": "Safety Gloves Cotton",      "plant": "PL01", "location": "WH-S", "uom": "PAIRS", "batch": "-",      "serial": "-",        "stock": 120,  "minLevel": 100, "maxLevel": 500,  "customValues": {} },
    { "id": "M005", "materialNo": "300-400-200", "description": "Safety Helmet Yellow",      "plant": "PL01", "location": "WH-S", "uom": "PCS",   "batch": "H2024",  "serial": "-",        "stock": 45,   "minLevel": 50,  "maxLevel": 150,  "customValues": {} },
    { "id": "M006", "materialNo": "400-100-100", "description": "Conveyor Belt Rubber 5m",   "plant": "PL02", "location": "WH-M", "uom": "ROLL",  "batch": "CB-01",  "serial": "S-100",    "stock": 2,    "minLevel": 5,   "maxLevel": 10,   "customValues": {} },
    { "id": "M007", "materialNo": "500-200-300", "description": "Motor 3 Phase 5HP",         "plant": "PL01", "location": "WH-E", "uom": "UNIT",  "batch": "M2023",  "serial": "SN-0098",  "stock": 8,    "minLevel": 10,  "maxLevel": 20,   "customValues": {} },
    { "id": "M008", "materialNo": "500-200-305", "description": "Contactor Schneider 32A",   "plant": "PL01", "location": "WH-E", "uom": "PCS",   "batch": "C2024",  "serial": "-",        "stock": 25,   "minLevel": 20,  "maxLevel": 80,   "customValues": {} },
    { "id": "M009", "materialNo": "600-100-400", "description": "Filter Cartridge Air",      "plant": "PL02", "location": "WH-M", "uom": "PCS",   "batch": "F2023",  "serial": "-",        "stock": 10,   "minLevel": 30,  "maxLevel": 100,  "customValues": {} },
    { "id": "M010", "materialNo": "700-300-100", "description": "Lubricant Grease 1kg",      "plant": "PL02", "location": "WH-L", "uom": "CAN",   "batch": "G2024",  "serial": "-",        "stock": 85,   "minLevel": 50,  "maxLevel": 200,  "customValues": {} },
    { "id": "M011", "materialNo": "100-300-400", "description": "Chain Drive RS-60",         "plant": "PL01", "location": "WH-A", "uom": "METER", "batch": "-",      "serial": "-",        "stock": 15,   "minLevel": 10,  "maxLevel": 50,   "customValues": {} },
    { "id": "M012", "materialNo": "200-500-600", "description": "Pneumatic Cylinder 50mm",   "plant": "PL02", "location": "WH-M", "uom": "PCS",   "batch": "P2023",  "serial": "SN-112",   "stock": 4,    "minLevel": 5,   "maxLevel": 15,   "customValues": {} },
    { "id": "M013", "materialNo": "800-100-200", "description": "PLC CPU Module S7-1200",    "plant": "PL01", "location": "WH-E", "uom": "PCS",   "batch": "IT-01",  "serial": "SN-9988",  "stock": 3,    "minLevel": 2,   "maxLevel": 5,    "customValues": {} },
    { "id": "M014", "materialNo": "900-200-100", "description": "Grinding Wheel 7 inch",     "plant": "PL01", "location": "WH-B", "uom": "PCS",   "batch": "W-24",   "serial": "-",        "stock": 40,   "minLevel": 50,  "maxLevel": 200,  "customValues": {} },
    { "id": "M015", "materialNo": "900-200-150", "description": "Cutting Disc 4 inch",       "plant": "PL01", "location": "WH-B", "uom": "PCS",   "batch": "C-24",   "serial": "-",        "stock": 150,  "minLevel": 100, "maxLevel": 500,  "customValues": {} },
    { "id": "M016", "materialNo": "300-100-100", "description": "Bolt & Nut M12x50",         "plant": "PL01", "location": "WH-A", "uom": "SET",   "batch": "-",      "serial": "-",        "stock": 1200, "minLevel": 500, "maxLevel": 2000, "customValues": {} },
    { "id": "M017", "materialNo": "300-100-120", "description": "Bolt & Nut M16x80",         "plant": "PL01", "location": "WH-A", "uom": "SET",   "batch": "-",      "serial": "-",        "stock": 450,  "minLevel": 500, "maxLevel": 1500, "customValues": {} },
    { "id": "M018", "materialNo": "400-500-200", "description": "Welding Electrode E6013",   "plant": "PL02", "location": "WH-L", "uom": "BOX",   "batch": "W-2023", "serial": "-",        "stock": 12,   "minLevel": 20,  "maxLevel": 50,   "customValues": {} },
    { "id": "M019", "materialNo": "500-100-200", "description": "Inverter VFD 2.2kW",        "plant": "PL01", "location": "WH-E", "uom": "UNIT",  "batch": "E-2024", "serial": "SN-VFD01", "stock": 1,    "minLevel": 2,   "maxLevel": 5,    "customValues": {} },
    { "id": "M020", "materialNo": "600-200-100", "description": "O-Ring Seal Kit Nitrile",   "plant": "PL02", "location": "WH-M", "uom": "KIT",   "batch": "K-24",   "serial": "-",        "stock": 8,    "minLevel": 10,  "maxLevel": 30,   "customValues": {} },
    { "id": "M021", "materialNo": "110-220-330", "description": "Solenoid Valve 24VDC",      "plant": "PL01", "location": "WH-M", "uom": "PCS",   "batch": "V-2023", "serial": "-",        "stock": 14,   "minLevel": 10,  "maxLevel": 25,   "customValues": {} },
    { "id": "M022", "materialNo": "120-230-340", "description": "Pressure Gauge 10 Bar",     "plant": "PL02", "location": "WH-L", "uom": "PCS",   "batch": "G-2024", "serial": "-",        "stock": 6,    "minLevel": 5,   "maxLevel": 12,   "customValues": {} },
    { "id": "M023", "materialNo": "130-240-350", "description": "Limit Switch Honeywell",    "plant": "PL01", "location": "WH-E", "uom": "PCS",   "batch": "S-2023", "serial": "-",        "stock": 22,   "minLevel": 15,  "maxLevel": 40,   "customValues": {} },
    { "id": "M024", "materialNo": "140-250-360", "description": "Emergency Stop Button",     "plant": "PL01", "location": "WH-E", "uom": "PCS",   "batch": "B-2024", "serial": "-",        "stock": 9,    "minLevel": 10,  "maxLevel": 30,   "customValues": {} },
    { "id": "M025", "materialNo": "150-260-370", "description": "Terminal Block 2.5mm",      "plant": "PL01", "location": "WH-E", "uom": "PCS",   "batch": "-",      "serial": "-",        "stock": 450,  "minLevel": 200, "maxLevel": 1000, "customValues": {} }
  ],
  "requests": [
    { "id": "R001", "userId": "1", "materialId": "M001", "qty": 50, "status": "Approved_Supervisor", "requestedAt": "2026-05-01T10:00:00Z", "justification": "Restock for upcoming maintenance", "comment": "Verified stock level.", "type": "Purchase Request" },
    { "id": "R002", "userId": "1", "materialId": "M003", "qty": 100, "status": "Approved_DeptHead", "requestedAt": "2026-05-02T14:30:00Z", "justification": "Critical low stock level", "comment": "Approved. Proceed to procurement.", "type": "Purchase Request" },
    { "id": "R003", "userId": "4", "materialId": "M005", "qty": 50, "status": "Pending", "requestedAt": "2026-05-06T08:15:00Z", "justification": "New worker batch arrival next week", "comment": "", "type": "Purchase Request" },
    { "id": "R012", "userId": "1", "materialId": "M018", "qty": 30, "status": "Approved_Manager", "requestedAt": "2026-05-05T15:20:00Z", "justification": "Stock replenishment", "comment": "Approved at manager level.", "type": "Goods Issue (GI)" },
    { "id": "R013", "userId": "4", "materialId": "M024", "qty": 15, "status": "Pending", "requestedAt": "2026-05-06T14:50:00Z", "justification": "Safety audit requirement", "comment": "", "type": "Purchase Request" },
    { "id": "R014", "userId": "1", "materialId": "M001", "qty": 10, "status": "Approved_Supervisor", "requestedAt": "2026-05-06T15:00:00Z", "justification": "Urgent repair Line 2", "comment": "Verified by SPV.", "type": "Goods Receipt (GR)" }
  ],
  "planned_orders": [
    { "id": "PO001", "materialId": "M001", "suggestedQty": 85, "status": "Open", "createdAt": "2026-05-06T07:00:00Z", "reason": "Stock below minimum level" },
    { "id": "PO002", "materialId": "M003", "suggestedQty": 195, "status": "Open", "createdAt": "2026-05-06T07:00:00Z", "reason": "Stock critically below minimum" }
  ],
  "logs": [
    { "id": "L001", "userId": "2", "action": "APPROVE", "target": "Request R001", "detail": "Approved material request for Bearing SKF 6204", "timestamp": "2026-05-03T09:15:00Z" }
  ],
  // customFieldConfigs kosong — Admin mendefinisikan field tambahan sendiri via Custom Field Add-ons
  // Field standar SAP sudah tersedia di tabel material (materialNo, description, plant, location, uom, batch, serial, stock, minLevel, maxLevel)
  "customFieldConfigs": [],
  "materialChangeLogs": [
    { "id": "MCL001", "materialNo": "100-200-300", "fieldName": "Min Level", "oldValue": "10", "newValue": "20", "updatedBy": "Admin EMCS", "timestamp": "2026-05-18T09:15:00Z" },
    { "id": "MCL002", "materialNo": "200-100-500", "fieldName": "Location",  "oldValue": "WH-K", "newValue": "WH-L", "updatedBy": "Agus Pratama", "timestamp": "2026-05-18T14:20:00Z" }
  ],
  "draftRequests": [
    { "id": "DR001", "materialNo": "100-200-444", "description": "Thermostat Sensor Temp", "plant": "PL01", "location": "WH-E", "uom": "PCS", "batch": "-", "serial": "-", "stock": 0, "minLevel": 5, "maxLevel": 20, "customValues": {}, "uploadedBy": "Budi Santoso", "uploadedAt": "2026-05-19T10:00:00Z", "status": "Draft Request" }
  ],
  "transactions": [
    { "id": "TRX001", "type": "GRPO", "documentNo": "GRPO-2026-001", "materialId": "M002", "qty": 50, "plant": "PL01", "location": "WH-B", "date": "2026-05-01", "remarks": "Monthly restock from supplier", "status": "Posted", "createdBy": "Budi Santoso", "createdAt": "2026-05-01T10:00:00Z", "poNumber": "PO-2026-001", "vendor": "PT Bando Indonesia" },
    { "id": "TRX002", "type": "GRPO", "documentNo": "GRPO-2026-002", "materialId": "M008", "qty": 30, "plant": "PL01", "location": "WH-E", "date": "2026-05-05", "remarks": "Incoming from Schneider", "status": "Posted", "createdBy": "Dewi Lestari", "createdAt": "2026-05-05T08:00:00Z", "poNumber": "PO-2026-015", "vendor": "PT Schneider Indonesia" },
    { "id": "TRX003", "type": "GR", "documentNo": "GR-2026-001", "materialId": "M011", "qty": 10, "plant": "PL01", "location": "WH-A", "date": "2026-05-06", "remarks": "Emergency purchase receipt", "status": "Pending", "createdBy": "Budi Santoso", "createdAt": "2026-05-06T09:00:00Z", "referenceDoc": "REF-EM-001" },
    { "id": "TRX004", "type": "GI", "documentNo": "GI-2026-001", "materialId": "M004", "qty": 20, "plant": "PL01", "location": "WH-S", "date": "2026-05-02", "remarks": "Production order fulfillment", "status": "Posted", "createdBy": "Dewi Lestari", "createdAt": "2026-05-02T09:00:00Z", "costCenter": "CC-PROD-01", "workOrder": "WO-2026-102" },
    { "id": "TRX005", "type": "GI", "documentNo": "GI-2026-002", "materialId": "M001", "qty": 5, "plant": "PL01", "location": "WH-A", "date": "2026-05-06", "remarks": "Maintenance work order Line 2", "status": "Approved", "createdBy": "Budi Santoso", "createdAt": "2026-05-06T10:00:00Z", "costCenter": "CC-MAINT-01", "workOrder": "WO-2026-201" },
    { "id": "TRX006", "type": "Transfer", "documentNo": "ST-2026-001", "materialId": "M010", "qty": 10, "plant": "PL02", "location": "WH-L", "locationTo": "WH-M", "date": "2026-05-03", "remarks": "Transfer to production area", "status": "Pending", "createdBy": "Budi Santoso", "createdAt": "2026-05-03T14:00:00Z" },
    { "id": "TRX007", "type": "Transfer", "documentNo": "ST-2026-002", "materialId": "M022", "qty": 3, "plant": "PL02", "location": "WH-L", "locationTo": "WH-M", "date": "2026-05-05", "remarks": "Relocation for instrument calibration", "status": "Posted", "createdBy": "Dewi Lestari", "createdAt": "2026-05-05T11:00:00Z" },
    { "id": "TRX008", "type": "SAS", "documentNo": "SAS-2026-001", "materialId": "M016", "qty": 50, "plant": "PL01", "location": "WH-A", "date": "2026-05-04", "remarks": "Physical count reconciliation", "status": "Posted", "createdBy": "Agus Pratama", "createdAt": "2026-05-04T11:30:00Z", "adjustmentType": "+", "reason": "Physical stock opname — surplus found" },
    { "id": "TRX009", "type": "SAS", "documentNo": "SAS-2026-002", "materialId": "M014", "qty": 8, "plant": "PL01", "location": "WH-B", "date": "2026-05-05", "remarks": "Damaged items write-off", "status": "Approved", "createdBy": "Agus Pratama", "createdAt": "2026-05-05T14:00:00Z", "adjustmentType": "-", "reason": "Damaged during storage — write-off" }
  ]
};

// ── SAP B1 Service Layer Object Mapping (flow.md) ───────────────────────────
// GRPO → PurchaseDeliveryNotes (OPDN)
// GR   → InventoryGenEntries  (OIGN)
// GI   → InventoryGenExits    (OIGE)
// Transfer → StockTransfers   (OWTR)
// SAS  → InventoryPostings    (OIPF)
function getSapObject(type: string): string {
  const map: Record<string, string> = {
    GRPO:     'PurchaseDeliveryNotes (OPDN/PDN1)',
    GR:       'InventoryGenEntries (OIGN/IGN1)',
    GI:       'InventoryGenExits (OIGE/IGE1)',
    Transfer: 'StockTransfers (OWTR/WTR1)',
    SAS:      'InventoryPostings (OIPF)',
  };
  return map[type] ?? 'Unknown SAP Object';
}

// ── Mock SAP PO Data (flow.md GRPO step 1: OPOR + POR1) ─────────────────────
// Produksi: GET /b1s/v1/PurchaseOrders?$filter=DocNum eq 'PO-XXXX' & $select=...
const MOCK_PO_DATA: Record<string, any> = {
  'PO-2026-001': {
    docNum: 'PO-2026-001', vendor: 'PT Bando Indonesia', docDate: '2026-04-15',
    lines: [
      { lineNo: 1, materialId: 'M002', materialNo: '100-200-301', description: 'V-Belt B-42', orderedQty: 100, receivedQty: 50, uom: 'PCS', whsCode: 'WH-B' },
    ]
  },
  'PO-2026-015': {
    docNum: 'PO-2026-015', vendor: 'PT Schneider Indonesia', docDate: '2026-04-20',
    lines: [
      { lineNo: 1, materialId: 'M008', materialNo: '500-200-305', description: 'Contactor Schneider 32A', orderedQty: 60, receivedQty: 30, uom: 'PCS', whsCode: 'WH-E' },
    ]
  },
  'PO-2026-022': {
    docNum: 'PO-2026-022', vendor: 'PT SKF Indonesia', docDate: '2026-05-01',
    lines: [
      { lineNo: 1, materialId: 'M001', materialNo: '100-200-300', description: 'Bearing SKF 6204', orderedQty: 80, receivedQty: 0, uom: 'PCS', whsCode: 'WH-A' },
    ]
  },
  'PO-2026-030': {
    docNum: 'PO-2026-030', vendor: 'PT Donaldson Asia', docDate: '2026-05-05',
    lines: [
      { lineNo: 1, materialId: 'M009', materialNo: '600-100-400', description: 'Filter Cartridge Air', orderedQty: 50, receivedQty: 0, uom: 'PCS', whsCode: 'WH-M' },
      { lineNo: 2, materialId: 'M020', materialNo: '600-200-100', description: 'O-Ring Seal Kit Nitrile', orderedQty: 20, receivedQty: 0, uom: 'KIT', whsCode: 'WH-M' },
    ]
  },
};

const DB_KEY = 'emcs_db';
const DB_VERSION = 'v4'; // Increment ini jika struktur data berubah untuk auto-reset cache

const getDb = () => {
  // Cek versi — jika berbeda, reset localStorage
  const savedVersion = localStorage.getItem('emcs_db_version');
  if (savedVersion !== DB_VERSION) {
    localStorage.removeItem(DB_KEY);
    localStorage.setItem('emcs_db_version', DB_VERSION);
    localStorage.setItem(DB_KEY, JSON.stringify(INITIAL_DATA));
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }

  const saved = localStorage.getItem(DB_KEY);
  if (!saved) {
    localStorage.setItem(DB_KEY, JSON.stringify(INITIAL_DATA));
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }

  try {
    const parsed = JSON.parse(saved);
    let updated = false;

    // Guard: pastikan semua collection ada
    if (!parsed.customFieldConfigs) { parsed.customFieldConfigs = []; updated = true; }
    if (!parsed.materialChangeLogs) { parsed.materialChangeLogs = INITIAL_DATA.materialChangeLogs; updated = true; }
    if (!parsed.draftRequests)      { parsed.draftRequests = INITIAL_DATA.draftRequests; updated = true; }
    if (!parsed.transactions)       { parsed.transactions = INITIAL_DATA.transactions; updated = true; }
    if (!parsed.planned_orders)     { parsed.planned_orders = INITIAL_DATA.planned_orders; updated = true; }
    if (!parsed.materials)          { parsed.materials = INITIAL_DATA.materials; updated = true; }
    if (!parsed.requests)           { parsed.requests = INITIAL_DATA.requests; updated = true; }
    if (!parsed.users)              { parsed.users = INITIAL_DATA.users; updated = true; }
    if (!parsed.logs)               { parsed.logs = INITIAL_DATA.logs; updated = true; }

    // Strip Brand/Criticality dari customFieldConfigs lama jika masih ada
    if (Array.isArray(parsed.customFieldConfigs) &&
        parsed.customFieldConfigs.some((cf: any) => cf.fieldName === 'Brand' || cf.fieldName === 'Criticality')) {
      parsed.customFieldConfigs = [];
      parsed.materials = (parsed.materials || INITIAL_DATA.materials).map((m: any) => ({
        ...m, customValues: {}
      }));
      updated = true;
    }

    if (updated) {
      localStorage.setItem(DB_KEY, JSON.stringify(parsed));
    }

    return parsed;
  } catch {
    // JSON parse error → reset
    localStorage.setItem(DB_KEY, JSON.stringify(INITIAL_DATA));
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }
};

const saveDb = (data: any) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const mockApi = {
  getUsers: async () => getDb().users,
  getMaterials: async () => getDb().materials,
  getRequests: async () => getDb().requests,
  getPlannedOrders: async () => getDb().planned_orders,
  getLogs: async () => getDb().logs,

  login: async (email: string) => {
    const users = getDb().users;
    return users.find((u: any) => u.email === email) || null;
  },

  createRequest: async (request: any) => {
    const db = getDb();
    db.requests.push(request);
    saveDb(db);
    return request;
  },

  updateRequest: async (id: string, updates: any) => {
    const db = getDb();
    const index = db.requests.findIndex((r: any) => r.id === id);
    if (index !== -1) {
      db.requests[index] = { ...db.requests[index], ...updates };
      saveDb(db);
    }
    return db.requests[index];
  },

  createPlannedOrder: async (order: any) => {
    const db = getDb();
    db.planned_orders.push(order);
    saveDb(db);
    return order;
  },

  addLog: async (log: any) => {
    const db = getDb();
    db.logs.unshift({ id: 'L' + Date.now(), ...log });
    saveDb(db);
  },

  updateUser: async (id: string, updates: any) => {
    const db = getDb();
    const index = db.users.findIndex((u: any) => u.id === id);
    if (index !== -1) {
      db.users[index] = { ...db.users[index], ...updates };
      saveDb(db);
    }
    return db.users[index];
  },

  // Custom Field Configurations API
  getCustomFieldConfigs: async () => {
    return getDb().customFieldConfigs;
  },

  createCustomFieldConfig: async (field: { fieldName: string, fieldType: string, options?: string[], defaultValue?: string }) => {
    const db = getDb();
    const newField = {
      id: 'CF' + Date.now(),
      fieldName: field.fieldName,
      fieldType: field.fieldType,
      options: field.options || [],
      defaultValue: field.defaultValue || '-'
    };
    db.customFieldConfigs.push(newField);
    
    // Add default values to existing materials
    db.materials = db.materials.map((m: any) => ({
      ...m,
      customValues: {
        ...m.customValues,
        [field.fieldName]: field.defaultValue || '-'
      }
    }));
    
    saveDb(db);
    return newField;
  },

  deleteCustomFieldConfig: async (id: string) => {
    const db = getDb();
    const field = db.customFieldConfigs.find((cf: any) => cf.id === id);
    if (field) {
      const fieldName = field.fieldName;
      db.customFieldConfigs = db.customFieldConfigs.filter((cf: any) => cf.id !== id);
      
      // Clean up values from materials
      db.materials = db.materials.map((m: any) => {
        const customValues = { ...m.customValues };
        delete customValues[fieldName];
        return { ...m, customValues };
      });
      
      saveDb(db);
    }
    return true;
  },

  // Audit Logs / Master Data Change Logs API
  getMaterialChangeLogs: async () => {
    return getDb().materialChangeLogs;
  },

  addMaterialChangeLog: async (log: { materialNo: string, fieldName: string, oldValue: string, newValue: string, updatedBy: string }) => {
    const db = getDb();
    const newLog = {
      id: 'MCL' + Date.now(),
      materialNo: log.materialNo,
      fieldName: log.fieldName,
      oldValue: log.oldValue,
      newValue: log.newValue,
      updatedBy: log.updatedBy,
      timestamp: new Date().toISOString()
    };
    db.materialChangeLogs.unshift(newLog);
    saveDb(db);
    return newLog;
  },

  // Draft Requests Upload API (Request-Only, decoupled from SAP)
  getDraftRequests: async () => {
    return getDb().draftRequests;
  },

  createDraftRequests: async (drafts: any[]) => {
    const db = getDb();
    const formattedDrafts = drafts.map((d: any) => ({
      id: 'DR' + Math.random().toString(36).substr(2, 9),
      materialNo: d.materialNo || 'DRAFT-' + Math.random().toString(36).substr(2, 5),
      description: d.description || 'Unnamed Draft Material',
      plant: d.plant || 'PL01',
      location: d.location || 'WH-A',
      uom: d.uom || 'PCS',
      batch: d.batch || '-',
      serial: d.serial || '-',
      stock: Number(d.stock) || 0,
      minLevel: Number(d.minLevel) || 0,
      maxLevel: Number(d.maxLevel) || 0,
      customValues: d.customValues || {},
      uploadedBy: d.uploadedBy || 'System User',
      uploadedAt: new Date().toISOString(),
      status: 'Draft Request'
    }));

    db.draftRequests = [...formattedDrafts, ...db.draftRequests];
    saveDb(db);
    return formattedDrafts;
  },

  deleteDraftRequest: async (id: string) => {
    const db = getDb();
    db.draftRequests = db.draftRequests.filter((dr: any) => dr.id !== id);
    saveDb(db);
    return true;
  },

  clearDraftRequests: async () => {
    const db = getDb();
    db.draftRequests = [];
    saveDb(db);
    return true;
  },

  // Update Material (including custom field properties)
  updateMaterial: async (id: string, updates: any, userName: string) => {
    const db = getDb();
    const index = db.materials.findIndex((m: any) => m.id === id);
    if (index !== -1) {
      const original = db.materials[index];
      const updated = { ...original, ...updates };
      
      // Determine what changed and log it
      const fieldsToCheck = [
        'description', 'plant', 'location', 'uom', 'batch', 'serial', 'stock', 'minLevel', 'maxLevel'
      ];
      
      const logs: any[] = [];
      fieldsToCheck.forEach(f => {
        if (original[f] !== updated[f] && updated[f] !== undefined) {
          logs.push({
            materialNo: original.materialNo,
            fieldName: f,
            oldValue: String(original[f]),
            newValue: String(updated[f]),
            updatedBy: userName
          });
        }
      });

      // Check custom fields changes
      if (updates.customValues) {
        const origCV = original.customValues || {};
        const updCV = updates.customValues || {};
        Object.keys({ ...origCV, ...updCV }).forEach(k => {
          if (origCV[k] !== updCV[k]) {
            logs.push({
              materialNo: original.materialNo,
              fieldName: `${k} (Custom Field)`,
              oldValue: String(origCV[k] || '-'),
              newValue: String(updCV[k] || '-'),
              updatedBy: userName
            });
          }
        });
      }

      // Write logs to DB
      logs.forEach(l => {
        const newLog = {
          id: 'MCL' + Math.random().toString(36).substr(2, 9),
          materialNo: l.materialNo,
          fieldName: l.fieldName,
          oldValue: l.oldValue,
          newValue: l.newValue,
          updatedBy: l.updatedBy,
          timestamp: new Date().toISOString()
        };
        db.materialChangeLogs.unshift(newLog);
      });

      db.materials[index] = updated;
      saveDb(db);
      return updated;
    }
    throw new Error('Material not found');
  },

  // Transactions API
  getTransactions: async () => {
    return getDb().transactions || [];
  },

  getTransactionsByType: async (type: string) => {
    const db = getDb();
    return (db.transactions || []).filter((t: any) => t.type === type);
  },

  createTransaction: async (trx: any) => {
    const db = getDb();
    if (!db.transactions) db.transactions = [];
    db.transactions.unshift(trx);

    // CATATAN ARSITEKTUR (flow.md):
    // Stock di SAP (OITW.OnHand) TIDAK diupdate di sini.
    // Ini hanya staging ke SQL Server internal EMCS dengan status PENDING.
    // Stock baru diupdate saat transaksi di-commit ke SAP B1 via commitTransactionToSAP().
    // Flow: PENDING → APPROVED → POSTED (stock update at POSTED)

    db.logs.unshift({
      id: 'L' + Date.now(),
      userId: trx.createdByUserId || '1',
      action: 'CREATE',
      target: `Transaction ${trx.documentNo}`,
      detail: `${trx.type} disimpan ke staging EMCS DB. Status: PENDING. Menunggu approval.`,
      timestamp: new Date().toISOString()
    });

    saveDb(db);
    return trx;
  },

  updateTransaction: async (id: string, updates: any) => {
    const db = getDb();
    if (!db.transactions) db.transactions = [];
    const idx = db.transactions.findIndex((t: any) => t.id === id);
    if (idx !== -1) {
      db.transactions[idx] = { ...db.transactions[idx], ...updates };
      saveDb(db);
      return db.transactions[idx];
    }
    throw new Error('Transaction not found');
  },

  // ── Approval Engine (flow.md: PENDING → APPROVED) ──────────────────────────
  // Sesuai flow.md: "Atasan melakukan verifikasi dan klik Approve.
  // Status di SQL Server berubah menjadi APPROVED."
  // Node.js kemudian membaca status APPROVED dan menyiapkan commit ke SAP.
  approveTransaction: async (id: string, approverName: string, comment?: string) => {
    const db = getDb();
    if (!db.transactions) db.transactions = [];
    const idx = db.transactions.findIndex((t: any) => t.id === id);
    if (idx === -1) throw new Error('Transaction not found');

    const trx = db.transactions[idx];
    if (trx.status !== 'Pending') throw new Error('Only PENDING transactions can be approved');

    db.transactions[idx] = {
      ...trx,
      status: 'Approved',
      approvedBy: approverName,
      approvedAt: new Date().toISOString(),
      approvalComment: comment || 'Approved',
    };

    db.logs.unshift({
      id: 'L' + Date.now(),
      userId: trx.createdByUserId || '1',
      action: 'APPROVE',
      target: `Transaction ${trx.documentNo}`,
      detail: `${trx.type} disetujui oleh ${approverName}. Status: APPROVED. Siap commit ke SAP B1.`,
      timestamp: new Date().toISOString()
    });

    saveDb(db);
    return db.transactions[idx];
  },

  // ── SAP Commit Engine (flow.md: APPROVED → POSTED) ─────────────────────────
  // Sesuai flow.md Arsitektur Bridge:
  //   Node.js membaca status APPROVED → menyusun payload JSON →
  //   POST ke SAP B1 Service Layer (PurchaseDeliveryNotes / InventoryGenEntries /
  //   InventoryGenExits / StockTransfers) →
  //   SAP update OITW.OnHand → mengembalikan DocNum →
  //   Node.js update SQL Server status menjadi POSTED + simpan SAP DocNum.
  //
  // Karena ini mockup, SAP Service Layer disimulasikan dengan delay + stock update lokal.
  // Pada produksi, blok ini diganti dengan axios.post() ke SAP REST API endpoint.
  commitTransactionToSAP: async (id: string) => {
    const db = getDb();
    if (!db.transactions) db.transactions = [];
    const idx = db.transactions.findIndex((t: any) => t.id === id);
    if (idx === -1) throw new Error('Transaction not found');

    const trx = db.transactions[idx];
    if (trx.status !== 'Approved') throw new Error('Hanya transaksi APPROVED yang dapat di-commit ke SAP');

    // ── Simulasi SAP Service Layer Processing ──
    // Produksi: await axios.post(`${SAP_BASE_URL}/b1s/v1/${sapObject}`, payload, { auth: SAP_CREDS })
    await new Promise(r => setTimeout(r, 1500));

    // ── Simulasi SAP DocNum generation ──
    const sapDocNum = `SAP-${trx.type}-${Date.now()}`;

    // ── Simulasi SAP impact: update OITW.OnHand (stok lokal) ──
    // Sesuai flow.md: SAP hanya update stok SETELAH commit berhasil.
    // BEGIN TRANSACTION (flow.md checklist #2)
    try {
      const matIdx = db.materials.findIndex((m: any) => m.id === trx.materialId);
      if (matIdx !== -1) {
        // flow.md: GRPO & GR = InventoryGenEntries = stok BERTAMBAH
        if (trx.type === 'GRPO' || trx.type === 'GR') {
          db.materials[matIdx].stock += Number(trx.qty);
        }
        // flow.md: GI = InventoryGenExits = stok BERKURANG
        else if (trx.type === 'GI') {
          db.materials[matIdx].stock = Math.max(0, db.materials[matIdx].stock - Number(trx.qty));
        }
        // flow.md: StockTransfers = OUT di asal, IN di tujuan (satu transaksi)
        else if (trx.type === 'Transfer') {
          db.materials[matIdx].stock = Math.max(0, db.materials[matIdx].stock - Number(trx.qty));
          // Stok di lokasi tujuan bertambah (representasi sederhana — produksi: create separate entry)
        }
        // flow.md: SAS = Inventory Posting / Stock Adjustment
        else if (trx.type === 'SAS') {
          if (trx.adjustmentType === '+') db.materials[matIdx].stock += Number(trx.qty);
          else db.materials[matIdx].stock = Math.max(0, db.materials[matIdx].stock - Number(trx.qty));
        }
      }

      // ── Status POSTED + SAP DocNum (feedback loop flow.md) ──
      db.transactions[idx] = {
        ...trx,
        status: 'Posted',
        sapDocNum,
        postedAt: new Date().toISOString(),
        sapObject: getSapObject(trx.type),
      };

      db.logs.unshift({
        id: 'L' + Date.now(),
        userId: trx.createdByUserId || '1',
        action: 'APPROVE',
        target: `SAP ${trx.documentNo}`,
        detail: `COMMIT ke SAP B1 berhasil. SAP DocNum: ${sapDocNum}. Stok ${trx.materialId} diperbarui. Status: POSTED.`,
        timestamp: new Date().toISOString()
      });

      saveDb(db); // COMMIT (flow.md checklist #2)
      return { success: true, sapDocNum, transaction: db.transactions[idx] };

    } catch (err: any) {
      // ── Rollback ke APPROVED jika SAP gagal (flow.md checklist #1) ──
      // "Jika jaringan terputus atau SAP mengembalikan error, Node.js harus melakukan
      //  rollback status dokumen kembali menjadi APPROVED, bukan POSTED."
      db.transactions[idx] = { ...trx, status: 'Approved', lastError: err.message };
      db.logs.unshift({
        id: 'L' + Date.now(),
        userId: trx.createdByUserId || '1',
        action: 'CREATE',
        target: `Transaction ${trx.documentNo}`,
        detail: `GAGAL commit ke SAP. Rollback ke APPROVED. Error: ${err.message}`,
        timestamp: new Date().toISOString()
      });
      saveDb(db); // ROLLBACK
      throw err;
    }
  },

  // ── SAP PO Lookup (flow.md GRPO step 1: query OPOR + POR1) ────────────────
  // Produksi: Node.js GET ke SAP Service Layer /b1s/v1/PurchaseOrders
  // Mockup: data statis MOCK_PO_DATA
  getPurchaseOrderByDocNum: async (docNum: string) => {
    await new Promise(r => setTimeout(r, 600)); // simulasi network latency
    const po = MOCK_PO_DATA[docNum.toUpperCase()] ?? MOCK_PO_DATA[docNum];
    if (!po) return null;
    return po;
  },

  // ── SAP Stock Validation (flow.md GI Validasi Kritis: OITW.OnHand) ─────────
  // Produksi: Node.js GET ke SAP /b1s/v1/ItemWarehouseInfoCollection
  // "Jika qty > stok aktual SAP, FE memunculkan error stockout dan mengunci Submit"
  getStockFromSAP: async (materialId: string) => {
    await new Promise(r => setTimeout(r, 300));
    const db = getDb();
    const mat = db.materials.find((m: any) => m.id === materialId);
    return mat ? { onHand: mat.stock, itemCode: mat.materialNo, whsCode: mat.location } : null;
  },

  // SAP Synchronization Cache simulation
  syncSapCache: async (mode: 'realtime' | 'batch') => {
    // Simulates an API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    const db = getDb();
    
    // Simulates SAP modifying stock values for demonstration
    db.materials = db.materials.map((m: any) => {
      // randomly fluctuate stock by a small margin to show live update
      const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
      const newStock = Math.max(0, m.stock + change);
      return { ...m, stock: newStock };
    });
    
    saveDb(db);
    return {
      success: true,
      syncedCount: db.materials.length,
      mode,
      timestamp: new Date().toISOString()
    };
  }
};
