/* =========================================================
   app.js - Fungsi bersama seluruh halaman
   RSUD Prof. dr. Soekandar
   ========================================================= */

/* ---------- Penyimpanan aman (localStorage dengan cadangan memori) ---------- */
var Simpan = (function () {
  var memori = {};
  var adaLS = false;
  try {
    window.localStorage.setItem('__uji__', '1');
    window.localStorage.removeItem('__uji__');
    adaLS = true;
  } catch (e) { adaLS = false; }

  return {
    ambil: function (kunci, bawaan) {
      try {
        if (adaLS) {
          var v = window.localStorage.getItem(kunci);
          return v === null ? bawaan : JSON.parse(v);
        }
      } catch (e) {}
      return Object.prototype.hasOwnProperty.call(memori, kunci) ? memori[kunci] : bawaan;
    },
    taruh: function (kunci, nilai) {
      try {
        if (adaLS) { window.localStorage.setItem(kunci, JSON.stringify(nilai)); return; }
      } catch (e) {}
      memori[kunci] = nilai;
    },
    hapus: function (kunci) {
      try { if (adaLS) { window.localStorage.removeItem(kunci); return; } } catch (e) {}
      delete memori[kunci];
    }
  };
})();

var KUNCI = {
  akun: 'rsud_akun',
  sesi: 'rsud_sesi',
  ingat: 'rsud_ingat',
  pasien: 'rsud_pasien',
  riwayat: 'rsud_riwayat',
  draf: 'rsud_draf_pendaftaran',
  bukti: 'rsud_bukti_terakhir'
};

/* ---------- Bantuan umum ---------- */
function el(id) { return document.getElementById(id); }
function qs(sel, induk) { return (induk || document).querySelector(sel); }
function qsa(sel, induk) { return Array.prototype.slice.call((induk || document).querySelectorAll(sel)); }

function inisial(nama) {
  if (!nama) return 'P';
  var bagian = nama.replace(/^(dr\.|drg\.|Tn\.|Ny\.|An\.)\s*/i, '').trim().split(/\s+/);
  return (bagian[0][0] + (bagian[1] ? bagian[1][0] : '')).toUpperCase();
}

function samarNIK(nik) {
  if (!nik || nik.length < 16) return nik || '';
  return nik.slice(0, 4) + ' •••• •••• ' + nik.slice(12);
}

function samarPassword(pass) {
  return new Array((pass || '').length + 1).join('•');
}

var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
             'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

function keTanggal(teks) {
  if (!teks) return null;
  var p = String(teks).split('-');
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}

function keIso(d) {
  var b = ('0' + (d.getMonth() + 1)).slice(-2);
  var t = ('0' + d.getDate()).slice(-2);
  return d.getFullYear() + '-' + b + '-' + t;
}

function tanggalPanjang(teks) {
  var d = keTanggal(teks);
  if (!d) return '-';
  return NAMA_HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear();
}

function tanggalPendek(teks) {
  var d = keTanggal(teks);
  if (!d) return '-';
  return d.getDate() + ' ' + BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear();
}

function hitungUmur(tglLahir) {
  var l = keTanggal(tglLahir);
  if (!l) return '';
  var kini = new Date();
  var tahun = kini.getFullYear() - l.getFullYear();
  var bulan = kini.getMonth() - l.getMonth();
  if (bulan < 0 || (bulan === 0 && kini.getDate() < l.getDate())) { tahun--; bulan += 12; }
  if (kini.getDate() < l.getDate()) bulan--;
  if (bulan < 0) bulan += 12;
  return tahun + ' tahun ' + bulan + ' bulan';
}

function umurTahun(tglLahir) {
  var l = keTanggal(tglLahir);
  if (!l) return 0;
  var kini = new Date();
  var t = kini.getFullYear() - l.getFullYear();
  var m = kini.getMonth() - l.getMonth();
  if (m < 0 || (m === 0 && kini.getDate() < l.getDate())) t--;
  return t;
}

/* Tanggal pelayanan paling awal: H-1, jadi minimal besok. Minggu dilewati. */
function tanggalPelayananMinimal() {
  var d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return d;
}

function acakAngka(panjang) {
  var s = '';
  for (var i = 0; i < panjang; i++) s += Math.floor(Math.random() * 10);
  return s;
}

/* ---------- Simulasi bridging data kependudukan (Dukcapil) ---------- */
var WILAYAH = {
  '3516': { kabupaten: 'KABUPATEN MOJOKERTO', provinsi: 'JAWA TIMUR' },
  '3576': { kabupaten: 'KOTA MOJOKERTO', provinsi: 'JAWA TIMUR' },
  '3515': { kabupaten: 'KABUPATEN SIDOARJO', provinsi: 'JAWA TIMUR' },
  '3517': { kabupaten: 'KABUPATEN JOMBANG', provinsi: 'JAWA TIMUR' }
};
var KECAMATAN = ['MOJOSARI', 'PUNGGING', 'NGORO', 'DLANGGU', 'KUTOREJO', 'GONDANG', 'TRAWAS', 'PACET'];
var DESA = ['BELAHANTENGAH', 'SEDURI', 'KEMBANGSRI', 'WATESNEGORO', 'JAPAN', 'KEDUNGGEMPOL', 'PESANGGRAHAN'];

/* Data contoh yang sudah "terdaftar" di Dukcapil */
var DUKCAPIL = {
  '3516010101900001': {
    nama: 'AHMAD FAUZI', tempatLahir: 'MOJOKERTO', tglLahir: '1990-01-01', jk: 'Laki-laki',
    alamat: 'DSN. KRAJAN', rt: '002', rw: '003', desa: 'BELAHANTENGAH', kecamatan: 'MOJOSARI',
    kabupaten: 'KABUPATEN MOJOKERTO', provinsi: 'JAWA TIMUR', agama: 'Islam', pendidikan: 'S1',
    status: 'Kawin', namaOrangTua: 'SUPARDI'
  },
  '3516014503930002': {
    nama: 'SITI AMINAH', tempatLahir: 'MOJOKERTO', tglLahir: '1993-03-05', jk: 'Perempuan',
    alamat: 'DSN. KRAJAN', rt: '002', rw: '003', desa: 'BELAHANTENGAH', kecamatan: 'MOJOSARI',
    kabupaten: 'KABUPATEN MOJOKERTO', provinsi: 'JAWA TIMUR', agama: 'Islam', pendidikan: 'D3',
    status: 'Kawin', namaOrangTua: 'MARSUDI'
  },
  '3516011209180003': {
    nama: 'RAFA PRATAMA', tempatLahir: 'MOJOKERTO', tglLahir: '2018-09-12', jk: 'Laki-laki',
    alamat: 'DSN. KRAJAN', rt: '002', rw: '003', desa: 'BELAHANTENGAH', kecamatan: 'MOJOSARI',
    kabupaten: 'KABUPATEN MOJOKERTO', provinsi: 'JAWA TIMUR', agama: 'Islam',
    pendidikan: 'Tidak/belum sekolah', status: 'Belum kawin', namaOrangTua: 'AHMAD FAUZI'
  }
};

var NAMA_PRIA = ['BUDI', 'AGUS', 'RIZAL', 'HERU', 'YUDI', 'BAMBANG', 'ANDIKA', 'FAJAR'];
var NAMA_WANITA = ['SITI', 'DEWI', 'INDAH', 'LILIS', 'NUR', 'RATNA', 'WULAN', 'ANISA'];
var NAMA_BELAKANG_PRIA = ['SANTOSO', 'WIJAYA', 'PRATAMA', 'HIDAYAT', 'MAULANA', 'SAPUTRA'];
var NAMA_BELAKANG_WANITA = ['RAHAYU', 'LESTARI', 'KUSUMA', 'ANGGRAINI', 'SAFITRI', 'WULANDARI'];

/* Ambil data kependudukan dari NIK. NIK Indonesia memuat kode wilayah dan tanggal lahir. */
function bridgingNIK(nik) {
  if (!nik || nik.length !== 16) return null;
  if (DUKCAPIL[nik]) return JSON.parse(JSON.stringify(DUKCAPIL[nik]));

  var kodeKab = nik.slice(0, 4);
  var wil = WILAYAH[kodeKab] || { kabupaten: 'KABUPATEN MOJOKERTO', provinsi: 'JAWA TIMUR' };

  var dd = parseInt(nik.slice(6, 8), 10);
  var mm = parseInt(nik.slice(8, 10), 10);
  var yy = parseInt(nik.slice(10, 12), 10);
  var perempuan = dd > 40;
  if (perempuan) dd -= 40;
  if (dd < 1 || dd > 31) dd = 1;
  if (mm < 1 || mm > 12) mm = 1;
  var kini = new Date().getFullYear() % 100;
  var tahun = yy <= kini ? 2000 + yy : 1900 + yy;

  var seed = parseInt(nik.slice(12), 10) || 1;
  var depan = perempuan ? NAMA_WANITA : NAMA_PRIA;
  var belakang = perempuan ? NAMA_BELAKANG_WANITA : NAMA_BELAKANG_PRIA;
  var nama = depan[seed % depan.length] + ' ' + belakang[(seed >> 2) % belakang.length];

  return {
    nama: nama,
    tempatLahir: wil.kabupaten.replace('KABUPATEN ', '').replace('KOTA ', ''),
    tglLahir: tahun + '-' + ('0' + mm).slice(-2) + '-' + ('0' + dd).slice(-2),
    jk: perempuan ? 'Perempuan' : 'Laki-laki',
    alamat: 'DSN. KRAJAN',
    rt: ('0' + (seed % 20 + 1)).slice(-3),
    rw: ('00' + (seed % 8 + 1)).slice(-3),
    desa: DESA[seed % DESA.length],
    kecamatan: KECAMATAN[seed % KECAMATAN.length],
    kabupaten: wil.kabupaten,
    provinsi: wil.provinsi,
    agama: 'Islam',
    pendidikan: 'SMA/SMK',
    status: 'Belum kawin',
    namaOrangTua: ''
  };
}

/* ---------- Akun, pasien, riwayat ---------- */
function ambilAkun() { return Simpan.ambil(KUNCI.akun, null); }
function ambilSesi() { return Simpan.ambil(KUNCI.sesi, null); }
function ambilPasien() { return Simpan.ambil(KUNCI.pasien, []); }
function taruhPasien(d) { Simpan.taruh(KUNCI.pasien, d); }
function ambilRiwayat() { return Simpan.ambil(KUNCI.riwayat, []); }
function taruhRiwayat(d) { Simpan.taruh(KUNCI.riwayat, d); }

function cariPasien(id) {
  var daftar = ambilPasien();
  for (var i = 0; i < daftar.length; i++) if (daftar[i].id === id) return daftar[i];
  return null;
}

function nikSudahTerdaftar(nik) {
  var daftar = ambilPasien();
  for (var i = 0; i < daftar.length; i++) {
    if (daftar[i].nik === nik && daftar[i].noRM) return true;
  }
  return false;
}

function buatNoRM() {
  var daftar = ambilPasien();
  var maksimum = 100000;
  daftar.forEach(function (p) {
    if (p.noRM) {
      var n = parseInt(String(p.noRM).replace(/\D/g, ''), 10);
      if (n > maksimum) maksimum = n;
    }
  });
  return String(maksimum + 1).padStart(6, '0');
}

function buatNoRegistrasi(tanggal) {
  var d = keTanggal(tanggal) || new Date();
  var kode = d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
  var urut = (ambilRiwayat().length + 1);
  return 'RJ' + kode + '-' + ('000' + urut).slice(-4);
}

function buatNoAntrean(poliId) {
  var huruf = (poliId || 'A').replace(/[^a-z]/gi, '').charAt(0).toUpperCase() || 'A';
  var riwayat = ambilRiwayat().filter(function (r) { return r.poliId === poliId; });
  return huruf + '-' + ('00' + (riwayat.length + 1)).slice(-3);
}

/* ---------- Data awal untuk demo ---------- */
function siapkanDataAwal() {
  if (ambilAkun()) return;

  var akun = {
    nik: '3516010101900001',
    nama: 'AHMAD FAUZI',
    email: 'ahmad.fauzi@email.com',
    password: 'pasien123',
    telepon: '081234567890'
  };
  Simpan.taruh(KUNCI.akun, akun);

  var pasienAwal = [
    {
      id: 'p1', hubungan: 'Pemilik Akun', noRM: '100231', nik: '3516010101900001',
      nama: 'AHMAD FAUZI', tempatLahir: 'MOJOKERTO', tglLahir: '1990-01-01', jk: 'Laki-laki',
      alamat: 'DSN. KRAJAN', rt: '002', rw: '003', desa: 'BELAHANTENGAH', kecamatan: 'MOJOSARI',
      kabupaten: 'KABUPATEN MOJOKERTO', provinsi: 'JAWA TIMUR', warga: 'Indonesia',
      agama: 'Islam', pendidikan: 'S1', pekerjaan: 'Karyawan Swasta', telepon: '081234567890',
      namaOrangTua: 'SUPARDI', status: 'Kawin'
    },
    {
      id: 'p2', hubungan: 'Istri', noRM: '100232', nik: '3516014503930002',
      nama: 'SITI AMINAH', tempatLahir: 'MOJOKERTO', tglLahir: '1993-03-05', jk: 'Perempuan',
      alamat: 'DSN. KRAJAN', rt: '002', rw: '003', desa: 'BELAHANTENGAH', kecamatan: 'MOJOSARI',
      kabupaten: 'KABUPATEN MOJOKERTO', provinsi: 'JAWA TIMUR', warga: 'Indonesia',
      agama: 'Islam', pendidikan: 'D3', pekerjaan: 'Ibu Rumah Tangga', telepon: '081234567891',
      namaOrangTua: 'MARSUDI', status: 'Kawin'
    },
    {
      id: 'p3', hubungan: 'Anak', noRM: null, nik: '3516011209180003',
      nama: 'RAFA PRATAMA', tempatLahir: 'MOJOKERTO', tglLahir: '2018-09-12', jk: 'Laki-laki',
      alamat: 'DSN. KRAJAN', rt: '002', rw: '003', desa: 'BELAHANTENGAH', kecamatan: 'MOJOSARI',
      kabupaten: 'KABUPATEN MOJOKERTO', provinsi: 'JAWA TIMUR', warga: 'Indonesia',
      agama: 'Islam', pendidikan: 'Tidak/belum sekolah', pekerjaan: 'Pelajar/Mahasiswa',
      telepon: '081234567890', namaOrangTua: 'AHMAD FAUZI', status: 'Belum kawin'
    }
  ];
  taruhPasien(pasienAwal);

  taruhRiwayat([
    { noReg: 'RJ20260715-0021', noAntrean: 'P-014', pasienId: 'p1', pasienNama: 'AHMAD FAUZI',
      tanggal: '2026-07-15', poliId: 'penyakit-dalam', poliNama: 'KLINIK PENYAKIT DALAM',
      dokter: 'dr. M. Jumali Dawam, Sp.PD', status: 'Selesai' },
    { noReg: 'RJ20260702-0009', noAntrean: 'M-006', pasienId: 'p2', pasienNama: 'SITI AMINAH',
      tanggal: '2026-07-02', poliId: 'mata', poliNama: 'KLINIK MATA',
      dokter: 'dr. Lailus Sofatul L, Sp. M', status: 'Selesai' }
  ]);
}

/* ---------- Penjaga halaman ---------- */
function wajibMasuk() {
  siapkanDataAwal();
  var sesi = ambilSesi();
  if (!sesi) { window.location.href = 'index.html'; return null; }
  return sesi;
}

/* ---------- Header aplikasi ---------- */
function pasangHeader(judul) {
  var sesi = ambilSesi() || {};
  var wadah = el('header-app');
  if (!wadah) return;
  wadah.innerHTML =
    '<div class="wrap kepala-isi">' +
      '<div class="kepala-kiri">' +
        '<img src="assets/img/logo-rsud.svg" alt="Logo RSUD Prof. dr. Soekandar">' +
        '<div><strong>RSUD Prof. dr. Soekandar</strong><span>Kabupaten Mojokerto</span></div>' +
      '</div>' +
      '<div class="kepala-tengah">' + (judul || 'PENDAFTARAN RAWAT JALAN PASIEN UMUM') + '</div>' +
      '<div class="kepala-kanan">' +
        '<button class="profil-tombol" id="tombol-profil" type="button" aria-haspopup="true" aria-expanded="false">' +
          '<span class="profil-avatar">' + inisial(sesi.nama) + '</span>' +
          '<span class="profil-nama"><strong>' + (sesi.nama || 'Pengguna') + '</strong>' +
          '<span>' + samarNIK(sesi.nik) + '</span></span>' +
        '</button>' +
      '</div>' +
    '</div>' +
    '<div class="menu-profil sembunyi" id="menu-profil">' +
      '<div class="kepala-menu"><strong>' + (sesi.nama || '-') + '</strong>' +
      '<span>' + (sesi.email || '-') + '</span></div>' +
      '<a href="daftar.html">Kelola Anggota Keluarga</a>' +
      '<a href="dashboard.html">Dashboard</a>' +
      '<a href="#" class="keluar" id="tautan-keluar">Keluar</a>' +
    '</div>';

  var tombol = el('tombol-profil'), menu = el('menu-profil');
  tombol.addEventListener('click', function (e) {
    e.stopPropagation();
    menu.classList.toggle('sembunyi');
    tombol.setAttribute('aria-expanded', menu.classList.contains('sembunyi') ? 'false' : 'true');
  });
  document.addEventListener('click', function () { menu.classList.add('sembunyi'); });
  el('tautan-keluar').addEventListener('click', function (e) {
    e.preventDefault();
    Simpan.hapus(KUNCI.sesi);
    window.location.href = 'index.html';
  });
}

/* ---------- Captcha ---------- */
function gambarCaptcha(canvas) {
  var huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var kode = '';
  for (var i = 0; i < 5; i++) kode += huruf.charAt(Math.floor(Math.random() * huruf.length));

  var dpr = window.devicePixelRatio || 1;
  var lebar = 158, tinggi = 46;
  canvas.width = lebar * dpr;
  canvas.height = tinggi * dpr;
  var ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  var grad = ctx.createLinearGradient(0, 0, lebar, tinggi);
  grad.addColorStop(0, '#ecfdf5');
  grad.addColorStop(1, '#d1fae5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, lebar, tinggi);

  // garis pengganggu
  for (var g = 0; g < 6; g++) {
    ctx.strokeStyle = g % 2 ? 'rgba(249,115,22,.45)' : 'rgba(4,120,87,.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.random() * lebar, Math.random() * tinggi);
    ctx.lineTo(Math.random() * lebar, Math.random() * tinggi);
    ctx.stroke();
  }
  // titik pengganggu
  for (var t = 0; t < 40; t++) {
    ctx.fillStyle = 'rgba(6,78,59,.18)';
    ctx.fillRect(Math.random() * lebar, Math.random() * tinggi, 2, 2);
  }

  for (var k = 0; k < kode.length; k++) {
    var x = 18 + k * 26;
    var y = 31 + (Math.random() * 6 - 3);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((Math.random() * 0.5 - 0.25));
    ctx.font = 'bold ' + (23 + Math.random() * 5) + 'px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = k % 2 ? '#c2410c' : '#065f46';
    ctx.fillText(kode.charAt(k), 0, 0);
    ctx.restore();
  }
  return kode;
}

/* ---------- Notifikasi ringan ---------- */
function beriTahu(pesan, jenis) {
  var lama = el('notif-mengambang');
  if (lama) lama.remove();
  var box = document.createElement('div');
  box.id = 'notif-mengambang';
  box.textContent = pesan;
  box.style.cssText =
    'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:99;' +
    'padding:12px 20px;border-radius:12px;font-size:14px;font-weight:600;color:#fff;' +
    'box-shadow:0 10px 26px rgba(0,0,0,.18);max-width:90vw;text-align:center;' +
    'background:' + (jenis === 'salah' ? '#dc2626' : jenis === 'info' ? '#ea580c' : '#047857');
  document.body.appendChild(box);
  setTimeout(function () { if (box.parentNode) box.remove(); }, 3200);
}