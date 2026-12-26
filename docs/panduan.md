# ReplyTriage · Panduan singkat

**Untuk memilah komentar secara gratis, cukup buka `index.html`.** Aturan penyaringan berjalan di komputer Anda, tanpa koneksi internet, akun, pelacakan, atau API key.

## Coba dengan tiga komentar

1. Unduh ZIP dari GitHub melalui **Code → Download ZIP**, lalu ekstrak seluruh isinya. Buka folder hasil ekstraksi dan klik dua kali `index.html`.
2. Klik **导入评论** (impor komentar). Salin tiga baris di bawah ini ke kolom komentar. Masukkan satu komentar per baris, lalu klik **开始筛选** (mulai menyaring).

```text
Kak, berapa harga dua pcs? Bisa kirim ke Bandung?
Bagus banget warnanya!
Ada stok ukuran M? Mau pesan hari ini.
```

3. Periksa hasilnya. Pada contoh di atas, komentar pertama menanyakan harga dan pengiriman. Komentar ketiga menanyakan stok dan ingin memesan hari ini. Dahulukan keduanya, lalu balas sendiri di platform asal setelah membaca konteksnya.

## Gunakan data sendiri

Salin komentar yang boleh Anda olah dari Douyin, Xiaohongshu, TikTok, atau Instagram. Anda juga bisa memakai data yang diizinkan untuk diekspor. Aplikasi ini tidak mengambil komentar otomatis atau mengirim pesan.

- Untuk CSV, beri judul kolom `text`, isi satu komentar per baris, lalu simpan sebagai CSV UTF-8.
- Untuk JSON, coba `[{"text":"Ada stok ukuran M?"}]`.

## Opsional · Tinjauan AI berbayar

Di Windows dengan Python 3.10 atau lebih baru, jalankan `start.cmd` atau `python serve.py`. Buka alamat lokal yang ditampilkan dan biarkan jendela terminal tetap terbuka.

Gunakan [API key milik Anda](https://platform.deepseek.com/api_keys). Periksa [tarif resmi](https://api-docs.deepseek.com/quick_start/pricing/) dan saldo terlebih dahulu. Jika perlu, [isi saldo langsung di DeepSeek](https://platform.deepseek.com/top_up). Jangan mengirim key, uang, kode verifikasi, atau tangkapan layar akun kepada siapa pun yang menawarkan bantuan.

1. Centang satu komentar contoh, lalu klik **AI 复核** (tinjau dengan AI). Saat memakai data nyata, hapus dulu nama, nomor telepon, dan alamat.
2. Pastikan alamat `http://127.0.0.1` beserta nomor port cocok dengan yang muncul di terminal Anda. Masukkan key di jendela yang muncul setiap kali meninjau. Jangan gunakan komputer milik orang lain atau situs pihak ketiga.
3. Periksa kembali teks yang dipilih. Jika setuju dengan pengiriman data dan biayanya, centang kotak persetujuan, lalu klik **确认发送** (konfirmasi pengiriman). Teks komentar terpilih akan dikirim ke DeepSeek. Batasnya 10 komentar per permintaan dan 800 karakter per komentar. Biaya bergantung pada panjang masukan dan jawaban model. Periksa penggunaan di akun DeepSeek sebelum mengulangi permintaan.
4. Tutup halaman dan tekan `Ctrl+C` di terminal untuk menghentikan layanan lokal.

Jika key bocor, segera cabut atau hapus key tersebut di halaman pengelolaan API key dan periksa penggunaan akun. Anda tetap bisa memakai `index.html` secara lokal tanpa biaya API.
