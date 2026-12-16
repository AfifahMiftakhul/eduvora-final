# Eduvora — Frontend
Website pencari guru privat SD di Sleman.

## Menjalankan
Dari folder utama:
```bash
python3 -m http.server 5500
```
Buka `http://localhost:5500`.

## Status
Frontend berisi halaman publik, Orang Tua, Guru, Admin, komponen responsif, navigasi, pencarian demonstrasi, dan simulasi permintaan dengan localStorage.

## Belum aktif
OTP email, autentikasi nyata, otorisasi role, database, upload file, notifikasi, dan pembayaran. Semua akan diintegrasikan dengan Supabase pada tahap berikutnya. Jangan gunakan data demo sebagai data produksi.

## Keamanan
- Admin tidak memiliki registrasi publik.
- Jangan simpan secret/service_role key di browser.
- Aktifkan RLS pada seluruh tabel.
- Perubahan status pembayaran harus diverifikasi oleh backend/layanan pembayaran, bukan hanya JavaScript frontend.
