# Rencana verifikasi UI

Uji P02–P08 dari jadwal venue ke verifikasi email, pengembalian pilihan slot, konfirmasi dan status. Periksa R01–R02 dengan dua akun dan V02–V04 dengan staf dari dua venue. Cek tampilan kosong, koneksi gagal, harga berubah, slot bentrok dan navigasi ulang setelah refresh.

## Login email

Buka /masuk, isi email, lalu masukkan kode dari template Supabase berisi `{{ .Token }}` di /verifikasi pada tab yang sama. Email sementara disimpan di sessionStorage. Kode hanya diverifikasi oleh Supabase. Tombol Keluar mengakhiri sesi lokal. Profil dibuat saat akun terverifikasi pertama kali membuka area privat. Akses /admin memerlukan venue_members dan /platform memerlukan profiles.platform_admin.
