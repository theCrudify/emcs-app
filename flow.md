Berikut adalah **Deskripsi Teknis Alur Kerja (In/Out Flow)** secara sempurna, mendetail, dan lengkap untuk arsitektur aplikasi **EMCS**.

Spesifikasi ini dirancang khusus untuk mempertemukan kebutuhan bisnis dari dokumen konsep Anda dengan *tech stack* yang Anda gunakan: **React + TypeScript** pada Front-End , **Node.js** pada Back-End API, **SQL Server** sebagai Database Staging/Aplikasi internal EMCS , serta **SAP Business One (SAP B1)** sebagai ERP inti.

---

## 1. Arsitektur Data & Gerbang Integrasi (The Bridge Concept)

Aplikasi EMCS menggunakan metode **Staging, Approval, & Commit**.

* 
**SQL Server (EMCS DB):** Bertindak sebagai *State Machine* dan penampung data sementara. Semua draf formulir, log persetujuan (*approval logs*), konfigurasi peran (*role permission*), dan *file attachment* disimpan di sini. Ini memangkas kebutuhan lisensi langsung SAP GUI untuk staf lapangan.


* **Node.js API (Backend):** Berfungsi sebagai jembatan logika bisnis. Node.js akan mengolah data dari React FE, menyimpannya ke SQL Server, memproses mesin alur persetujuan (*Approval Engine*), dan menembak **SAP B1 Service Layer (REST API)** menggunakan *Single Service Account/Gateway License*.


* 
**SAP B1 (Core ERP):** Bertindak sebagai *Single Source of Truth* untuk data stok akhir dan jurnal akuntansi inventory.



---

## 2. Deskripsi Detail Alur INPUT / OUTPUT Dokumen Transaksi

### A. MODUL 1: Advanced Search (Master Data)

* 
**Tujuan:** Visibilitas data material secara cepat tanpa modifikasi langsung ke SAP.


* **Alur DATA IN (Pencarian):**
1. Pengguna membuka form di **React FE** , memasukkan kata kunci (misal: `"pump"`). FE mengirimkan request ke **Node.js API**.


2. Node.js akan memeriksa tabel cache di **SQL Server** terlebih dahulu untuk pencarian cepat (*Fuzzy Matching & Wildcard*). Jika cache kedaluwarsa, Node.js melakukan query `GET` via API *Service Layer* langsung ke tabel master SAP B1 (`OITM` joined with `OITW`).




* **Alur DATA OUT (Tampilan):**
1. Node.js mengembalikan struktur JSON berisi data barang (`ItemCode`, `ItemName`, `InvntryUom`, `WhsCode`, `OnHand`, `MinLevel`, `MaxLevel`).


2. 
**React FE** merendernya ke dalam bentuk *tabular grid* dengan fitur pagination dan tombol ekspor CSV/Excel.





---

### B. MODUL 2: Goods Receipt PO (GRPO) — Transaksi [IN]

* 
**Tujuan:** Mencatat penerimaan material dari Supplier berdasarkan dokumen Purchase Order (PO) aktif di SAP.


* **Alur INPUT (Form Execution & Staging):**
1. **Tarik Referensi PO:** Di **React FE**, user lapangan memasukkan nomor PO SAP. **Node.js** menembak SAP Service Layer untuk menarik data baris PO dari tabel `OPOR` (Header) dan `POR1` (Lines).
2. **Isi Data Aktual:** FE menampilkan item-item dari PO tersebut. User memeriksa fisik di lapangan, lalu menginput jumlah aktual yang diterima (`Qty` datang). User juga menginput nomor Surat Jalan Vendor ke kolom *Custom Field/Remarks* dan mengunggah foto fisik barang (*Attachment*).


3. 
**Simpan Ke Staging:** Ketika klik *Submit*, **Node.js** menyimpan data ini ke **SQL Server** internal ke dalam tabel staging (misal: `T_EMCS_GRPO_Header` dan `T_EMCS_GRPO_Lines`) dengan status awal `PENDING`.




* **Alur OUTPUT (Approval & Commit ke SAP):**
1. Dokumen masuk ke *Approval Inbox* atasan di Web EMCS. Atasan melakukan verifikasi dan klik *Approve*. Status di **SQL Server** berubah menjadi `APPROVED`.


2. 
**Commit ke SAP:** **Node.js** membaca status `APPROVED`, lalu menyusun payload JSON dan mengirimkannya menggunakan metode `POST` ke objek `PurchaseDeliveryNotes` di SAP Service Layer.


3. 
**SAP B1 Impact:** SAP memproses payload, menambahkan stok secara real-time ke tabel gudang tujuan (`OITW.OnHand`), dan membuat nomor dokumen resmi (`OPDN.DocNum`).


4. **Feedback loop:** SAP mengembalikan respons sukses beserta nomor dokumen. **Node.js** mengupdate tabel **SQL Server**, mengubah status dokumen menjadi `POSTED`, dan menyimpan nomor dokumen SAP tersebut sebagai referensi log audit.





---

### C. MODUL 2: Goods Receipt Non-PO (GR) — Transaksi [IN]

* 
**Tujuan:** Memasukkan barang ke gudang untuk kasus khusus (sampel, sisa proyek) tanpa dokumen PO.


* **Alur INPUT (Manual Creation):**
1. User membuka Form GR Non-PO di **React FE**. Karena tidak ada referensi dokumen, user mencari item satu per satu menggunakan komponen *Auto-suggestion* yang terhubung ke Master Data.


2. User memilih Gudang (*Dropdown List* yang bersumber dari tabel SAP `OWHS`) , menginput jumlah kuantitas barang, dan mengisi catatan alasan pemasukan barang (*Remarks*).


3. Data dikirim ke **Node.js** dan disimpan ke **SQL Server** (`T_EMCS_GR_Header` & `T_EMCS_GR_Lines`) berstatus `PENDING`.


* **Alur OUTPUT (Commit ke SAP):**
1. Setelah melewati alur persetujuan (*Management Approval Workflow*), status berubah menjadi `APPROVED`.


2. **Node.js** menembak SAP Service Layer menggunakan objek `InventoryGenEntries` (`OIGN` / `IGN1`).
3. Stok barang di SAP bertambah secara langsung. Status di database **SQL Server** diperbarui dari `APPROVED` menjadi `POSTED`.





---

### D. MODUL 2: Goods Issue (GI) — Transaksi [OUT]

* 
**Tujuan:** Pengeluaran material dari gudang untuk kebutuhan operasional lapangan atau pemakaian internal departemen.


* **Alur INPUT (Stock Validation Check):**
1. Di **React FE**, user memilih Gudang Asal tempat barang berada, lalu mencari material yang ingin dikeluarkan.


2. 
**Validasi Kritis:** Saat user menginput jumlah `Qty` pengeluaran, **Node.js** langsung melakukan pengecekan ke SAP (`OITW.OnHand`). Jika jumlah yang diminta di form web > dari stok aktual gudang di SAP, React FE langsung memunculkan pesan error *stockout* dan mengunci tombol *Submit*.


3. Jika stok aman, user wajib mengunggah dokumen pendukung atau foto serah terima barang, lalu data disimpan ke **SQL Server** dengan status `PENDING`.




* **Alur OUTPUT (Commit ke SAP):**
1. Dokumen melewati rute persetujuan (Supervisor $\rightarrow$ Manager $\rightarrow$ Dept. Head).


2. Setelah `APPROVED`, **Node.js** mengirimkan data ke SAP Service Layer melalui objek `InventoryGenExits` (`OIGE` / `IGE1`).
3. 
**SAP B1 Impact:** Stok fisik di SAP berkurang secara instan pada gudang asal tersebut. Status dokumen di **SQL Server** berganti menjadi `POSTED`.





---

### E. MODUL 2: Inventory / Stock Transfer — Transaksi [OUT di Asal $\rightarrow$ IN di Tujuan]

* 
**Tujuan:** Mutasi barang secara internal, baik antar-gudang fisik maupun antar-rak lokasi dalam satu gedung.


* **Alur INPUT (Source to Destination Mapping):**
1. Di antarmuka web, user memilih **Gudang Pengirim (FromWhs)** dan **Gudang Penerima (ToWhs)** dari opsi *dropdown* data master yang aktif.


2. User memasukkan daftar item dan jumlah mutasi barang.


3. Data draf ditampung di **SQL Server** internal EMCS.




* **Alur OUTPUT (Commit ke SAP):**
1. Alur persetujuan dapat dikonfigurasi secara paralel atau berurutan (melibatkan kepala gudang asal dan tujuan) melalui *Engine Logika Dinamis* di EMCS.


2. Begitu status menjadi `APPROVED`, **Node.js** memanggil SAP Service Layer menggunakan objek `StockTransfers` (`OWTR` / `WTR1`).
3. 
**SAP B1 Impact:** SAP secara otomatis memproses mutasi satu waktu—mengurangi stok di Gudang Asal dan langsung menambahkannya ke Gudang Tujuan secara aman. Status dokumen staging di **SQL Server** diubah menjadi `POSTED`.





---

### F. MODUL 3: MRP & Planned Order (Reorder Engine) — Logika Otomatisasi

* 
**Tujuan:** Menghindari *Overstock* atau *Stockout* melalui pemantauan Reorder Point dinamis.


* **Alur INPUT (Perhitungan Kronologis):**
1. 
**Node.js Background Worker Process:** Node.js menjalankan *cron job* terjadwal untuk membaca konfigurasi Min-Max per material dari **SQL Server** (`MinLevel` & `MaxLevel`) dan mencocokkannya dengan stok riil di SAP (`OITW.OnHand`).


2. **Auto-Trigger Engine:** Ketika formula mendeteksi nilai:

$$\text{Stok Aktual (SAP)} \le \text{Stok Minimum (Reorder Point Config)}$$


maka sistem EMCS secara otomatis mengaktifkan alarm peringatan *Safety Stock Alert*.




* **Alur OUTPUT (Generation & Procurement Request):**
1. Node.js memproses logika kalkulasi untuk menentukan kuantitas pesanan optimal:



$$\text{Rekomendasi Qty} = \text{Stok Maksimum} - \text{Stok Aktual}$$


2. Hasil perhitungan dikirim ke **React FE** untuk ditampilkan pada *MRP Dashboard / Reorder Point Monitoring Panel* berupa rekomendasi *Planned Order*.


3. 
**Penyusunan Formulir Permintaan:** User Jakarta/Lapangan meninjau rekomendasi tersebut , menambahkan material kustom tambahan jika diperlukan , lalu menyetujuinya di webapps (`Status: Approved`).


4. 
**Output Akhir ke SAP:** Node.js mengirimkan payload pesanan ke SAP Service Layer menggunakan objek `PurchaseRequests` (`OPRQ` / `PRQ1`) untuk dilanjutkan oleh tim *Procurement* ke tahap pembuatan PO baru.





---

### G. MODUL 4: Reporting & Dashboard (Insight Engine)

* 
**Tujuan:** Menyediakan visualisasi pergerakan logistik lapangan secara real-time.


* **Alur DATA IN & TRANSFORMATION:**
1. Saat pengambil keputusan membuka menu dashboard di **React FE**, aplikasi memanggil data metrik operasional terintegrasi.


2. 
**Node.js** menjalankan query agregasi kompleks ke **SQL Server** (untuk membaca tren data transaksi lokal, durasi persetujuan, log audit) dipadukan dengan *Live Read* ke database SAP (untuk kalkulasi rasio perputaran inventory dan penuaan stok).




* **Alur DATA OUT:**
1. Aplikasi web menampilkan visualisasi grafik interaktif serta laporan pemantauan dokumen SPBJ langsung pada antarmuka pengguna.


2. Pengguna dapat mengekstrak laporan ringkas tersebut ke format PDF atau dokumen Excel secara instan.





---

## 3. Checklist Penting untuk Tim Developer Node.js Anda

1. 
**Penanganan Error Koneksi (Fail-Safe):** Jika saat proses *commit* ke SAP tiba-tiba jaringan terputus atau SAP Service Layer mengembalikan error kode validasi (misal: *Period is Locked*), backend **Node.js** harus melakukan *rollback* status dokumen di **SQL Server** kembali menjadi `APPROVED` (bukan `POSTED`), mencatat pesan error mendetail pada *Audit Logs Panel*, dan mengirimkan notifikasi kegagalan sistem ke Admin.


2. **Keamanan Transaksi Mutasi:** Seluruh fungsi eksekusi penulisan atau perubahan data inventory wajib dibungkus dalam blok kontrol transaksi database lokal (`BEGIN TRANSACTION ... COMMIT`) untuk memastikan konsistensi status data staging internal sebelum berkomunikasi dengan gerbang API SAP.
3. **Optimasi Akun Tunggal:** Pastikan file konfigurasi `.env` pada project Node.js mengunci kredensial tunggal akun integrator khusus SAP dengan hak akses baca-tulis penuh agar proses bridging transaksi dari ratusan pengguna aplikasi web lapangan berjalan lancar melalui satu pintu masuk.