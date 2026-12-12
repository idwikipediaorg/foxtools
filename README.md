# FoxTools

FoxTools adalah kumpulan gadget JavaScript MediaWiki untuk membantu pengguna
terkonfirmasi dan pengurus Wikipedia dalam pelaporan, perlindungan, penghapusan,
pemblokiran, dan pengembalian revisi. Versi pada kode utama saat ini adalah
`5.0`.

## Struktur sumber

| Berkas lokal | Halaman wiki |
| --- | --- |
| `modules/main.js` | `MediaWiki:Gadget-FoxTools-Central.js` |
| `modules/block.js` | `MediaWiki:Gadget-FoxTools-Block.js` |
| `modules/delete.js` | `MediaWiki:Gadget-FoxTools-Delete.js` |
| `modules/preference.js` | `MediaWiki:Gadget-FoxTools-Preference.js` |
| `modules/protect.js` | `MediaWiki:Gadget-FoxTools-Protect.js` |
| `modules/report.js` | `MediaWiki:Gadget-FoxTools-Report.js` |
| `modules/rollback.js` | `MediaWiki:Gadget-FoxTools-Rollback.js` |
| `modules/styles.css` | `MediaWiki:Gadget-FoxTools-Styles.css` |

`main.js` adalah pemuat pusat: berkas ini membuat objek `window.FoxTools`,
memuat preferensi pengguna, mengimpor modul yang diaktifkan, dan memuat
stylesheet terpusat. Nama lokal `delete.js` dan `preference.js` sesuai dengan
nama modul wiki `Delete` dan `Preference`.

## Modul

| Modul | Fungsi dan cakupan |
| --- | --- |
| `Block` | Menyediakan formulir pemblokiran pada halaman kontribusi pengguna; hanya untuk pengurus. Pilihan alasan dan durasi berasal dari JSON. |
| `Delete` | Mengirim penghapusan cepat atau menghapus halaman; hanya untuk pengurus pada halaman yang sesuai. Pilihan KPC dan teks pemberitahuan berasal dari JSON. |
| `Protect` | Mengirim permintaan perlindungan halaman; pengurus juga dapat langsung melindungi halaman. Durasi perlindungan berasal dari JSON. |
| `Report` | Membuat formulir pelaporan untuk jenis laporan yang tersedia. Jenisnya berasal dari JSON. |
| `Rollback` | Menambahkan tombol pengembalian atau pemulihan revisi pada kontribusi, riwayat, dan halaman beda revisi. |
| `Preference` | Mengatur iklan ringkasan suntingan dan modul yang diaktifkan. |

Preferensi disimpan pada `User:<nama pengguna>/Preferensi-FoxTools.json`.
Jika halaman preferensi belum ada atau tidak dapat dibaca, pemuat mencoba
membuat preferensi bawaan dengan modul `Report`, `Protect`, `Delete`, `Block`,
dan `Rollback`. Modul `Preference` dimuat terpisah dari daftar modul yang dapat
dipilih.

## Data pilihan JSON

Data pilihan disimpan terpisah dari JavaScript. Saat dialog dibuka, modul
membacanya melalui API MediaWiki dari halaman berikut:

| Berkas lokal | Halaman wiki |
| --- | --- |
| `reason-duration-val/block.json` | `MediaWiki:Gadget-FoxTools-Block.json` |
| `reason-duration-val/delete.json` | `MediaWiki:Gadget-FoxTools-Delete.json` |
| `reason-duration-val/protect.json` | `MediaWiki:Gadget-FoxTools-Protect.json` |
| `reason-duration-val/report.json` | `MediaWiki:Gadget-FoxTools-Report.json` |

Setiap pilihan berupa objek dengan `value` (nilai yang dikirim ke aksi) dan
`label` (teks yang ditampilkan). Pertahankan nilai bawaan agar cocok dengan
salah satu `value` pada daftar terkait.

- `block.json`: daftar `reasons` dan `durations`, dengan `defaultReason` dan
  `defaultDuration`.
- `protect.json`: daftar `durations` dan `defaultDuration`.
- `report.json`: daftar `types` dan `defaultType`.
- `delete.json`: kelompok alasan di bawah `reasons` (`generalCodes`,
  `otherCodes`, `combinedCodes`, `generalText`, `otherText`, dan
  `combinedText`); nilai pilihan bawaan masing-masing di bawah `defaults`;
  serta pemetaan kode ke teks pemberitahuan pada `fullTextByCode`.

Publikasikan isi berkas JSON lokal ke halaman wiki yang sesuai. Jika halaman
JSON tidak ada, tidak dapat dibaca, atau strukturnya tidak valid, FoxTools
menampilkan pemberitahuan dan tidak membuka dialog modul tersebut.

## Persyaratan dan pemeriksaan

- Jalankan gadget pada wiki dengan `mw`, jQuery, `mw.Api`, dan fungsi
  `importScript` serta `importStylesheet`.
- Pemuat pusat membatasi akses awal ke pengguna dalam grup `autoconfirmed`,
  `confirmed`, atau `sysop`. Modul tertentu memiliki pembatasan tambahan.
- Setelah mengubah CSS, JavaScript, atau JSON, salin/publikasikan versi lokal
  ke halaman wiki yang tercantum di atas; perubahan lokal tidak otomatis
  memperbarui wiki.
- Periksa sintaks JavaScript dengan `node --check modules/nama-berkas.js`.
- Periksa berkas JSON dengan `python3 -m json.tool
  reason-duration-val/nama-berkas.json`.
