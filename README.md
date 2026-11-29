# Nusantara Core Banking System (NCBS)

Aplikasi perbankan monorepo fullstack yang mencakup backend Rust (Axum) untuk core ledger dan frontend Astro SSR untuk portal perbankan, terhubung ke database PostgreSQL (Supabase) dan Redis (Upstash).

---

## Struktur Proyek

```
NCBS/
├── backend/                  # Layanan backend Rust Axum
│   ├── Cargo.toml
│   ├── src/
│   │   ├── main.rs           # Entrypoint server (Port 8080)
│   │   ├── lib.rs            # Router dan inisialisasi state
│   │   ├── models.rs         # Model data (Akun, Nasabah, Transaksi, Ledger)
│   │   ├── repository.rs     # Akses data dan double-entry ledger logic
│   │   ├── service.rs        # Autentikasi JWT, hashing PIN, transfer dana
│   │   ├── middleware.rs     # Validasi token dan error handler
│   │   ├── handlers.rs       # HTTP request handlers
│   │   └── config.rs         # Konfigurasi environment
│   └── tests/
│       └── integration_tests.rs # Unit dan integration test suite
├── frontend/                 # Aplikasi web Astro SSR (Port 3000)
│   ├── astro.config.mjs      # Konfigurasi Astro SSR (@astrojs/vercel)
│   ├── tailwind.config.mjs   # Konfigurasi Tailwind CSS
│   ├── src/
│   │   ├── backend/          # Logika API backend serverless (TypeScript)
│   │   ├── layouts/Layout.astro # App shell layout
│   │   ├── pages/
│   │   │   ├── index.astro   # Root redirect router
│   │   │   ├── login.astro   # Form login
│   │   │   ├── portal.astro  # Dashboard perbankan
│   │   │   ├── docs.astro    # Dokumentasi API interaktif
│   │   │   └── v1/           # Endpoint API internal
│   │   └── styles/globals.css # Style token dan CSS variables
├── package.json              # Script monorepo
└── README.md
```

---

## Cara Menjalankan dan Menguji

### 1. Menjalankan Backend Rust (Port 8080)

```bash
# Menjalankan test suite
pnpm test:backend
# atau: cargo test --manifest-path backend/Cargo.toml

# Menjalankan server backend
pnpm dev:backend
# atau: cargo run --manifest-path backend/Cargo.toml
```

Dokumentasi API interaktif tersedia di: `http://localhost:8080/docs`

---

### 2. Menjalankan Frontend Astro SSR (Port 3000)

```bash
pnpm dev:frontend
# atau: cd frontend && pnpm dev
```

Buka `http://localhost:3000` di browser untuk mengakses portal perbankan.

---

## Model Hak Akses (RBAC)

Aplikasi membagi hak akses ke dalam enam role:

| Role | Lingkup | Deskripsi Hak Akses |
| :--- | :--- | :--- |
| **`CUSTOMER`** | Nasabah | Melihat saldo dan mutasi rekening sendiri, transfer dana, dan bayar Virtual Account. |
| **`MERCHANT`** | Korporasi / Biller | Mengelola rekening bisnis dan tagihan Virtual Account. |
| **`TELLER`** | Teller Cabang | Setor tunai dan tarik tunai rekening nasabah. |
| **`CUSTOMER_SERVICE`** | Customer Service | Pembukaan rekening baru dan pembukaan blokir PIN nasabah. |
| **`AUDITOR`** | Auditor Internal | Akses baca neraca saldo (Trial Balance) dan riwayat audit log. |
| **`ADMIN`** | Administrator | Manajemen akun, monitoring sistem, dan konfigurasi sistem. |

---

## Logika Bisnis Utama

1. **Double-Entry General Ledger**: Setiap mutasi dana mencatat entitas DEBIT dan CREDIT berimbang (selisih nol).
2. **Lockout Percobaan PIN**: Tiga kali kesalahan input PIN berurutan mengubah status rekening menjadi `PIN_BLOCKED`.
3. **Limit Transaksi Harian**: Limit transaksi divalidasi berdasarkan tier akun (Silver: Rp 50 Juta, Gold: Rp 100 Juta, Platinum: Rp 250 Juta, Priority: Rp 1 Miliar).
4. **Proteksi Idempoten**: Header `X-Idempotency-Key` mencegah transaksi ganda akibat pengiriman berulang.
