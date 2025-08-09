# Aplikasi Generator Sertifikat Otomatis

Aplikasi web **full-stack** yang mengotomatiskan proses **pendaftaran**, **pembayaran**, hingga **pembuatan & pengiriman sertifikat digital** secara otomatis.  
Didesain dengan arsitektur modern yang menggabungkan **frontend interaktif**, **backend serverless**, dan integrasi dengan API pihak ketiga untuk menciptakan alur kerja yang efisien.

---

## ✨ Fitur Utama

- **📋 Formulir Pendaftaran Dinamis** — Dibuat dengan React untuk mengumpulkan data pengguna.
- **📤 Upload Foto ke Cloud** — Simpan foto langsung ke **Supabase Storage** secara aman.
- **💳 Integrasi Pembayaran Midtrans Snap** — Proses pembayaran otomatis dan aman.
- **🔔 Konfirmasi Pembayaran Otomatis** — Webhook dari Midtrans memverifikasi transaksi secara real-time.
- **🖨️ Generator Sertifikat Otomatis** — Membuat sertifikat digital dengan nama & foto pengguna.
- **📧 Email Otomatis** — Mengirimkan sertifikat via **Resend** dengan ucapan terima kasih dan link unduh.

---

## 🚀 Teknologi yang Digunakan

| Bagian             | Teknologi                          |
|--------------------|------------------------------------|
| **Frontend**       | React, Vite, Tailwind CSS          |
| **Runtime/PM**     | Bun                                |
| **Backend & DB**   | Supabase (Auth, DB, Storage, Edge Functions) |
| **Pembayaran**     | Midtrans (Sandbox)                 |
| **Email**          | Resend                             |

---

## 🛠️ Panduan Instalasi

### 1. Prasyarat
- [Bun](https://bun.sh/) sudah terinstal di sistem Anda.
- Akun **Supabase**, **Midtrans (Sandbox)**, dan **Resend**.

---

### 2. Clone Repository
```bash
git clone https://github.com/husnifata/sertifikat-otomatis.git
cd sertifikat-otomatis
3. Instalasi Dependensi
bash
Copy
Edit
bun install
4. Konfigurasi Environment
Buat file .env di root project:

env
Copy
Edit
# Supabase
VITE_SUPABASE_URL="https://URL_PROYEK_ANDA.supabase.co"
VITE_SUPABASE_ANON_KEY="KUNCI_ANON_PUBLIC_ANDA"

# Midtrans
VITE_MIDTRANS_CLIENT_KEY="SB-Mid-client-ANDA"
5. Setup Supabase
Buat Proyek Baru di Supabase.

Buat Bucket Storage:

templates (public) — Template sertifikat.

generated-certificates (public) — Sertifikat yang sudah dibuat.

foto-sertifikat (public) — Foto pengguna.

Buat Tabel orders dengan kolom:

id (uuid) — Primary key.

created_at (timestamp).

user_name (text).

user_email (text).

photo_url (text).

midtrans_order_id (text).

status (text).

Buat Policies untuk akses Storage dan Tabel.

Setup Edge Functions:

create-midtrans-transaction

midtrans-webhook-handler

generate-certificate

send-certificate-email

Atur Secrets di Project Settings > Edge Functions:

MIDTRANS_SERVER_KEY

SUPABASE_SERVICE_ROLE_KEY

RESEND_API_KEY

Pastikan verify_jwt = false untuk midtrans-webhook-handler.

6. Setup Midtrans
Daftar akun Midtrans Sandbox.

Ambil Client Key & Server Key.

Masukkan Client Key ke .env (Frontend) dan Server Key ke Secrets Supabase.

Atur Payment Notification URL di:

sql
Copy
Edit
Settings > Snap Preferences > System Settings
Gunakan URL midtrans-webhook-handler.

7. Setup Resend
Daftar di Resend.

Ambil API Key dan masukkan ke Secrets Supabase.

8. Jalankan Proyek
bash
Copy
Edit
bun dev
Aplikasi akan berjalan di http://localhost:5173.

⚙️ Alur Kerja Aplikasi
mermaid
Copy
Edit
flowchart TD
    A[Pengguna Isi Form] --> B[Upload Foto ke Supabase]
    B --> C[Create Midtrans Transaction]
    C --> D[Popup Pembayaran Midtrans]
    D --> E[Webhook Midtrans -> Supabase]
    E --> F[Verifikasi & Update Status]
    F --> G[Generate Sertifikat]
    G --> H[Kirim Sertifikat via Email]
📜 Lisensi
Proyek ini dibuat untuk tujuan edukasi dan dapat digunakan secara bebas sesuai kebutuhan.
