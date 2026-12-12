'use strict';

/* =====================================================
   DOMPET ARIQ — Website keuangan pribadi
   Penyimpanan: localStorage (key: dompetku_v1 — nama key sengaja
   tidak diganti supaya data lama tetap terbaca)
   ===================================================== */

const STORAGE_KEY = 'dompetku_v1';

// Kantong anggaran. "lainnya" otomatis = 100% − total kantong lain.
// Kantong investasi tidak ditulis di sini: daftarnya bisa kamu tambah sendiri
// di halaman Investasi (disimpan di state.investasiList), lalu disisipkan
// otomatis di antara kantong simpanan dan kantong belanja.
const KANTONG_ATAS = [
  { id: 'tabungan', nama: 'Tabungan',        ikon: '🏦', warna: '#2563eb', simpan: true },
  { id: 'darurat',  nama: 'Dana Darurat',    ikon: '🛟', warna: '#0d9488', simpan: true },
];
const KANTONG_BAWAH = [
  { id: 'diri',     nama: 'Diri Sendiri',    ikon: '🎧', warna: '#9333ea' },
  { id: 'bensin',   nama: 'Bensin',          ikon: '⛽', warna: '#ea580c' },
  { id: 'jajan',    nama: 'Jajan',           ikon: '🍜', warna: '#db2777' },
  { id: 'ortu',     nama: 'Untuk Orang Tua', ikon: '💝', warna: '#ca8a04' },
  { id: 'lainnya',  nama: 'Kebutuhan Lain',  ikon: '🧾', warna: '#64748b' },
];
const KAT_MASUK_DASAR = [
  { id: 'gaji',       nama: 'Gaji',                    ikon: '💼' },
  { id: 'bonus',      nama: 'Bonus / THR',             ikon: '🎁' },
  { id: 'lain_masuk', nama: 'Pemasukan lain',          ikon: '➕' },
  { id: 'tabungan',   nama: 'Ambil dari Tabungan',     ikon: '🏦' },
  { id: 'darurat',    nama: 'Ambil dari Dana Darurat', ikon: '🛟' },
];

// Jenis investasi yang bisa dipilih saat menambah investasi baru
const JENIS_INVESTASI = [
  { id: 'saham',     nama: 'Saham',           ikon: '📈', warna: '#4f46e5' },
  { id: 'reksadana', nama: 'Reksa Dana',      ikon: '🌱', warna: '#65a30d' },
  { id: 'emas',      nama: 'Emas',            ikon: '🥇', warna: '#ca8a04' },
  { id: 'crypto',    nama: 'Crypto',          ikon: '🪙', warna: '#f97316' },
  { id: 'deposito',  nama: 'Deposito',        ikon: '🏛️', warna: '#0891b2' },
  { id: 'obligasi',  nama: 'Obligasi / SBN',  ikon: '📜', warna: '#0d9488' },
  { id: 'p2p',       nama: 'P2P Lending',     ikon: '🤝', warna: '#db2777' },
  { id: 'properti',  nama: 'Properti',        ikon: '🏠', warna: '#9333ea' },
  { id: 'bisnis',    nama: 'Bisnis / Usaha',  ikon: '💼', warna: '#2563eb' },
  { id: 'lainnya',   nama: 'Lainnya',         ikon: '💎', warna: '#64748b' },
];
const WARNA_INVESTASI = ['#4f46e5', '#65a30d', '#ca8a04', '#f97316', '#0891b2', '#0d9488', '#db2777', '#9333ea', '#2563eb', '#dc2626', '#64748b'];
const jenisInvestasi = id => JENIS_INVESTASI.find(j => j.id === id) || JENIS_INVESTASI[JENIS_INVESTASI.length - 1];

// Daftar-daftar di bawah ini diisi ulang oleh susunKantong() setiap kali
// daftar investasi berubah (isinya diganti, wadahnya tetap sama).
const KANTONG = [];
const SIMPAN = [];       // kantong "simpan" = uang dipindah dari kas, bukan dibelanjakan
const INVESTASI = [];    // kantong investasi = nilainya bisa naik/turun, di-update manual
const KAT_MASUK = [];
const KAT_KELUAR = [];
// Nama key saldo awal di settings untuk tabungan & dana darurat (investasi memakai modalAwal miliknya)
const KEY_SALDO_AWAL = { tabungan: 'saldoAwalTab', darurat: 'saldoAwalDar' };
const RAWAN_IMPULSIF = ['diri', 'jajan', 'lainnya'];

function susunKantong() {
  const inv = (state.investasiList || []).map(i => ({
    id: i.id, nama: i.nama, ikon: i.ikon || jenisInvestasi(i.jenis).ikon, warna: i.warna || jenisInvestasi(i.jenis).warna,
    simpan: true, investasi: true, sub: i.sub || jenisInvestasi(i.jenis).nama, jenis: i.jenis,
  }));
  const ganti = (arr, isi) => arr.splice(0, arr.length, ...isi);
  ganti(KANTONG, [...KANTONG_ATAS, ...inv, ...KANTONG_BAWAH]);
  ganti(SIMPAN, KANTONG.filter(k => k.simpan).map(k => k.id));
  ganti(INVESTASI, inv.map(k => k.id));
  ganti(KAT_MASUK, [...KAT_MASUK_DASAR, ...inv.map(k => ({ id: k.id, nama: `Tarik dari ${k.nama}`, ikon: k.ikon }))]);
  ganti(KAT_KELUAR, KANTONG.map(k => ({ id: k.id, nama: k.simpan ? `Setor ke ${k.nama}` : k.nama, ikon: k.ikon })));
}

// Jenis target tabungan (bisa kamu tambah sendiri)
const JENIS_TARGET = [
  { id: 'barang',     nama: 'Barang',              ikon: '🛍️' },
  { id: 'gadget',     nama: 'Gadget / Elektronik', ikon: '💻' },
  { id: 'kendaraan',  nama: 'Kendaraan',           ikon: '🏍️' },
  { id: 'rumah',      nama: 'Rumah / Properti',    ikon: '🏠' },
  { id: 'pendidikan', nama: 'Pendidikan',          ikon: '🎓' },
  { id: 'liburan',    nama: 'Liburan',             ikon: '✈️' },
  { id: 'acara',      nama: 'Acara / Pernikahan',  ikon: '💍' },
  { id: 'lainnya',    nama: 'Lainnya',             ikon: '🎯' },
];
const WARNA_TARGET = ['#2563eb', '#db2777', '#ea580c', '#0d9488', '#9333ea', '#ca8a04', '#4f46e5', '#65a30d'];

const CATATAN_DEFAULT = [
  'Tunggu 24 jam sebelum membeli barang yang bukan kebutuhan.',
  'Kalau tidak sedang diskon, apakah kamu tetap mau beli?',
  'Harga barang ini setara berapa jam kerjamu? Sepadan?',
  'Sisihkan tabungan dulu, belanja dari sisanya, bukan sebaliknya.',
  'Keranjang belanja bukan daftar wajib. Boleh dihapus.',
  'Butuh atau cuma ingin? Ingin boleh, tapi tunggu dulu.',
  'Dana darurat untuk keadaan darurat, bukan untuk checkout tengah malam.',
  'Kamu sudah punya barang serupa yang masih bisa dipakai?',
  'Uang untuk orang tua dan tabungan disisihkan di awal bulan.',
  'Bosan, sedih, atau capek bukan alasan untuk belanja.',
];

const CHECKLIST = [
  'Aku benar-benar butuh ini, bukan cuma ingin.',
  'Aku sudah memikirkannya lebih dari 24 jam.',
  'Uangnya cukup di kantong ini tanpa mengambil tabungan atau dana darurat.',
  'Aku tidak punya barang serupa yang masih bisa dipakai.',
  'Aku tetap mau beli walaupun tidak sedang promo atau diskon.',
];

const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/* ---------------- Helper ---------------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const fmt = new Intl.NumberFormat('id-ID');
const rp = n => (n < 0 ? '-' : '') + 'Rp' + fmt.format(Math.round(Math.abs(n || 0)));
const angka = s => Number(String(s ?? '').replace(/[^\d]/g, '')) || 0;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const tglStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hariIni = () => tglStr(new Date());
const bulanIni = () => hariIni().slice(0, 7);
const keDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const labelBulan = m => { const [y, mo] = m.split('-'); return `${NAMA_BULAN[+mo - 1]} ${y}`; };
const tglPendek = t => { const [y, m, d] = t.split('-'); return `${+d} ${NAMA_BULAN[+m - 1].slice(0, 3)} ${y}`; };
const total = (arr) => arr.reduce((a, t) => a + (t.jumlah || 0), 0);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Rupiah singkat untuk kotak kecil: Rp645 rb, Rp1,29 jt, Rp2,5 M
const rpSingkat = n => {
  const a = Math.abs(n || 0), t = n < 0 ? '-' : '';
  const f = (v, d) => v.toLocaleString('id-ID', { maximumFractionDigits: d });
  if (a < 1e4) return rp(n);
  if (a < 1e6) return `${t}Rp${f(a / 1e3, 0)} rb`;
  if (a < 1e9) return `${t}Rp${f(a / 1e6, a < 1e7 ? 2 : 1)} jt`;
  return `${t}Rp${f(a / 1e9, 2)} M`;
};
const desimal = n => n.toLocaleString('id-ID', { maximumFractionDigits: 1 });

function namaKat(tipe, id) {
  const k = (tipe === 'masuk' ? KAT_MASUK : KAT_KELUAR).find(x => x.id === id);
  return k ? k.nama : id;
}
function ikonKat(tipe, id) {
  const k = (tipe === 'masuk' ? KAT_MASUK : KAT_KELUAR).find(x => x.id === id);
  return k ? k.ikon : '•';
}

/* ---------------- Animasi ---------------- */
const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Angka rupiah "menghitung" dari nilai lama ke nilai baru
function setUang(el, nilai, format = rp) {
  if (!el) return;
  const dari = el._nilai ?? 0;
  el._nilai = nilai;
  cancelAnimationFrame(el._raf);
  if (kurangiGerak || dari === nilai || document.hidden) { el.textContent = format(nilai); return; }
  const mulai = performance.now();
  const durasi = 800;
  const langkah = now => {
    const p = Math.min(1, (now - mulai) / durasi);
    const e = 1 - Math.pow(1 - p, 3);   // easeOutCubic
    el.textContent = format(dari + (nilai - dari) * e);
    if (p < 1) el._raf = requestAnimationFrame(langkah);
  };
  el._raf = requestAnimationFrame(langkah);
}

// Hujan konfeti kecil untuk merayakan target tercapai
function konfeti() {
  if (kurangiGerak) return;
  const wadah = document.createElement('div');
  wadah.className = 'konfeti';
  const warna = ['#34d399', '#fbbf24', '#60a5fa', '#f472b6', '#a78bfa', '#fb923c'];
  for (let i = 0; i < 70; i++) {
    const k = document.createElement('i');
    k.style.left = Math.random() * 100 + '%';
    k.style.background = warna[i % warna.length];
    k.style.animationDelay = Math.random() * 0.5 + 's';
    k.style.animationDuration = 1.8 + Math.random() * 1.4 + 's';
    k.style.setProperty('--x', (Math.random() * 240 - 120) + 'px');
    k.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
    if (i % 3 === 0) k.style.borderRadius = '50%';
    wadah.appendChild(k);
  }
  document.body.appendChild(wadah);
  setTimeout(() => wadah.remove(), 4000);
}

// Animasi masuk saat halaman dibuka (kartu muncul bergantian)
function animasiMasuk(page) {
  const el = $('#page-' + page);
  if (!el || kurangiGerak) return;
  el.classList.remove('masuk');
  void el.offsetWidth;            // reset animasi
  el.classList.add('masuk');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('masuk'), 1400);
}

/* ---------------- State & Local Storage ---------------- */
function stateAwal() {
  return {
    settings: {
      nama: 'Ariq', gaji: 0, potongan: 0, jamKerja: 173,
      saldoAwal: 0, saldoAwalTab: 0, saldoAwalDar: 0,
      alokasi: { tabungan: 20, darurat: 10, diri: 10, bensin: 10, jajan: 15, ortu: 10 },
      targetTab: 0, targetDar: 0, batasImpuls: 100000, hariTunggu: 3,
    },
    transaksi: [],
    catatan: [...CATATAN_DEFAULT],
    wishlist: [],
    diselamatkan: 0,
    noteOffset: 0,
    // Target tabungan: { id, nama, jenis, target, awal, deadline ('YYYY-MM'), catatan, warna, selesai }
    targets: [],
    // Daftar investasi (bisa ditambah/diubah/dihapus di halaman Investasi)
    investasiList: investasiBawaan(),
    // Per investasi: snapshot = nilai terakhir yang kamu catat + modal bersih saat itu
    investasi: {
      stockbit: { snapshot: null, riwayat: [], returnTahunan: 0 },
      bibit:    { snapshot: null, riwayat: [], returnTahunan: 0 },
    },
  };
}

// Dua investasi awal (contoh). Modal awal diambil dari data lama kalau ada.
function investasiBawaan(settingsLama = {}) {
  return [
    { id: 'stockbit', nama: 'Stockbit', jenis: 'saham', ikon: '📈', warna: '#4f46e5', sub: 'Saham', modalAwal: +settingsLama.saldoAwalStockbit || 0 },
    { id: 'bibit', nama: 'RDPU Bibit', jenis: 'reksadana', ikon: '🌱', warna: '#65a30d', sub: 'Reksa dana pasar uang', modalAwal: +settingsLama.saldoAwalBibit || 0 },
  ];
}

function gabung(data) {
  const def = stateAwal();
  const s = data.settings || {};
  return {
    ...def, ...data,
    settings: { ...def.settings, ...s, alokasi: { ...def.settings.alokasi, ...(s.alokasi || {}) } },
    transaksi: Array.isArray(data.transaksi) ? data.transaksi : [],
    catatan: Array.isArray(data.catatan) ? data.catatan : def.catatan,
    wishlist: Array.isArray(data.wishlist) ? data.wishlist : [],
    targets: Array.isArray(data.targets) ? data.targets : [],
    ...gabungInvestasi(data),
  };
}

// Data lama (sebelum investasi bisa ditambah sendiri) otomatis dipindahkan
function gabungInvestasi(data) {
  const list = Array.isArray(data.investasiList) ? data.investasiList : investasiBawaan(data.settings || {});
  const lama = data.investasi || {};
  const investasi = Object.fromEntries(list.map(i => [i.id, { snapshot: null, riwayat: [], returnTahunan: 0, ...(lama[i.id] || {}) }]));
  return { investasiList: list, investasi };
}

function muat() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? gabung(JSON.parse(raw)) : stateAwal();
  } catch (e) {
    return stateAwal();
  }
}

// Cache hasil perhitungan. Dikosongkan setiap data berubah (simpan / render ulang).
const CACHE = { hitung: new Map(), target: new Map() };
function bersihkanCache() {
  CACHE.hitung.clear();
  CACHE.target.clear();
}

function simpan() {
  bersihkanCache();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    toast('Gagal menyimpan ke Local Storage', 'err');
  }
}

let state = muat();
susunKantong();

/* ---------------- Perhitungan ---------------- */
function persenKantong(id) {
  const a = state.settings.alokasi;
  if (id === 'lainnya') {
    const pakai = Object.values(a).reduce((x, y) => x + (+y || 0), 0);
    return Math.max(0, 100 - pakai);
  }
  return +a[id] || 0;
}

// Untuk tabungan & dana darurat: saldo.
// Untuk investasi: "modal bersih" (modal awal + total setor − total tarik).
function saldoSimpanan(id, list = state.transaksi) {
  const inv = state.investasiList.find(i => i.id === id);
  const awal = inv ? (+inv.modalAwal || 0) : (state.settings[KEY_SALDO_AWAL[id]] || 0);
  const setor = total(list.filter(t => t.kategori === id && t.tipe === 'keluar'));
  const ambil = total(list.filter(t => t.kategori === id && t.tipe === 'masuk'));
  return awal + setor - ambil;
}

// Nilai investasi sekarang = nilai terakhir yang dicatat
// + setoran/tarikan yang terjadi SETELAH nilai itu dicatat.
// Kalau belum pernah update nilai, nilai = modal bersih.
function nilaiInvestasi(id, list = state.transaksi) {
  const modal = saldoSimpanan(id, list);
  const snap = state.investasi[id]?.snapshot;
  const nilai = snap ? snap.nilai + (modal - snap.modal) : modal;
  return Math.max(0, nilai);
}

function saldoKantongSimpan(id, list) {
  return INVESTASI.includes(id) ? nilaiInvestasi(id, list) : saldoSimpanan(id, list);
}

function hitung(m) {
  if (!CACHE.hitung.has(m)) CACHE.hitung.set(m, hitungBulan(m));
  return CACHE.hitung.get(m);
}

function hitungBulan(m) {
  const s = state.settings;
  const T = state.transaksi;
  const bln = T.filter(t => t.tanggal.startsWith(m));

  const masukReal = bln.filter(t => t.tipe === 'masuk' && !SIMPAN.includes(t.kategori));
  const keluarReal = bln.filter(t => t.tipe === 'keluar' && !SIMPAN.includes(t.kategori));
  const setor = total(bln.filter(t => t.tipe === 'keluar' && SIMPAN.includes(t.kategori)));
  const ambil = total(bln.filter(t => t.tipe === 'masuk' && SIMPAN.includes(t.kategori)));

  const uangMasuk = total(masukReal);
  const uangKeluar = total(keluarReal);
  const pemasukanLain = total(masukReal.filter(t => t.kategori !== 'gaji'));
  const uangKotor = s.gaji + pemasukanLain;
  const uangBersih = Math.max(0, uangKotor - s.potongan);

  const kas = s.saldoAwal + total(T.filter(t => t.tipe === 'masuk')) - total(T.filter(t => t.tipe === 'keluar'));
  const saldo = Object.fromEntries(SIMPAN.map(id => [id, saldoKantongSimpan(id)]));
  const tab = saldo.tabungan;
  const dar = saldo.darurat;
  const invest = INVESTASI.reduce((a, id) => a + saldo[id], 0);

  const kantong = KANTONG.map(k => {
    const pct = persenKantong(k.id);
    const budget = uangBersih * pct / 100;
    const terpakai = total(bln.filter(t => t.tipe === 'keluar' && t.kategori === k.id));
    const persen = budget > 0 ? (terpakai / budget) * 100 : (terpakai > 0 ? 100 : 0);
    return { ...k, pct, budget, terpakai, sisa: budget - terpakai, persen };
  });

  return {
    bln, uangMasuk, uangKeluar, uangKotor, uangBersih, pemasukanLain,
    ditabung: setor - ambil, kas, tab, dar, invest, saldo, total: kas + tab + dar + invest, kantong,
    sisa: uangMasuk - uangKeluar - (setor - ambil),
    gajiTercatat: bln.some(t => t.tipe === 'masuk' && t.kategori === 'gaji'),
  };
}

function gajiPerJam() {
  const s = state.settings;
  return s.jamKerja > 0 ? Math.max(0, s.gaji - s.potongan) / s.jamKerja : 0;
}

function teksJamKerja(harga) {
  const perJam = gajiPerJam();
  if (!perJam) return null;
  const jam = harga / perJam;
  if (jam < 1) return `${Math.max(1, Math.round(jam * 60))} menit kerja`;
  if (jam < 8) return `${desimal(jam)} jam kerja`;
  return `${desimal(jam / 8)} hari kerja`;
}

function urutTerbaru(a, b) {
  return b.tanggal.localeCompare(a.tanggal) || (b.dibuat || 0) - (a.dibuat || 0);
}

/* ---------------- Navigasi ---------------- */
const HALAMAN = {
  dashboard:  ['Dashboard', 'Ringkasan keuanganmu'],
  transaksi:  ['Transaksi', 'Catatan uang masuk & keluar'],
  kantong:    ['Kantong Anggaran', 'Pembagian uang bersih per kantong'],
  rem:        ['Rem Impulsif', 'Wishlist, catatan, dan pengingat sebelum belanja'],
  target:     ['Target Tabungan', 'Nabung untuk barang, kendaraan, dan impian lainnya'],
  investasi:  ['Investasi', 'Saham, reksa dana, emas, crypto, deposito, dan lainnya'],
  pengaturan: ['Pengaturan', 'Gaji, potongan, alokasi, dan backup data'],
};
let halamanAktif = 'dashboard';

// Bulan yang sedang dilihat (format 'YYYY-MM')
let bulanAktif = bulanIni();
function bulan() { return bulanAktif; }

function geserBulan(langkah) {
  const [y, m] = bulanAktif.split('-').map(Number);
  const d = new Date(y, m - 1 + langkah, 1);
  setBulan(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
}
function setBulan(m) {
  bulanAktif = m;
  const lbl = $('#blnLabel');
  lbl.textContent = labelBulan(m);
  lbl.classList.toggle('bukan-sekarang', m !== bulanIni());
  lbl.classList.remove('ganti'); void lbl.offsetWidth; lbl.classList.add('ganti');
  renderSemua();
}

// Sapaan sesuai jam
function salam() {
  const j = new Date().getHours();
  if (j < 11) return 'Selamat pagi';
  if (j < 15) return 'Selamat siang';
  if (j < 18) return 'Selamat sore';
  return 'Selamat malam';
}

function buka(page) {
  halamanAktif = page;
  $$('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  $('#pageTitle').textContent = HALAMAN[page][0];
  updateSub();
  if (page === 'pengaturan') isiPengaturan();
  renderHalaman(page);
  animasiMasuk(page);
  geserNavPill();
  window.scrollTo({ top: 0 });
  // Simpan halaman di alamat supaya tetap di halaman itu saat di-refresh
  try {
    history.replaceState(null, '', page === 'dashboard' ? location.pathname + location.search : '#' + page);
  } catch (e) { /* abaikan */ }
}

// Halaman dari alamat, mis. "…/#target" → 'target'
function halamanDariHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  return HALAMAN[h] ? h : null;
}

function updateSub() {
  const [, sub] = HALAMAN[halamanAktif];
  const perBulan = ['dashboard', 'transaksi', 'kantong'].includes(halamanAktif);
  if (halamanAktif === 'dashboard') {
    const nama = state.settings.nama || 'Ariq';
    $('#pageSub').textContent = `${salam()}, ${nama} 👋 · ${labelBulan(bulan())}`;
  } else {
    $('#pageSub').textContent = perBulan ? `${sub} · ${labelBulan(bulan())}` : sub;
  }
}

/* ---------------- Render ---------------- */
// Halaman yang belum dirender ulang sejak data terakhir berubah
const halamanKotor = new Set();
const PERENDER = {
  dashboard: h => { renderDashboard(h); renderTargetMini(); },
  transaksi: () => renderTransaksi(),
  kantong: h => renderKantong(h),
  target: () => renderTarget(),
  investasi: h => renderInvestasi(h),
  rem: () => renderRem(),
  pengaturan: () => {},
};

// Render ulang setelah data berubah. Supaya ringan, hanya halaman yang sedang
// dibuka yang langsung digambar; halaman lain digambar saat dibuka nanti.
function renderSemua() {
  // (cache sudah dikosongkan oleh simpan() setiap kali data berubah)
  Object.keys(PERENDER).forEach(p => halamanKotor.add(p));
  renderHalaman(halamanAktif);
  renderSidebar();
  updateSub();
}

function renderHalaman(page) {
  if (!halamanKotor.has(page)) return;
  halamanKotor.delete(page);
  PERENDER[page](hitung(bulan()));
}

function bar(k) {
  const over = !k.simpan && k.persen > 100;
  return `<div class="bar"><span style="width:${Math.min(100, k.persen)}%;background:${over ? 'var(--danger)' : k.warna}"></span></div>`;
}

function itemTrx(t) {
  return `<li>
    <span class="trx-ikon">${ikonKat(t.tipe, t.kategori)}</span>
    <div><b>${esc(t.ket || labelTrx(t))}</b><small>${tglPendek(t.tanggal)} · ${esc(labelTrx(t))}</small></div>
    <span class="amt ${t.tipe}">${t.tipe === 'masuk' ? '+' : '−'}${rp(t.jumlah)}</span>
  </li>`;
}

function renderDashboard(h) {
  const s = state.settings;
  setUang($('#dTotal'), h.total);
  setUang($('#dKas'), h.kas);
  setUang($('#dTab'), h.tab);
  setUang($('#dDar'), h.dar);
  setUang($('#dInvest'), h.invest);
  $('#dInvestJml').textContent = INVESTASI.length ? `${INVESTASI.length} aset` : 'belum ada';

  setUang($('#dGaji'), s.gaji);
  setUang($('#dKotor'), h.uangKotor);
  setUang($('#dBersih'), h.uangBersih);
  setUang($('#dMasuk'), h.uangMasuk);
  setUang($('#dKeluar'), h.uangKeluar);
  const sisaEl = $('#dSisa');
  setUang(sisaEl, h.sisa);
  sisaEl.className = h.sisa < 0 ? 'neg' : '';
  $('#dSisaHint').textContent = h.ditabung > 0 ? `Sudah ditabung ${rp(h.ditabung)} bulan ini` : 'Masuk − keluar − yang ditabung';

  $('#setupAlert').hidden = s.gaji > 0;
  $('#gajiAlert').hidden = !(s.gaji > 0 && !h.gajiTercatat);

  // Catatan hari ini: berganti tiap hari, bisa diganti manual
  const n = state.catatan;
  const idx = n.length ? (Math.floor(Date.now() / 86400000) + state.noteOffset) % n.length : 0;
  $('#noteToday').textContent = n.length ? `“${n[idx]}”` : 'Tambahkan catatan di menu Rem Impulsif.';

  $('#dKantong').innerHTML = h.kantong.map(k => `
    <div>
      <div class="km-top"><span>${k.ikon} ${k.nama}</span><span class="muted">${rp(k.terpakai)} / ${rp(k.budget)}</span></div>
      ${bar(k)}
    </div>`).join('');

  renderPerbandingan(h);
  renderDonut(h);
  renderKesehatan(h);
  renderKalender(h);
  renderTren();

  const terbaru = [...state.transaksi].sort(urutTerbaru).slice(0, 6);
  $('#dRecent').innerHTML = terbaru.length
    ? terbaru.map(itemTrx).join('')
    : '<li class="empty" style="justify-content:center;border:0">Belum ada transaksi. Klik “+ Transaksi” untuk mulai.</li>';
}

/* ---------- Perbandingan dengan bulan lalu + grafik mini ---------- */
// 'YYYY-MM' digeser n bulan
function bulanGeser(m, n) {
  const [y, mo] = m.split('-').map(Number);
  const d = new Date(y, mo - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

function setDelta(id, sekarang, lalu, naikBaik = true) {
  const el = $(id);
  if (!el) return;
  if (!sekarang && !lalu) { el.hidden = true; return; }
  el.hidden = false;
  if (!lalu) {
    el.className = 'delta netral';
    el.textContent = 'baru';
    el.title = 'Bulan lalu belum ada data';
    return;
  }
  const persen = ((sekarang - lalu) / Math.abs(lalu)) * 100;
  const naik = persen >= 0;
  const baik = Math.abs(persen) < 0.5 ? null : naik === naikBaik;
  el.className = 'delta ' + (baik === null ? 'netral' : baik ? 'baik' : 'buruk');
  el.textContent = `${naik ? '▲' : '▼'} ${desimal(Math.abs(persen))}%`;
  el.title = `Dibanding ${labelBulan(bulanGeser(bulan(), -1))}`;
}

// Grafik mini (sparkline) dari deretan angka
function sparkline(id, angka) {
  const el = $(id);
  if (!el) return;
  const maks = Math.max(...angka), min = Math.min(...angka, 0);
  const rentang = maks - min || 1;
  const titik = angka.map((v, i) => [(i / (angka.length - 1)) * 100, 30 - ((v - min) / rentang) * 26]);
  const garis = titik.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  el.innerHTML = `<path d="${garis} L100,32 L0,32 Z" class="spark-isi"/><path d="${garis}" class="spark-garis"/>` +
    `<circle cx="${titik[titik.length - 1][0]}" cy="${titik[titik.length - 1][1]}" r="2.2" class="spark-titik"/>`;
}

function renderPerbandingan(h) {
  const riwayat = [5, 4, 3, 2, 1, 0].map(n => (n === 0 ? h : hitung(bulanGeser(bulan(), -n))));
  const lalu = riwayat[4];
  setDelta('#dGajiD', 0, 0);
  setDelta('#dKotorD', h.uangKotor, lalu.uangKotor);
  setDelta('#dBersihD', h.uangBersih, lalu.uangBersih);
  setDelta('#dMasukD', h.uangMasuk, lalu.uangMasuk);
  setDelta('#dKeluarD', h.uangKeluar, lalu.uangKeluar, false);   // pengeluaran naik = kurang baik
  setDelta('#dSisaD', h.sisa, lalu.sisa);
  sparkline('#dKotorS', riwayat.map(x => x.uangKotor));
  sparkline('#dBersihS', riwayat.map(x => x.uangBersih));
  sparkline('#dMasukS', riwayat.map(x => x.uangMasuk));
  sparkline('#dKeluarS', riwayat.map(x => x.uangKeluar));
  sparkline('#dSisaS', riwayat.map(x => x.sisa));
}

/* ---------- Mode privasi: sembunyikan nominal ---------- */
function terapkanPrivasi(aktif) {
  document.body.classList.toggle('privasi', aktif);
  $('#btnPrivasi').setAttribute('aria-pressed', aktif ? 'true' : 'false');
  try { localStorage.setItem('dompetku_privasi', aktif ? '1' : '0'); } catch (e) { /* abaikan */ }
}

/* ---------- Catat cepat ---------- */
const AKSI_CEPAT = [
  { tipe: 'keluar', kategori: 'bensin',     label: 'Bensin' },
  { tipe: 'keluar', kategori: 'jajan',      label: 'Jajan' },
  { tipe: 'keluar', kategori: 'diri',       label: 'Diri sendiri' },
  { tipe: 'keluar', kategori: 'ortu',       label: 'Orang tua' },
  { tipe: 'keluar', kategori: 'tabungan',   label: 'Nabung' },
  { tipe: 'keluar', kategori: 'lainnya',    label: 'Kebutuhan' },
  { tipe: 'masuk',  kategori: 'lain_masuk', label: 'Pemasukan' },
];
function renderCatatCepat() {
  $('#dQuick').innerHTML = AKSI_CEPAT.map((a, i) => {
    const k = KANTONG.find(x => x.id === a.kategori);
    const warna = a.tipe === 'masuk' ? '#16a34a' : (k ? k.warna : '#64748b');
    return `<button class="quick-btn" data-cepat="${i}" style="--c:${warna}">
      <span class="quick-ikon">${ikonKat(a.tipe, a.kategori)}</span><span>${a.label}</span>
    </button>`;
  }).join('');
}

/* ---------- Kesehatan keuangan (skor 0–100) ----------
   Menabung (30)      : yang ditabung/diinvestasikan bulan ini vs 20% uang bersih
   Dana darurat (30)  : saldo dana darurat vs 6× pengeluaran bulanan
   Disiplin (25)      : kantong belanja yang tidak lewat anggaran
   Arus kas (15)      : uang masuk lebih besar dari keluar + yang ditabung     */
const batas01 = n => Math.max(0, Math.min(1, n));

function hitungKesehatan(h) {
  const s = state.settings;
  const bersih = h.uangBersih || h.uangMasuk;
  if (!bersih) return null;
  const persenRutin = 100 - SIMPAN.reduce((a, id) => a + persenKantong(id), 0);
  const biayaBulanan = Math.max(h.uangKeluar, bersih * persenRutin / 100);
  const rasioTabung = h.ditabung / bersih;
  const bulanDarurat = biayaBulanan > 0 ? h.dar / biayaBulanan : 0;
  const belanja = h.kantong.filter(k => !k.simpan && (k.budget > 0 || k.terpakai > 0));
  const lewat = belanja.filter(k => k.terpakai > k.budget);
  const hampir = belanja.filter(k => k.terpakai <= k.budget && k.persen >= 80 && k.budget > 0);

  const parts = [
    { nama: 'Menabung',       nilai: batas01(rasioTabung / 0.2), bobot: 30, ket: `${Math.round(rasioTabung * 100)}% dari uang bersih` },
    { nama: 'Dana darurat',   nilai: batas01(bulanDarurat / 6),  bobot: 30, ket: `cukup ${desimal(bulanDarurat)} bulan` },
    { nama: 'Disiplin',       nilai: belanja.length ? 1 - lewat.length / belanja.length : 1, bobot: 25, ket: lewat.length ? `${lewat.length} kantong lewat` : 'semua aman' },
    { nama: 'Arus kas',       nilai: h.uangMasuk ? (h.sisa >= 0 ? 1 : batas01(1 + h.sisa / h.uangMasuk)) : 0.5, bobot: 15, ket: h.sisa >= 0 ? `sisa ${rp(h.sisa)}` : `minus ${rp(-h.sisa)}` },
  ];
  const skor = Math.round(parts.reduce((a, p) => a + p.nilai * p.bobot, 0));

  // Saran otomatis, urut dari yang paling penting
  const saran = [];
  lewat.forEach(k => saran.push({ jenis: 'bahaya', teks: `${k.ikon} Kantong <b>${k.nama}</b> lewat anggaran ${rp(k.terpakai - k.budget)}. Rem dulu ya.` }));
  if (bulan() === bulanIni() && s.gaji > 0 && !h.gajiTercatat) saran.push({ jenis: 'info', teks: '💼 Gaji bulan ini belum dicatat sebagai uang masuk.' });
  hampir.forEach(k => saran.push({ jenis: 'waspada', teks: `${k.ikon} <b>${k.nama}</b> sudah ${Math.round(k.persen)}%, sisa ${rp(k.sisa)}.` }));
  if (bulanDarurat < 3) saran.push({ jenis: 'waspada', teks: `🛟 Dana darurat baru cukup <b>${desimal(bulanDarurat)} bulan</b>. Idealnya 3–6 bulan pengeluaran.` });
  if (rasioTabung < 0.1) saran.push({ jenis: 'info', teks: `🏦 Baru ${Math.max(0, Math.round(rasioTabung * 100))}% uang bersih yang ditabung bulan ini. Coba sisihkan di awal bulan.` });
  const siap = state.wishlist.filter(w => sisaHari(w) <= 0).length;
  if (siap) saran.push({ jenis: 'info', teks: `🛍️ ${siap} barang wishlist sudah lewat masa tunggu. Masih mau?` });
  if (rasioTabung >= 0.2) saran.push({ jenis: 'baik', teks: `🎉 Mantap! Kamu menabung ${Math.round(rasioTabung * 100)}% uang bersih bulan ini.` });
  if (bulanDarurat >= 6) saran.push({ jenis: 'baik', teks: `🛟 Dana darurat aman, cukup ${desimal(bulanDarurat)} bulan.` });
  if (!saran.length) saran.push({ jenis: 'baik', teks: '✨ Semua terlihat aman. Pertahankan!' });

  return { skor, parts, saran: saran.slice(0, 4) };
}

function renderKesehatan(h) {
  const data = hitungKesehatan(h);
  $('#hBulan').textContent = labelBulan(bulan());
  const ring = $('#hSkor');
  if (!data) {
    ring.style.setProperty('--p', 0);
    ring.style.setProperty('--c', 'var(--muted)');
    $('#hAngka').textContent = '–';
    $('#hLabel').textContent = 'Belum ada data';
    $('#hKet').textContent = 'Isi gaji di Pengaturan atau catat uang masuk dulu.';
    $('#hParts').innerHTML = '';
    $('#hInsight').innerHTML = '<li class="info">👋 Mulai dengan mengisi gaji dan pembagian kantong di <button class="link" data-goto="pengaturan">Pengaturan</button>.</li>';
    return;
  }
  const { skor } = data;
  const [label, warna, ket] =
    skor >= 80 ? ['Sehat banget 💪', '#10b981', 'Keuanganmu bulan ini dalam kondisi sangat baik.'] :
    skor >= 60 ? ['Cukup sehat 🙂', '#84cc16', 'Sudah bagus, masih ada yang bisa ditingkatkan.'] :
    skor >= 40 ? ['Perlu perhatian 🤔', '#f59e0b', 'Ada beberapa hal yang perlu kamu rapikan.'] :
                 ['Waspada ⚠️', '#ef4444', 'Yuk rem pengeluaran dan mulai menabung.'];
  ring.style.setProperty('--p', skor);
  ring.style.setProperty('--c', warna);
  setUang($('#hAngka'), skor, n => String(Math.round(n)));
  $('#hLabel').textContent = label;
  $('#hKet').textContent = ket;
  $('#hParts').innerHTML = data.parts.map(p => `
    <div class="hp">
      <div class="hp-top"><span>${p.nama}</span><small class="muted">${p.ket}</small></div>
      <div class="bar"><span style="width:${p.nilai * 100}%;background:${p.nilai >= .75 ? '#10b981' : p.nilai >= .4 ? '#f59e0b' : '#ef4444'}"></span></div>
    </div>`).join('');
  $('#hInsight').innerHTML = data.saran.map(x => `<li class="${x.jenis}">${x.teks}</li>`).join('');
}

/* ---------- Kalender pengeluaran harian ---------- */
function renderKalender(h) {
  const m = bulan();
  const [y, mo] = m.split('-').map(Number);
  const jumlahHari = new Date(y, mo, 0).getDate();
  const geser = (new Date(y, mo - 1, 1).getDay() + 6) % 7;   // Senin = kolom pertama
  const perHari = Array(jumlahHari + 1).fill(0);
  h.bln.filter(t => t.tipe === 'keluar' && !SIMPAN.includes(t.kategori))
    .forEach(t => { perHari[+t.tanggal.slice(8, 10)] += t.jumlah; });
  const maks = Math.max(1, ...perHari);
  const hariIniStr = hariIni();

  let html = '<span class="kal-kosong"></span>'.repeat(geser);
  for (let d = 1; d <= jumlahHari; d++) {
    const tgl = `${m}-${pad(d)}`;
    const v = perHari[d];
    const level = v ? Math.max(1, Math.ceil((v / maks) * 4)) : 0;
    html += `<button class="kal-hari${tgl === hariIniStr ? ' hari-ini' : ''}${tgl > hariIniStr ? ' nanti' : ''}" data-l="${level}" data-tgl="${tgl}"
      title="${tglPendek(tgl)}: ${v ? rp(v) : 'tidak ada pengeluaran'}">${d}</button>`;
  }
  $('#dKal').innerHTML = html;

  const berjalan = m === bulanIni() ? new Date().getDate() : (m < bulanIni() ? jumlahHari : 0);
  const totalKeluar = perHari.reduce((a, b) => a + b, 0);
  const hariBelanja = perHari.filter(v => v > 0).length;
  $('#kalInfo').textContent = berjalan
    ? `±${rp(totalKeluar / berjalan)}/hari · ${hariBelanja} hari belanja`
    : 'Bulan ini belum berjalan';
}

// Grafik donut: dibuat dengan CSS conic-gradient, tanpa library
function renderDonut(h) {
  const data = h.kantong.filter(k => !k.simpan && k.terpakai > 0);
  const jumlah = data.reduce((a, k) => a + k.terpakai, 0);
  $('#dDonutTotal').textContent = rp(jumlah);
  $('#dDonutBulan').textContent = labelBulan(bulan());

  if (!jumlah) {
    $('#dDonut').style.background = 'var(--soft)';
    $('#dLegend').innerHTML = '<li class="muted">Belum ada pengeluaran bulan ini.</li>';
    return;
  }
  let mulai = 0;
  const potongan = data.map(k => {
    const akhir = mulai + (k.terpakai / jumlah) * 100;
    const seg = `${k.warna} ${mulai}% ${akhir}%`;
    mulai = akhir;
    return seg;
  });
  $('#dDonut').style.background = `conic-gradient(${potongan.join(', ')})`;
  $('#dLegend').innerHTML = data
    .sort((a, b) => b.terpakai - a.terpakai)
    .map(k => `<li><i style="background:${k.warna}"></i><span>${k.nama}</span><b>${rp(k.terpakai)}</b><small class="muted">${Math.round(k.terpakai / jumlah * 100)}%</small></li>`)
    .join('');
}

// Grafik batang uang masuk vs keluar, 6 bulan terakhir sampai bulan yang dipilih
function renderTren() {
  const [y, m] = bulan().split('-').map(Number);
  const daftar = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    const kode = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    const h = hitung(kode);
    daftar.push({ kode, masuk: h.uangMasuk, keluar: h.uangKeluar });
  }
  const maks = Math.max(1, ...daftar.map(d => Math.max(d.masuk, d.keluar)));
  $('#dTren').innerHTML = daftar.map(d => `
    <div class="tren-col ${d.kode === bulan() ? 'aktif' : ''}" title="${labelBulan(d.kode)}&#10;Masuk ${rp(d.masuk)}&#10;Keluar ${rp(d.keluar)}">
      <div class="tren-bars">
        <span style="height:${d.masuk / maks * 100}%;background:var(--primary)"></span>
        <span style="height:${d.keluar / maks * 100}%;background:var(--danger)"></span>
      </div>
      <small>${NAMA_BULAN[+d.kode.slice(5) - 1].slice(0, 3)}</small>
    </div>`).join('');
}

/* ---------------- Tema terang / gelap ---------------- */
function terapkanTema(tema) {
  document.documentElement.dataset.theme = tema;
  $('#btnTema').textContent = tema === 'dark' ? '☀️' : '🌙';
  $$('.tema-opsi').forEach(b => b.classList.toggle('aktif', b.dataset.tema === tema));
  try { localStorage.setItem('dompetku_tema', tema); } catch (e) { /* abaikan */ }
}

/* ---------- Warna tema (aksen) ---------- */
const AKSEN = ['zamrud', 'samudra', 'senja', 'anggur', 'mawar'];
function terapkanAksen(nama) {
  if (!AKSEN.includes(nama)) nama = 'zamrud';
  if (nama === 'zamrud') delete document.documentElement.dataset.aksen;
  else document.documentElement.dataset.aksen = nama;
  $$('.aksen').forEach(b => {
    const aktif = b.dataset.aksen === nama;
    b.classList.toggle('aktif', aktif);
    b.setAttribute('aria-checked', aktif ? 'true' : 'false');
  });
  try { localStorage.setItem('dompetku_aksen', nama); } catch (e) { /* abaikan */ }
}
function temaAwal() {
  try {
    const simpanan = localStorage.getItem('dompetku_tema');
    if (simpanan) return simpanan;
  } catch (e) { /* abaikan */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function isiFilterKategori() {
  $('#fKat').innerHTML = '<option value="">Semua kategori</option>' +
    '<optgroup label="Uang masuk">' + KAT_MASUK.map(k => `<option value="masuk:${k.id}">${k.ikon} ${k.nama}</option>`).join('') + '</optgroup>' +
    '<optgroup label="Uang keluar">' + KAT_KELUAR.map(k => `<option value="keluar:${k.id}">${k.ikon} ${k.nama}</option>`).join('') + '</optgroup>';
}

// Filter tanggal dari kalender pengeluaran (null = semua tanggal)
let filterTanggal = null;

// Warna & label untuk tiap transaksi
function warnaTrx(t) {
  const k = KANTONG.find(x => x.id === t.kategori);
  if (t.tipe === 'keluar' || SIMPAN.includes(t.kategori)) return k ? k.warna : '#64748b';
  return '#16a34a';
}
function labelHari(tgl) {
  const kemarin = keDate(hariIni());
  kemarin.setDate(kemarin.getDate() - 1);
  const panjang = keDate(tgl).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  if (tgl === hariIni()) return `Hari ini · ${panjang}`;
  if (tgl === tglStr(kemarin)) return `Kemarin · ${panjang}`;
  return panjang;
}

function renderTransaksi() {
  const m = bulan();
  const tipe = $('#fTipe').value;
  const kat = $('#fKat').value;
  const cari = $('#fCari').value.trim().toLowerCase();
  if (filterTanggal && !filterTanggal.startsWith(m)) filterTanggal = null;

  const chip = $('#fTglChip');
  chip.hidden = !filterTanggal;
  if (filterTanggal) chip.textContent = `📅 ${tglPendek(filterTanggal)}  ✕`;

  const list = state.transaksi
    .filter(t => t.tanggal.startsWith(m))
    .filter(t => !filterTanggal || t.tanggal === filterTanggal)
    .filter(t => !tipe || t.tipe === tipe)
    .filter(t => !kat || `${t.tipe}:${t.kategori}` === kat)
    .filter(t => !cari || (t.ket || '').toLowerCase().includes(cari) || labelTrx(t).toLowerCase().includes(cari))
    .sort(urutTerbaru);

  // Kelompokkan per tanggal
  const grup = new Map();
  list.forEach(t => { if (!grup.has(t.tanggal)) grup.set(t.tanggal, []); grup.get(t.tanggal).push(t); });

  $('#tList').innerHTML = [...grup].map(([tgl, items]) => {
    const masuk = total(items.filter(t => t.tipe === 'masuk'));
    const keluar = total(items.filter(t => t.tipe === 'keluar'));
    return `<div class="trx-grup">
      <div class="trx-grup-head">
        <span>${labelHari(tgl)}</span>
        <span class="trx-grup-total">${masuk ? `<b class="pos">+${rp(masuk)}</b>` : ''}${keluar ? `<b class="neg">−${rp(keluar)}</b>` : ''}</span>
      </div>
      ${items.map(t => `
      <div class="trx-row">
        <span class="trx-ikon" style="--c:${warnaTrx(t)}">${ikonKat(t.tipe, t.kategori)}</span>
        <div class="trx-info">
          <b>${esc(t.ket || labelTrx(t))}</b>
          <small>${esc(labelTrx(t))}</small>
        </div>
        <span class="amt ${t.tipe}">${t.tipe === 'masuk' ? '+' : '−'}${rp(t.jumlah)}</span>
        <div class="trx-aksi">
          <button class="icon-btn" data-edit="${t.id}" title="Ubah" aria-label="Ubah">✏️</button>
          <button class="icon-btn" data-del="${t.id}" title="Hapus" aria-label="Hapus">🗑️</button>
        </div>
      </div>`).join('')}
    </div>`;
  }).join('');

  $('#tEmpty').hidden = list.length > 0;
  const masuk = total(list.filter(t => t.tipe === 'masuk'));
  const keluar = total(list.filter(t => t.tipe === 'keluar'));
  setUang($('#tMasuk'), masuk);
  setUang($('#tKeluar'), keluar);
  setUang($('#tSelisih'), masuk - keluar, n => (n > 0 ? '+' : '') + rp(n));
  $('#tSelisih').className = masuk - keluar < 0 ? 'neg' : masuk - keluar > 0 ? 'pos' : '';
  $('#tJumlah').textContent = list.length;
}

function renderKantong(h) {
  const s = state.settings;
  // Sisa hari di bulan ini (termasuk hari ini), hanya kalau yang dilihat bulan sekarang
  const hariTersisa = bulan() === bulanIni()
    ? new Date(+bulan().slice(0, 4), +bulan().slice(5), 0).getDate() - new Date().getDate() + 1
    : 0;
  $('#kBase').textContent = `Uang bersih ${labelBulan(bulan())}: ${rp(h.uangBersih)}`;
  $('#allocBar').innerHTML = h.kantong.filter(k => k.pct > 0)
    .map(k => `<span style="width:${k.pct}%;background:${k.warna}" title="${k.nama} ${k.pct}%"></span>`).join('');
  $('#allocLegend').innerHTML = h.kantong
    .map(k => `<span><i style="background:${k.warna}"></i>${k.nama} <b>${k.pct}%</b> · ${rp(k.budget)}</span>`).join('');

  // Saran target dana darurat: 6× pengeluaran rutin (uang bersih tanpa kantong simpanan)
  const rutin = h.uangBersih * (100 - SIMPAN.reduce((a, id) => a + persenKantong(id), 0)) / 100;

  $('#kGrid').innerHTML = h.kantong.map(k => {
    const lewat = !k.simpan && k.persen > 100;
    const angka = (label, nilai, kelas = '') => `<div title="${label}: ${rp(nilai)}"><small>${label}</small><b class="${kelas}">${rpSingkat(nilai)}</b></div>`;
    let isi, status, jenis;
    if (k.simpan) {
      jenis = k.investasi ? 'Investasi' : 'Simpanan';
      const saldo = h.saldo[k.id];
      const target = k.id === 'tabungan' ? s.targetTab : k.id === 'darurat' ? s.targetDar : 0;
      const pTarget = target > 0 ? Math.min(100, (saldo / target) * 100) : 0;
      status = k.budget <= 0
        ? `<div class="kstatus info">Belum ada target setor bulanan</div>`
        : k.terpakai >= k.budget
          ? `<div class="kstatus ok">✅ Setoran bulan ini sudah terpenuhi</div>`
          : `<div class="kstatus info">Setor ${rp(Math.max(0, k.budget - k.terpakai))} lagi bulan ini</div>`;
      const saran = k.id === 'darurat' && !target && rutin > 0
        ? `<small class="muted">💡 Saran target: ±${rp(rutin * 6)} (6× pengeluaran rutin)</small>` : '';
      isi = `
        <div class="kc-angka">
          ${angka('Target setor', k.budget)}
          ${angka('Disetor', k.terpakai)}
          ${angka(k.investasi ? 'Nilai sekarang' : 'Saldo', saldo)}
        </div>
        ${target > 0 ? `<div class="kc-target">
            <div class="krow"><span>Target total</span><b>${rp(target)} · ${desimal(pTarget)}%</b></div>
            <div class="bar"><span style="width:${pTarget}%;background:${k.warna}"></span></div>
          </div>` : ''}
        ${k.id === 'tabungan' && targetAktif().length
          ? `<div class="krow"><span>Untuk target</span><b>${rp(saldo - tabunganBebas())}</b></div>
             <div class="krow"><span>Belum dialokasikan</span><b>${rp(tabunganBebas())}</b></div>` : ''}
        ${saran}`;
    } else {
      jenis = 'Belanja';
      if (k.budget <= 0 && k.terpakai === 0) status = `<div class="kstatus info">Belum ada anggaran</div>`;
      else if (lewat) status = `<div class="kstatus over">⚠️ Lewat anggaran ${rp(-k.sisa)}, rem dulu!</div>`;
      else if (k.persen >= 80) status = `<div class="kstatus hampir">⏳ Hampir habis, sisa ${rp(k.sisa)}</div>`;
      else status = `<div class="kstatus ok">✅ Aman, sisa ${rp(k.sisa)}</div>`;
      isi = `
        <div class="kc-angka">
          ${angka('Anggaran', k.budget)}
          ${angka('Terpakai', k.terpakai)}
          ${angka('Sisa', k.sisa, k.sisa < 0 ? 'neg' : '')}
        </div>
        ${hariTersisa && k.sisa > 0 ? `<div class="kc-harian"><span>🗓️ Jatah per hari</span><b>${rp(k.sisa / hariTersisa)}</b><small>${hariTersisa} hari lagi</small></div>` : ''}`;
    }
    return `<div class="kcard${lewat ? ' lewat' : ''}" style="--c:${k.warna}">
      <div class="kc-atas">
        <div class="ring kc-ring" style="--p:${Math.min(100, k.persen)};--c:${lewat ? 'var(--danger)' : k.warna}"><span>${k.ikon}</span></div>
        <div class="kc-nama"><b>${k.nama}</b><small>${jenis} · ${k.pct}% dari uang bersih</small></div>
        <span class="kc-persen">${Math.round(k.persen)}%</span>
      </div>
      ${isi}
      ${status}
    </div>`;
  }).join('');
}

function sisaHari(w) {
  return Math.ceil((keDate(w.siap) - keDate(hariIni())) / 86400000);
}

function renderRem() {
  const s = state.settings;
  setUang($('#rHemat'), state.diselamatkan);
  $('#rWishCount').textContent = state.wishlist.length;
  $('#rWishTotal').textContent = `Total ${rp(total(state.wishlist.map(w => ({ jumlah: w.harga }))))}`;
  $('#rAturan').textContent = `${s.hariTunggu} hari`;
  $('#rAturanHint').textContent = `Masa tunggu · peringatan mulai ${rp(s.batasImpuls)}`;

  $('#wList').innerHTML = state.wishlist.length ? state.wishlist.map(w => {
    const hari = sisaHari(w);
    const siap = hari <= 0;
    const jam = teksJamKerja(w.harga);
    const lama = Math.max(1, Math.round((keDate(w.siap) - keDate(w.dibuat)) / 86400000));
    const jalan = Math.min(100, Math.max(0, ((lama - Math.max(0, hari)) / lama) * 100));
    return `<li class="wish ${siap ? 'siap' : ''}">
      <div class="ring wish-ring" style="--p:${jalan};--c:${siap ? 'var(--pos)' : '#f59e0b'}">
        <span>${siap ? '✓' : `<b>${hari}</b><small>hari</small>`}</span>
      </div>
      <div class="wish-isi">
        <div class="wish-top"><b>${esc(w.nama)}</b><b class="wish-harga">${rp(w.harga)}</b></div>
        <small>${ikonKat('keluar', w.kategori)} ${esc(namaKat('keluar', w.kategori))} · ditambahkan ${tglPendek(w.dibuat)}${jam ? ` · ≈ ${jam}` : ''}</small>
        ${w.alasan ? `<small class="wish-alasan">“${esc(w.alasan)}”</small>` : ''}
        <div class="wish-actions">
          ${siap
            ? `<span class="countdown siap">Masa tunggu selesai. Masih mau?</span>
               <button class="btn small primary" data-wbeli="${w.id}">Beli</button>`
            : `<span class="countdown">⏳ Tunggu ${hari} hari lagi</span>`}
          <button class="btn small" data-wbatal="${w.id}">Gak jadi 💪</button>
        </div>
      </div>
    </li>`;
  }).join('') : '<li class="empty">Wishlist kosong. Mantap! 🎉</li>';

  // Catatan ditampilkan seperti kertas tempel warna-warni
  const WARNA_KERTAS = ['#fef08a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#fed7aa', '#ddd6fe'];
  const MIRING = [-2, 1.5, -1, 2, -1.5, 1];
  $('#nList').innerHTML = state.catatan.map((c, i) =>
    `<li class="sticky" style="--n:${WARNA_KERTAS[i % 6]};--r:${MIRING[i % 6]}deg">
      <span>${esc(c)}</span><button class="icon-btn" data-ndel="${i}" title="Hapus" aria-label="Hapus catatan">✕</button>
    </li>`).join('');

  hitungKalkulator();
}

function renderSidebar() {
  const nama = state.settings.nama || 'Ariq';
  $('#pNama').textContent = nama;
  $('#pAvatar').textContent = nama.trim().charAt(0).toUpperCase() || 'A';
  const kes = hitungKesehatan(hitung(bulanIni()));
  $('#pSkor').textContent = kes ? `Skor keuangan ${kes.skor}/100` : 'Skor keuangan –';
  $('#pAvatar').style.setProperty('--skor', kes ? kes.skor : 0);
  setUang($('#sideHemat'), state.diselamatkan);
  // Banner profil di halaman Pengaturan
  $('#setNama').textContent = nama;
  $('#setAvatar').textContent = $('#pAvatar').textContent;
  $('#setAvatar').style.setProperty('--skor', kes ? kes.skor : 0);
  $('#setInfo').textContent = [
    kes ? `Skor keuangan ${kes.skor}/100` : 'Skor keuangan belum ada',
    `${state.transaksi.length} transaksi tercatat`,
    `${targetAktif().length} target aktif`,
  ].join(' · ');
  const n = state.wishlist.length;
  $('#sideWish').textContent = n ? `${n} barang di wishlist masa tunggu` : '';
}

function hitungKalkulator() {
  const harga = angka($('#calcHarga').value);
  const out = $('#calcOut');
  if (!harga) { out.innerHTML = 'Isi harga untuk melihat berapa lama kamu harus bekerja.'; return; }
  const jam = teksJamKerja(harga);
  if (!jam) { out.innerHTML = 'Isi gaji dan jam kerja di Pengaturan dulu ya.'; return; }
  const persenGaji = (harga / Math.max(1, state.settings.gaji - state.settings.potongan)) * 100;
  out.innerHTML = `Kamu perlu bekerja <b>${jam}</b><br><small>atau ${desimal(persenGaji)}% dari gaji bersih sebulan.</small>`;
}

/* ---------------- Investasi ---------------- */
function infoInvestasi(id) {
  const modal = saldoSimpanan(id);           // modal bersih = setor − tarik
  const nilai = nilaiInvestasi(id);          // nilai sekarang
  const untung = nilai - modal;
  const persen = modal > 0 ? (untung / modal) * 100 : 0;
  return { modal, nilai, untung, persen };
}

const tandaRp = n => (n > 0 ? '+' : '') + rp(n);
const tandaPersen = n => (n > 0 ? '+' : '') + desimal(n) + '%';

function renderInvestasi(h) {
  const data = INVESTASI.map(id => ({ k: KANTONG.find(x => x.id === id), ...infoInvestasi(id), inv: state.investasi[id] }));
  const totNilai = data.reduce((a, d) => a + d.nilai, 0);
  const totModal = data.reduce((a, d) => a + d.modal, 0);
  const totUntung = totNilai - totModal;

  setUang($('#iTotal'), totNilai);
  $('#iTotalHint').textContent = h.total > 0 ? `${desimal(totNilai / h.total * 100)}% dari uang keseluruhan` : 'Nilai semua investasi';
  setUang($('#iModal'), totModal);
  const el = $('#iUntung');
  setUang(el, totUntung, tandaRp);
  el.className = totUntung < 0 ? 'neg' : totUntung > 0 ? 'pos' : '';
  $('#iUntungHint').textContent = totModal > 0 ? `${tandaPersen(totUntung / totModal * 100)} dari modal` : 'Nilai sekarang − modal';

  // Komposisi portofolio (bar bertumpuk di banner)
  const adaNilai = data.filter(d => d.nilai > 0);
  $('#iKomposisi').innerHTML = adaNilai.length
    ? adaNilai.map(d => `<span style="width:${d.nilai / totNilai * 100}%;background:${d.k.warna}" title="${esc(d.k.nama)} ${desimal(d.nilai / totNilai * 100)}%"></span>`).join('')
    : '';
  $('#iLegend').innerHTML = data.length
    ? data.map(d => `<span><i style="background:${d.k.warna}"></i>${d.k.ikon} ${esc(d.k.nama)} <b>${totNilai > 0 ? Math.round(d.nilai / totNilai * 100) : 0}%</b></span>`).join('')
    : '<span>Belum ada investasi. Tambahkan yang pertama!</span>';

  if (!data.length) {
    $('#iGrid').innerHTML = `<div class="card gempty">
      <span>📈</span><b>Belum ada investasi</b>
      <p class="muted">Tambahkan saham, reksa dana, emas, crypto, deposito, obligasi, atau investasi lainnya.</p>
      <button class="btn primary" data-ibaru>+ Tambah investasi</button></div>`;
    return;
  }

  $('#iGrid').innerHTML = data.map(d => {
    const { k, inv } = d;
    const kelas = d.untung < 0 ? 'neg' : d.untung > 0 ? 'pos' : '';
    const snap = inv.snapshot;
    const estimasi = inv.returnTahunan > 0
      ? `<div class="krow"><span>Estimasi imbal hasil</span><b class="pos">±${rp(d.nilai * inv.returnTahunan / 100 / 12)}/bulan</b></div>
         <small class="muted">Berdasarkan imbal hasil ${desimal(inv.returnTahunan)}%/tahun yang kamu isi. Hanya perkiraan, hasil sebenarnya bisa berbeda.</small>`
      : '';
    const riwayat = (inv.riwayat || []).slice(-4).reverse().map(r =>
      `<li><span>${tglPendek(r.tanggal)}</span><b>${rp(r.nilai)}</b></li>`).join('');
    return `<div class="icard" style="--c:${k.warna}">
      <div class="icard-head">
        <span class="icard-ikon">${k.ikon}</span>
        <div><b>${k.nama}</b><small>${k.sub}</small></div>
        <span class="badge ${kelas}">${tandaPersen(d.persen)}</span>
        <button class="icon-btn icard-edit" data-iedit="${k.id}" title="Ubah investasi" aria-label="Ubah investasi">✏️</button>
      </div>
      <div class="inilai-wrap">
        <small>Nilai sekarang</small>
        <p class="inilai uang">${rp(d.nilai)}</p>
        <span class="iuntung ${kelas}">${d.untung >= 0 ? '▲' : '▼'} ${tandaRp(d.untung)}</span>
      </div>
      ${grafikInvestasi(inv, d.nilai, k.warna)}
      <div class="krow"><span>Modal bersih</span><b>${rp(d.modal)}</b></div>
      <div class="krow"><span>Nilai terakhir diperbarui</span><b>${snap ? tglPendek(snap.tanggal) : 'belum pernah'}</b></div>
      ${estimasi}
      ${!snap ? `<div class="kstatus info">Klik “Update nilai” dan isi nilai terbaru dari ${esc(k.sub)} supaya untung/rugi terhitung.</div>` : ''}
      <div class="icard-actions">
        <button class="btn small primary" data-inilai="${k.id}">Update nilai</button>
        <button class="btn small" data-itopup="${k.id}">+ Top up</button>
        <button class="btn small" data-itarik="${k.id}">Tarik</button>
      </div>
      ${riwayat ? `<details class="riwayat-wrap"><summary>Riwayat nilai</summary><ul class="riwayat">${riwayat}</ul></details>` : ''}
    </div>`;
  }).join('');
}

// Grafik garis riwayat nilai investasi (butuh minimal 2 titik)
function grafikInvestasi(inv, nilaiSekarang, warna) {
  const titik = (inv.riwayat || []).map(r => ({ t: r.tanggal, v: r.nilai }));
  if (!titik.length || titik[titik.length - 1].v !== Math.round(nilaiSekarang)) titik.push({ t: hariIni(), v: Math.round(nilaiSekarang) });
  if (titik.length < 2) {
    return `<div class="ichart kosong"><span>📈 Update nilai beberapa kali untuk melihat grafiknya</span></div>`;
  }
  const W = 300, H = 90;
  const vs = titik.map(p => p.v);
  const maks = Math.max(...vs), min = Math.min(...vs);
  const rentang = maks - min || 1;
  const xy = titik.map((p, i) => [(i / (titik.length - 1)) * W, H - 8 - ((p.v - min) / rentang) * (H - 20)]);
  const garis = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const id = 'gi' + Math.random().toString(36).slice(2, 7);
  return `<div class="ichart">
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Grafik riwayat nilai">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${warna}" stop-opacity=".45"/><stop offset="1" stop-color="${warna}" stop-opacity="0"/></linearGradient></defs>
      <path d="${garis} L${W},${H} L0,${H} Z" fill="url(#${id})"/>
      <path d="${garis}" fill="none" stroke="${warna}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>
    </svg>
    <div class="ichart-label"><span>${tglPendek(titik[0].t)}</span><span>${tglPendek(titik[titik.length - 1].t)}</span></div>
  </div>`;
}

/* ---------- Tambah / ubah / hapus investasi ---------- */
// Susun ulang semua daftar yang bergantung pada kantong (dipakai setelah investasi berubah)
function segarkanDaftar() {
  susunKantong();
  isiFilterKategori();
  buatInputAlokasi();
  isiPengaturan();
}

let investEditId = null;
let investWarna = null;

function renderWarnaInvest() {
  $('#ivWarna').innerHTML = WARNA_INVESTASI.map(w =>
    `<button type="button" class="swatch${w === investWarna ? ' aktif' : ''}" data-warna="${w}" style="--w:${w}" aria-label="Pilih warna"></button>`).join('');
}

function updatePratinjauInvest() {
  const j = jenisInvestasi($('#ivJenis').value);
  $('#ivIkon').textContent = j.ikon;
  $('#ivIkon').style.setProperty('--c', investWarna || j.warna);
  $('#ivSub').placeholder = `mis. ${{ saham: 'Stockbit / Ajaib', reksadana: 'Bibit / Bareksa', emas: 'Pegadaian / Antam', crypto: 'Indodax / Pintu', deposito: 'Bank BCA / Jago', obligasi: 'SBR / ORI', p2p: 'Akseleran', properti: 'Rumah kos', bisnis: 'Usaha kopi', lainnya: 'Platform' }[j.id] || 'Platform'}`;
}

function bukaInvestasiForm(id = null) {
  investEditId = id;
  const i = id ? state.investasiList.find(x => x.id === id) : null;
  $('#ivJudul').textContent = i ? `Ubah ${i.nama}` : 'Tambah Investasi';
  $('#ivJenis').innerHTML = JENIS_INVESTASI.map(j => `<option value="${j.id}">${j.ikon} ${j.nama}</option>`).join('');
  $('#ivJenis').value = i?.jenis || 'emas';
  $('#ivNama').value = i?.nama || '';
  $('#ivSub').value = i?.sub || '';
  setRp('#ivModal', i?.modalAwal || 0);
  investWarna = i?.warna || jenisInvestasi($('#ivJenis').value).warna;
  renderWarnaInvest();
  updatePratinjauInvest();
  $('#ivHapus').hidden = !i;
  $('#ivModalHint').textContent = i
    ? 'Uang yang sudah kamu setor sebelum mulai mencatat di sini. Mengubahnya ikut menggeser nilai sekarang.'
    : 'Isi kalau investasi ini sudah kamu punya sebelum memakai Dompet Ariq. Kosongkan kalau baru mulai.';
  bukaModal('#mInvest');
  setTimeout(() => { if (!$('#mInvest').contains(document.activeElement)) $('#ivNama').focus(); }, 50);
}

function simpanInvestasiForm(e) {
  e.preventDefault();
  const nama = $('#ivNama').value.trim();
  if (!nama) return toast('Isi nama investasinya dulu', 'err');
  const j = jenisInvestasi($('#ivJenis').value);
  const data = {
    nama, jenis: j.id, ikon: j.ikon, warna: investWarna || j.warna,
    sub: $('#ivSub').value.trim() || j.nama, modalAwal: angka($('#ivModal').value),
  };
  if (investEditId) {
    Object.assign(state.investasiList.find(x => x.id === investEditId), data);
  } else {
    const id = 'inv' + uid();
    state.investasiList.push({ id, ...data });
    state.investasi[id] = { snapshot: null, riwayat: [], returnTahunan: 0 };
  }
  simpan();
  segarkanDaftar();
  tutupModal('#mInvest');
  renderSemua();
  toast(investEditId ? `${nama} diperbarui` : `${j.ikon} ${nama} ditambahkan ke portofolio`, 'ok');
}

async function hapusInvestasi() {
  const i = state.investasiList.find(x => x.id === investEditId);
  if (!i) return;
  const jml = state.transaksi.filter(t => t.kategori === i.id).length;
  const ok = await konfirmasi(`Hapus ${i.nama}?`, jml
    ? `${jml} transaksi top up/tarik ${i.nama} juga ikut dihapus, lalu saldo kas dihitung ulang. Tindakan ini tidak bisa dibatalkan.`
    : `${i.nama} akan dihapus dari daftar investasi.`, 'Hapus');
  if (!ok) return;
  state.transaksi = state.transaksi.filter(t => t.kategori !== i.id);
  state.investasiList = state.investasiList.filter(x => x.id !== i.id);
  delete state.investasi[i.id];
  delete state.settings.alokasi[i.id];
  simpan();
  segarkanDaftar();
  tutupModal('#mInvest');
  renderSemua();
  toast(`${i.nama} dihapus`);
}

let nilaiId = null;
function bukaNilai(id) {
  nilaiId = id;
  const k = KANTONG.find(x => x.id === id);
  const d = infoInvestasi(id);
  $('#mNilaiTitle').textContent = `Update nilai ${k.nama}`;
  $('#nvInfo').textContent = `Buka aplikasi/platform ${k.nama}, lalu salin total nilai portofolio kamu ke sini. Modal bersih saat ini ${rp(d.modal)}.`;
  $('#nvNilai').value = d.nilai ? fmt.format(Math.round(d.nilai)) : '';
  $('#nvReturnWrap').hidden = false;
  $('#nvReturn').value = state.investasi[id].returnTahunan || '';
  bukaModal('#mNilai');
  setTimeout(() => { if (!$('#mNilai').contains(document.activeElement)) $('#nvNilai').select(); }, 50);
}

function simpanNilai(e) {
  e.preventDefault();
  const nilai = angka($('#nvNilai').value);
  const inv = state.investasi[nilaiId];
  const snap = { nilai, modal: saldoSimpanan(nilaiId), tanggal: hariIni() };
  inv.snapshot = snap;
  inv.riwayat = [...(inv.riwayat || []).filter(r => r.tanggal !== snap.tanggal), snap].slice(-24);
  inv.returnTahunan = Math.max(0, parseFloat(String($('#nvReturn').value).replace(',', '.')) || 0);
  simpan();
  tutupModal('#mNilai');
  renderSemua();
  toast('Nilai investasi diperbarui', 'ok');
}

/* ---------------- Target tabungan ---------------- */
// Uang target adalah BAGIAN dari saldo tabungan.
// Setor ke tabungan + pilih target  → uang terkumpul di target itu.
// Ambil dari tabungan + pilih target → uang target berkurang.

const jenisTarget = id => JENIS_TARGET.find(j => j.id === id) || JENIS_TARGET[JENIS_TARGET.length - 1];
const targetAktif = () => state.targets.filter(g => !g.selesai);

function terkumpulTarget(id, list = state.transaksi) {
  const g = state.targets.find(x => x.id === id);
  const tr = list.filter(t => t.kategori === 'tabungan' && t.tujuan === id);
  return (g?.awal || 0) + total(tr.filter(t => t.tipe === 'keluar')) - total(tr.filter(t => t.tipe === 'masuk'));
}

// Tabungan yang belum dialokasikan ke target mana pun
function tabunganBebas(list = state.transaksi, kecualiId = null) {
  const dialokasikan = targetAktif()
    .filter(g => g.id !== kecualiId)
    .reduce((a, g) => a + Math.max(0, terkumpulTarget(g.id, list)), 0);
  return saldoSimpanan('tabungan', list) - dialokasikan;
}

function infoTarget(g) {
  if (!CACHE.target.has(g.id)) CACHE.target.set(g.id, infoTargetBaru(g));
  return CACHE.target.get(g.id);
}

function infoTargetBaru(g) {
  const terkumpul = Math.max(0, terkumpulTarget(g.id));
  const kurang = Math.max(0, g.target - terkumpul);
  const persen = g.target > 0 ? Math.min(100, (terkumpul / g.target) * 100) : 0;
  let bulanLagi = null;
  let perBulan = null;
  if (g.deadline) {
    const [y, m] = g.deadline.split('-').map(Number);
    const now = new Date();
    bulanLagi = (y - now.getFullYear()) * 12 + (m - (now.getMonth() + 1));
    perBulan = kurang / Math.max(1, bulanLagi);
  }
  return { terkumpul, kurang, persen, bulanLagi, perBulan, tercapai: g.target > 0 && terkumpul >= g.target };
}

function teksWaktu(info, g) {
  if (!g.deadline) return 'Tanpa tenggat';
  const label = labelBulan(g.deadline);
  if (info.bulanLagi < 0) return `Lewat tenggat (${label})`;
  if (info.bulanLagi === 0) return `Bulan ini (${label})`;
  return `${info.bulanLagi} bulan lagi (${label})`;
}

// Urutkan: belum tercapai dulu, lalu tenggat terdekat
function urutTarget(a, b) {
  const ia = infoTarget(a), ib = infoTarget(b);
  if (ia.tercapai !== ib.tercapai) return ia.tercapai ? 1 : -1;
  return (a.deadline || '9999').localeCompare(b.deadline || '9999');
}

function renderTarget() {
  const aktif = targetAktifUrut();
  const totTarget = aktif.reduce((a, g) => a + g.target, 0);
  const totKumpul = aktif.reduce((a, g) => a + infoTarget(g).terkumpul, 0);
  const bebas = tabunganBebas();

  setUang($('#gTotal'), totTarget);
  $('#gTotalHint').textContent = `${aktif.length} target aktif`;
  setUang($('#gKumpul'), totKumpul);
  $('#gKumpulHint').textContent = totTarget > 0 ? `${desimal(totKumpul / totTarget * 100)}% dari semua target` : 'Dari tabungan kamu';
  setUang($('#gBebas'), bebas);
  $('#gBebas').className = bebas < 0 ? 'neg' : '';
  $('#gBebasHint').textContent = bebas < 0 ? 'Alokasi melebihi saldo tabungan!' : 'Bisa dialokasikan ke target';

  $('#gGrid').innerHTML = aktif.length ? aktif.map(g => {
    const info = infoTarget(g);
    const j = jenisTarget(g.jenis);
    const lewat = g.deadline && info.bulanLagi < 0 && !info.tercapai;
    let status;
    if (info.tercapai) status = `<div class="kstatus ok">🎉 Target tercapai! Ambil uangnya saat mau beli, lalu tandai selesai.</div>`;
    else if (lewat) status = `<div class="kstatus over">Tenggat sudah lewat, kurang ${rp(info.kurang)}. Ubah tenggatnya?</div>`;
    else if (info.perBulan) status = `<div class="kstatus info">Nabung ±<b>${rp(Math.ceil(info.perBulan / 1000) * 1000)}</b>/bulan supaya tercapai tepat waktu</div>`;
    else status = `<div class="kstatus info">Tambahkan tenggat supaya tahu harus nabung berapa per bulan</div>`;
    const gbr = gambarAman(g.gambar);
    return `<div class="gcard${info.tercapai ? ' tercapai' : ''}${gbr ? ' ada-gambar' : ''}" style="--c:${g.warna}${gbr ? `;--img:url('${gbr}')` : ''}">
      <div class="gc-top">
        <span class="gc-emoji">${j.ikon}</span>
        <div class="gc-judul"><small>${j.nama}</small><b>${esc(g.nama)}</b></div>
        <div class="ring gc-ring" style="--p:${info.persen}"><span>${Math.floor(info.persen)}%</span></div>
        <button class="icon-btn gc-edit" data-gedit="${g.id}" title="Ubah target" aria-label="Ubah target">✏️</button>
      </div>
      <div class="gc-sobek" aria-hidden="true"></div>
      <div class="gc-isi">
        <div class="gc-angka">
          <div class="gc-kumpul"><small>Terkumpul</small><b>${rp(info.terkumpul)}</b></div>
          <div title="Target: ${rp(g.target)}"><small>Target</small><b>${rpSingkat(g.target)}</b></div>
          <div title="Kurang: ${rp(info.kurang)}"><small>Kurang</small><b>${rpSingkat(info.kurang)}</b></div>
        </div>
        <div class="bar gc-bar"><span style="width:${info.persen}%;background:${g.warna}"></span></div>
        <p class="gc-waktu">⏰ ${teksWaktu(info, g)}</p>
        ${g.catatan ? `<p class="gcatatan">“${esc(g.catatan)}”</p>` : ''}
        ${status}
        <div class="icard-actions">
          <button class="btn small primary" data-gnabung="${g.id}">+ Nabung</button>
          <button class="btn small" data-gambil="${g.id}">Ambil</button>
          ${info.tercapai ? `<button class="btn small" data-gselesai="${g.id}">✓ Selesai</button>` : ''}
        </div>
      </div>
    </div>`;
  }).join('') : `<div class="card gempty">
      <span>🎯</span>
      <b>Belum ada target tabungan</b>
      <p class="muted">Mau nabung untuk apa? Motor, laptop, HP baru, liburan, atau DP rumah. Buat target supaya nabungnya lebih semangat.</p>
      <button class="btn primary" data-gbaru>+ Buat target pertama</button>
    </div>`;

  const selesai = state.targets.filter(g => g.selesai);
  $('#gSelesaiWrap').hidden = !selesai.length;
  $('#gSelesaiJml').textContent = selesai.length;
  $('#gSelesai').innerHTML = selesai.map(g => `
    <li><span>${jenisTarget(g.jenis).ikon} <b>${esc(g.nama)}</b> · ${rp(g.target)}<small> · selesai ${tglPendek(g.selesaiTgl || hariIni())}</small></span>
      <span><button class="btn small" data-gaktif="${g.id}">Aktifkan lagi</button><button class="icon-btn" data-ghapus="${g.id}" title="Hapus">🗑️</button></span></li>`).join('');

}

// Target aktif: yang belum tercapai dulu, lalu tenggat terdekat
function targetAktifUrut() {
  return targetAktif().sort(urutTarget);
}

// Ringkasan di dashboard: 3 target teratas
function renderTargetMini() {
  const aktif = targetAktifUrut();
  $('#dTarget').innerHTML = aktif.length ? aktif.slice(0, 3).map(g => {
    const info = infoTarget(g);
    return `<div>
      <div class="km-top"><span class="tm-nama">${gambarAman(g.gambar) ? `<i class="tm-foto" style="background-image:url('${gambarAman(g.gambar)}')"></i>` : `<i class="tm-foto emoji">${jenisTarget(g.jenis).ikon}</i>`}${esc(g.nama)}</span><span class="muted">${rp(info.terkumpul)} / ${rp(g.target)} · ${Math.floor(info.persen)}%</span></div>
      <div class="bar"><span style="width:${info.persen}%;background:${g.warna}"></span></div>
    </div>`;
  }).join('') : `<p class="muted small">Belum ada target. Mau nabung untuk motor, laptop, atau liburan? <button class="link" data-gbaru>Buat target →</button></p>`;
}

/* ---------- Gambar impian untuk target ---------- */
let targetGambar = '';

// Hanya terima gambar hasil unggah (data:image) atau link http(s) yang aman dipakai di CSS
function gambarAman(u) {
  u = String(u || '').trim();
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(u)) return u;
  if (/^https?:\/\/[^\s"'()\\<>]+$/.test(u)) return u;
  return '';
}

// Foto dari HP/laptop dikecilkan dulu supaya hemat ruang Local Storage
function kompresGambar(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error('bukan gambar'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('gagal baca'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('gagal muat'));
      img.onload = () => {
        let maks = 900, mutu = 0.8, hasil = '';
        do {
          const skala = Math.min(1, maks / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * skala);
          c.height = Math.round(img.height * skala);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          hasil = c.toDataURL('image/jpeg', mutu);
          maks -= 150; mutu -= 0.1;
        } while (hasil.length > 220000 && maks > 300);
        resolve(hasil);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderPratinjauGambar() {
  const box = $('#tgGambarPrev');
  const aman = gambarAman(targetGambar);
  box.classList.toggle('ada', !!aman);
  box.style.backgroundImage = aman ? `url("${aman}")` : '';
  $('#tgHapusGambar').hidden = !aman;
}

/* Modal tambah / ubah target */
let targetEditId = null;

function bukaTarget(id = null) {
  targetEditId = id;
  const g = id ? state.targets.find(x => x.id === id) : null;
  $('#mTargetTitle').textContent = g ? 'Ubah Target' : 'Target Tabungan Baru';
  $('#tgNama').value = g?.nama || '';
  $('#tgJenis').value = g?.jenis || 'barang';
  setRp('#tgTarget', g?.target || 0);
  isiPilihanDeadline(g?.deadline || '');
  setRp('#tgAwal', g?.awal || 0);
  $('#tgCatatan').value = g?.catatan || '';
  $('#tgHapus').hidden = !g;
  targetGambar = g?.gambar || '';
  $('#tgUrl').value = /^https?:/.test(targetGambar) ? targetGambar : '';
  $('#tgFile').value = '';
  renderPratinjauGambar();
  // Uang yang boleh dipakai sebagai "uang awal" target ini
  const setoranLain = g ? terkumpulTarget(g.id) - (g.awal || 0) : 0;
  const tersedia = Math.max(0, tabunganBebas(state.transaksi, id) - setoranLain);
  $('#tgAwalHint').textContent = `Diambil dari tabungan yang belum dialokasikan (tersedia ${rp(tersedia)}). Kosongkan kalau mulai dari nol.`;
  bukaModal('#mTarget');
  setTimeout(() => { if (!$('#mTarget').contains(document.activeElement)) $('#tgNama').focus(); }, 50);
}

function isiPilihanDeadline(deadline) {
  const [y, m] = deadline ? deadline.split('-') : ['', ''];
  const thnIni = new Date().getFullYear();
  const tahunAwal = Math.min(thnIni, y ? +y : thnIni);
  $('#tgBulan').innerHTML = '<option value="">Tanpa tenggat</option>' +
    NAMA_BULAN.map((n, i) => `<option value="${pad(i + 1)}">${n}</option>`).join('');
  $('#tgTahun').innerHTML = Array.from({ length: thnIni + 25 - tahunAwal }, (_, i) => tahunAwal + i)
    .map(t => `<option value="${t}">${t}</option>`).join('');
  $('#tgBulan').value = m || '';
  $('#tgTahun').value = y || String(thnIni + 1);
  $('#tgTahun').disabled = !m;
}

function simpanTarget(e) {
  e.preventDefault();
  const nama = $('#tgNama').value.trim();
  const target = angka($('#tgTarget').value);
  const awal = angka($('#tgAwal').value);
  if (!nama) return toast('Isi nama targetnya dulu', 'err');
  if (!target) return toast('Isi jumlah target uangnya', 'err');

  // Uang awal target tidak boleh melebihi tabungan yang masih bebas
  const lama = targetEditId ? state.targets.find(x => x.id === targetEditId) : null;
  const setoranLain = lama ? terkumpulTarget(lama.id) - (lama.awal || 0) : 0;
  const tersedia = tabunganBebas(state.transaksi, targetEditId) - setoranLain;
  if (awal > tersedia) return toast(`Tabungan yang belum dialokasikan hanya ${rp(Math.max(0, tersedia))}`, 'err');

  const data = {
    nama, target, awal,
    jenis: $('#tgJenis').value,
    deadline: ($('#tgBulan').value && $('#tgTahun').value) ? `${$('#tgTahun').value}-${$('#tgBulan').value}` : '',
    catatan: $('#tgCatatan').value.trim(),
    gambar: gambarAman(targetGambar),
  };
  if (lama) Object.assign(lama, data);
  else state.targets.push({ id: uid(), dibuat: hariIni(), selesai: false, warna: WARNA_TARGET[state.targets.length % WARNA_TARGET.length], ...data });
  simpan();
  tutupModal('#mTarget');
  renderSemua();
  toast(lama ? 'Target diperbarui' : `Target “${nama}” dibuat. Semangat nabung! 💪`, 'ok');
}

async function hapusTarget(id) {
  const g = state.targets.find(x => x.id === id);
  if (!g) return;
  const ok = await konfirmasi('Hapus target?', `“${g.nama}” akan dihapus. Uang yang sudah terkumpul tidak hilang, tapi kembali jadi tabungan umum.`, 'Hapus');
  if (!ok) return;
  state.targets = state.targets.filter(x => x.id !== id);
  state.transaksi.forEach(t => { if (t.tujuan === id) t.tujuan = ''; });
  simpan();
  tutupModal('#mTarget');
  renderSemua();
  toast('Target dihapus');
}

/* Pilihan target di modal transaksi (muncul kalau kategori = tabungan) */
function isiTujuan(pilih = '') {
  const tampil = $('#trxKat').value === 'tabungan';
  $('#trxTujuanWrap').hidden = !tampil;
  if (!tampil) return;
  const daftar = state.targets.filter(g => !g.selesai || g.id === pilih);
  $('#trxTujuan').innerHTML = '<option value="">Tabungan umum</option>' +
    daftar.map(g => `<option value="${g.id}">${jenisTarget(g.jenis).ikon} ${esc(g.nama)}${g.selesai ? ' (selesai)' : ''}</option>`).join('');
  if (pilih && daftar.some(g => g.id === pilih)) $('#trxTujuan').value = pilih;
}

function labelTrx(t) {
  const nama = namaKat(t.tipe, t.kategori);
  const g = t.tujuan && state.targets.find(x => x.id === t.tujuan);
  return g ? `${nama} · ${g.nama}` : nama;
}

/* ---------------- Modal umum ---------------- */
function kunciScroll() { document.body.classList.toggle('modal-open', $$('.modal:not([hidden])').length > 0); }
function bukaModal(id) { $(id).hidden = false; kunciScroll(); }
function tutupModal(id) { $(id).hidden = true; kunciScroll(); }

// Tutup modal (dipanggil tombol ×, tombol Batal, klik latar, atau Esc)
function tutupModalDari(modal) {
  if (modal.id === 'mKonfirm') return $('#kTidak').click();
  tutupModal('#' + modal.id);
  if (modal.id === 'mImpuls' && pendingImpuls) bukaTrx({ preset: pendingImpuls });
}

function konfirmasi(judul, teks, labelYa = 'Ya, lanjut') {
  return new Promise(resolve => {
    $('#kJudul').textContent = judul;
    $('#kTeks').textContent = teks;
    $('#kYa').textContent = labelYa;
    bukaModal('#mKonfirm');
    const selesai = hasil => {
      tutupModal('#mKonfirm');
      $('#kYa').onclick = $('#kTidak').onclick = null;
      resolve(hasil);
    };
    $('#kYa').onclick = () => selesai(true);
    $('#kTidak').onclick = () => selesai(false);
  });
}

let toastTimer;
function toast(pesan, jenis = '') {
  const el = $('#toast');
  const ikon = jenis === 'ok' ? '✓' : jenis === 'err' ? '!' : 'i';
  el.innerHTML = `<span class="toast-ikon">${ikon}</span><span></span>`;
  el.lastChild.textContent = pesan;
  el.className = 'toast ' + jenis;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('keluar');
    toastTimer = setTimeout(() => { el.hidden = true; }, 250);
  }, 2800);
}

/* ---------------- Modal transaksi ---------------- */
let editId = null;
let wishDariId = null;

function tipeDipilih() { return document.querySelector('input[name="tipe"]:checked').value; }

function isiKategoriTrx(pilih, pilihTujuan = '') {
  const tipe = tipeDipilih();
  const list = tipe === 'masuk' ? KAT_MASUK : KAT_KELUAR;
  $('#trxKat').innerHTML = list.map(k => `<option value="${k.id}">${k.ikon} ${k.nama}</option>`).join('');
  if (pilih && list.some(k => k.id === pilih)) $('#trxKat').value = pilih;
  isiTujuan(pilihTujuan);
  renderKatGrid();
  updateHintTrx();
}

// Pilihan kategori berupa tombol ikon (select aslinya disembunyikan tapi tetap dipakai)
function renderKatGrid() {
  const tipe = tipeDipilih();
  const list = tipe === 'masuk' ? KAT_MASUK : KAT_KELUAR;
  const pilih = $('#trxKat').value;
  $('#trxKatGrid').innerHTML = list.map(k => {
    const kt = KANTONG.find(x => x.id === k.id);
    const warna = tipe === 'masuk' && !SIMPAN.includes(k.id) ? '#16a34a' : (kt ? kt.warna : '#64748b');
    const aktif = k.id === pilih;
    return `<button type="button" class="kat-chip${aktif ? ' aktif' : ''}" data-kat="${k.id}" role="radio" aria-checked="${aktif}" style="--c:${warna}">
      <span>${k.ikon}</span><small>${k.nama}</small></button>`;
  }).join('');
  $('#mTrx .modal-box').classList.toggle('tipe-masuk', tipe === 'masuk');
}

function updateHintTrx() {
  const tipe = tipeDipilih();
  const kat = $('#trxKat').value;
  const hint = $('#trxHint');
  hint.className = 'hint';
  const tgl = $('#trxTgl').value || hariIni();
  const tujuan = kat === 'tabungan' ? $('#trxTujuan').value : '';
  const g = tujuan && state.targets.find(x => x.id === tujuan);
  if (g) {
    const info = infoTarget(g);
    hint.textContent = tipe === 'keluar'
      ? `${g.nama}: terkumpul ${rp(info.terkumpul)} dari ${rp(g.target)} (${Math.floor(info.persen)}%), kurang ${rp(info.kurang)}.`
      : `Uang di target ${g.nama}: ${rp(info.terkumpul)}. Uang yang diambil masuk ke kas.`;
    return;
  }
  if (tipe === 'keluar') {
    const k = hitung(tgl.slice(0, 7)).kantong.find(x => x.id === kat);
    if (!k) { hint.textContent = ''; return; }
    const jumlah = angka($('#trxJumlah').value);
    if (k.simpan) {
      hint.textContent = `Uang dipindah dari kas ke ${k.nama.toLowerCase()}. Target setor bulan ini tersisa ${rp(Math.max(0, k.sisa))}.`;
    } else {
      const sisaSetelah = k.sisa - (editId ? 0 : jumlah);
      hint.textContent = `Sisa kantong ${k.nama} bulan ini: ${rp(k.sisa)}` + (jumlah && !editId ? ` → setelah ini ${rp(sisaSetelah)}` : '');
      if (sisaSetelah < 0 && jumlah && !editId) hint.className = 'hint bad';
    }
  } else if (SIMPAN.includes(kat)) {
    const k = KANTONG.find(x => x.id === kat);
    hint.textContent = INVESTASI.includes(kat)
      ? `Nilai ${k.nama} saat ini: ${rp(nilaiInvestasi(kat))}. Uang hasil tarik masuk ke kas.`
      : kat === 'tabungan' && targetAktif().length
        ? `Tabungan umum (belum dialokasikan ke target): ${rp(tabunganBebas())}`
        : `Saldo ${k.nama.toLowerCase()} saat ini: ${rp(saldoSimpanan(kat))}`;
  } else if (kat === 'gaji') {
    hint.textContent = 'Tips: catat gaji BERSIH (yang benar-benar masuk rekening).';
  } else {
    hint.textContent = '';
  }
}

function tanggalDefault() {
  const m = bulan();
  return m === bulanIni() ? hariIni() : `${m}-01`;
}

function bukaTrx({ trx = null, preset = null } = {}) {
  editId = trx ? trx.id : null;
  wishDariId = preset?.wishId || null;
  const d = trx || preset || {};
  $('#mTrxTitle').textContent = trx ? 'Ubah Transaksi' : 'Tambah Transaksi';
  document.querySelector(`input[name="tipe"][value="${d.tipe || 'keluar'}"]`).checked = true;
  $('#trxJumlah').value = d.jumlah ? fmt.format(d.jumlah) : '';
  $('#trxTgl').value = d.tanggal || tanggalDefault();
  $('#trxKet').value = d.ket || '';
  isiKategoriTrx(d.kategori, d.tujuan || '');
  bukaModal('#mTrx');
  setTimeout(() => { if (!$('#mTrx').contains(document.activeElement)) $('#trxJumlah').focus(); }, 50);
}

function simpanTrx(e) {
  e.preventDefault();
  const data = {
    tipe: tipeDipilih(),
    jumlah: angka($('#trxJumlah').value),
    kategori: $('#trxKat').value,
    tanggal: $('#trxTgl').value,
    ket: $('#trxKet').value.trim(),
    tujuan: $('#trxKat').value === 'tabungan' ? $('#trxTujuan').value : '',
  };
  if (!data.jumlah) return toast('Isi jumlah uangnya dulu', 'err');
  if (!data.tanggal) return toast('Pilih tanggalnya dulu', 'err');

  // Tidak boleh ambil simpanan melebihi saldo
  if (data.tipe === 'masuk' && SIMPAN.includes(data.kategori)) {
    const list = state.transaksi.filter(t => t.id !== editId);
    let saldo = saldoKantongSimpan(data.kategori, list);
    let nama = KANTONG.find(x => x.id === data.kategori).nama;
    if (data.kategori === 'tabungan' && data.tujuan) {
      saldo = terkumpulTarget(data.tujuan, list);
      nama = 'target ' + state.targets.find(g => g.id === data.tujuan).nama;
    } else if (data.kategori === 'tabungan' && targetAktif().length) {
      saldo = tabunganBebas(list);
      nama = 'tabungan umum';
    }
    if (data.jumlah > saldo) return toast(`Saldo ${nama} hanya ${rp(Math.max(0, saldo))}`, 'err');
  }

  // Rem impulsif untuk kategori rawan
  if (data.tipe === 'keluar' && RAWAN_IMPULSIF.includes(data.kategori) && !editId && !wishDariId) {
    const k = hitung(data.tanggal.slice(0, 7)).kantong.find(x => x.id === data.kategori);
    if (data.jumlah >= state.settings.batasImpuls || data.jumlah > k.sisa) {
      tutupModal('#mTrx');
      return bukaImpuls(data, k);
    }
  }
  commitTrx(data);
}

function commitTrx(data) {
  if (editId) {
    const i = state.transaksi.findIndex(t => t.id === editId);
    if (i > -1) state.transaksi[i] = { ...state.transaksi[i], ...data };
  } else {
    state.transaksi.push({ id: uid(), dibuat: Date.now(), ...data });
  }
  if (wishDariId) state.wishlist = state.wishlist.filter(w => w.id !== wishDariId);

  simpan();
  const kasSekarang = hitung(bulan()).kas;
  tutupModal('#mTrx');
  renderSemua();
  const g = data.tujuan && state.targets.find(x => x.id === data.tujuan);
  if (data.tipe === 'keluar' && kasSekarang < 0) toast('Tersimpan, tapi saldo kas jadi minus!', 'err');
  else if (g && data.tipe === 'keluar' && infoTarget(g).tercapai) { toast(`🎉 Selamat! Target “${g.nama}” tercapai!`, 'ok'); konfeti(); }
  else if (g && data.tipe === 'keluar') toast(`Tersimpan. ${g.nama} sudah ${Math.floor(infoTarget(g).persen)}% 💪`, 'ok');
  else toast(editId ? 'Transaksi diperbarui' : 'Transaksi tersimpan', 'ok');
  editId = null;
  wishDariId = null;
}

async function hapusTrx(id) {
  const t = state.transaksi.find(x => x.id === id);
  if (!t) return;
  const ok = await konfirmasi('Hapus transaksi?', `${t.ket || namaKat(t.tipe, t.kategori)} · ${rp(t.jumlah)}`, 'Hapus');
  if (!ok) return;
  state.transaksi = state.transaksi.filter(x => x.id !== id);
  simpan();
  renderSemua();
  toast('Transaksi dihapus');
}

/* ---------------- Rem impulsif ---------------- */
let pendingImpuls = null;

function bukaImpuls(data, k) {
  pendingImpuls = data;
  const jam = teksJamKerja(data.jumlah);
  $('#impInfo').innerHTML = `
    <div><small>Harga</small><b>${rp(data.jumlah)}</b></div>
    <div><small>Setara</small><b>${jam || 'isi gaji dulu'}</b></div>
    <div><small>Sisa kantong ${k.nama}</small><b class="${k.sisa < data.jumlah ? 'neg' : ''}">${rp(k.sisa)}</b></div>`;
  const minus = k.sisa - data.jumlah;
  $('#impWarn').hidden = minus >= 0;
  $('#impWarn').textContent = `Kalau dibeli, kantong ${k.nama} jadi minus ${rp(-minus)}. Uangnya bakal diambil dari kantong lain.`;
  // Ingatkan target tabungan terdekat yang belum tercapai
  const g = targetAktif().filter(x => !infoTarget(x).tercapai).sort(urutTarget)[0];
  $('#impGoal').hidden = !g;
  if (g) {
    const persenTambah = (data.jumlah / g.target) * 100;
    $('#impGoal').innerHTML = `${jenisTarget(g.jenis).ikon} Uang ${rp(data.jumlah)} ini bisa menambah <b>${desimal(persenTambah)}%</b> target <b>${esc(g.nama)}</b> kamu (sekarang ${Math.floor(infoTarget(g).persen)}%).`;
  }
  const n = state.catatan;
  $('#impNote').textContent = n.length ? n[Math.floor(Math.random() * n.length)] : CATATAN_DEFAULT[0];
  $('#impCheck').innerHTML = CHECKLIST.map((c, i) => `<label><input type="checkbox" data-cek="${i}"> <span>${c}</span></label>`).join('');
  $('#impTetap').disabled = true;
  bukaModal('#mImpuls');
}

function tambahWishlist({ nama, harga, kategori, alasan = '' }) {
  const siap = keDate(hariIni());
  siap.setDate(siap.getDate() + (+state.settings.hariTunggu || 3));
  state.wishlist.push({ id: uid(), nama, harga, kategori, alasan, dibuat: hariIni(), siap: tglStr(siap) });
}

/* ---------------- Pengaturan ---------------- */
function setRp(sel, n) { $(sel).value = n ? fmt.format(n) : ''; }

function buatInputAlokasi() {
  $('#sAlokasi').innerHTML = KANTONG.filter(k => k.id !== 'lainnya').map(k => `
    <label class="alloc-row" style="--c:${k.warna}">
      <span>${k.ikon} ${k.nama}<small id="aNom-${k.id}"></small></span>
      <input type="number" min="0" max="100" step="1" data-alok="${k.id}"> %
    </label>`).join('');
}

function isiPengaturan() {
  const s = state.settings;
  $('#sNama').value = s.nama || '';
  setRp('#sGaji', s.gaji); setRp('#sPotongan', s.potongan);
  $('#sJam').value = s.jamKerja;
  setRp('#sSaldo', s.saldoAwal); setRp('#sSaldoTab', s.saldoAwalTab); setRp('#sSaldoDar', s.saldoAwalDar);
  setRp('#sTargetTab', s.targetTab); setRp('#sTargetDar', s.targetDar);
  setRp('#sBatas', s.batasImpuls);
  $('#sHari').value = s.hariTunggu;
  $$('[data-alok]').forEach(inp => { inp.value = s.alokasi[inp.dataset.alok] ?? 0; });
  updateSumAlokasi();
}

function updateSumAlokasi() {
  const bersih = Math.max(0, angka($('#sGaji').value) - angka($('#sPotongan').value));
  let jumlah = 0;
  $$('[data-alok]').forEach(inp => {
    const p = Math.max(0, +inp.value || 0);
    jumlah += p;
    $('#aNom-' + inp.dataset.alok).textContent = bersih ? `≈ ${rp(bersih * p / 100)} / bulan` : '';
  });
  const el = $('#sAlokSum');
  const sisa = 100 - jumlah;
  el.className = 'alloc-sum' + (sisa < 0 ? ' over' : '');
  el.textContent = sisa < 0
    ? `Total ${jumlah}%, kelebihan ${-sisa}%. Kurangi salah satu kantong.`
    : `Total ${jumlah}% · 🧾 Kebutuhan Lain (otomatis): ${sisa}%${bersih ? ` ≈ ${rp(bersih * sisa / 100)}` : ''}`;
  return sisa;
}

function simpanPengaturan(e) {
  e.preventDefault();
  if (updateSumAlokasi() < 0) return toast('Total alokasi lebih dari 100%', 'err');
  const alokasi = {};
  $$('[data-alok]').forEach(inp => { alokasi[inp.dataset.alok] = Math.max(0, Math.round(+inp.value || 0)); });
  const gaji = angka($('#sGaji').value);
  const potongan = angka($('#sPotongan').value);
  if (potongan > gaji && gaji > 0) return toast('Potongan tidak boleh lebih besar dari gaji', 'err');
  state.settings = {
    ...state.settings,
    gaji, potongan,
    nama: $('#sNama').value.trim() || 'Ariq',
    jamKerja: Math.max(1, +$('#sJam').value || 173),
    saldoAwal: angka($('#sSaldo').value),
    saldoAwalTab: angka($('#sSaldoTab').value),
    saldoAwalDar: angka($('#sSaldoDar').value),
    targetTab: angka($('#sTargetTab').value),
    targetDar: angka($('#sTargetDar').value),
    batasImpuls: angka($('#sBatas').value) || 100000,
    hariTunggu: Math.max(1, Math.round(+$('#sHari').value || 3)),
    alokasi,
  };
  simpan();
  renderSemua();
  toast('Pengaturan tersimpan', 'ok');
}

/* ---------------- Backup ---------------- */
function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `dompet-ariq-backup-${hariIni()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Backup diunduh', 'ok');
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.transaksi)) throw new Error('format');
      const ok = await konfirmasi('Import backup?', `Data sekarang akan diganti dengan isi backup (${data.transaksi.length} transaksi).`, 'Import');
      if (!ok) return;
      state = gabung(data);
      segarkanDaftar();
      simpan();
      isiPengaturan();
      renderSemua();
      toast('Backup berhasil di-import', 'ok');
    } catch (err) {
      toast('File backup tidak valid', 'err');
    } finally {
      e.target.value = '';
    }
  };
  reader.readAsText(file);
}

async function resetData() {
  const ok = await konfirmasi('Hapus semua data?', 'Semua transaksi, pengaturan, wishlist, dan catatan akan hilang. Export backup dulu kalau perlu.', 'Hapus semua');
  if (!ok) return;
  state = stateAwal();
  segarkanDaftar();
  simpan();
  isiPengaturan();
  renderSemua();
  toast('Semua data dihapus');
}

/* ---------------- Event ---------------- */
function pasangEvent() {
  // Format otomatis input rupiah (1.000.000)
  document.addEventListener('input', e => {
    const el = e.target;
    if (!el.classList.contains('rp-input')) return;
    const pos = el.selectionStart ?? el.value.length;
    const digitKanan = el.value.slice(pos).replace(/\D/g, '').length;   // jumlah digit di kanan kursor
    const digit = el.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 13);   // maks 13 digit
    el.value = digit ? fmt.format(Number(digit)) : '';
    // kembalikan kursor ke posisi yang sama (dihitung dari kanan)
    let i = el.value.length, hitungDigit = 0;
    while (i > 0 && hitungDigit < digitKanan) { i--; if (/\d/.test(el.value[i])) hitungDigit++; }
    try { el.setSelectionRange(i, i); } catch (err) { /* abaikan */ }
  });

  $$('.nav-btn').forEach(b => b.addEventListener('click', () => buka(b.dataset.page)));
  document.addEventListener('click', e => {
    const goto = e.target.closest('[data-goto]');
    if (goto) buka(goto.dataset.goto);
    if (e.target.closest('[data-gbaru]')) bukaTarget();
    if (e.target.closest('[data-tambah]')) bukaTrx();
    if (e.target.closest('[data-ibaru]')) bukaInvestasiForm();
    if (e.target.closest('[data-unduh]')) bukaEkspor();
    if (e.target.closest('[data-close]')) tutupModalDari(e.target.closest('.modal'));
    else if (e.target.classList.contains('modal')) tutupModalDari(e.target);   // klik latar gelap
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const terbuka = $$('.modal:not([hidden])').pop();
    if (terbuka) tutupModalDari(terbuka);
  });

  $('#blnPrev').addEventListener('click', () => geserBulan(-1));
  $('#blnNext').addEventListener('click', () => geserBulan(1));
  $('#blnLabel').addEventListener('click', () => setBulan(bulanIni()));
  $('#btnTambah').addEventListener('click', () => bukaTrx());

  $('#btnCatatGaji').addEventListener('click', () => {
    const s = state.settings;
    const m = bulan();
    state.transaksi.push({
      id: uid(), dibuat: Date.now(), tipe: 'masuk', kategori: 'gaji',
      jumlah: Math.max(0, s.gaji - s.potongan), tanggal: tanggalDefault(), ket: `Gaji ${labelBulan(m)}`,
    });
    simpan();
    renderSemua();
    toast('Gaji bersih dicatat. Jangan lupa setor tabungan & uang orang tua dulu!', 'ok');
  });

  $('#dQuick').addEventListener('click', e => {
    const b = e.target.closest('[data-cepat]');
    if (!b) return;
    const a = AKSI_CEPAT[+b.dataset.cepat];
    bukaTrx({ preset: { tipe: a.tipe, kategori: a.kategori, ket: '' } });
  });
  $('#dKal').addEventListener('click', e => {
    const d = e.target.closest('[data-tgl]');
    if (!d) return;
    filterTanggal = d.dataset.tgl;
    buka('transaksi');
    renderTransaksi();
  });

  $('#btnNextNote').addEventListener('click', () => {
    state.noteOffset = (state.noteOffset || 0) + 1;
    simpan();
    renderDashboard(hitung(bulan()));
  });

  // Modal transaksi
  $('#fTrx').addEventListener('submit', simpanTrx);
  $$('input[name="tipe"]').forEach(r => r.addEventListener('change', () => isiKategoriTrx()));
  $('#trxKat').addEventListener('change', () => { isiTujuan(); renderKatGrid(); updateHintTrx(); });
  $('#trxKatGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-kat]');
    if (!b) return;
    $('#trxKat').value = b.dataset.kat;
    $('#trxKat').dispatchEvent(new Event('change'));
  });
  $('#nominalCepat').addEventListener('click', e => {
    const b = e.target.closest('[data-tambahnominal]');
    if (!b) return;
    const el = $('#trxJumlah');
    const tambah = +b.dataset.tambahnominal;
    const baru = tambah ? angka(el.value) + tambah : 0;
    el.value = baru ? fmt.format(baru) : '';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
  });

  // Warna tema & mode di Pengaturan
  $('#aksenGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-aksen]');
    if (b) { terapkanAksen(b.dataset.aksen); toast(`Tema ${b.textContent.trim()} dipakai`, 'ok'); }
  });
  $$('.tema-opsi').forEach(b => b.addEventListener('click', () => terapkanTema(b.dataset.tema)));
  $('#trxTujuan').addEventListener('change', updateHintTrx);
  $('#trxTgl').addEventListener('change', updateHintTrx);
  $('#trxJumlah').addEventListener('input', updateHintTrx);

  // Tabel transaksi
  ['#fTipe', '#fKat'].forEach(s => $(s).addEventListener('change', renderTransaksi));
  $('#fCari').addEventListener('input', renderTransaksi);
  $('#fTglChip').addEventListener('click', () => { filterTanggal = null; renderTransaksi(); });
  $('#tList').addEventListener('click', e => {
    const ed = e.target.closest('[data-edit]');
    const del = e.target.closest('[data-del]');
    if (ed) bukaTrx({ trx: state.transaksi.find(t => t.id === ed.dataset.edit) });
    if (del) hapusTrx(del.dataset.del);
  });

  // Modal rem impulsif
  $('#impCheck').addEventListener('change', () => {
    $('#impTetap').disabled = !$$('[data-cek]').every(c => c.checked);
  });
  $('#impBatal').addEventListener('click', () => {
    state.diselamatkan += pendingImpuls.jumlah;
    simpan();
    tutupModal('#mImpuls');
    renderSemua();
    toast(`Mantap! ${rp(pendingImpuls.jumlah)} berhasil diselamatkan 💪`, 'ok');
    pendingImpuls = null;
  });
  $('#impTunda').addEventListener('click', () => {
    const d = pendingImpuls;
    tambahWishlist({ nama: d.ket || namaKat('keluar', d.kategori), harga: d.jumlah, kategori: d.kategori });
    simpan();
    tutupModal('#mImpuls');
    renderSemua();
    toast(`Masuk wishlist. Tunggu ${state.settings.hariTunggu} hari dulu ya ⏳`, 'ok');
    pendingImpuls = null;
  });
  $('#impTetap').addEventListener('click', () => {
    tutupModal('#mImpuls');
    commitTrx(pendingImpuls);
    pendingImpuls = null;
  });

  // Wishlist
  $('#fWish').addEventListener('submit', e => {
    e.preventDefault();
    const harga = angka($('#wHarga').value);
    const nama = $('#wNama').value.trim();
    if (!nama || !harga) return toast('Isi nama dan harga barang', 'err');
    tambahWishlist({ nama, harga, kategori: $('#wKat').value, alasan: $('#wAlasan').value.trim() });
    simpan();
    e.target.reset();
    renderSemua();
    toast(`Ditambahkan. Tombol beli aktif ${state.settings.hariTunggu} hari lagi`, 'ok');
  });
  $('#wList').addEventListener('click', async e => {
    const beli = e.target.closest('[data-wbeli]');
    const batal = e.target.closest('[data-wbatal]');
    if (beli) {
      const w = state.wishlist.find(x => x.id === beli.dataset.wbeli);
      bukaTrx({ preset: { tipe: 'keluar', kategori: w.kategori, jumlah: w.harga, ket: w.nama, wishId: w.id } });
    }
    if (batal) {
      const w = state.wishlist.find(x => x.id === batal.dataset.wbatal);
      state.wishlist = state.wishlist.filter(x => x.id !== w.id);
      state.diselamatkan += w.harga;
      simpan();
      renderSemua();
      toast(`Keren! ${rp(w.harga)} tetap aman di dompet 💪`, 'ok');
    }
  });
  $('#wKat').innerHTML = KAT_KELUAR.filter(k => !SIMPAN.includes(k.id))
    .map(k => `<option value="${k.id}">${k.ikon} ${k.nama}</option>`).join('');
  $('#wKat').value = 'diri';

  // Catatan
  $('#fNote').addEventListener('submit', e => {
    e.preventDefault();
    const teks = $('#nText').value.trim();
    if (!teks) return;
    state.catatan.unshift(teks);
    simpan();
    e.target.reset();
    renderSemua();
  });
  $('#nList').addEventListener('click', e => {
    const del = e.target.closest('[data-ndel]');
    if (!del) return;
    state.catatan.splice(+del.dataset.ndel, 1);
    simpan();
    renderSemua();
  });

  $('#calcHarga').addEventListener('input', hitungKalkulator);

  // Investasi
  $('#iGrid').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { inilai, itopup, itarik, iedit } = b.dataset;
    if (iedit) bukaInvestasiForm(iedit);
    if (inilai) bukaNilai(inilai);
    if (itopup) bukaTrx({ preset: { tipe: 'keluar', kategori: itopup, ket: `Top up ${KANTONG.find(k => k.id === itopup).nama}` } });
    if (itarik) bukaTrx({ preset: { tipe: 'masuk', kategori: itarik, ket: `Tarik dari ${KANTONG.find(k => k.id === itarik).nama}` } });
  });
  $('#fNilai').addEventListener('submit', simpanNilai);
  $('#fInvest').addEventListener('submit', simpanInvestasiForm);
  $('#ivHapus').addEventListener('click', hapusInvestasi);
  $('#ivJenis').addEventListener('change', () => {
    if (!investEditId) { investWarna = jenisInvestasi($('#ivJenis').value).warna; renderWarnaInvest(); }
    updatePratinjauInvest();
  });
  $('#ivWarna').addEventListener('click', e => {
    const b = e.target.closest('[data-warna]');
    if (!b) return;
    investWarna = b.dataset.warna;
    renderWarnaInvest();
    updatePratinjauInvest();
  });

  // Target tabungan
  $('#fTarget').addEventListener('submit', simpanTarget);
  $('#tgPilihGambar').addEventListener('click', () => $('#tgFile').click());
  $('#tgFile').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      targetGambar = await kompresGambar(file);
      $('#tgUrl').value = '';
      renderPratinjauGambar();
    } catch (err) {
      toast('File itu bukan gambar yang bisa dibaca', 'err');
    }
  });
  $('#tgUrl').addEventListener('input', () => {
    const u = $('#tgUrl').value.trim();
    if (!u) return;
    if (gambarAman(u)) { targetGambar = u; renderPratinjauGambar(); }
  });
  $('#tgUrl').addEventListener('change', () => {
    const u = $('#tgUrl').value.trim();
    if (u && !gambarAman(u)) toast('Link gambar harus diawali http:// atau https://', 'err');
  });
  $('#tgHapusGambar').addEventListener('click', () => {
    targetGambar = '';
    $('#tgUrl').value = '';
    $('#tgFile').value = '';
    renderPratinjauGambar();
  });
  $('#tgHapus').addEventListener('click', () => hapusTarget(targetEditId));
  $('#tgJenis').innerHTML = JENIS_TARGET.map(j => `<option value="${j.id}">${j.ikon} ${j.nama}</option>`).join('');
  $('#gGrid').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { gedit, gnabung, gambil, gselesai } = b.dataset;
    if (gedit) bukaTarget(gedit);
    if (gnabung || gambil) {
      const g = state.targets.find(x => x.id === (gnabung || gambil));
      bukaTrx({ preset: gnabung
        ? { tipe: 'keluar', kategori: 'tabungan', tujuan: g.id, ket: `Nabung untuk ${g.nama}` }
        : { tipe: 'masuk', kategori: 'tabungan', tujuan: g.id, ket: `Ambil tabungan ${g.nama}` } });
    }
    if (gselesai) {
      const g = state.targets.find(x => x.id === gselesai);
      g.selesai = true;
      g.selesaiTgl = hariIni();
      simpan();
      renderSemua();
      toast(`Keren! “${g.nama}” masuk daftar target tercapai 🏆`, 'ok');
      konfeti();
    }
  });
  $('#gSelesai').addEventListener('click', e => {
    const aktif = e.target.closest('[data-gaktif]');
    const hapus = e.target.closest('[data-ghapus]');
    if (aktif) {
      state.targets.find(x => x.id === aktif.dataset.gaktif).selesai = false;
      simpan();
      renderSemua();
    }
    if (hapus) hapusTarget(hapus.dataset.ghapus);
  });

  // Pengaturan
  $('#fSet').addEventListener('submit', simpanPengaturan);
  $('#sAlokasi').addEventListener('input', updateSumAlokasi);
  ['#sGaji', '#sPotongan'].forEach(s => $(s).addEventListener('input', updateSumAlokasi));
  $('#btnExport').addEventListener('click', exportData);

  // Unduh laporan (PDF / Excel / CSV / JSON)
  $('#btnUnduh').addEventListener('click', bukaEkspor);
  $('#fEkspor').addEventListener('submit', jalankanEkspor);
  $$('input[name="format"]').forEach(r => r.addEventListener('change', updateHintEkspor));

  // Mode privasi
  $('#btnPrivasi').addEventListener('click', () => terapkanPrivasi(!document.body.classList.contains('privasi')));
  $('#btnSalin').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(state));
      toast('Data backup disalin. Simpan di catatan/Drive kamu.', 'ok');
    } catch (err) {
      toast('Browser menolak akses clipboard', 'err');
    }
  });
  $('#fileImport').addEventListener('change', importData);
  $('#btnReset').addEventListener('click', resetData);
}

/* ---------------- Mulai ---------------- */
function init() {
  terapkanTema(temaAwal());
  $('#btnTema').addEventListener('click', () => {
    terapkanTema(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  $('#blnLabel').textContent = labelBulan(bulanAktif);
  isiFilterKategori();
  buatInputAlokasi();
  pasangEvent();
  isiPengaturan();
  $('#tgBulan').addEventListener('change', () => { $('#tgTahun').disabled = !$('#tgBulan').value; });
  renderSemua();
  renderCatatCepat();
  try { terapkanPrivasi(localStorage.getItem('dompetku_privasi') === '1'); } catch (e) { /* abaikan */ }
  try { terapkanAksen(localStorage.getItem('dompetku_aksen') || 'zamrud'); } catch (e) { terapkanAksen('zamrud'); }
  buka(halamanDariHash() || 'dashboard');
  window.addEventListener('hashchange', () => {
    const h = halamanDariHash();
    if (h && h !== halamanAktif) buka(h);
  });
  pasangRipple();
  pasangSorotan();
  pasangTopbar();
  pasangPintasan();
  window.addEventListener('resize', geserNavPill);
  if (document.fonts) document.fonts.ready.then(geserNavPill);
  jalankanIntro();
}

/* =====================================================
   UNDUH LAPORAN — PDF, Excel (.xlsx), CSV, backup JSON
   Semua dibuat langsung di browser, tanpa library tambahan,
   jadi tetap jalan walaupun sedang offline.
   ===================================================== */

/* ---------- Data laporan ---------- */
function teksPolos(html) {
  const d = document.createElement('div');
  d.innerHTML = html;
  return d.textContent.trim();
}
const tanpaEmoji = s => String(s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();

function dataLaporan(periode) {
  const m = bulan();
  const h = hitung(m);
  const semua = periode === 'semua';
  const urutLama = (a, b) => a.tanggal.localeCompare(b.tanggal) || (a.dibuat || 0) - (b.dibuat || 0);
  const trx = (semua ? state.transaksi : h.bln).slice().sort(urutLama);
  const daftarBulan = semua ? [...new Set(state.transaksi.map(t => t.tanggal.slice(0, 7)))].sort() : [m];
  const perBulan = daftarBulan.map(b => {
    const x = hitung(b);
    return { bulan: b, masuk: x.uangMasuk, keluar: x.uangKeluar, ditabung: x.ditabung, sisa: x.sisa };
  });
  const nyata = t => !SIMPAN.includes(t.kategori);
  const ringkas = {
    masuk: total(trx.filter(t => t.tipe === 'masuk' && nyata(t))),
    keluar: total(trx.filter(t => t.tipe === 'keluar' && nyata(t))),
    ditabung: total(trx.filter(t => t.tipe === 'keluar' && !nyata(t))) - total(trx.filter(t => t.tipe === 'masuk' && !nyata(t))),
  };
  ringkas.sisa = ringkas.masuk - ringkas.keluar - ringkas.ditabung;

  // pengeluaran per kategori (periode laporan)
  const perKategori = KANTONG.filter(k => !k.simpan).map(k => ({
    ...k, jumlah: total(trx.filter(t => t.tipe === 'keluar' && t.kategori === k.id)),
  })).filter(k => k.jumlah > 0).sort((a, b) => b.jumlah - a.jumlah);

  return {
    periode, semua, m, h, trx, perBulan, ringkas, perKategori,
    judulPeriode: semua ? 'Semua data' : labelBulan(m),
    kesehatan: hitungKesehatan(h),
    investasi: INVESTASI.map(id => ({ k: KANTONG.find(x => x.id === id), ...infoInvestasi(id), snap: state.investasi[id].snapshot })),
    targets: state.targets.map(g => ({ g, info: infoTarget(g), jenis: jenisTarget(g.jenis) })),
    wishlist: state.wishlist.slice(),
    nama: state.settings.nama || 'Ariq',
    dibuat: new Date(),
  };
}

const namaFileLaporan = (d, ext) =>
  `Laporan Keuangan ${d.nama} - ${d.semua ? 'Semua Data' : labelBulan(d.m)}.${ext}`.replace(/[\\/:*?"<>|]/g, '');

function unduhBlob(isi, namaFile, tipe) {
  const blob = isi instanceof Blob ? isi : new Blob([isi], { type: tipe });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = namaFile;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* =====================================================
   EXCEL (.xlsx) — ditulis manual (format Office Open XML)
   ===================================================== */
const XLSX = (() => {
  const xml = s => String(s ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const kolom = n => { let s = ''; n += 1; while (n) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };
  const tglSerial = t => { const [y, m, d] = t.split('-').map(Number); return (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000; };

  // Indeks gaya sel (lihat styles.xml di bawah)
  const G = {
    normal: 0, judul: 1, subjudul: 2, header: 3, teks: 4, uang: 5, tgl: 6, pct: 7, totalLabel: 8, totalUang: 9,
    seksi: 10, uangHijau: 11, uangMerah: 12, kunci: 13,
    teksZ: 14, uangZ: 15, tglZ: 16, pctZ: 17, uangHijauZ: 18, uangMerahZ: 19,
    angka: 20, angkaZ: 21, totalPct: 22, teksMiring: 23, skor: 24, catatan: 25,
  };
  const ZEBRA = { [G.teks]: G.teksZ, [G.uang]: G.uangZ, [G.tgl]: G.tglZ, [G.pct]: G.pctZ, [G.uangHijau]: G.uangHijauZ, [G.uangMerah]: G.uangMerahZ, [G.angka]: G.angkaZ };
  const z = (gaya, i) => (i % 2 ? (ZEBRA[gaya] ?? gaya) : gaya);

  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="3">
<numFmt numFmtId="164" formatCode="&quot;Rp&quot;#,##0;[Red]-&quot;Rp&quot;#,##0"/>
<numFmt numFmtId="165" formatCode="dd/mm/yyyy"/>
<numFmt numFmtId="166" formatCode="0.0%"/>
</numFmts>
<fonts count="10">
<font><sz val="11"/><color rgb="FF1F2937"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="18"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>
<font><i/><sz val="10"/><color rgb="FF475569"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="12"/><color rgb="FF065F46"/><name val="Calibri"/><family val="2"/></font>
<font><sz val="11"/><color rgb="FF15803D"/><name val="Calibri"/><family val="2"/></font>
<font><sz val="11"/><color rgb="FFDC2626"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FF065F46"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="22"/><color rgb="FF059669"/><name val="Calibri"/><family val="2"/></font>
</fonts>
<fills count="7">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF064E3B"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF059669"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFD1FAE5"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="3">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left style="thin"><color rgb="FFE2E8F0"/></left><right style="thin"><color rgb="FFE2E8F0"/></right><top style="thin"><color rgb="FFE2E8F0"/></top><bottom style="thin"><color rgb="FFE2E8F0"/></bottom><diagonal/></border>
<border><left/><right/><top/><bottom style="medium"><color rgb="FF059669"/></bottom><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="26">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="2" fillId="6" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="8" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="8" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="5" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="6" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="7" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="4" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="166" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="164" fontId="6" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="7" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="3" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="166" fontId="8" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="9" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

  /* Satu sheet:
     { nama, lebar: [..], baris: [[sel, ...], ...], tinggi: {indeksBaris: px},
       gabung: ['A1:F1'], beku: n (baris atas dibekukan), filter: 'A4:F20', warnaTab: '059669' }
     sel = null | angka | teks | { v, g (gaya), f (rumus), tgl: 'YYYY-MM-DD' } */
  function sheetXml(sh) {
    const baris = sh.baris.map((row, r) => {
      const ht = sh.tinggi?.[r];
      const sel = row.map((c, k) => {
        if (c === null || c === undefined) return '';
        const ref = kolom(k) + (r + 1);
        const o = typeof c === 'object' ? c : { v: c };
        const gaya = o.g ?? 0;
        if (o.f) return `<c r="${ref}" s="${gaya}"><f>${xml(o.f)}</f></c>`;
        if (o.tgl) return `<c r="${ref}" s="${gaya}"><v>${tglSerial(o.tgl)}</v></c>`;
        if (typeof o.v === 'number' && isFinite(o.v)) return `<c r="${ref}" s="${gaya}"><v>${o.v}</v></c>`;
        if (o.v === '' || o.v === undefined) return `<c r="${ref}" s="${gaya}"/>`;
        return `<c r="${ref}" s="${gaya}" t="inlineStr"><is><t xml:space="preserve">${xml(o.v)}</t></is></c>`;
      }).join('');
      return `<row r="${r + 1}"${ht ? ` ht="${ht}" customHeight="1"` : ''}>${sel}</row>`;
    }).join('');
    const pane = sh.beku ? `<pane ySplit="${sh.beku}" topLeftCell="A${sh.beku + 1}" activePane="bottomLeft" state="frozen"/>` : '';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetPr><tabColor rgb="FF${sh.warnaTab || '059669'}"/><pageSetUpPr fitToPage="1"/></sheetPr>
<sheetViews><sheetView workbookViewId="0" showGridLines="0"${sh.aktif ? ' tabSelected="1"' : ''}>${pane}</sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="18" customHeight="1"/>
<cols>${sh.lebar.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>
<sheetData>${baris}</sheetData>
${sh.filter ? `<autoFilter ref="${sh.filter}"/>` : ''}
${sh.gabung?.length ? `<mergeCells count="${sh.gabung.length}">${sh.gabung.map(g => `<mergeCell ref="${g}"/>`).join('')}</mergeCells>` : ''}
<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>
<pageSetup paperSize="9" orientation="${sh.lanskap ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
  }

  /* ---- ZIP (tanpa kompresi) ---- */
  const TABEL_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = TABEL_CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder();
    const now = new Date();
    const waktu = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const tanggal = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const bagian = [], pusat = [];
    let offset = 0;
    files.forEach(({ nama, isi }) => {
      const data = enc.encode(isi), namaB = enc.encode(nama), crc = crc32(data);
      const lokal = new DataView(new ArrayBuffer(30));
      lokal.setUint32(0, 0x04034b50, true); lokal.setUint16(4, 20, true); lokal.setUint16(6, 0x0800, true);
      lokal.setUint16(8, 0, true); lokal.setUint16(10, waktu, true); lokal.setUint16(12, tanggal, true);
      lokal.setUint32(14, crc, true); lokal.setUint32(18, data.length, true); lokal.setUint32(22, data.length, true);
      lokal.setUint16(26, namaB.length, true); lokal.setUint16(28, 0, true);
      bagian.push(new Uint8Array(lokal.buffer), namaB, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(10, 0, true); c.setUint16(12, waktu, true); c.setUint16(14, tanggal, true); c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, namaB.length, true);
      c.setUint32(42, offset, true);
      pusat.push(new Uint8Array(c.buffer), namaB);
      offset += 30 + namaB.length + data.length;
    });
    const ukuranPusat = pusat.reduce((a, b) => a + b.length, 0);
    const akhir = new DataView(new ArrayBuffer(22));
    akhir.setUint32(0, 0x06054b50, true); akhir.setUint16(8, files.length, true); akhir.setUint16(10, files.length, true);
    akhir.setUint32(12, ukuranPusat, true); akhir.setUint32(16, offset, true);
    return new Blob([...bagian, ...pusat, new Uint8Array(akhir.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  function buku(sheets, judulDok) {
    const files = [
      { nama: '[Content_Types].xml', isi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('\n')}
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>` },
      { nama: '_rels/.rels', isi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>` },
      { nama: 'docProps/core.xml', isi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>${xml(judulDok)}</dc:title><dc:creator>Dompet Ariq</dc:creator>
<dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created>
</cp:coreProperties>` },
      { nama: 'docProps/app.xml', isi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Dompet Ariq</Application></Properties>` },
      { nama: 'xl/workbook.xml', isi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<bookViews><workbookView activeTab="0"/></bookViews>
<sheets>${sheets.map((s, i) => `<sheet name="${xml(s.nama)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>
${sheets.some(s => s.filter) ? `<definedNames>${sheets.map((s, i) => s.filter ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${xml(s.nama)}'!${s.filter.replace(/([A-Z]+)(\d+)/g, '$$$1$$$2')}</definedName>` : '').join('')}</definedNames>` : ''}
<calcPr calcId="0" fullCalcOnLoad="1"/>
</workbook>` },
      { nama: 'xl/_rels/workbook.xml.rels', isi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('\n')}
<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>` },
      { nama: 'xl/styles.xml', isi: STYLES },
      ...sheets.map((s, i) => ({ nama: `xl/worksheets/sheet${i + 1}.xml`, isi: sheetXml(s) })),
    ];
    return zip(files);
  }

  return { buku, G, z, kolom };
})();

/* ---------- Isi file Excel ---------- */
function buatExcel(d) {
  const { G, z, kolom } = XLSX;
  const dibuat = d.dibuat.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) + ' ' +
    d.dibuat.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const sub = `Periode: ${d.judulPeriode}   •   Dibuat: ${dibuat}   •   Dompet Ariq`;

  // Kepala sheet: judul (baris 1), keterangan (baris 2), baris kosong (3)
  function kepala(judul, jumlahKolom) {
    const akhir = kolom(jumlahKolom - 1);
    return {
      baris: [[{ v: judul, g: G.judul }, ...Array(jumlahKolom - 1).fill({ v: '', g: G.judul })],
              [{ v: sub, g: G.subjudul }, ...Array(jumlahKolom - 1).fill({ v: '', g: G.subjudul })], []],
      gabung: [`A1:${akhir}1`, `A2:${akhir}2`],
      tinggi: { 0: 36, 1: 22, 2: 10 },
    };
  }
  const header = (judul) => judul.map(v => ({ v, g: G.header }));
  const sheets = [];

  /* 1. Ringkasan */
  {
    const k = kepala(`Laporan Keuangan ${d.nama}`, 5);
    const B = k.baris; const tinggi = k.tinggi;
    const h = d.h;
    const kiri = [
      ['Kas / dompet', h.kas], ['Tabungan', h.tab], ['Dana darurat', h.dar],
      [`Investasi (${INVESTASI.length} aset)`, h.invest],
    ];
    const kanan = d.semua ? [
      ['Total uang masuk', d.ringkas.masuk, G.uangHijau], ['Total uang keluar', d.ringkas.keluar, G.uangMerah],
      ['Ditabung & diinvestasikan', d.ringkas.ditabung, G.uang], ['Jumlah transaksi', d.trx.length, G.angka],
      ['Jumlah bulan tercatat', d.perBulan.length, G.angka],
    ] : [
      ['Gaji per bulan', state.settings.gaji, G.uang], ['Uang kotor', h.uangKotor, G.uang], ['Uang bersih', h.uangBersih, G.uang],
      ['Uang masuk', h.uangMasuk, G.uangHijau], ['Uang keluar', h.uangKeluar, G.uangMerah],
    ];
    B.push([{ v: 'SALDO SAAT INI', g: G.seksi }, { v: '', g: G.seksi }, null,
            { v: d.semua ? 'RINGKASAN SEMUA DATA' : `BULAN ${d.judulPeriode.toUpperCase()}`, g: G.seksi }, { v: '', g: G.seksi }]);
    tinggi[3] = 24;
    for (let i = 0; i < 5; i++) {
      B.push([kiri[i] ? { v: kiri[i][0], g: G.kunci } : null, kiri[i] ? { v: kiri[i][1], g: G.uang } : null, null,
              { v: kanan[i][0], g: G.kunci }, { v: kanan[i][1], g: kanan[i][2] }]);
    }
    B.push([{ v: 'TOTAL UANG KESELURUHAN', g: G.totalLabel }, { f: `SUM(B5:B${4 + kiri.length})`, g: G.totalUang }, null,
            { v: d.semua ? 'Sisa (masuk − keluar − ditabung)' : 'Sisa bulan ini', g: G.totalLabel },
            { v: d.semua ? d.ringkas.sisa : h.sisa, g: G.totalUang }]);
    tinggi[9] = 22;
    B.push([]);
    if (!d.semua) {
      B.push([{ v: 'Sudah ditabung / diinvestasikan bulan ini', g: G.kunci }, { v: h.ditabung, g: G.uang }]);
      B.push([]);
    }
    // Kesehatan keuangan
    const kes = d.kesehatan;
    B.push([{ v: 'KESEHATAN KEUANGAN', g: G.seksi }, { v: '', g: G.seksi }, null, { v: 'SARAN', g: G.seksi }, { v: '', g: G.seksi }]);
    tinggi[B.length - 1] = 24;
    const awal = B.length;
    if (kes) {
      B.push([{ v: `${kes.skor} / 100`, g: G.skor }, { v: kes.skor >= 80 ? 'Sehat banget' : kes.skor >= 60 ? 'Cukup sehat' : kes.skor >= 40 ? 'Perlu perhatian' : 'Waspada', g: G.kunci }]);
      tinggi[B.length - 1] = 34;
      kes.parts.forEach(p => B.push([{ v: `${p.nama} (bobot ${p.bobot})`, g: G.teks }, { v: p.nilai, g: G.pct }]));
      kes.saran.forEach((x, i) => {
        const r = awal + i;
        while (B.length <= r) B.push([]);
        B[r][3] = { v: tanpaEmoji(teksPolos(x.teks)), g: G.catatan };
        B[r][4] = { v: '', g: G.catatan };
        k.gabung.push(`D${r + 1}:E${r + 1}`);
        tinggi[r] = Math.max(tinggi[r] || 0, 34);
      });
    } else {
      B.push([{ v: 'Belum ada data gaji / uang masuk untuk dinilai.', g: G.teksMiring }]);
    }
    k.gabung.push(`A4:B4`, `D4:E4`, `A${awal}:B${awal}`, `D${awal}:E${awal}`);
    sheets.push({ nama: 'Ringkasan', lebar: [34, 20, 3, 36, 22], baris: B, gabung: k.gabung, tinggi, aktif: true, warnaTab: '064E3B' });
  }

  /* 2. Transaksi */
  {
    const k = kepala(`Daftar Transaksi — ${d.judulPeriode}`, 7);
    const B = k.baris;
    B.push(header(['No', 'Tanggal', 'Tipe', 'Kategori', 'Keterangan', 'Uang masuk', 'Uang keluar']));
    k.tinggi[3] = 26;
    d.trx.forEach((t, i) => {
      const masuk = t.tipe === 'masuk';
      B.push([
        { v: i + 1, g: z(G.angka, i) }, { tgl: t.tanggal, g: z(G.tgl, i) },
        { v: masuk ? 'Masuk' : 'Keluar', g: z(G.teks, i) }, { v: tanpaEmoji(labelTrx(t)), g: z(G.teks, i) },
        { v: t.ket || '-', g: z(G.teks, i) },
        masuk ? { v: t.jumlah, g: z(G.uangHijau, i) } : { v: '', g: z(G.teks, i) },
        masuk ? { v: '', g: z(G.teks, i) } : { v: t.jumlah, g: z(G.uangMerah, i) },
      ]);
    });
    if (!d.trx.length) B.push([{ v: 'Belum ada transaksi pada periode ini.', g: G.teksMiring }]);
    const akhirData = Math.max(5, B.length);
    B.push([{ v: '', g: G.totalLabel }, { v: '', g: G.totalLabel }, { v: '', g: G.totalLabel }, { v: '', g: G.totalLabel },
            { v: 'TOTAL', g: G.totalLabel }, { f: `SUM(F5:F${akhirData})`, g: G.totalUang }, { f: `SUM(G5:G${akhirData})`, g: G.totalUang }]);
    const rTotal = B.length;
    B.push([{ v: '', g: G.totalLabel }, { v: '', g: G.totalLabel }, { v: '', g: G.totalLabel }, { v: '', g: G.totalLabel },
            { v: 'SELISIH (masuk − keluar)', g: G.totalLabel }, { f: `F${rTotal}-G${rTotal}`, g: G.totalUang }, { v: '', g: G.totalLabel }]);
    B.push([]);
    B.push([{ v: 'Catatan: "Setor ke Tabungan/Investasi" dihitung sebagai uang keluar dari kas, tapi uangnya tetap milikmu.', g: G.teksMiring }]);
    k.gabung.push(`A${B.length}:G${B.length}`);
    sheets.push({
      nama: 'Transaksi', lebar: [6, 13, 10, 30, 36, 17, 17], baris: B, gabung: k.gabung, tinggi: k.tinggi,
      beku: 4, filter: d.trx.length ? `A4:G${3 + 1 + d.trx.length}` : null, warnaTab: '2563EB', lanskap: true,
    });
  }

  /* 3. Per bulan (hanya untuk "semua data") */
  if (d.semua && d.perBulan.length) {
    const k = kepala('Ringkasan per Bulan', 5);
    const B = k.baris;
    B.push(header(['Bulan', 'Uang masuk', 'Uang keluar', 'Ditabung / investasi', 'Sisa']));
    k.tinggi[3] = 26;
    d.perBulan.forEach((p, i) => B.push([
      { v: labelBulan(p.bulan), g: z(G.teks, i) }, { v: p.masuk, g: z(G.uangHijau, i) }, { v: p.keluar, g: z(G.uangMerah, i) },
      { v: p.ditabung, g: z(G.uang, i) }, { v: p.sisa, g: z(G.uang, i) },
    ]));
    const a = 5, b = 4 + d.perBulan.length;
    B.push([{ v: 'TOTAL', g: G.totalLabel }, ...['B', 'C', 'D', 'E'].map(c => ({ f: `SUM(${c}${a}:${c}${b})`, g: G.totalUang }))]);
    sheets.push({ nama: 'Per Bulan', lebar: [22, 18, 18, 22, 18], baris: B, gabung: k.gabung, tinggi: k.tinggi, beku: 4, warnaTab: '0D9488' });
  }

  /* 4. Kantong anggaran */
  {
    const k = kepala(`Kantong Anggaran — ${labelBulan(d.m)}`, 7);
    const B = k.baris;
    B.push(header(['Kantong', 'Alokasi', 'Anggaran', 'Terpakai / disetor', 'Sisa', 'Pemakaian', 'Status']));
    k.tinggi[3] = 26;
    d.h.kantong.forEach((kt, i) => {
      const r = B.length + 1;
      const status = kt.simpan
        ? (kt.budget <= 0 ? (kt.terpakai > 0 ? 'Disetor (tanpa target)' : '-') : kt.terpakai >= kt.budget ? 'Setoran terpenuhi' : 'Belum terpenuhi')
        : kt.budget <= 0 && !kt.terpakai ? 'Belum ada anggaran' : kt.persen > 100 ? 'LEWAT ANGGARAN' : kt.persen >= 80 ? 'Hampir habis' : 'Aman';
      B.push([
        { v: kt.nama, g: z(G.teks, i) }, { v: kt.pct / 100, g: z(G.pct, i) }, { v: kt.budget, g: z(G.uang, i) },
        { v: kt.terpakai, g: z(G.uang, i) }, { f: kt.simpan ? `MAX(0,C${r}-D${r})` : `C${r}-D${r}`, g: z(G.uang, i) },
        { f: `IF(C${r}>0,D${r}/C${r},0)`, g: z(G.pct, i) }, { v: status, g: z(G.teks, i) },
      ]);
    });
    const a = 5, b = 4 + d.h.kantong.length;
    B.push([{ v: 'TOTAL', g: G.totalLabel }, { f: `SUM(B${a}:B${b})`, g: G.totalPct }, { f: `SUM(C${a}:C${b})`, g: G.totalUang },
            { f: `SUM(D${a}:D${b})`, g: G.totalUang }, { f: `SUM(E${a}:E${b})`, g: G.totalUang }, { v: '', g: G.totalLabel }, { v: '', g: G.totalLabel }]);
    B.push([]);
    B.push([{ v: `Dasar pembagian: uang bersih ${labelBulan(d.m)} = ${rp(d.h.uangBersih)}`, g: G.teksMiring }]);
    k.gabung.push(`A${B.length}:G${B.length}`);
    sheets.push({ nama: 'Kantong', lebar: [24, 11, 17, 19, 17, 13, 22], baris: B, gabung: k.gabung, tinggi: k.tinggi, beku: 4, warnaTab: 'CA8A04' });
  }

  /* 5. Target tabungan */
  {
    const k = kepala('Target Tabungan', 8);
    const B = k.baris;
    B.push(header(['Target', 'Jenis', 'Tenggat', 'Target uang', 'Terkumpul', 'Kurang', 'Progres', 'Status']));
    k.tinggi[3] = 26;
    d.targets.forEach(({ g, info, jenis }, i) => {
      const r = B.length + 1;
      B.push([
        { v: g.nama, g: z(G.teks, i) }, { v: jenis.nama, g: z(G.teks, i) },
        { v: g.deadline ? labelBulan(g.deadline) : 'Tanpa tenggat', g: z(G.teks, i) },
        { v: g.target, g: z(G.uang, i) }, { v: info.terkumpul, g: z(G.uang, i) },
        { f: `MAX(0,D${r}-E${r})`, g: z(G.uang, i) }, { f: `IF(D${r}>0,MIN(1,E${r}/D${r}),0)`, g: z(G.pct, i) },
        { v: g.selesai ? 'Selesai' : info.tercapai ? 'Tercapai' : 'Berjalan', g: z(G.teks, i) },
      ]);
    });
    if (!d.targets.length) B.push([{ v: 'Belum ada target tabungan.', g: G.teksMiring }]);
    else {
      const a = 5, b = 4 + d.targets.length;
      B.push([{ v: 'TOTAL', g: G.totalLabel }, { v: '', g: G.totalLabel }, { v: '', g: G.totalLabel },
              { f: `SUM(D${a}:D${b})`, g: G.totalUang }, { f: `SUM(E${a}:E${b})`, g: G.totalUang }, { f: `SUM(F${a}:F${b})`, g: G.totalUang },
              { f: `IF(D${b + 1}>0,E${b + 1}/D${b + 1},0)`, g: G.totalPct }, { v: '', g: G.totalLabel }]);
    }
    sheets.push({ nama: 'Target Tabungan', lebar: [26, 20, 18, 17, 17, 17, 11, 13], baris: B, gabung: k.gabung, tinggi: k.tinggi, beku: 4, warnaTab: 'DB2777' });
  }

  /* 6. Investasi */
  {
    const k = kepala('Investasi', 7);
    const B = k.baris;
    B.push(header(['Platform', 'Jenis', 'Modal bersih', 'Nilai sekarang', 'Untung / rugi', 'Persen', 'Nilai diperbarui']));
    k.tinggi[3] = 26;
    d.investasi.forEach((x, i) => {
      const r = B.length + 1;
      B.push([
        { v: x.k.nama, g: z(G.teks, i) }, { v: x.k.sub || '', g: z(G.teks, i) },
        { v: x.modal, g: z(G.uang, i) }, { v: x.nilai, g: z(G.uang, i) },
        { f: `D${r}-C${r}`, g: z(G.uang, i) }, { f: `IF(C${r}>0,E${r}/C${r},0)`, g: z(G.pct, i) },
        x.snap ? { tgl: x.snap.tanggal, g: z(G.tgl, i) } : { v: 'Belum pernah', g: z(G.teks, i) },
      ]);
    });
    const a = 5, b = 4 + d.investasi.length;
    B.push([{ v: 'TOTAL', g: G.totalLabel }, { v: '', g: G.totalLabel }, { f: `SUM(C${a}:C${b})`, g: G.totalUang },
            { f: `SUM(D${a}:D${b})`, g: G.totalUang }, { f: `SUM(E${a}:E${b})`, g: G.totalUang },
            { f: `IF(C${b + 1}>0,E${b + 1}/C${b + 1},0)`, g: G.totalPct }, { v: '', g: G.totalLabel }]);
    sheets.push({ nama: 'Investasi', lebar: [18, 24, 17, 17, 17, 11, 17], baris: B, gabung: k.gabung, tinggi: k.tinggi, beku: 4, warnaTab: '4F46E5' });
  }

  /* 7. Wishlist */
  {
    const k = kepala('Wishlist (masa tunggu)', 6);
    const B = k.baris;
    B.push(header(['Barang', 'Kategori', 'Harga', 'Ditambahkan', 'Boleh dibeli mulai', 'Alasan']));
    k.tinggi[3] = 26;
    d.wishlist.forEach((w, i) => B.push([
      { v: w.nama, g: z(G.teks, i) }, { v: tanpaEmoji(namaKat('keluar', w.kategori)), g: z(G.teks, i) },
      { v: w.harga, g: z(G.uang, i) }, { tgl: w.dibuat, g: z(G.tgl, i) }, { tgl: w.siap, g: z(G.tgl, i) },
      { v: w.alasan || '-', g: z(G.teks, i) },
    ]));
    if (!d.wishlist.length) B.push([{ v: 'Wishlist kosong.', g: G.teksMiring }]);
    B.push([]);
    B.push([{ v: 'Uang yang berhasil diselamatkan dari belanja impulsif', g: G.totalLabel }, { v: '', g: G.totalLabel }, { v: state.diselamatkan, g: G.totalUang }]);
    k.gabung.push(`A${B.length}:B${B.length}`);
    sheets.push({ nama: 'Wishlist', lebar: [28, 20, 16, 14, 18, 36], baris: B, gabung: k.gabung, tinggi: k.tinggi, beku: 4, warnaTab: 'D97706' });
  }

  return XLSX.buku(sheets, `Laporan Keuangan ${d.nama} - ${d.judulPeriode}`);
}

/* =====================================================
   CSV — daftar transaksi
   ===================================================== */
function buatCsv(d) {
  const sel = v => {
    const s = String(v ?? '');
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const baris = [['Tanggal', 'Tipe', 'Kategori', 'Keterangan', 'Uang masuk', 'Uang keluar']];
  d.trx.forEach(t => baris.push([
    t.tanggal, t.tipe === 'masuk' ? 'Masuk' : 'Keluar', tanpaEmoji(labelTrx(t)), t.ket || '',
    t.tipe === 'masuk' ? t.jumlah : '', t.tipe === 'keluar' ? t.jumlah : '',
  ]));
  return '﻿' + baris.map(r => r.map(sel).join(',')).join('\r\n');   // BOM supaya huruf terbaca benar di Excel
}

/* =====================================================
   PDF — laporan HTML khusus cetak → "Simpan sebagai PDF"
   ===================================================== */
function buatHtmlLaporan(d) {
  const h = d.h;
  const tgl = d.dibuat.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const jam = d.dibuat.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const kes = d.kesehatan;
  const warnaSkor = !kes ? '#94a3b8' : kes.skor >= 80 ? '#10b981' : kes.skor >= 60 ? '#84cc16' : kes.skor >= 40 ? '#f59e0b' : '#ef4444';
  const labelSkor = !kes ? 'Belum ada data' : kes.skor >= 80 ? 'Sehat banget' : kes.skor >= 60 ? 'Cukup sehat' : kes.skor >= 40 ? 'Perlu perhatian' : 'Waspada';
  const r = d.semua ? d.ringkas : { masuk: h.uangMasuk, keluar: h.uangKeluar, ditabung: h.ditabung, sisa: h.sisa };
  const saldo = [
    ['Kas / dompet', h.kas, '#64748b'], ['Tabungan', h.tab, '#2563eb'], ['Dana darurat', h.dar, '#0d9488'],
    ...INVESTASI.map(id => { const k = KANTONG.find(x => x.id === id); return [k.nama, h.saldo[id], k.warna]; }),
  ];
  const maksSaldo = Math.max(1, ...saldo.map(x => Math.max(0, x[1])));
  const totalKategori = d.perKategori.reduce((a, k) => a + k.jumlah, 0);

  // donut pengeluaran (conic-gradient)
  let mulai = 0;
  const donut = d.perKategori.map(k => { const akhir = mulai + (k.jumlah / (totalKategori || 1)) * 100; const s = `${k.warna} ${mulai}% ${akhir}%`; mulai = akhir; return s; }).join(',');

  // transaksi dikelompokkan per tanggal
  const grup = new Map();
  d.trx.forEach(t => { if (!grup.has(t.tanggal)) grup.set(t.tanggal, []); grup.get(t.tanggal).push(t); });

  const logo = `<svg viewBox="0 0 64 64" width="46" height="46"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#0d9488"/></linearGradient></defs><path d="M12 22 L40 11 a4 4 0 0 1 5 2.5 L48 22" fill="none" stroke="#a7f3d0" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><rect x="8" y="20" width="48" height="36" rx="9" fill="url(#lg)"/><rect x="38" y="31" width="20" height="14" rx="6" fill="#065f46"/><circle cx="46" cy="38" r="3" fill="#fbbf24"/></svg>`;

  const css = `
  @page { size: A4; margin: 12mm 12mm 14mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: "Plus Jakarta Sans", "Segoe UI", Roboto, Arial, sans-serif; color: #0f172a; font-size: 10.5pt; line-height: 1.45; }
  .kop { display: flex; align-items: center; gap: 14px; padding: 18px 22px; border-radius: 16px; color: #fff;
         background: linear-gradient(135deg, #064e3b, #0f766e); }
  .kop h1 { font-size: 20pt; letter-spacing: -.02em; line-height: 1.1; }
  .kop p { font-size: 9.5pt; opacity: .85; }
  .kop .kanan { margin-left: auto; text-align: right; }
  .kop .kanan b { display: block; font-size: 13pt; }
  h2 { font-size: 12.5pt; margin: 20px 0 8px; padding-bottom: 6px; border-bottom: 2px solid #059669; color: #064e3b; break-after: avoid; }
  .grid { display: grid; gap: 8px; }
  .g4 { grid-template-columns: repeat(4, 1fr); } .g2 { grid-template-columns: 1fr 1fr; gap: 14px; }
  .kotak { border: 1px solid #e2e8f0; border-radius: 12px; padding: 10px 12px; background: #fff; break-inside: avoid; }
  .kotak small { display: block; color: #64748b; font-size: 8.5pt; font-weight: 600; }
  .kotak b { font-size: 12.5pt; white-space: nowrap; }
  .total { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; padding: 14px 18px; border-radius: 14px;
           background: #ecfdf5; border: 1px solid #a7f3d0; }
  .total small { color: #065f46; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; font-size: 8.5pt; }
  .total b { font-size: 22pt; color: #064e3b; letter-spacing: -.02em; }
  .pos { color: #15803d; } .neg { color: #dc2626; } .muted { color: #64748b; }
  table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
  th { background: #059669; color: #fff; text-align: left; padding: 7px 8px; font-size: 8.5pt; text-transform: uppercase; letter-spacing: .04em; }
  th:first-child { border-radius: 8px 0 0 0; } th:last-child { border-radius: 0 8px 0 0; }
  td { padding: 6px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
  tbody tr:nth-child(even) td { background: #f8fafc; }
  tr { break-inside: avoid; }
  .r { text-align: right; white-space: nowrap; } .c { text-align: center; }
  tfoot td { background: #d1fae5 !important; font-weight: 800; color: #064e3b; border-bottom: 0; }
  .tgl-grup td { background: #f1f5f9 !important; font-weight: 700; color: #334155; font-size: 9pt; }
  .bar { height: 7px; border-radius: 99px; background: #e2e8f0; overflow: hidden; min-width: 60px; }
  .bar span { display: block; height: 100%; border-radius: 99px; }
  .titik { display: inline-block; width: 9px; height: 9px; border-radius: 3px; margin-right: 6px; vertical-align: 0; }
  .skor-wrap { display: flex; gap: 16px; align-items: center; }
  .skor { width: 96px; height: 96px; border-radius: 50%; display: grid; place-items: center; flex-shrink: 0;
          background: conic-gradient(${warnaSkor} ${kes ? kes.skor : 0}%, #e2e8f0 0); position: relative; }
  .skor::after { content: ""; position: absolute; inset: 10px; border-radius: 50%; background: #fff; }
  .skor b { position: relative; z-index: 1; font-size: 20pt; }
  .saran { list-style: none; display: grid; gap: 5px; margin-top: 8px; }
  .saran li { font-size: 9pt; padding: 6px 10px; border-radius: 8px; border-left: 3px solid; }
  .saran .bahaya { background: #fee2e2; border-color: #dc2626; } .saran .waspada { background: #fef3c7; border-color: #d97706; }
  .saran .info { background: #e0f2fe; border-color: #0ea5e9; } .saran .baik { background: #d1fae5; border-color: #059669; }
  .donut-wrap { display: flex; gap: 16px; align-items: center; }
  .donut { width: 110px; height: 110px; border-radius: 50%; flex-shrink: 0; position: relative; background: ${donut ? `conic-gradient(${donut})` : '#e2e8f0'}; }
  .donut::after { content: ""; position: absolute; inset: 22px; border-radius: 50%; background: #fff; }
  .kaki { margin-top: 22px; padding-top: 10px; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 8.5pt; display: flex; justify-content: space-between; }
  .kosong { color: #94a3b8; font-style: italic; padding: 10px 0; }
  .putus { break-before: page; }
  `;

  const kartu = (label, nilai, kelas = '') => `<div class="kotak"><small>${label}</small><b class="${kelas}">${nilai}</b></div>`;

  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8">
<title>${esc(namaFileLaporan(d, 'pdf').replace(/\.pdf$/, ''))}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap">
<style>${css}</style></head><body>

<div class="kop">
  ${logo}
  <div><h1>Laporan Keuangan</h1><p>Dompet Ariq · ${esc(d.nama)}</p></div>
  <div class="kanan"><b>${esc(d.judulPeriode)}</b><p>Dibuat ${tgl}, ${jam}</p></div>
</div>

<div class="total"><div><small>Uang keseluruhan saat ini</small><br><span class="muted" style="font-size:9pt">Kas + tabungan + dana darurat + investasi</span></div><b>${rp(h.total)}</b></div>

<h2>Ringkasan ${d.semua ? 'semua data' : 'bulan ' + esc(d.judulPeriode)}</h2>
<div class="grid g4">
  ${kartu('Uang masuk', rp(r.masuk), 'pos')}
  ${kartu('Uang keluar', rp(r.keluar), 'neg')}
  ${kartu('Ditabung & investasi', rp(r.ditabung))}
  ${kartu('Sisa', rp(r.sisa), r.sisa < 0 ? 'neg' : '')}
  ${d.semua ? kartu('Jumlah transaksi', d.trx.length) + kartu('Bulan tercatat', d.perBulan.length) : kartu('Gaji per bulan', rp(state.settings.gaji)) + kartu('Uang bersih', rp(h.uangBersih))}
  ${kartu('Diselamatkan dari impulsif', rp(state.diselamatkan), 'pos')}
  ${kartu('Skor kesehatan', kes ? `${kes.skor}/100` : '–')}
</div>

<div class="grid g2">
  <div>
    <h2>Komposisi saldo</h2>
    <table><tbody>
      ${saldo.map(([n, v, w]) => `<tr><td style="white-space:nowrap"><span class="titik" style="background:${w}"></span>${n}</td>
        <td style="width:38%"><div class="bar"><span style="width:${Math.max(0, v) / maksSaldo * 100}%;background:${w}"></span></div></td>
        <td class="r"><b>${rp(v)}</b></td></tr>`).join('')}
    </tbody><tfoot><tr><td>Total</td><td></td><td class="r">${rp(h.total)}</td></tr></tfoot></table>
  </div>
  <div>
    <h2>Kesehatan keuangan</h2>
    <div class="skor-wrap">
      <div class="skor"><b>${kes ? kes.skor : '–'}</b></div>
      <div><b style="font-size:13pt">${labelSkor}</b>
        ${kes ? `<table style="margin-top:6px"><tbody>${kes.parts.map(p => `<tr><td style="padding:3px 6px 3px 0;border:0;background:none">${p.nama}</td>
          <td style="padding:3px 0;border:0;background:none;width:90px"><div class="bar"><span style="width:${p.nilai * 100}%;background:${p.nilai >= .75 ? '#10b981' : p.nilai >= .4 ? '#f59e0b' : '#ef4444'}"></span></div></td></tr>`).join('')}</tbody></table>` : ''}
      </div>
    </div>
    ${kes ? `<ul class="saran">${kes.saran.map(x => `<li class="${x.jenis}">${x.teks}</li>`).join('')}</ul>` : ''}
  </div>
</div>

<h2>Pengeluaran per kategori</h2>
${d.perKategori.length ? `<div class="donut-wrap"><div class="donut"></div>
<table><thead><tr><th>Kategori</th><th style="width:34%">Porsi</th><th class="r">Jumlah</th><th class="r">%</th></tr></thead><tbody>
${d.perKategori.map(k => `<tr><td><span class="titik" style="background:${k.warna}"></span>${esc(k.nama)}</td>
<td><div class="bar"><span style="width:${k.jumlah / totalKategori * 100}%;background:${k.warna}"></span></div></td>
<td class="r">${rp(k.jumlah)}</td><td class="r">${Math.round(k.jumlah / totalKategori * 100)}%</td></tr>`).join('')}
</tbody><tfoot><tr><td>Total</td><td></td><td class="r">${rp(totalKategori)}</td><td class="r">100%</td></tr></tfoot></table></div>` : '<p class="kosong">Belum ada pengeluaran pada periode ini.</p>'}

${d.semua && d.perBulan.length ? `<h2>Ringkasan per bulan</h2>
<table><thead><tr><th>Bulan</th><th class="r">Uang masuk</th><th class="r">Uang keluar</th><th class="r">Ditabung</th><th class="r">Sisa</th></tr></thead><tbody>
${d.perBulan.map(p => `<tr><td>${labelBulan(p.bulan)}</td><td class="r pos">${rp(p.masuk)}</td><td class="r neg">${rp(p.keluar)}</td><td class="r">${rp(p.ditabung)}</td><td class="r ${p.sisa < 0 ? 'neg' : ''}">${rp(p.sisa)}</td></tr>`).join('')}
</tbody></table>` : ''}

${!d.semua ? `<h2>Kantong anggaran — ${esc(labelBulan(d.m))}</h2>
<table><thead><tr><th>Kantong</th><th class="c">Alokasi</th><th class="r">Anggaran</th><th class="r">Terpakai</th><th class="r">Sisa</th><th style="width:16%">Pemakaian</th></tr></thead><tbody>
${h.kantong.map(k => `<tr><td><span class="titik" style="background:${k.warna}"></span>${esc(k.nama)}</td><td class="c">${k.pct}%</td>
<td class="r">${rp(k.budget)}</td><td class="r">${rp(k.terpakai)}</td><td class="r ${!k.simpan && k.sisa < 0 ? 'neg' : ''}">${k.simpan ? rp(Math.max(0, k.sisa)) : rp(k.sisa)}</td>
<td><div class="bar"><span style="width:${Math.min(100, k.persen)}%;background:${!k.simpan && k.persen > 100 ? '#dc2626' : k.warna}"></span></div></td></tr>`).join('')}
</tbody></table>` : ''}

<h2>Daftar transaksi${d.semua ? '' : ' — ' + esc(d.judulPeriode)}</h2>
${d.trx.length ? `<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="r">Masuk</th><th class="r">Keluar</th></tr></thead><tbody>
${[...grup].map(([t, items]) => `<tr class="tgl-grup"><td colspan="5">${keDate(t).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</td></tr>` +
  items.map(x => `<tr><td class="muted">${tglPendek(x.tanggal)}</td><td>${esc(x.ket || '-')}</td><td>${esc(tanpaEmoji(labelTrx(x)))}</td>
  <td class="r pos">${x.tipe === 'masuk' ? rp(x.jumlah) : ''}</td><td class="r neg">${x.tipe === 'keluar' ? rp(x.jumlah) : ''}</td></tr>`).join('')).join('')}
</tbody><tfoot><tr><td colspan="3">Total (${d.trx.length} transaksi)</td><td class="r">${rp(total(d.trx.filter(t => t.tipe === 'masuk')))}</td><td class="r">${rp(total(d.trx.filter(t => t.tipe === 'keluar')))}</td></tr></tfoot></table>` : '<p class="kosong">Belum ada transaksi pada periode ini.</p>'}

<div class="grid g2">
  <div>
    <h2>Target tabungan</h2>
    ${d.targets.length ? `<table><thead><tr><th>Target</th><th class="r">Terkumpul</th><th style="width:30%">Progres</th></tr></thead><tbody>
    ${d.targets.map(({ g, info, jenis }) => `<tr><td>${gambarAman(g.gambar) ? `<img src="${gambarAman(g.gambar)}" alt="" style="width:34px;height:34px;object-fit:cover;border-radius:8px;float:left;margin-right:8px">` : ''}<b>${esc(g.nama)}</b><br><span class="muted" style="font-size:8.5pt">${esc(jenis.nama)} · ${g.deadline ? labelBulan(g.deadline) : 'tanpa tenggat'}${g.selesai ? ' · selesai' : ''}</span></td>
    <td class="r">${rp(info.terkumpul)}<br><span class="muted" style="font-size:8.5pt">dari ${rp(g.target)}</span></td>
    <td><div class="bar"><span style="width:${info.persen}%;background:${g.warna}"></span></div><span style="font-size:8.5pt" class="muted">${Math.floor(info.persen)}%</span></td></tr>`).join('')}
    </tbody></table>` : '<p class="kosong">Belum ada target tabungan.</p>'}
  </div>
  <div>
    <h2>Investasi</h2>
    <table><thead><tr><th>Platform</th><th class="r">Modal</th><th class="r">Nilai</th><th class="r">Untung/rugi</th></tr></thead><tbody>
    ${d.investasi.map(x => `<tr><td><b>${esc(x.k.nama)}</b><br><span class="muted" style="font-size:8.5pt">${esc(x.k.sub || '')}</span></td>
    <td class="r">${rp(x.modal)}</td><td class="r">${rp(x.nilai)}</td>
    <td class="r ${x.untung < 0 ? 'neg' : x.untung > 0 ? 'pos' : ''}">${(x.untung > 0 ? '+' : '') + rp(x.untung)}<br><span style="font-size:8.5pt">${x.modal > 0 ? desimal(x.persen) + '%' : ''}</span></td></tr>`).join('')}
    </tbody></table>
  </div>
</div>

<div class="kaki"><span>Dompet Ariq — laporan keuangan pribadi</span><span>${tgl}</span></div>
</body></html>`;
}

function cetakPdf(d) {
  const html = buatHtmlLaporan(d);
  const bingkai = document.createElement('iframe');
  bingkai.setAttribute('aria-hidden', 'true');
  bingkai.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(bingkai);
  const doc = bingkai.contentDocument;
  doc.open(); doc.write(html); doc.close();

  const judulAsli = document.title;
  const bersihkan = () => { document.title = judulAsli; setTimeout(() => bingkai.remove(), 500); };
  const cetak = () => {
    document.title = namaFileLaporan(d, 'pdf').replace(/\.pdf$/, '');   // jadi nama file PDF bawaan
    bingkai.contentWindow.addEventListener('afterprint', bersihkan, { once: true });
    bingkai.contentWindow.focus();
    bingkai.contentWindow.print();
    setTimeout(bersihkan, 60000);   // cadangan
  };
  const siap = doc.fonts && doc.fonts.ready ? Promise.race([doc.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
  siap.then(() => setTimeout(cetak, 300));
}

/* ---------- Modal unduh ---------- */
function bukaEkspor() {
  $('#ekOpsiBulan').textContent = `Bulan yang dipilih (${labelBulan(bulan())})`;
  updateHintEkspor();
  bukaModal('#mEkspor');
}

function updateHintEkspor() {
  const f = document.querySelector('input[name="format"]:checked').value;
  $('#ekPeriode').disabled = f === 'json';
  $('#ekHint').textContent = {
    pdf: 'Jendela cetak akan terbuka. Pilih tujuan "Simpan sebagai PDF" (Save as PDF), lalu Simpan.',
    xlsx: 'Berisi sheet Ringkasan, Transaksi, Kantong, Target Tabungan, Investasi, dan Wishlist (+ Per Bulan untuk semua data).',
    csv: 'Daftar transaksi dalam format CSV, bisa dibuka di Excel atau Google Sheets.',
    json: 'Seluruh data aplikasi. Bisa dipulihkan lewat Pengaturan → Import backup.',
  }[f];
  $('#ekTombol').textContent = f === 'pdf' ? '🖨️ Buat PDF' : '⬇️ Unduh';
}

function jalankanEkspor(e) {
  e.preventDefault();
  const f = document.querySelector('input[name="format"]:checked').value;
  const d = dataLaporan($('#ekPeriode').value);
  try {
    if (f === 'pdf') { tutupModal('#mEkspor'); cetakPdf(d); toast('Pilih "Simpan sebagai PDF" di jendela cetak', 'ok'); return; }
    if (f === 'xlsx') unduhBlob(buatExcel(d), namaFileLaporan(d, 'xlsx'));
    if (f === 'csv') unduhBlob(buatCsv(d), namaFileLaporan(d, 'csv'), 'text/csv;charset=utf-8');
    if (f === 'json') { exportData(); tutupModal('#mEkspor'); return; }
    tutupModal('#mEkspor');
    toast(`File ${f.toUpperCase()} berhasil dibuat`, 'ok');
  } catch (err) {
    console.error(err);
    toast('Gagal membuat file laporan', 'err');
  }
}

/* ---------------- Intro logo ---------------- */
function jalankanIntro() {
  const splash = $('#splash');
  if (!splash) return;
  const app = [$('.sidebar'), $('main')];

  // Kalau pengguna mematikan animasi di perangkatnya, intro dilewati
  if (kurangiGerak) { splash.remove(); return; }

  // Selama intro, bagian web di belakang tidak bisa di-scroll / di-tab
  document.body.classList.add('intro');
  app.forEach(el => { el.inert = true; });

  // Pecah teks "Dompet Ariq" jadi huruf supaya muncul satu per satu
  const nama = $('#splashNama');
  nama.innerHTML = [...nama.textContent].map((h, i) =>
    `<span style="animation-delay:${0.85 + i * 0.045}s">${h === ' ' ? '&nbsp;' : h}</span>`).join('');

  $('#splashTanggal').textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  $('#splashSalam').textContent = `${salam()}, ${state.settings.nama || 'Ariq'} 👋`;

  // Partikel koin & titik cahaya yang melayang pelan
  const wadah = $('#splashPartikel');
  for (let i = 0; i < 18; i++) {
    const t = document.createElement('i');
    const ukuran = (4 + Math.random() * 10) * 2.2;   // termasuk area cahayanya
    t.className = i % 3 === 0 ? 'koin' : '';
    t.style.cssText = `left:${Math.random() * 100}%;width:${ukuran}px;height:${ukuran}px;` +
      `animation-duration:${7 + Math.random() * 8}s;animation-delay:${-Math.random() * 10}s;`;
    wadah.appendChild(t);
  }

  const btn = $('#btnMasuk');
  setTimeout(() => { if (document.body.contains(btn)) btn.focus({ preventScroll: true }); }, 2100);

  let sudahMasuk = false;
  const masuk = () => {
    if (sudahMasuk) return;
    sudahMasuk = true;
    // Layar intro "menyusut" ke arah tombol Masuk
    const r = btn.getBoundingClientRect();
    splash.style.setProperty('--cx', `${r.left + r.width / 2}px`);
    splash.style.setProperty('--cy', `${r.top + r.height / 2}px`);
    splash.classList.add('pergi');
    document.body.classList.remove('intro');
    app.forEach(el => { el.inert = false; });
    // Hitung ulang angka dashboard dari 0 supaya animasinya terlihat
    $$('#page-dashboard b, #sideHemat').forEach(el => { el._nilai = 0; });
    renderDashboard(hitung(bulan()));
    renderSidebar();
    setTimeout(() => animasiMasuk(halamanAktif), 250);
    setTimeout(() => { splash.remove(); geserNavPill(); }, 900);
  };
  btn.addEventListener('click', masuk);
  document.addEventListener('keydown', function enter(e) {
    if (e.key === 'Enter' && document.body.contains(splash)) { e.preventDefault(); masuk(); }
    if (sudahMasuk) document.removeEventListener('keydown', enter);
  });
}

/* ---------------- Efek tambahan ---------------- */
// Indikator menu yang bergeser halus ke menu aktif (desktop)
function geserNavPill() {
  const pill = $('#navPill');
  const aktif = $('.nav-btn.active');
  if (!pill || !aktif) return;
  pill.style.setProperty('--y', aktif.offsetTop + 'px');
  pill.style.setProperty('--h', aktif.offsetHeight + 'px');
}

// Efek gelombang (ripple) saat tombol diklik
function pasangRipple() {
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .btn-masuk');
    if (!b || kurangiGerak) return;
    const r = b.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 2;
    const g = document.createElement('span');
    g.className = 'ripple';
    g.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(g);
    setTimeout(() => g.remove(), 650);
  });
}

// Sorotan cahaya yang mengikuti kursor di atas kartu
function pasangSorotan() {
  if (!window.matchMedia('(hover: hover)').matches || kurangiGerak) return;
  let antre = null;
  document.addEventListener('pointermove', e => {
    if (antre) return;
    antre = requestAnimationFrame(() => {
      antre = null;
      const k = e.target.closest && e.target.closest('.card, .stat, .kcard, .gcard, .icard');
      if (!k) return;
      const r = k.getBoundingClientRect();
      k.style.setProperty('--mx', `${e.clientX - r.left}px`);
      k.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

// Topbar jadi "kaca" saat halaman di-scroll
function pasangTopbar() {
  const tb = $('.topbar');
  const cek = () => tb.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', cek, { passive: true });
  cek();
}

// Pintasan keyboard: N = tambah transaksi
function pasangPintasan() {
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'n' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.body.classList.contains('intro')) return;
    if (e.target.closest('input, select, textarea, [contenteditable]')) return;
    if ($$('.modal:not([hidden])').length) return;
    e.preventDefault();
    bukaTrx();
  });
}

document.addEventListener('DOMContentLoaded', init);