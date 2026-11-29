import { MediumId } from '../types/mpiTypes';

/**
 * ============================================================================
 * KONFIGURASI TERPUSAT MEDIA PEMBELAJARAN INTERAKTIF (UNTUK GURU)
 * ============================================================================
 * Bapak/Ibu Guru dapat mengubah identitas sekolah, tujuan pembelajaran,
 * teks narasi, parameter simulasi Lab Maya, dan bank soal di satu file ini.
 */
export const MPI_CONFIG = {
  identitas: {
    sekolah: 'SMPN 1 Sumberjambe',
    jenjang: 'SMP / Kelas 8 / Fase D',
    mapel: 'IPA',
    topik: 'Gelombang & Klasifikasi Jenis Bunyi Berdasarkan Frekuensi',
    topikSingkat: 'Gelombang',
    durasi: '3 JP (± 120 menit)',
    konteks: 'Pedesaan Sumberjambe',
    maskot: 'Profesor Cilik',
  },

  tujuanPembelajaran: [
    'Mengidentifikasi besaran gelombang (frekuensi, periode, panjang gelombang, amplitudo, dan cepat rambat gelombang) serta hubungan antarbesarannya.',
    'Mengidentifikasi jenis bunyi berdasarkan frekuensinya (infrasonik, audiosonik, dan ultrasonik) beserta contohnya di lingkungan sekitar.',
  ],

  tahapList: [
    { id: 0, short: 'Identitas', title: 'Pos Pendaftaran & Peta Misi', badge: 'Penjelajah Desa' },
    { id: 1, short: 'Masalah', title: 'Misi 1: Temukan Masalah', badge: 'Pengamat Alam' },
    { id: 2, short: 'Konsep', title: 'Misi 2: Pelajari Konsep', badge: 'Penalar Gelombang' },
    { id: 3, short: 'Lab Maya', title: 'Misi 3: Lab Maya Gelombang', badge: 'Peneliti Lab' },
    { id: 4, short: 'Olah Data', title: 'Misi 4: Olah Data & Grafik', badge: 'Analis Data' },
    { id: 5, short: 'Rancang', title: 'Misi 5: Rancang Solusi', badge: 'Perancang Akustik' },
    { id: 6, short: 'Simpulkan', title: 'Misi 6: Simpulkan & Refleksi', badge: 'Perumus Kesimpulan' },
    { id: 7, short: 'Evaluasi', title: 'Misi 7: Uji Pemahaman', badge: 'Juara IPA' },
    { id: 8, short: 'Rekap', title: 'Rekap, Lencana & Unduh PDF', badge: 'Ilmuwan Sumberjambe' },
  ],

  kelasPilihan: ['8A', '8B', '8C', '8D', '8E', '8F'],

  /**
   * PARAMETER SIMULASI LAB MAYA: GELOMBANG & BUNYI
   * Nilai cepat rambat mengacu pada data fisis standar pada suhu ruang (~20 °C).
   */
  simulasiGelombang: {
    minFrekuensiHz: 5,
    maxFrekuensiHz: 40000,
    defaultFrekuensiHz: 440,
    minAmplitudoCm: 1,
    maxAmplitudoCm: 10,
    defaultAmplitudoCm: 5,
    minRekamPercobaan: 3,
    asumsiSimulasi:
      'Asumsi simulasi: Suhu lingkungan dijaga tetap 20°C tanpa hembusan angin dan tanpa redaman energi akibat jarak. Suara WebAudio hanya dibunyikan pada rentang aman pendengaran manusia (60 Hz – 4.000 Hz) karena speaker standar tidak dapat memutar gelombang infrasonik maupun ultrasonik secara akurat.',
    mediums: {
      udara: {
        id: 'udara' as MediumId,
        nama: 'Udara Pedesaan (20°C)',
        cepatRambatMs: 343,
        partikelWarna: '#0284C7',
        deskripsi: 'Medium gas paling umum di sekitar sawah dan hutan bambu.',
      },
      air_sungai: {
        id: 'air_sungai' as MediumId,
        nama: 'Air Sungai Sumberjambe (20°C)',
        cepatRambatMs: 1482,
        partikelWarna: '#0D9488',
        deskripsi: 'Partikel air lebih rapat dibanding udara, sehingga bunyi merambat ~4,3× lebih cepat.',
      },
      bambu: {
        id: 'bambu' as MediumId,
        nama: 'Batang Bambu / Kayu Padat',
        cepatRambatMs: 3800,
        partikelWarna: '#15803D',
        deskripsi: 'Zat padat memiliki ikatan partikel paling rapat sehingga perambatan bunyi sangat cepat.',
      },
      vakum: {
        id: 'vakum' as MediumId,
        nama: 'Ruang Hampa (Vakum)',
        cepatRambatMs: 0,
        partikelWarna: '#64748B',
        deskripsi: 'Tidak ada partikel medium. Gelombang mekanik bunyi tidak dapat merambat.',
      },
    },
    zonaBunyi: {
      infrasonik: {
        id: 'infrasonik',
        nama: 'Infrasonik',
        rentang: 'f < 20 Hz',
        contoh: 'Getaran gempa bumi, aktivitas gunung api, komunikasi jarak jauh gajah & paus.',
        indikator: 'Rendah (Tak Terdengar Manusia)',
      },
      audiosonik: {
        id: 'audiosonik',
        nama: 'Audiosonik',
        rentang: '20 Hz ≤ f ≤ 20.000 Hz',
        contoh: 'Percakapan manusia, kentongan & seruling bambu, suara jangkrik malam di sawah.',
        indikator: 'Rentang Dengar Manusia',
      },
      ultrasonik: {
        id: 'ultrasonik',
        nama: 'Ultrasonik',
        rentang: 'f > 20.000 Hz',
        contoh: 'Ekolokasi kelelawar mencari buah malam hari, USG medis, alat sonar kedalaman air.',
        indikator: 'Sangat Tinggi (Tak Terdengar Manusia)',
      },
    },
  },

  /**
   * MISI 2: MINI-KUIS MENJODOHKAN KONSEP GELOMBANG & BUNYI
   */
  misi2Kuis: {
    bunyiItems: [
      {
        id: 'b1',
        pernyataan: 'Getaran gempa mikro 8 Hz yang dirasakan gajah sebelum terasa manusia',
        jawabanBenar: 'infrasonik',
      },
      {
        id: 'b2',
        pernyataan: 'Suara seruling bambu 520 Hz yang dimainkan warga di saung sawah',
        jawabanBenar: 'audiosonik',
      },
      {
        id: 'b3',
        pernyataan: 'Gelombang pantul kelelawar 45.000 Hz saat terbang di malam hari',
        jawabanBenar: 'ultrasonik',
      },
      {
        id: 'b4',
        pernyataan: 'Suara jangkrik sawah 4.200 Hz yang terdengar nyaring saat malam',
        jawabanBenar: 'audiosonik',
      },
      {
        id: 'b5',
        pernyataan: 'Gelombang sonar 32.000 Hz untuk mengukur kedalaman sungai atau laut',
        jawabanBenar: 'ultrasonik',
      },
    ],
  },

  /**
   * MISI 5: TANTANGAN REKAYASA POS PEMANTAU GELOMBANG DESA SUMBERJAMBE
   */
  misi5Rekayasa: {
    urutanBenarSistem: [
      { id: 'step_tangkap', label: '1. Sensor menangkap getaran gelombang dari lingkungan' },
      { id: 'step_ukur', label: '2. Alat menghitung frekuensi (f) gelombang yang masuk' },
      { id: 'step_klasifikasi', label: '3. Sistem mengelompokkan jenis bunyi (Infrasonik / Audiosonik / Ultrasonik)' },
      { id: 'step_peringatan', label: '4. Pengeras suara audiosonik membunyikan informasi ke warga desa' },
    ],
  },

  /**
   * MISI 7: SOAL EVALUASI AKHIR (5 SOAL KONSEPTUAL GELOMBANG & FREKUENSI BUNYI)
   */
  soalEvaluasi: [
    {
      id: 'q1',
      kategori: 'Klasifikasi Bunyi (Ultrasonik)',
      pertanyaan:
        'Seekor kelelawar di perkebunan Desa Sumberjambe memancarkan bunyi berfrekuensi 38.000 Hz untuk mendeteksi buah dan ranting di kegelapan. Mengapa warga desa tidak dapat mendengar bunyi tersebut secara langsung?',
      opsi: [
        'Karena cepat rambatnya di udara terlalu lambat untuk sampai ke telinga warga',
        'Karena frekuensinya termasuk ultrasonik (> 20.000 Hz), melampaui batas pendengaran manusia (20–20.000 Hz)',
        'Karena bunyi tersebut merambat tanpa membutuhkan medium udara',
        'Karena amplitudo bunyi kelelawar di bawah 20 Hz (infrasonik)',
      ],
      jawabanBenar: 1,
      hint1: 'Ingat batas rentang pendengaran telinga manusia normal (audiosonik).',
      hint2: 'Frekuensi 38.000 Hz lebih besar dari 20.000 Hz sehingga termasuk gelombang ultrasonik.',
      penjelasan:
        'Telinga manusia hanya peka pada rentang audiosonik (20 Hz – 20.000 Hz). Bunyi 38.000 Hz tergolong ultrasonik (> 20.000 Hz), sehingga hanya dapat ditangkap oleh hewan tertentu seperti kelelawar dan lumba-lumba atau sensor ultrasonik.',
    },
    {
      id: 'q2',
      kategori: 'Rumus Cepat Rambat Gelombang',
      pertanyaan:
        'Sebuah kentongan bambu dipukul sehingga menghasilkan bunyi dengan frekuensi 500 Hz di udara yang cepat rambatnya 340 m/s. Berapakah panjang gelombang (λ) bunyi tersebut?',
      opsi: ['0,68 m', '1,47 m', '170 m', '840 m'],
      jawabanBenar: 0,
      hint1: 'Gunakan rumus hubungan cepat rambat gelombang: v = λ × f.',
      hint2: 'Maka λ = v / f = 340 m/s ÷ 500 Hz.',
      penjelasan:
        'Dari persamaan v = λ × f, diperoleh λ = v / f = 340 / 500 = 0,68 m. Semakin tinggi frekuensi pada medium yang sama, semakin pendek panjang gelombangnya.',
    },
    {
      id: 'q3',
      kategori: 'Gelombang Infrasonik & Medium',
      pertanyaan:
        'Alat pemantau aktivitas tanah di lereng desa mendeteksi getaran berfrekuensi 12 Hz. Pernyataan manakah yang paling tepat mengenai gelombang tersebut?',
      opsi: [
        'Termasuk gelombang audiosonik dan dapat merambat di ruang hampa',
        'Termasuk gelombang infrasonik (< 20 Hz) dan memerlukan medium untuk merambat',
        'Termasuk gelombang ultrasonik dan merambat paling cepat di udara daripada di batuan padat',
        'Memiliki periode 12 sekon dan tidak membawa energi',
      ],
      jawabanBenar: 1,
      hint1: 'Bandingkan angka 12 Hz dengan batas bawah audiosonik (20 Hz).',
      hint2: 'Bunyi adalah gelombang mekanik sehingga selalu memerlukan medium dan < 20 Hz disebut infrasonik.',
      penjelasan:
        'Frekuensi 12 Hz berada di bawah 20 Hz sehingga termasuk infrasonik. Sebagai gelombang mekanik, bunyi/getaran ini wajib memerlukan medium (tanah, air, atau udara) untuk merambat.',
    },
    {
      id: 'q4',
      kategori: 'Pengaruh Medium Perambatan',
      pertanyaan:
        'Saat menempelkan telinga ke batang bambu panjang yang diketuk dari kejauhan, bunyi terdengar lebih cepat sampai daripada melalui udara. Mengapa hal itu terjadi?',
      opsi: [
        'Karena partikel pada zat padat (bambu) tersusun jauh lebih rapat daripada partikel udara',
        'Karena frekuensi bunyi di dalam bambu selalu berubah menjadi ultrasonik',
        'Karena gelombang bunyi tidak membutuhkan partikel saat melewati bambu',
        'Karena udara menghisap seluruh frekuensi di atas 100 Hz',
      ],
      jawabanBenar: 0,
      hint1: 'Bandingkan kerapatan partikel antara zat padat (bambu), zat cair (air), dan gas (udara).',
      hint2: 'Semakin rapat dan elastis partikel mediumnya, semakin cepat getaran bunyi merambat.',
      penjelasan:
        'Bunyi merambat paling cepat melalui zat padat (seperti bambu/kayu ~3.800 m/s), lebih lambat di zat cair (air ~1.482 m/s), dan paling lambat di gas (udara ~343 m/s) karena perbedaan kerapatan ikatan partikelnya.',
    },
    {
      id: 'q5',
      kategori: 'Frekuensi vs Amplitudo',
      pertanyaan:
        'Seorang siswa memukul kentongan dengan pukulan lebih keras tanpa mengubah ukuran kentongan. Dalam pengamatan osiloskop Lab Maya, besaran apa yang bertambah besar?',
      opsi: [
        'Amplitudo gelombang (simpangan getar), sehingga bunyi terdengar lebih nyaring/kuat',
        'Jenis bunyi langsung berubah dari audiosonik menjadi infrasonik',
        'Cepat rambat bunyi di udara meningkat menjadi 10 kali lipat',
        'Ruang hampa berubah menjadi medium perambatan',
      ],
      jawabanBenar: 0,
      hint1: 'Ingat perbedaan antara tinggi-rendah nada (frekuensi) dengan keras-lemahnya bunyi (amplitudo).',
      hint2: 'Pukulan lebih keras memperbesar simpangan maksimum (amplitudo) dan energi gelombang.',
      penjelasan:
        'Amplitudo menentukan besar energi dan kuat/lemahnya bunyi (nyaring atau pelan), sedangkan frekuensi menentukan tinggi-rendahnya nada serta jenis zona bunyinya.',
    },
  ],

  /**
   * FAKTA SAINS / SUMBER RUJUKAN UMUM (TANPA KUTIPAN ATAU TAUTAN PALSU)
   */
  sumberRujukan: [
    {
      lembaga: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi (Kemendikbudristek RI)',
      keterangan: 'Buku Siswa & Buku Panduan Guru Ilmu Pengetahuan Alam SMP/MTs Kelas VIII Kurikulum Merdeka (Bab Getaran, Gelombang, dan Cahaya).',
    },
    {
      lembaga: 'Badan Meteorologi, Klimatologi, dan Geofisika (BMKG)',
      keterangan: 'Pengetahuan umum mengenai gelombang mekanik/seismik frekuensi rendah (infrasonik) dalam pemantauan fenomena alam.',
    },
    {
      lembaga: 'Badan Riset dan Inovasi Nasional (BRIN)',
      keterangan: 'Literasi dasar fisika akustik mengenai rentang pendengaran manusia (audiosonik) dan pemanfaatan gelombang ultrasonik.',
    },
  ],
};
