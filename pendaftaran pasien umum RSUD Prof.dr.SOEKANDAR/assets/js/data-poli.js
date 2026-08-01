/* =========================================================
   Data jadwal poliklinik RSUD Prof. dr. Soekandar
   Kode hari: 1 Senin, 2 Selasa, 3 Rabu, 4 Kamis, 5 Jumat, 6 Sabtu
   aturan:
     rabuKe24    -> praktik Rabu hanya minggu ke-2 dan ke-4
     rabuKe135   -> praktik Rabu hanya minggu ke-1, ke-3, dan ke-5
     kamisGenap  -> praktik Kamis hanya pada tanggal genap
     kamisGanjil -> praktik Kamis hanya pada tanggal ganjil
     selang2mgg  -> jadwal bertanda * bergantian tiap 2 minggu
   ========================================================= */

var NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var JAM_PAGI = '08.00 s/d selesai';

var DATA_POLI = [
  /* ---------------- POLIKLINIK REGULER ---------------- */
  {
    id: 'penyakit-dalam', nama: 'KLINIK PENYAKIT DALAM', jenis: 'reguler',
    dokter: [
      { nama: 'dr. M. Jumali Dawam, Sp.PD', hari: [1, 2, 3], jam: JAM_PAGI },
      { nama: 'dr. Linda Febriana D.P, Sp.PD', hari: [1, 3, 4], jam: JAM_PAGI },
      { nama: 'dr. Endah Tatyana, Sp.PD', hari: [2, 5], jam: JAM_PAGI },
      { nama: 'dr. Siti Musirroh, Sp.PD', hari: [4, 5, 6], jam: JAM_PAGI },
      { nama: 'dr. Ahmad Zamahsyari, Sp.PD', hari: [6], jam: JAM_PAGI }
    ]
  },
  {
    id: 'jantung', nama: 'KLINIK JANTUNG', jenis: 'reguler',
    dokter: [
      { nama: 'dr. Hanang A A, Sp. JP., FIHA', hari: [2, 3, 4], jam: JAM_PAGI,
        aturan: 'rabuKe24', catatan: 'Rabu hanya minggu ke-2 dan ke-4' },
      { nama: 'dr. Okky W F, Sp. JP., FIHA', hari: [1, 3, 5], jam: JAM_PAGI,
        aturan: 'rabuKe135', catatan: 'Rabu hanya minggu ke-1, ke-3, dan ke-5' },
      { nama: 'dr. Rachmat Ageng P, Sp. JP', hari: [6], jam: JAM_PAGI }
    ]
  },
  {
    id: 'kandungan', nama: 'KLINIK KANDUNGAN & KEBIDANAN', jenis: 'reguler',
    catatanKlinik: 'Tanda * berarti jadwal bergantian tiap 2 minggu.',
    dokter: [
      { nama: 'dr. M.N. Akbar, Sp. OG', hari: [1, 4], jam: JAM_PAGI, aturan: 'selang2mgg', catatan: 'Kamis bergantian tiap 2 minggu' },
      { nama: 'dr. Mira Kusuma W, Sp. OG', hari: [2, 5], jam: JAM_PAGI, aturan: 'selang2mgg', catatan: 'Jumat bergantian tiap 2 minggu' },
      { nama: 'dr. Reza Artha B. N, Sp. OG', hari: [3, 4], jam: JAM_PAGI, aturan: 'selang2mgg', catatan: 'Kamis bergantian tiap 2 minggu' },
      { nama: 'dr. Sukma Dewi P, Sp. OG', hari: [5, 6], jam: JAM_PAGI, aturan: 'selang2mgg', catatan: 'Jumat bergantian tiap 2 minggu' }
    ]
  },
  {
    id: 'kb', nama: 'KLINIK KB', jenis: 'reguler',
    dokter: [
      { nama: 'dr. M.N. Akbar, Sp. OG', hari: [1], jam: JAM_PAGI },
      { nama: 'dr. Reza Artha B. N, Sp. OG', hari: [3], jam: JAM_PAGI },
      { nama: 'dr. Mira Kusuma W, Sp. OG', hari: [5], jam: JAM_PAGI },
      { nama: 'dr. Sukma Dewi P, Sp. OG', hari: [6], jam: JAM_PAGI }
    ]
  },
  {
    id: 'paru', nama: 'KLINIK PARU', jenis: 'reguler',
    dokter: [ { nama: 'dr. Gigih Setijawan, Sp. P, MARS, FISR', hari: [1, 3], jam: JAM_PAGI } ]
  },
  {
    id: 'mdr', nama: 'KLINIK MDR', jenis: 'reguler',
    dokter: [ { nama: 'dr. Gigih Setijawan, Sp. P, MARS, FISR', hari: [4, 5, 6], jam: JAM_PAGI } ]
  },
  {
    id: 'gigi', nama: 'KLINIK GIGI & MULUT', jenis: 'reguler',
    dokter: [
      { nama: 'drg. Rizky Harris, Sp. KG', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI },
      { nama: 'drg. Emi Indrawati, Sp. PM', hari: [1, 2, 3, 4, 5], jam: JAM_PAGI },
      { nama: 'drg. Yudhi Widia, Sp. Perio', hari: [1, 3, 6], jam: JAM_PAGI },
      { nama: 'drg. Bagus Priambodo, M.Kes', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI }
    ]
  },
  {
    id: 'mata', nama: 'KLINIK MATA', jenis: 'reguler',
    dokter: [
      { nama: 'dr. Fadjar Halomoan, Sp. M', hari: [1, 3, 5], jam: JAM_PAGI },
      { nama: 'dr. Lailus Sofatul L, Sp. M', hari: [2, 4, 6], jam: JAM_PAGI }
    ]
  },
  {
    id: 'kulit', nama: 'KLINIK KULIT & KELAMIN', jenis: 'reguler',
    dokter: [
      { nama: 'dr. Asri Rahmawati, Sp. DVE, FINSDV', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI,
        catatan: 'Sabtu khusus tindakan operasi' }
    ]
  },
  {
    id: 'vct', nama: 'KLINIK VCT', jenis: 'reguler',
    dokter: [
      { nama: 'dr. Endah Tatyana, Sp.PD', hari: [2], jam: JAM_PAGI },
      { nama: 'dr. M. Jumali Dawam, Sp.PD', hari: [3, 4], jam: JAM_PAGI }
    ]
  },
  {
    id: 'jiwa', nama: 'KLINIK JIWA', jenis: 'reguler',
    dokter: [ { nama: 'dr. Ina Dewi Ardiyani, Sp. KJ', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI } ]
  },
  {
    id: 'mcu', nama: 'KLINIK MCU', jenis: 'reguler',
    dokter: [ { nama: 'dr. Andy Prasetyo', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI } ]
  },
  {
    id: 'bedah-umum', nama: 'KLINIK BEDAH UMUM', jenis: 'reguler',
    dokter: [
      { nama: 'dr. Zainul Muhtarom, Sp.B', hari: [1, 2, 3], jam: JAM_PAGI },
      { nama: 'dr. Yohni Wahyu F, Sp. B', hari: [4, 5, 6], jam: JAM_PAGI }
    ]
  },
  {
    id: 'bedah-onkologi', nama: 'KLINIK BEDAH ONKOLOGI', jenis: 'reguler',
    dokter: [ { nama: 'dr. Djoko S, Sp. B (K) Onk', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI } ]
  },
  {
    id: 'bedah-anak', nama: 'KLINIK BEDAH ANAK', jenis: 'reguler',
    dokter: [ { nama: 'dr. Purnawirawanto, Sp. B, Sp. BA, Sub. Sp. Digestive', hari: [3, 5], jam: '11.00 - 15.00' } ]
  },
  {
    id: 'bedah-saraf', nama: 'KLINIK BEDAH SARAF', jenis: 'reguler',
    dokter: [ { nama: 'dr. Firman N C, M.Kes., Sp.BS, FINSS', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI } ]
  },
  {
    id: 'anak', nama: 'KLINIK ANAK', jenis: 'reguler',
    dokter: [
      { nama: 'dr. Sofia Wardhani, Sp. A', hari: [1, 3, 5], jam: JAM_PAGI },
      { nama: 'dr. Rewina Intan A, Sp. A', hari: [2, 6], jam: JAM_PAGI },
      { nama: 'dr. Anggono R.A.S, Sp. A', hari: [4], jam: JAM_PAGI }
    ]
  },
  {
    id: 'tht', nama: 'KLINIK THT', jenis: 'reguler',
    dokter: [ { nama: 'dr. Widiatmoko B, Sp. THT-KL', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI } ]
  },
  {
    id: 'orthopedi', nama: 'KLINIK ORTHOPEDI', jenis: 'reguler',
    dokter: [
      { nama: 'dr. Arif Prakoso, Sp. OT', hari: [1, 2, 3], jam: JAM_PAGI },
      { nama: 'dr. Irasiqin W S, Sp. OT', hari: [4, 5, 6], jam: JAM_PAGI }
    ]
  },
  {
    id: 'saraf', nama: 'KLINIK SARAF (NEUROLOGI)', jenis: 'reguler',
    dokter: [
      { nama: 'dr. Soekrisno Adi, Sp. N', hari: [1, 3], jam: JAM_PAGI },
      { nama: 'dr. Heru Rustiadi, Sp. N', hari: [2, 4, 5], jam: JAM_PAGI,
        aturan: 'kamisGenap', catatan: 'Kamis hanya tanggal genap' },
      { nama: 'dr. Ineke Rosalia, Sp.N', hari: [4, 6], jam: JAM_PAGI,
        aturan: 'kamisGanjil', catatan: 'Kamis hanya tanggal ganjil' }
    ]
  },
  {
    id: 'saraf-eeg', nama: 'KLINIK SARAF (EEG)', jenis: 'reguler',
    catatanKlinik: 'Layanan pemeriksaan EEG.',
    dokter: [ { nama: 'dr. Ineke Rosalia, Sp.N', hari: [3], jam: JAM_PAGI } ]
  },
  {
    id: 'geriatri', nama: 'KLINIK GERIATRI', jenis: 'reguler',
    dokter: [
      { nama: 'dr. M. Jumali Dawam, Sp. PD', hari: [1, 3], jam: JAM_PAGI },
      { nama: 'dr. Endah Tatyana, Sp. PD', hari: [2, 5], jam: JAM_PAGI },
      { nama: 'dr. Linda Febriana D.P, Sp. PD', hari: [4], jam: JAM_PAGI },
      { nama: 'dr. Ahmad Zamahsyari, Sp.PD', hari: [4, 6], jam: JAM_PAGI }
    ]
  },
  {
    id: 'urologi', nama: 'KLINIK UROLOGI', jenis: 'reguler',
    dokter: [
      { nama: 'dr. Ardhito Rachman, Sp. U', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI },
      { nama: 'dr. Fikri Alam Riza P, Sp. U', hari: [2, 4, 6], jam: JAM_PAGI }
    ]
  },
  {
    id: 'eswl', nama: 'KLINIK ESWL', jenis: 'reguler',
    dokter: [ { nama: 'dr. Ardhito Rachman, Sp. U', hari: [1, 3, 5], jam: JAM_PAGI } ]
  },
  {
    id: 'rehab-medik', nama: 'KLINIK REHABILITASI MEDIK', jenis: 'reguler',
    dokter: [
      { nama: 'dr. Sri Hanowo, Sp. KFR', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI },
      { nama: 'dr. Fauza Alfin, Sp. KFR', hari: [1, 2, 3, 4, 5, 6], jam: JAM_PAGI }
    ]
  },

  /* ---------------- POLIKLINIK SORE ---------------- */
  {
    id: 'sore-bedah-umum', nama: 'KLINIK SPESIALIS BEDAH UMUM', jenis: 'sore',
    dokter: [ { nama: 'dr. Yohni Wahyu F, Sp. B', hari: [1], jam: '15.00 - 17.00' } ]
  },
  {
    id: 'sore-bedah-tulang', nama: 'KLINIK SPESIALIS BEDAH TULANG BELAKANG', jenis: 'sore',
    dokter: [ { nama: 'dr. Adi Rijana P, Sp. OT (K) Spine', hari: [1, 3, 5], jam: '15.00 - 18.00' } ]
  },
  {
    id: 'sore-penyakit-dalam', nama: 'KLINIK SPESIALIS PENYAKIT DALAM', jenis: 'sore',
    dokter: [
      { nama: 'dr. Siti Mussiroh, Sp. PD', hari: [2, 3], jam: '15.00 - 17.00' },
      { nama: 'dr. Ahmad Zamahsyari, Sp. PD', hari: [2, 3, 4, 6],
        jamPerHari: { 2: '16.00 - 19.00', 3: '15.30 - 20.00', 4: '15.30 - 20.00', 6: '14.00 - 18.00' },
        jam: 'Selasa 16.00-19.00, Rabu & Kamis 15.30-20.00, Sabtu 14.00-18.00' }
    ]
  },
  {
    id: 'sore-neurologi', nama: 'KLINIK SPESIALIS NEUROLOGI', jenis: 'sore',
    dokter: [ { nama: 'dr. Ineke Rosalia, Sp.N', hari: [2], jam: '14.30 - 16.00' } ]
  },
  {
    id: 'sore-orthopedi', nama: 'KLINIK SPESIALIS ORTHOPEDI', jenis: 'sore',
    dokter: [ { nama: 'dr. Muammar H.B, Sp. OT', hari: [3, 5], jam: '15.00 - 17.00' } ]
  },
  {
    id: 'sore-paru', nama: 'KLINIK SPESIALIS PARU', jenis: 'sore',
    dokter: [ { nama: 'dr. Gigih Setijawan, Sp. P, MARS, FISR', hari: [4], jam: '17.00 - 19.00' } ]
  }
];

/* Ubah daftar hari menjadi teks ringkas, contoh: [1,2,3] -> "Senin - Rabu" */
function ringkasHari(hari) {
  if (!hari || !hari.length) return '-';
  var urut = hari.slice().sort(function (a, b) { return a - b; });
  var berurutan = urut.every(function (h, i) { return i === 0 || h === urut[i - 1] + 1; });
  if (berurutan && urut.length >= 3) {
    return NAMA_HARI[urut[0]] + ' - ' + NAMA_HARI[urut[urut.length - 1]];
  }
  return urut.map(function (h) { return NAMA_HARI[h]; }).join(', ');
}

/* Minggu ke berapa dalam bulan (1-5) */
function mingguKe(tanggal) {
  return Math.floor((tanggal.getDate() - 1) / 7) + 1;
}

/* Cek apakah dokter praktik pada tanggal tertentu */
function dokterPraktik(dokter, tanggal) {
  var hari = tanggal.getDay();
  if (hari === 0) return false;                 // Minggu libur
  if (dokter.hari.indexOf(hari) === -1) return false;
  var mk = mingguKe(tanggal);
  var tgl = tanggal.getDate();
  switch (dokter.aturan) {
    case 'rabuKe24':   return hari === 3 ? (mk === 2 || mk === 4) : true;
    case 'rabuKe135':  return hari === 3 ? (mk === 1 || mk === 3 || mk === 5) : true;
    case 'kamisGenap': return hari === 4 ? tgl % 2 === 0 : true;
    case 'kamisGanjil':return hari === 4 ? tgl % 2 === 1 : true;
    default:           return true;
  }
}

/* Jam praktik dokter pada hari tertentu */
function jamDokter(dokter, hari) {
  if (dokter.jamPerHari && dokter.jamPerHari[hari]) return dokter.jamPerHari[hari];
  return dokter.jam;
}

function cariKlinik(id) {
  for (var i = 0; i < DATA_POLI.length; i++) if (DATA_POLI[i].id === id) return DATA_POLI[i];
  return null;
}