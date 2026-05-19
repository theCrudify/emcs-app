Berikut adalah hasil ekstraksi teks lengkap dari file presentasi yang Anda unggah:

**Enterprise Material Control System (EMCS)** Material & Assets Management Digitalization Program 

---

**DEFINITION** 

**Enterprise Material Control System (EMCS)** Adalah platform digital terintegrasi yang dirancang untuk mengelola, mengontrol, dan mengoptimalkan seluruh proses transaksi material dan inventory secara real-time, mulai dari perencanaan, pergerakan, hingga monitoring dan analisis. 

---

**LATAR BELAKANG** 

Saat ini, banyak aktivitas operasional seperti transaksi Goods Receipt, Goods Issue, Stock Transfer, dan Inventory Posting dilakukan secara manual melalui SAP GUI atau input semi-otomatis. Proses manual ini rentan terhadap human error, data tidak real-time, dan waktu input yang cukup lama, terutama untuk operasi high volume. 

**Diperlukan solusi aplikasi bridging berbasis web yang:** 

* Menghubungkan operasional lapangan dengan SAP secara langsung (real-time). 


* Mempermudah user dalam melakukan input transaksi dengan interface yang lebih user-friendly. 


* Meningkatkan akurasi data inventory dan asset management. 


* Mempercepat proses posting transaksi ke SAP. 


* Mempermudah End-user untuk memonitor ketersediaan inventory di setiap Warehouse. 


* Mengurangi biaya terkait akun license SAP. 


* Mengintegrasikan data Inventory dengan system External (SI-PRS, E-Cat, SINAS, SIOFM). 



Dengan pengembangan Bridging Application, proses bisnis akan menjadi lebih efisien, terkontrol, dan terintegrasi. 

Di sisi lain, Manajemen material/inventory saat ini masih bergantung pada pemantauan stok manual atau berdasarkan pengalaman, sehingga memiliki resiko terjadinya: 

* Overstock (kelebihan stok) → Membebani biaya gudang. 


* Stockout (kehabisan stok) → Menghambat operasional. 



Sistem SAP memiliki fitur MRP, akan tetapi dalam kebutuhan tertentu seperti fleksibilitas reorder point dinamis dibutuhkan sistem tambahan yang: 

* Menghitung kebutuhan material berdasarkan Reorder Point yang sudah ditentukan. 


* Menganalisis Forecast vs Real Consumption untuk pengambilan keputusan. 


* Membuat Planned Order otomatis sesuai kebutuhan aktual dan waktu pengadaan (lead time). 


* Memberikan notifikasi dini untuk material kritis yang mendekati batas minimum stok. 



Pengembangan MRP System akan: 

* Mengoptimalkan inventory control. 


* Mengurangi biaya penyimpanan dan pembelian darurat. 


* Meningkatkan reliability dalam perencanaan kebutuhan material. 



---

**MODUL 1 – MASTER DATA** 

🔹 Fitur Utama: 

* Advanced Search (Material Number, Description, Plant, Location, UOM, Batch, Serial, Min-Max). 


* Live data sync / caching dari SAP Material Master. 


* Custom Field Add-ons. 


* Export to Excel / CSV. 


* View Material Master History (Change Logs). 


* Upload via Excel Template (Request only, not update SAP). 



---

**MODUL 2 – INVENTORY/MATERIAL MANAGEMENT** 

🔄 **SAP Bridging & Transaction Interface** **Tujuan:** Melakukan proses routing operasional material langsung dari antarmuka Web yang terhubung ke SAP. 

🔹 Fitur Utama Routing Transaksi: 

* Routing Goods Receipt PO (GRPO). 


* Routing Goods Receipt Non-PO (GR). 


* Routing Goods Issue (GI). 


* Routing Stock Transfer (Inter/Intra Location). 


* Routing Inventory Posting (Stock Adjustment System / SAS). 



🔹 Fitur Utama Interface Operasional: 

* Real-Time SAP Integration. 


* Management Approval Workflow. 


* History & Audit Log per transaksi. 


* Attachments (e.g., Foto Barang, Dokumen GR/GI). 



---

**MODUL 3: MATERIAL REQUIREMENTS PLANNING (MRP)** 

📊 **Planning & Reorder Suggestion** **Tujuan:** Memberikan visibilitas kebutuhan material secara proaktif. 

🔹 Fitur Utama: 

* Planned/Request Order Generator (By User per Department / Location). 


* Reorder Point Monitoring (Min-Max Level Analysis). 


* Notification (Low Stock Alert). 


* MRP Summary Report (By Plant / Location / Group). 


* Generate Material Order to Initiator (User Jakarta). 



---

**MODUL 4 - REPORTING & DASHBOARD** 

📈 **Monitoring System & Insight Engine** 

🔹 Fitur Utama: 

* Dashboard Integrasi (Inventory, Usage, Aging Stock). 


* Real-time Stock Level per Plant/Location. 


* SPBJ Monitoring. 


* Consumption Trend. 


* Inventory Turnover Ratio. 


* Power BI Embed Integration / Custom Dashboard. 


* Export PDF, Excel. 



---

**MENU STRUCTURE** 

* Dashboard 


* Master Data 


* Inventory Master 




* Inventory Management 


* Approval Workflow 


* GRPO 


* GR 


* GI 


* Inventory Transfer 


* SAS 




* MRP 


* Reorder Point 


* Request Material 


* Planned Order 




* Reports 


* Inventory 


* Procurement 




* Admin 


* User & Access Control (Role Management) 


* Logs 





---

**DEVELOPMENT PHASE I** 

1. Advance Search Memungkinkan user mencari data material secara cepat dan spesifik berdasarkan beberapa kriteria, dengan sumber data realtime atau cached dari SAP Business One. 

*Additional Capabilities:* 

* Multi-filter search: Bisa mengisi lebih dari satu kolom filter sekaligus. 


* Fuzzy Matching: Mendukung pencarian yang tidak harus 100% cocok (misal: "pump" → akan menampilkan "Water Pump", "Pump Assembly", dll). 


* Auto-suggestion: Ketika mengetik, akan muncul saran dari data SAP yang relevan. 


* Dropdown Lists: Untuk filter Plant, UOM, dan Location disediakan pilihan dari master yang aktif. 


* Wildcard Search: Menggunakan simbol seperti % atau * untuk hasil yang lebih fleksibel. 



*Integration & Sync with SAP:* 

* Real-time API Call (Service Layer / DI API) → Untuk sistem live. 


* Data Warehouse Sync (if Offline/Batch) → Menggunakan ETL tools. 


* Read-Only Access untuk mencegah modifikasi tidak sah. 



*Search Result Output:* Displayed in a tabular grid with features: 

* Column Sorting. 


* Pagination. 


* Export to Excel/CSV. 


* Clickable rows for material detail view. 



2. Material Requirements Planning (MRP) 

*Reorder Point (Min Max Level)* Sistem akan memberikan notifikasi atau membuat rekomendasi planned order ketika jumlah material turun di bawah batas minimum (Reorder Point), berdasarkan level stok minimum dan maksimum. 

* Min-Max Configuration per material / plant / location. 


* Auto-Trigger: Ketika stok < Minimum Level, sistem otomatis membuat rekomendasi reorder. 


* Safety Stock Alert. 


* Visualisasi stok real-time + rekomendasi. 


* History transaksi & pergerakan material sebagai referensi level. 



*Request / Planned Order* Rencana dari system atau permintaan dari User terhadap kebutuhan pengadaan material berdasarkan demand (permintaan) dan stok yang tersedia. 

* Generated berdasarkan hasil perhitungan Min-Max. 


* Berdasarkan demand: Forecast, order, work order, atau consumption rate. 


* Berdasarkan Permintaan dari User : User dapat melakukan permintaan dengan mengisi form yang terintegrasi dari master data ataupun mengisi detail material apabila material tersebut belum tercatat di system. 


* Indicator status: Open, Approved. 



*Integrasi dengan SAP Business One* 

* Master Material, Inventory Level diambil dari SAP. 


* Update stok dan transaksi otomatis sinkron dengan SAP. 



3. Approval Routing System 

*Tujuan:* 

* Memastikan transaksi penting (GR, GI, Adjustment, PR) melalui alur persetujuan sesuai level yang berlaku. 


* Transaksi hanya diproses setelah mendapatkan seluruh persetujuan yang diperlukan. 



*Fungsi Utama:* 

* ✔ Multi-Level Approval (User → Supervisor → Manager → Dept. Head). 


* ✔ Routing berdasarkan role, departemen. 


* ✔ Engine logika dinamis untuk alur fleksibel. 


* ✔ Dukungan approval paralel & berurutan. 


* ✔ Notifikasi otomatis (App & Email) dan audit trail lengkap. 



*Interface:* 

* 📥 Approval Inbox: Daftar transaksi. 


* 🕓 Approval History. 


* ⚙️ Routing Config Panel: Pengaturan alur persetujuan. 


* 📝 Approval Form: Komentar & tombol approve/reject atau E-Sign/Barcode. 



*Integrasi dengan SAP:* 

* 🔗 Terhubung ke SAP untuk GR/PR/PO. 


* 📧 Notifikasi Email/Alert otomatis. 



4. Role & Permission Access 

* Sistem mendukung role dan permission dinamis. 


* Admin dapat menambah, mengubah, atau menghapus role dan permission tanpa perlu perubahan kode aplikasi. 



5. User Management 

* Login menggunakan Active Directory (AD) dan Single Sign-On (SSO) dari EM CS / SIAP EMP. 


* Sinkronisasi otomatis data pengguna dari domain directory agar selalu mutakhir. 


* Mendukung mekanisme logout terpusat. 



6. Teknologi yang Digunakan 

* Framework: React & Type Script. 


* Database: SQL Server. 



---

**DEVELOPMENT PHASE II** 

**RFID / Barcode System** 

*Tujuan:* 

* Mengurangi human error dalam input data manual. 


* Mempercepat proses transaksi dan pelacakan barang. 


* Meningkatkan akurasi stok dan visibilitas inventory secara real-time. 


* Mempercepat proses audit dan stock opname.