# Kontrak reservasi

Seluruh prosedur memakai /api/trpc. Query menggunakan GET dan mutasi menggunakan POST. Identitas berasal dari cookie Supabase dan diverifikasi di server. Jangan menerima ID pemain, tarif, status pembayaran atau peran yang diklaim client.

- publicVenue.availability menerima slug, tanggal lokal dan durasi. Hasil publik hanya berisi informasi venue, harga per interval, ketersediaan dan kebijakan.
- booking.createCheckout memeriksa ulang slot, total yang disetujui dan idempotency key. Kegagalan tidak boleh meninggalkan sebagian transaksi.
- booking.getMine dan booking.detail hanya mengembalikan booking pemain yang sedang masuk.
- booking.cancel dan booking.reschedule harus menjaga histori dan alokasi aktif.
- venueCalendar membatasi pembacaan dan perubahan pada keanggotaan venue.

Gunakan UNAUTHORIZED untuk sesi tidak sah, FORBIDDEN untuk peran tanpa izin, NOT_FOUND untuk resource di luar cakupan, CONFLICT untuk perubahan harga atau slot dan BAD_REQUEST untuk input tidak valid.
