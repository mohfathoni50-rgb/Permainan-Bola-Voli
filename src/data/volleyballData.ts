export type SectionId = 'beranda' | 'tujuan' | 'materi' | 'stem' | 'animasi3d' | 'evaluasi';

export type TechniqueId =
  | 'passing-bawah'
  | 'passing-atas'
  | 'servis-bawah'
  | 'servis-atas'
  | 'smash'
  | 'block';

export interface HotspotPoint {
  id: string;
  xPercent: number;
  yPercent: number;
  label: string;
  detail: string;
}

export interface TechniquePhase {
  name: string;
  timeRange: [number, number];
  summary: string;
  keyCue: string;
}

export interface TechniqueItem {
  id: TechniqueId;
  title: string;
  shortTitle: string;
  category: 'Bertahan & Umpan' | 'Pembuka Serangan' | 'Serangan & Net';
  difficulty: 'Dasar' | 'Menengah' | 'Lanjutan';
  image: string;
  imageAlt: string;
  summary: string;
  purpose: string;
  phases: [TechniquePhase, TechniquePhase, TechniquePhase];
  commonMistakes: { mistake: string; correction: string }[];
  hotspots: HotspotPoint[];
}

export interface CourtZoneInfo {
  id: string;
  code: string;
  title: string;
  role: string;
  areaType: 'Zona Depan' | 'Zona Belakang' | 'Garis & Net';
  description: string;
  keyRules: string[];
}

export interface QuizQuestion {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningObjective {
  code: string;
  focus: string;
  title: string;
  description: string;
  indicators: string[];
  targetSection: SectionId;
  targetTechnique?: TechniqueId;
  actionLabel: string;
}

export const CAPAIAN_PEMBELAJARAN = {
  elemen: 'Keterampilan & Pengetahuan Gerak',
  fase: 'Fase D (SMP Kelas VIII)',
  materi: 'Permainan Net · Bola Voli',
  deskripsi:
    'Peserta didik mampu mempraktikkan serta menganalisis fakta, konsep, dan prosedur keterampilan gerak spesifik permainan net (bola voli: passing bawah, passing atas, servis bawah, servis atas, smash, dan bendungan) sesuai potensi serta menunjukkan perilaku kerja sama, sportivitas, dan tanggung jawab.',
};

export const LEARNING_OBJECTIVES: LearningObjective[] = [
  {
    code: 'TP 8.1',
    focus: 'Konsep & Peraturan',
    title: 'Memahami Konsep, Ukuran Lapangan & Rotasi',
    description:
      'Menjelaskan ukuran lapangan standar, tinggi net putra/putri, sistem skor rally point, serta mekanisme rotasi posisi 1 sampai 6 searah jarum jam.',
    indicators: [
      'Menyebutkan ukuran lapangan 18 × 9 m, jarak garis serang 3 m, dan tinggi net putra (2,43 m) serta putri (2,24 m).',
      'Mensimulasikan pergeseran rotasi pemain searah jarum jam dan mengidentifikasi tugas setiap zona.',
    ],
    targetSection: 'materi',
    actionLabel: 'Pelajari di Materi & Lapangan',
  },
  {
    code: 'TP 8.2',
    focus: 'Passing Bawah & Atas',
    title: 'Menganalisis Teknik Passing Bawah & Passing Atas',
    description:
      'Mengidentifikasi sikap persiapan, titik perkenaan bola yang benar, gerak lanjutan, serta memperbaiki kesalahan umum saat melakukan passing.',
    indicators: [
      'Menunjukkan posisi lengan lurus terkunci dan perkenaan lengan bawah pada passing bawah.',
      'Menjelaskan bentuk jari mangkuk di atas dahi serta dorongan lentur pada passing atas.',
    ],
    targetSection: 'animasi3d',
    targetTechnique: 'passing-bawah',
    actionLabel: 'Lihat Animasi 3D Passing',
  },
  {
    code: 'TP 8.3',
    focus: 'Servis, Smash & Block',
    title: 'Menganalisis Servis, Smash & Bendungan (Block)',
    description:
      'Menguraikan rangkaian gerakan servis bawah, servis atas, awalan-tolakan-pukulan smash, dan teknik bendungan di atas net melalui tampilan 3D.',
    indicators: [
      'Membedakan arah ayunan dan posisi kaki pada servis bawah dan servis atas di belakang garis akhir.',
      'Menganalisis pendaratan dua kaki mengeper pada smash serta posisi tangan rapat saat melakukan block.',
    ],
    targetSection: 'animasi3d',
    targetTechnique: 'smash',
    actionLabel: 'Lihat Animasi 3D Smash',
  },
  {
    code: 'TP 8.4',
    focus: 'Evaluasi & Karakter',
    title: 'Mengevaluasi Penguasaan Materi & Sportivitas',
    description:
      'Mengukur ketuntasan pemahaman konsep dan teknik dasar permainan bola voli melalui 5 soal kuis interaktif serta menerapkannya dengan sikap sportif.',
    indicators: [
      'Mencapai ketuntasan minimal 75% pada 5 soal evaluasi materi bola voli Kelas VIII SMPN 3 Balung.',
      'Merefleksikan pentingnya komunikasi tim, kejujuran terhadap aturan, dan kerja sama.',
    ],
    targetSection: 'evaluasi',
    actionLabel: 'Kerjakan Kuis Evaluasi',
  },
];

export const PANCASILA_PROFILES = [
  {
    dimension: 'Gotong Royong',
    application:
      'Berkolaborasi menjaga area pertahanan, melakukan komunikasi saat menerima bola, dan saling percaya dalam rotasi tim.',
  },
  {
    dimension: 'Mandiri',
    application:
      'Melatih penguasaan gerak dasar secara disiplin, memantau progres belajar mandiri, dan mengevaluasi kesalahan teknik.',
  },
  {
    dimension: 'Bernalar Kritis',
    application:
      'Menganalisis sudut pantulan bola, penyebab kesalahan postur tubuh melalui model 3D, serta strategi penempatan bola.',
  },
];

export const BASIC_RULES = [
  {
    label: 'Jumlah Pemain',
    value: '6 vs 6 Pemain',
    detail: 'Setiap regu terdiri dari 6 pemain aktif di lapangan (3 baris depan, 3 baris belakang) dan maksimal 6 pemain cadangan.',
  },
  {
    label: 'Sistem Skor',
    value: '25 Poin (Rally Point)',
    detail: 'Tim yang lebih dulu mencapai 25 poin (selisih minimal 2 poin) memenangkan set. Set penentuan (ke-5) dimainkan hingga 15 poin.',
  },
  {
    label: 'Batas Sentuhan',
    value: 'Maksimal 3 Kali',
    detail: 'Setiap tim maksimal menyentuh bola 3 kali sebelum menyeberangkannya ke area lawan (sentuhan block tidak dihitung sebagai sentuhan pertama).',
  },
  {
    label: 'Rotasi Pemain',
    value: 'Searah Jarum Jam',
    detail: 'Ketika tim merebut kembali hak servis dari lawan, seluruh pemain wajib bergeser satu posisi searah jarum jam.',
  },
];

export const COURT_ZONES: Record<string, CourtZoneInfo> = {
  pos1: {
    id: 'pos1',
    code: 'Posisi 1',
    title: 'Zona Kanan Belakang (Server)',
    role: 'Pemain Servis & Pertahanan Kanan',
    areaType: 'Zona Belakang',
    description:
      'Posisi 1 adalah posisi pemain yang bertugas melakukan servis pertama kali saat tim memperoleh hak servis. Setelah servis, pemain menjaga pertahanan kanan belakang.',
    keyRules: [
      'Saat servis, kaki tidak boleh menginjak garis akhir lapangan.',
      'Pemain baris belakang tidak boleh melompat untuk smash dari dalam area serang (depan garis 3 meter).',
    ],
  },
  pos2: {
    id: 'pos2',
    code: 'Posisi 2',
    title: 'Zona Kanan Depan (Opposite / Right Hitter)',
    role: 'Penyerang Kanan & Blocker Kanan',
    areaType: 'Zona Depan',
    description:
      'Berada di depan net sebelah kanan. Berperan membantu serangan dari sisi kanan serta membendung smash pemain sayap kiri lawan.',
    keyRules: [
      'Bebas melakukan smash dan block di area depan net.',
      'Saat peluit servis berbunyi, tidak boleh berada lebih ke kiri dari posisi 3 atau lebih ke belakang dari posisi 1.',
    ],
  },
  pos3: {
    id: 'pos3',
    code: 'Posisi 3',
    title: 'Zona Tengah Depan (Tosser / Middle Blocker)',
    role: 'Pengumpan Utama & Bendungan Tengah',
    areaType: 'Zona Depan',
    description:
      'Pusat distribusi umpan (passing atas) kepada spiker di sisi kiri maupun kanan, sekaligus garda utama bendungan cepat di tengah net.',
    keyRules: [
      'Memerlukan ketepatan passing atas untuk mengatur tempo serangan tim.',
      'Dilarang menyentuh pita atas net saat melakukan block.',
    ],
  },
  pos4: {
    id: 'pos4',
    code: 'Posisi 4',
    title: 'Zona Kiri Depan (Open Spiker)',
    role: 'Penyerang Utama Sisi Kiri',
    areaType: 'Zona Depan',
    description:
      'Posisi penyerang paling produktif (outside hitter) yang menerima umpan tinggi maupun cepat untuk melakukan smash keras menyilang atau lurus.',
    keyRules: [
      'Bertanggung jawab juga dalam membantu pertahanan penerimaan servis saat rotasi tertentu.',
      'Tidak boleh melewati garis tengah ke wilayah lawan hingga mengganggu permainan.',
    ],
  },
  pos5: {
    id: 'pos5',
    code: 'Posisi 5',
    title: 'Zona Kiri Belakang (Defender / Libero)',
    role: 'Pertahanan Kiri & Penerima Servis',
    areaType: 'Zona Belakang',
    description:
      'Area krusial pertahanan terhadap smash silang lawan. Sering ditempati pemain spesialis bertahan (Libero) yang mengenakan seragam warna berbeda.',
    keyRules: [
      'Libero hanya boleh bermain di baris belakang dan tidak boleh melakukan servis atau smash di atas tinggi net.',
      'Menggunakan passing bawah dengan kuda-kuda rendah untuk meredam bola keras.',
    ],
  },
  pos6: {
    id: 'pos6',
    code: 'Posisi 6',
    title: 'Zona Tengah Belakang (Deep Defender)',
    role: 'Penjaga Area Tengah & Belakang',
    areaType: 'Zona Belakang',
    description:
      'Menutup celah di belakang blocker tengah serta mengantisipasi bola tip (placing) maupun smash keras menuju garis belakang.',
    keyRules: [
      'Siap bergerak cepat ke depan untuk cover jika smash rekan diblok lawan.',
      'Menjaga komunikasi dengan posisi 5 dan posisi 1 saat menerima servis.',
    ],
  },
  garisSerang: {
    id: 'garisSerang',
    code: 'Garis 3 m',
    title: 'Garis Serang (Attack Line)',
    role: 'Batas Zona Depan & Belakang',
    areaType: 'Garis & Net',
    description:
      'Garis sejajar net yang berjarak 3 meter dari garis tengah. Memisahkan zona serang depan (posisi 2, 3, 4) dan zona belakang (posisi 1, 5, 6).',
    keyRules: [
      'Pemain baris belakang hanya boleh melakukan smash jika tolakan kaki berada di belakang garis serang 3 meter.',
      'Garis ini juga membatasi area umpan atas oleh Libero.',
    ],
  },
  netAntena: {
    id: 'netAntena',
    code: 'Net & Antena',
    title: 'Jaring Net & Antena Pembatas',
    role: 'Tinggi Putra 2,43 m · Putri 2,24 m',
    areaType: 'Garis & Net',
    description:
      'Net membentang di atas garis tengah dengan lebar 1 meter dan panjang 9,5–10 meter. Dua antena setinggi 80 cm di tepi net menandai batas ruang penyeberangan bola yang sah.',
    keyRules: [
      'Tinggi net resmi kategori Putra adalah 2,43 meter dan Putri adalah 2,24 meter.',
      'Bola yang menyentuh antena atau melintas di luar batas antena dinyatakan keluar (out).',
    ],
  },
  areaServis: {
    id: 'areaServis',
    code: 'Area Servis',
    title: 'Daerah Servis (Belakang Garis Akhir)',
    role: 'Lebar 9 Meter di Belakang Garis Akhir',
    areaType: 'Garis & Net',
    description:
      'Area selebar 9 meter di belakang garis akhir lapangan tempat pemain posisi 1 memulai permainan dengan servis bawah atau servis atas.',
    keyRules: [
      'Bola servis harus dipukul dalam waktu 8 detik setelah wasit meniup peluit.',
      'Kaki baru boleh masuk ke dalam lapangan setelah bola terlepas dari pukulan servis.',
    ],
  },
};

export const TECHNIQUES: TechniqueItem[] = [
  {
    id: 'passing-bawah',
    title: 'Passing Bawah',
    shortTitle: 'Passing Bawah',
    category: 'Bertahan & Umpan',
    difficulty: 'Dasar',
    image: '/src/assets/images/tech_pb_smpn3_balung_1795923217922.jpg',
    imageAlt: 'Ilustrasi latihan passing bawah berpasangan 2 orang siswa SMPN 3 Balung',
    summary:
      'Teknik menerima servis dan menahan serangan smash lawan menggunakan kedua lengan bawah yang dirapatkan lurus, lalu mengarahkannya kepada rekan pengumpan.',
    purpose: 'Menstabilkan bola pertama dan mengumpankannya akurat ke posisi pengumpan (tosser).',
    phases: [
      {
        name: '1. Sikap Persiapan',
        timeRange: [0, 0.35],
        summary: 'Berdiri selebar bahu, kedua lutut ditekuk (kuda-kuda rendah), badan condong ke depan, sementara rekan pengumpan bersiap di area depan net.',
        keyCue: 'Lutut ditekuk 45°, tumit sedikit terangkat agar siap bergerak.',
      },
      {
        name: '2. Pelaksanaan & Perkenaan',
        timeRange: [0.35, 0.68],
        summary: 'Rapatkan dan luruskan kedua lengan di depan badan, ibu jari sejajar. Ayunkan lengan dari bahu dan kenakan bola pada lengan bawah di atas pergelangan tangan.',
        keyCue: 'Siku terkunci lurus, dorongan berasal dari ekstensi lutut & bahu.',
      },
      {
        name: '3. Gerak Lanjutan',
        timeRange: [0.68, 1],
        summary: 'Bola melambung terkontrol menuju rekan pengumpan di depan net; lengan berhenti tidak lebih tinggi dari bahu dan kaki kembali siap.',
        keyCue: 'Arahkan pantulan tepat ke jangkauan rekan pengumpan (tosser).',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Siku tertekuk saat menyentuh bola.',
        correction: 'Kunci sendi siku sebelum perkenaan sehingga permukaan lengan datar.',
      },
      {
        mistake: 'Bola mengenai kepalan tangan atau pergelangan.',
        correction: 'Arahkan perkenaan tepat 5–10 cm di atas pergelangan pada otot lengan bawah.',
      },
    ],
    hotspots: [
      {
        id: 'pb-1',
        xPercent: 49,
        yPercent: 48,
        label: 'Titik Perkenaan Bola',
        detail: 'Bola mengenai bidang datar lengan bawah (di atas pergelangan tangan), bukan kepalan jari.',
      },
      {
        id: 'pb-2',
        xPercent: 40,
        yPercent: 54,
        label: 'Lengan Lurus Terkunci',
        detail: 'Kedua siku lurus dan rapat sehingga membentuk papan pantul yang stabil.',
      },
      {
        id: 'pb-3',
        xPercent: 25,
        yPercent: 71,
        label: 'Kuda-Kuda Lutut Ditekuk',
        detail: 'Tekukan lutut memberi tenaga dorong ke atas depan sekaligus menjaga keseimbangan.',
      },
      {
        id: 'pb-4',
        xPercent: 80,
        yPercent: 42,
        label: 'Rekan Penerima Umpan',
        detail: 'Pemain kedua di dekat net bersiap menyambut bola hasil passing bawah untuk serangan.',
      },
    ],
  },
  {
    id: 'passing-atas',
    title: 'Passing Atas',
    shortTitle: 'Passing Atas',
    category: 'Bertahan & Umpan',
    difficulty: 'Dasar',
    image: '/src/assets/images/tech_pa_smpn3_balung_1795923219639.jpg',
    imageAlt: 'Ilustrasi latihan passing atas 2 orang siswa SMPN 3 Balung',
    summary:
      'Teknik mengumpan bola melambung di atas kepala menggunakan ruas-ruas jari yang terbuka membentuk mangkuk agar rekan penyerang siap melakukan smash.',
    purpose: 'Memberikan umpan akurat dan halus kepada rekan spiker untuk melakukan smash.',
    phases: [
      {
        name: '1. Sikap Persiapan',
        timeRange: [0, 0.35],
        summary: 'Pengumpan berada tepat di bawah bola dengan lutut ditekuk dan jari membentuk mangkuk di atas dahi, sementara rekan spiker bersiap mengambil awalan.',
        keyCue: 'Ibu jari dan telunjuk membentuk segitiga terbuka di atas dahi.',
      },
      {
        name: '2. Pelaksanaan & Perkenaan',
        timeRange: [0.35, 0.68],
        summary: 'Terima bola dengan seluruh ruas jari yang lentur (bukan telapak tangan), lalu dorong melambung ke depan kiri menuju area serangan spiker.',
        keyCue: 'Pantulan singkat & elastis oleh ujung jari, bukan ditangkap lama.',
      },
      {
        name: '3. Gerak Lanjutan',
        timeRange: [0.68, 1],
        summary: 'Kedua lengan terentang mengikuti arah umpan menuju rekan penyerang yang melompat menyambut bola di dekat net.',
        keyCue: 'Jaga akurasi ketinggian umpan agar mudah dijangkau rekan spiker.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Bola menyentuh telapak tangan sehingga terdengar bunyi tepukan keras.',
        correction: 'Gunakan hanya bantalan jari-jari yang sedikit ditegangkan membentuk cekungan.',
      },
      {
        mistake: 'Siku terlalu rapat ke badan saat mendorong.',
        correction: 'Buka siku sekitar 45° ke samping depan agar tenaga dorong seimbang.',
      },
    ],
    hotspots: [
      {
        id: 'pa-1',
        xPercent: 73,
        yPercent: 23,
        label: 'Jari Membentuk Mangkuk',
        detail: 'Jari-jari terbuka lentur menerima bagian bawah-belakang bola tepat di atas dahi.',
      },
      {
        id: 'pa-2',
        xPercent: 66,
        yPercent: 36,
        label: 'Siku Membuka Seimbang',
        detail: 'Siku sedikit mengarah ke luar dan depan untuk menghasilkan dorongan presisi.',
      },
      {
        id: 'pa-3',
        xPercent: 25,
        yPercent: 56,
        label: 'Rekan Siap Menyerang',
        detail: 'Spiker kedua bersiap di zona serang untuk menyambut umpan passing atas.',
      },
    ],
  },
  {
    id: 'servis-bawah',
    title: 'Servis Bawah',
    shortTitle: 'Servis Bawah',
    category: 'Pembuka Serangan',
    difficulty: 'Dasar',
    image: '/src/assets/images/tech_sb_smpn3_balung_1795923219486.jpg',
    imageAlt: 'Ilustrasi teknik servis bawah siswa SMPN 3 Balung di belakang garis akhir',
    summary:
      'Pukulan pembuka permainan dari belakang garis akhir dengan mengayunkan lengan dari bawah ke atas depan untuk akurasi dan konsistensi.',
    purpose: 'Menyeberangkan bola melewati net ke area lawan secara konsisten dan terarah.',
    phases: [
      {
        name: '1. Sikap Persiapan',
        timeRange: [0, 0.35],
        summary: 'Berdiri di belakang garis akhir, kaki kiri di depan dan kaki kanan di belakang. Bola dipegang tangan kiri setinggi pinggang di depan badan.',
        keyCue: 'Badan sedikit condong ke depan, lengan kanan ditarik lurus ke belakang.',
      },
      {
        name: '2. Pelaksanaan & Pukulan',
        timeRange: [0.35, 0.68],
        summary: 'Lambungkan bola rendah (±15–20 cm), ayunkan lengan kanan yang lurus dari belakang ke depan, pukul bagian bawah-belakang bola dengan pangkal telapak tangan.',
        keyCue: 'Pindahkan berat badan dari kaki belakang ke kaki depan saat memukul.',
      },
      {
        name: '3. Gerak Lanjutan',
        timeRange: [0.68, 1],
        summary: 'Lengan kanan terus mengayun ke atas depan setinggi bahu, kaki belakang melangkah masuk ke lapangan untuk bersiap bertahan.',
        keyCue: 'Segera menempati posisi pertahanan di zona 1 setelah bola melewati net.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Melambungkan bola terlalu tinggi atau jauh dari jangkauan ayunan.',
        correction: 'Lepaskan bola perlahan tepat di depan bahu kanan setinggi pinggang.',
      },
      {
        mistake: 'Kaki menginjak garis akhir saat memukul bola.',
        correction: 'Beri jarak 30–50 cm di belakang garis akhir sebelum memulai awalan.',
      },
    ],
    hotspots: [
      {
        id: 'sb-1',
        xPercent: 67,
        yPercent: 42,
        label: 'Lambungan Rendah Bola',
        detail: 'Bola dipegang dan dilepas perlahan setinggi pinggang tepat di depan lengan pemukul.',
      },
      {
        id: 'sb-2',
        xPercent: 30,
        yPercent: 28,
        label: 'Ayunan Lengan Lurus',
        detail: 'Lengan kanan ditarik lurus ke belakang lalu diayun kuat memukul bagian bawah bola.',
      },
      {
        id: 'sb-3',
        xPercent: 48,
        yPercent: 80,
        label: 'Kaki di Belakang Garis',
        detail: 'Kaki berlawanan berada di depan dan bebas dari garis akhir saat servis.',
      },
    ],
  },
  {
    id: 'servis-atas',
    title: 'Servis Atas',
    shortTitle: 'Servis Atas',
    category: 'Pembuka Serangan',
    difficulty: 'Menengah',
    image: '/src/assets/images/tech_sa_smpn3_balung_1795923221047.jpg',
    imageAlt: 'Ilustrasi teknik servis atas siswa SMPN 3 Balung',
    summary:
      'Servis dengan melambungkan bola di atas kepala lalu memukulnya menggunakan telapak tangan terbuka agar bola melaju cepat dan menukik.',
    purpose: 'Menekan pertahanan penerima servis lawan sejak awal reli.',
    phases: [
      {
        name: '1. Sikap Persiapan & Lambungan',
        timeRange: [0, 0.35],
        summary: 'Kaki kiri di depan, tangan kiri melambungkan bola lurus ke atas depan kepala (±60 cm), sementara lengan kanan ditarik ke belakang kepala dengan siku tinggi.',
        keyCue: 'Lambungan bola sejajar di depan bahu pemukul, tidak terlalu ke belakang.',
      },
      {
        name: '2. Pelaksanaan & Pukulan',
        timeRange: [0.35, 0.68],
        summary: 'Lentingkan pinggang ke depan, ayunkan lengan kanan lurus ke titik tertinggi, pukul bagian tengah-belakang bola dengan telapak tangan terbuka dan lecutan pergelangan.',
        keyCue: 'Lecutkan pergelangan tangan (top-spin) agar bola menukik di area lawan.',
      },
      {
        name: '3. Gerak Lanjutan',
        timeRange: [0.68, 1],
        summary: 'Lengan pemukul turun menyilang ke samping kiri tubuh mengikuti momentum, kaki belakang melangkah masuk lapangan.',
        keyCue: 'Jaga keseimbangan pendaratan dan langsung siap posisi bertahan.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Bola dipukul saat sudah turun terlalu rendah sehingga menyangkut di net.',
        correction: 'Pukul bola di titik jangkauan tertinggi dengan lengan kanan lurus penuh.',
      },
      {
        mistake: 'Lambungan bola miring ke samping.',
        correction: 'Latih dorongan lambungan dari bahu dengan jari terbuka tanpa memutar bola.',
      },
    ],
    hotspots: [
      {
        id: 'sa-1',
        xPercent: 61,
        yPercent: 14,
        label: 'Titik Pukul Tertinggi',
        detail: 'Bola dipukul di titik jangkauan tertinggi di atas depan bahu dengan telapak terbuka.',
      },
      {
        id: 'sa-2',
        xPercent: 36,
        yPercent: 32,
        label: 'Tarikan Lengan & Bahu',
        detail: 'Siku ditarik tinggi ke belakang telinga sebelum lecutan cepat ke depan.',
      },
      {
        id: 'sa-3',
        xPercent: 48,
        yPercent: 80,
        label: 'Posisi Kaki Belakang Garis',
        detail: 'Kedua kaki bebas dari garis akhir hingga momen kontak bola terjadi.',
      },
    ],
  },
  {
    id: 'smash',
    title: 'Smash (Spike)',
    shortTitle: 'Smash',
    category: 'Serangan & Net',
    difficulty: 'Lanjutan',
    image: '/src/assets/images/tech_smash_smpn3_balung_1795923222305.jpg',
    imageAlt: 'Ilustrasi kombinasi pengumpan dan penyerang smash 2 orang siswa SMPN 3 Balung',
    summary:
      'Serangan utama hasil kerja sama 2 pemain: pengumpan (tosser) melambungkan umpan ideal ke dekat net, lalu penyerang (spiker) melompat dan memukul bola tajam menukik.',
    purpose: 'Menghasilkan poin langsung melalui kerja sama umpan dan pukulan keras di atas net.',
    phases: [
      {
        name: '1. Umpan Tosser & Awalan',
        timeRange: [0, 0.38],
        summary: 'Pengumpan (tosser) mengangkat bola melambung ke depan net sementara penyerang (spiker) melakukan 2–3 langkah awalan dan tolakan dua kaki vertikal.',
        keyCue: 'Langkah terakhir lebar mengunci tumit bersamaan dengan melambungnya umpan.',
      },
      {
        name: '2. Melayang & Pukulan',
        timeRange: [0.38, 0.7],
        summary: 'Busungkan dada di puncak lompatan, tarik lengan pemukul ke belakang, lalu pukul bagian atas-belakang bola dengan telapak terbuka serta lecutan pergelangan.',
        keyCue: 'Kontak bola dilakukan di depan atas kepala dengan lengan lurus penuh.',
      },
      {
        name: '3. Pendaratan Aman',
        timeRange: [0.7, 1],
        summary: 'Mendarat dengan kedua ujung kaki secara bersamaan sambil mengeperkan lutut (flexi) sementara rekan pengumpan bersiap menjaga pertahanan.',
        keyCue: 'Lutut mengeper saat mendarat mencegah cedera pergelangan dan lutut.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Melompat terlalu dekat atau di bawah net sehingga tangan menyentuh net.',
        correction: 'Jaga jarak tolakan ±1 meter dari net dan melompat lurus ke atas.',
      },
      {
        mistake: 'Mendarat dengan satu kaki atau lutut kaku.',
        correction: 'Biasakan mendarat dua kaki sejajar dengan lutut lentur.',
      },
    ],
    hotspots: [
      {
        id: 'sm-1',
        xPercent: 62,
        yPercent: 12,
        label: 'Titik Pukul Tertinggi',
        detail: 'Telapak tangan terbuka memukul bagian atas-belakang bola agar menukik tajam.',
      },
      {
        id: 'sm-2',
        xPercent: 83,
        yPercent: 46,
        label: 'Lengan & Lompatan',
        detail: 'Lengan kiri mengimbangi putaran bahu dan lutut ditekuk lentur saat melayang.',
      },
      {
        id: 'sm-3',
        xPercent: 22,
        yPercent: 68,
        label: 'Pengumpan (Tosser)',
        detail: 'Rekan pengumpan melepaskan umpan akurat lalu bersiaga menjaga pantulan bola.',
      },
    ],
  },
  {
    id: 'block',
    title: 'Bendungan (Block)',
    shortTitle: 'Bendungan',
    category: 'Serangan & Net',
    difficulty: 'Lanjutan',
    image: '/src/assets/images/tech_block_smpn3_balung_1795923222990.jpg',
    imageAlt: 'Ilustrasi bendungan ganda 2 orang siswa SMPN 3 Balung di atas net',
    summary:
      'Upaya pertahanan lini depan secara berpasangan (2 orang) dengan melompat bersamaan di dekat net dan menjulurkan empat lengan rapat untuk menutup serangan smash lawan.',
    purpose: 'Menutup ruang tembak spiker lawan dengan dinding bendungan ganda 2 pemain di atas net.',
    phases: [
      {
        name: '1. Persiapan & Koordinasi 2 Blocker',
        timeRange: [0, 0.35],
        summary: 'Dua pemain blocker berdiri ±50 cm di depan net, bergerak merapat sejajar membaca arah umpan lawan dengan lutut ditekuk siap melompat serempak.',
        keyCue: 'Jaga jarak antar-blocker rapat tanpa saling bertabrakan saat melompat.',
      },
      {
        name: '2. Lompatan & Penetrasi 4 Tangan',
        timeRange: [0.35, 0.72],
        summary: 'Kedua blocker melompat vertikal serempak tepat setelah spiker lawan melompat. Julurkan keempat lengan rapat sejajar melewati pita net dengan jari tegang.',
        keyCue: 'Rapatkan jarak antartangan kedua blocker agar bola tidak lolos di celah tengah.',
      },
      {
        name: '3. Pendaratan & Transisi',
        timeRange: [0.72, 1],
        summary: 'Tarik tangan ke dada sebelum turun agar tidak menyentuh net, lalu kedua blocker mendarat dengan dua kaki mengeper siap transisi menyerang.',
        keyCue: 'Hindari menyentuh pita atas net atau melewati garis tengah.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Celah antara dua blocker terlalu lebar sehingga smash lawan menembus tengah.',
        correction: 'Lakukan langkah geser cepat untuk merapatkan bahu dan tangan sebelum melompat.',
      },
      {
        mistake: 'Menjulurkan tangan menyentuh pita atas net saat turun.',
        correction: 'Lompat vertikal dan tarik kembali lengan ke dada ketika tubuh mulai turun.',
      },
    ],
    hotspots: [
      {
        id: 'bl-1',
        xPercent: 56,
        yPercent: 18,
        label: 'Dinding Tangan Ganda',
        detail: 'Empat tangan dari dua blocker rapat sejajar menembus ruang di atas net.',
      },
      {
        id: 'bl-2',
        xPercent: 46,
        yPercent: 48,
        label: 'Bendungan 2 Orang Rapat',
        detail: 'Kedua pemain melompat serempak dan tegak tanpa menyentuh pita net.',
      },
      {
        id: 'bl-3',
        xPercent: 67,
        yPercent: 76,
        label: 'Lompatan Vertikal Sejajar',
        detail: 'Tolakan dua kaki lurus ke atas agar pendaratan tetap di bidang lapangan sendiri.',
      },
    ],
  },
];

export const VOICE_SCRIPTS = {
  tujuan:
    'Halo Sobat MPI di manapun Anda berada! Selamat datang di halaman Tujuan Pembelajaran Media Pembelajaran Interaktif Bola Voli Kelas 8 SMP, mengacu pada Kurikulum Merdeka Fase D elemen Keterampilan dan Pengetahuan Gerak. Pada capaian pembelajaran ini, Anda diharapkan mampu mempraktikkan sekaligus menganalisis fakta, konsep, dan prosedur keterampilan gerak permainan net bola voli dengan kerja sama, sportivitas, dan tanggung jawab. Terdapat empat tujuan pembelajaran utama. Pertama, TP 8.1 Konsep dan Peraturan: Anda akan memahami ukuran lapangan standar 18 kali 9 meter, jarak garis serang 3 meter, tinggi net putra 2,43 meter serta putri 2,24 meter, sistem skor rally point 25 poin, dan mekanisme rotasi enam posisi searah jarum jam. Kedua, TP 8.2 Passing Bawah dan Passing Atas: Anda menganalisis sikap kuda-kuda, sudut lengan, bentuk jari mangkuk di atas dahi, titik perkenaan bola, serta cara mengoreksi kesalahan umum. Ketiga, TP 8.3 Servis, Smash, dan Bendungan: Anda membedah rangkaian teknik servis bawah, servis atas, kolaborasi umpan dan pukulan smash bersama pengumpan, hingga bendungan ganda dua orang di atas net lewat simulasi 3D 360 derajat. Keempat, TP 8.4 Evaluasi dan Karakter: Anda akan menguji penguasaan materi melalui 5 soal kuis interaktif berbatas waktu untuk mencapai ketuntasan minimal 75 persen, sekaligus menumbuhkan profil pelajar Pancasila yaitu gotong royong, mandiri, dan bernalar kritis!',
  materi:
    'Salam olahraga Sobat MPI di manapun Anda berada! Di halaman Materi ini, kita akan mempelajari secara menyeluruh peraturan dasar, denah lapangan interaktif, serta anatomi enam teknik dasar permainan bola voli. Pertama, ingat empat aturan resmi FIVB dan PBVSI: setiap regu berisi 6 pemain aktif di lapangan, pertandingan memakai sistem rally point hingga 25 poin dengan selisih minimal 2 poin, setiap tim maksimal melakukan 3 kali sentuhan sebelum menyeberangkan bola dan sentuhan block tidak dihitung sebagai jatah sentuhan pertama, serta setiap tim yang merebut kembali hak servis wajib melakukan rotasi searah jarum jam. Kedua, perhatikan denah lapangan berukuran 18 kali 9 meter yang terbagi oleh garis tengah di bawah net dan garis serang sejauh 3 meter. Baris depan diisi Posisi 4 kiri depan, Posisi 3 tengah depan atau pengumpan utama, dan Posisi 2 kanan depan; sedangkan baris belakang diisi Posisi 5 kiri belakang, Posisi 6 tengah belakang, dan Posisi 1 kanan belakang sebagai server yang memulai servis dari belakang garis akhir. Klik tombol Putar Rotasi untuk mengamati pergeseran pemain, lalu pilih kategori net putra 2,43 meter atau net putri 2,24 meter. Ketiga, gulir ke galeri anatomi enam teknik dasar di bawah dan klik titik-titik bernomor untuk mempelajari titik perkenaan bola serta koreksi kesalahan sebelum mempraktikkannya di Studio Animasi 3D!',
  stem:
    'Halo Sobat MPI di manapun Anda berada! Selamat datang di Laboratorium STEM Bola Voli, tempat kita menghubungkan Sains, Teknologi, Rekayasa atau Engineering, dan Matematika langsung ke teknik permainan bola voli kelas 8! Pertama, pada pilar Sains Fisika, gerakkan pengatur sudut lontaran dan kecepatan awal untuk mengamati gerak parabola bola, Hukum Kedua Newton tentang gaya impuls pukulan, serta energi kinetik bola bermassa 0,27 kilogram saat melewati net putra 2,43 meter atau putri 2,24 meter. Kedua, pada pilar Teknologi, Anda dapat mempelajari peran radar kecepatan bola, pemetaan kinematika sendi 3D seperti di Studio VoliLab 8, dan teknologi video challenge berkecepatan tinggi. Ketiga, pada pilar Rekayasa atau Engineering, ujilah simulasi pendaratan smash untuk membuktikan secara ilmiah mengapa menekuk lutut mengeper memperpanjang jarak pengereman sehingga beban benturan pada sendi lutut turun drastis hingga hampir empat kali lipat! Keempat, pada pilar Matematika, hitung luas lapangan 18 kali 9 meter, rasio zona serang 3 meter, serta hukum sudut pantulan lengan passing bawah menuju pengumpan di posisi 3. Selamat bereksperimen!',
  techniques: {
    'passing-bawah':
      'Halo Sobat MPI di manapun Anda berada! Mari kita bedah teknik Passing Bawah berpasangan dua orang secara menyeluruh dari fase persiapan hingga gerak lanjutan. Teknik ini berfungsi menerima servis lawan atau menahan smash agar bola terarah stabil ke pengumpan. Pada fase pertama, Sikap Persiapan: pemain pertama membuka kaki selebar bahu dengan satu kaki sedikit di depan, menekuk kedua lutut sekitar 45 derajat untuk kuda-kuda rendah yang kokoh, badan condong ke depan, sementara rekan kedua sudah bersiap di area depan net menanti umpan. Pada fase kedua, Pelaksanaan dan Perkenaan: rapatkan kedua lengan lurus ke depan badan dengan kedua ibu jari sejajar, kunci kedua siku agar tidak menekuk, lalu ayunkan lengan serempak dari bahu dengan dorongan ekstensi lutut. Titik perkenaan bola wajib mengenai bagian datar lengan bawah sekitar 5 sampai 10 sentimeter di atas pergelangan tangan, bukan di kepalan jari. Pada fase ketiga, Gerak Lanjutan: bola memantul melambung tinggi secara terkontrol menuju rekan kedua di depan net, ayunan lengan berhenti tidak lebih tinggi dari bahu agar bola tidak memantul ke belakang, dan tubuh segera kembali ke posisi siap!',
    'passing-atas':
      'Sobat MPI di manapun Anda berada, sekarang kita pelajari teknik Passing Atas dua orang secara tuntas sebagai dasar pengumpan atau tosser mengatur serangan! Pada fase pertama, Sikap Persiapan: pengumpan segera bergerak cepat menempatkan posisi badan tepat di bawah jatuhnya bola, lutut sedikit ditekuk, kedua siku diangkat terbuka seimbang di depan atas wajah, dan seluruh jari dibuka lentur membentuk setengah bola atau mangkuk di atas dahi, sementara rekan penyerang bersiap mengambil ancang-ancang di sisi serang. Pada fase kedua, Pelaksanaan dan Perkenaan: saat bola turun tepat di atas depan dahi, terima bola secara halus menggunakan ruas atas jari-jari dan ibu jari, bukan dengan telapak tangan agar tidak terjadi pelanggaran double hit atau tangkapan. Dorong bola ke atas depan dengan meluruskan siku, pergelangan tangan, dan melentingkan lutut secara bersamaan. Pada fase ketiga, Gerak Lanjutan: bola melambung mulus dengan parabola ideal menuju zona serangan rekan setim, kedua lengan ikut lurus ke arah jalannya umpan, dan pengumpan bersiap melindungi pertahanan!',
    'servis-bawah':
      'Mari kita simak penjelasan lengkap teknik Servis Bawah dari belakang garis akhir lapangan, Sobat MPI di manapun Anda berada! Servis bawah adalah pukulan pembuka permainan yang akurat dan konsisten untuk siswa kelas 8. Pada fase pertama, Sikap Persiapan: berdirilah di luar garis akhir tanpa menginjak garis lapangan; letakkan kaki kiri di depan dan kaki kanan di belakang untuk pemain bertangan kanan, tekuk lutut ringan, badan agak condong ke depan, serta pegang bola dengan tangan kiri setinggi pinggang. Pada fase kedua, Pelaksanaan dan Perkenaan: ayunkan lengan kanan yang lurus dan kencang dari bawah ke belakang, lepaskan atau lambungkan bola tipis sekitar 15 sentimeter di depan badan, lalu ayunkan lengan kanan ke depan mengenai bagian tengah-bawah bola dengan pangkal telapak tangan atau kepalan tangan yang rapat dan kokoh agar bola mendapat dorongan ke atas depan melewati net. Pada fase ketiga, Gerak Lanjutan: ikuti gerakan ayunan lengan lurus mengarah ke bidang lapangan lawan, pindahkan berat badan dari kaki belakang ke kaki depan, lalu segera melangkah masuk menempati zona pertahanan kanan belakang!',
    'servis-atas':
      'Inilah penjelasan mendetail teknik Servis Atas untuk menghasilkan laju bola cepat dan menekan pertahanan lawan, Sobat MPI di manapun Anda berada! Pada fase pertama, Sikap Persiapan dan Lambungan: berdiri rileks di belakang garis akhir dengan kaki kiri di depan, pegang bola di depan dada, lalu tangan kiri melambungkan bola lurus vertikal sekitar 60 sentimeter di atas depan bahu pemukul, jangan terlalu jauh ke belakang. Bersamaan dengan itu, tarik siku kanan tinggi ke belakang bahu dengan dada sedikit membusung. Pada fase kedua, Pelaksanaan dan Pukulan: lentingkan pinggang dan bahu ke depan, ayunkan lengan kanan lurus ke titik jangkauan tertinggi, lalu pukul bagian tengah-belakang bola dengan telapak tangan terbuka dan lecutan cepat pada pergelangan tangan agar bola berputar ke depan atau topspin sehingga menukik tajam melewati pita net. Pada fase ketiga, Gerak Lanjutan: lengan pemukul turun menyilang ke samping kiri tubuh mengikuti momentum alami, sementara kaki kanan melangkah masuk ke lapangan untuk langsung bersiap bertahan!',
    smash:
      'Luar biasa, Sobat MPI di manapun Anda berada! Mari kita pelajari rangkaian lengkap kombinasi serangan Smash dua orang antara pengumpan dan penyerang! Smash adalah teknik pukulan keras menukik untuk mencetak poin. Pada fase pertama, Umpan Tosser dan Langkah Awalan: pengumpan melambungkan bola umpan tinggi melengkung dekat net, sementara penyerang di belakang garis serang melakukan langkah awalan eksplosif dua hingga tiga langkah panjang terakhir, lalu menekuk kedua lutut dan mengayunkan kedua lengan jauh ke belakang sebagai ancang-ancang tolakan dua kaki. Pada fase kedua, Melayang dan Pukulan: kedua kaki menolak kuat secara vertikal ke atas; di udara badan melenting ke belakang, lengan kanan ditarik di belakang kepala lalu memukul bola pada titik jangkauan tertinggi tepat di depan atas kepala menggunakan telapak tangan terbuka dengan lecutan pergelangan ke bawah agar bola menukik tajam melewati net. Pada fase ketiga, Pendaratan Aman: mendaratlah menggunakan kedua ujung telapak kaki secara bersamaan sambil mengeperkan atau menekuk kedua lutut secara lentur guna meredam benturan sendi tanpa menyentuh pita net maupun melintasi garis tengah!',
    block:
      'Sobat MPI di manapun Anda berada, mari kita bedah teknik pertahanan lini depan yaitu Bendungan Ganda atau Block dua orang di atas net! Teknik ini bertujuan menutup sudut serangan smash lawan. Pada fase pertama, Persiapan dan Koordinasi Dua Blocker: kedua pemain berdiri sekitar 50 sentimeter di depan net, bergerak geser menyamping agar bahu merapat sejajar tanpa celah di tengah, lutut ditekuk siap melompat, dan kedua telapak tangan bersiap di depan dada menghadap net sambil membaca arah bola pengumpan lawan. Pada fase kedua, Lompatan dan Penetrasi Empat Tangan: kedua blocker melompat lurus vertikal secara serempak sesaat setelah spiker lawan melompat. Julurkan keempat lengan lurus ke atas rapat berdampingan melewati pita atas net dengan jari-jari dibuka lebar dan tegang serta pergelangan tangan sedikit condong ke area lawan agar bola langsung memantul turun ke sisi lawan. Ingat, dalam aturan resmi, sentuhan block tidak dihitung sebagai jatah tiga sentuhan tim. Pada fase ketiga, Pendaratan dan Transisi: tarik kembali tangan ke arah dada sebelum tubuh turun agar tidak menyentuh net, lalu mendarat dengan dua kaki mengeper seimbang siap bertransisi ke serangan balik!',
  } as Record<TechniqueId, string>,
};

export function buildQuizVoiceScript(
  questionNumber: number,
  total: number,
  q: QuizQuestion,
  showExplanation: boolean
): string {
  const letters = ['A', 'B', 'C', 'D'];
  const optionsText = q.options
    .map((opt, idx) => `Pilihan ${letters[idx]}: ${opt}.`)
    .join(' ');
  const base = `Sobat MPI di manapun Anda berada, mari simak soal evaluasi nomor ${questionNumber} dari ${total}, topik ${q.topic}. Pertanyaannya: ${q.question} ${optionsText}`;
  if (showExplanation) {
    return `${base} Pembahasannya adalah: ${q.explanation}`;
  }
  return `${base} Pilih jawaban yang paling tepat ya!`;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    topic: 'Peraturan, Lapangan & Net',
    question:
      'Berapakah ukuran panjang dan lebar lapangan bola voli standar serta tinggi net resmi untuk kategori putra dan putri?',
    options: [
      'Lapangan 16 × 8 meter, tinggi net putra 2,40 m dan putri 2,20 m',
      'Lapangan 18 × 9 meter, tinggi net putra 2,43 m dan putri 2,24 m',
      'Lapangan 20 × 10 meter, tinggi net putra 2,50 m dan putri 2,30 m',
      'Lapangan 18 × 9 meter, tinggi net putra 2,35 m dan putri 2,15 m',
    ],
    correctIndex: 1,
    explanation:
      'Lapangan bola voli standar FIVB/PBVSI berukuran 18 × 9 meter dengan tinggi net resmi 2,43 meter untuk putra dan 2,24 meter untuk putri.',
  },
  {
    id: 2,
    topic: 'Rotasi & Posisi Server',
    question:
      'Ketika sebuah tim merebut hak servis dari lawan, ke arah manakah posisi pemain bergeser dan pemain dari zona berapakah yang bertugas melakukan servis?',
    options: [
      'Berlawanan arah jarum jam, servis dilakukan pemain di posisi 4',
      'Searah jarum jam, servis dilakukan pemain yang menempati posisi 1',
      'Hanya bertukar baris depan dan belakang, servis dari posisi 3',
      'Bebas berpindah tempat, servis dilakukan pemain di posisi 6',
    ],
    correctIndex: 1,
    explanation:
      'Rotasi pemain bola voli dilakukan searah jarum jam, sehingga pemain posisi 2 bergeser ke posisi 1 (kanan belakang) untuk melakukan servis dari belakang garis akhir.',
  },
  {
    id: 3,
    topic: 'Passing Bawah',
    question:
      'Bagian lengan yang paling tepat digunakan sebagai titik perkenaan bola saat melakukan passing bawah agar pantulan stabil menuju rekan pengumpan adalah...',
    options: [
      'Kepalan jari-jari tangan yang ditekuk',
      'Telapak tangan bagian dalam yang terbuka',
      'Bagian datar lengan bawah di atas pergelangan tangan dengan siku terkunci lurus',
      'Siku bagian dalam yang ditekuk 90 derajat',
    ],
    correctIndex: 2,
    explanation:
      'Perkenaan pada bidang datar lengan bawah (5–10 cm di atas pergelangan tangan) dengan siku lurus terkunci menghasilkan pantulan stabil menuju rekan pengumpan.',
  },
  {
    id: 4,
    topic: 'Passing Atas & Smash',
    question:
      'Setelah melompat melakukan smash dari umpan passing atas, bagaimanakah sikap kaki yang benar saat mendarat agar terhindar dari cedera?',
    options: [
      'Mendarat menggunakan satu kaki terkuat secara kaku',
      'Mendarat dengan tumit terlebih dahulu sambil meluruskan lutut',
      'Mendarat menggunakan kedua ujung kaki bersamaan sambil mengeperkan lutut',
      'Melompat maju melewati garis tengah di bawah net',
    ],
    correctIndex: 2,
    explanation:
      'Mendarat dengan kedua ujung kaki secara bersamaan sambil mengeperkan (menekuk) lutut meredam benturan sendi lutut dan pergelangan kaki dengan aman.',
  },
  {
    id: 5,
    topic: 'Bendungan (Block) 2 Orang',
    question:
      'Mengapa dua pemain blocker harus merapatkan jarak antartangan saat melakukan bendungan ganda (2 orang) di atas net, dan bagaimana status sentuhannya?',
    options: [
      'Agar bola tidak lolos di celah tengah, dan sentuhan block tidak dihitung dalam batas 3 kali sentuhan tim',
      'Agar tangan menyentuh pita atas net, dan langsung dihitung sebagai sentuhan pertama tim',
      'Untuk memperlambat lompatan, dan dihitung 2 kali sentuhan dari jatah 3 sentuhan tim',
      'Agar bola keluar lapangan, dan pemain baris belakang wajib ikut melompat di depan net',
    ],
    correctIndex: 0,
    explanation:
      'Bendungan ganda merapatkan 4 tangan di atas net untuk menutup ruang smash lawan, dan sesuai aturan resmi sentuhan block tidak mengurangi jatah 3 kali sentuhan tim.',
  },
];
