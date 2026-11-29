export type SectionId = 'beranda' | 'tujuan' | 'materi' | 'animasi3d' | 'evaluasi';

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
      'Mengukur ketuntasan pemahaman konsep dan teknik dasar permainan bola voli melalui kuis interaktif serta menerapkannya dengan sikap sportif.',
    indicators: [
      'Mencapai ketuntasan minimal 75% pada kuis evaluasi materi bola voli Kelas VIII.',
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
    image: '/src/assets/images/tech_passing_bawah_1795919527132.jpg',
    imageAlt: 'Ilustrasi teknik dasar passing bawah bola voli',
    summary:
      'Teknik menerima servis dan menahan serangan smash lawan menggunakan kedua lengan bawah yang dirapatkan lurus.',
    purpose: 'Menstabilkan bola pertama dan mengarahkannya tepat kepada pengumpan (tosser).',
    phases: [
      {
        name: '1. Sikap Persiapan',
        timeRange: [0, 0.35],
        summary: 'Berdiri selebar bahu, kedua lutut ditekuk (kuda-kuda rendah), badan condong ke depan, pandangan fokus pada arah datangnya bola.',
        keyCue: 'Lutut ditekuk 45°, tumit sedikit terangkat agar siap bergerak.',
      },
      {
        name: '2. Pelaksanaan & Perkenaan',
        timeRange: [0.35, 0.68],
        summary: 'Rapatkan dan luruskan kedua lengan di depan badan, ibu jari sejajar. Ayunkan lengan dari bahu dan kenakan bola pada bagian datar lengan bawah di atas pergelangan tangan.',
        keyCue: 'Siku terkunci lurus, dorongan berasal dari ekstensi lutut & bahu.',
      },
      {
        name: '3. Gerak Lanjutan',
        timeRange: [0.68, 1],
        summary: 'Lengan mengikuti arah pantulan bola tidak lebih tinggi dari bahu, tungkai diluruskan perlahan, lalu kembali ke posisi siap.',
        keyCue: 'Ayunan lengan berhenti setinggi bahu agar bola tidak melambung ke belakang.',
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
        xPercent: 63,
        yPercent: 29,
        label: 'Titik Perkenaan Bola',
        detail: 'Bola mengenai bidang datar lengan bawah (di atas pergelangan tangan), bukan kepalan jari.',
      },
      {
        id: 'pb-2',
        xPercent: 56,
        yPercent: 36,
        label: 'Lengan Lurus Terkunci',
        detail: 'Kedua siku lurus dan rapat sehingga membentuk papan pantul yang stabil.',
      },
      {
        id: 'pb-3',
        xPercent: 34,
        yPercent: 69,
        label: 'Kuda-Kuda Lutut Ditekuk',
        detail: 'Tekukan lutut memberi tenaga dorong ke atas depan sekaligus menjaga keseimbangan.',
      },
    ],
  },
  {
    id: 'passing-atas',
    title: 'Passing Atas',
    shortTitle: 'Passing Atas',
    category: 'Bertahan & Umpan',
    difficulty: 'Dasar',
    image: '/src/assets/images/tech_passing_atas_1795919527155.jpg',
    imageAlt: 'Ilustrasi teknik dasar passing atas bola voli',
    summary:
      'Teknik mengumpan bola melambung di atas kepala menggunakan ruas-ruas jari kedua tangan yang terbuka membentuk mangkuk.',
    purpose: 'Memberikan umpan akurat dan halus kepada spiker untuk melakukan smash.',
    phases: [
      {
        name: '1. Sikap Persiapan',
        timeRange: [0, 0.35],
        summary: 'Posisikan tubuh tepat di bawah lintasan bola, lutut sedikit ditekuk, kedua tangan diangkat di atas dahi dengan siku membuka ke samping.',
        keyCue: 'Ibu jari dan telunjuk membentuk segitiga terbuka di atas dahi.',
      },
      {
        name: '2. Pelaksanaan & Perkenaan',
        timeRange: [0.35, 0.68],
        summary: 'Terima bola dengan seluruh ruas jari yang lentur (bukan telapak tangan), lalu dorong ke atas depan dengan meluruskan siku serta lutut secara serempak.',
        keyCue: 'Pantulan singkat & elastis oleh ujung jari, bukan ditangkap/didorong lama.',
      },
      {
        name: '3. Gerak Lanjutan',
        timeRange: [0.68, 1],
        summary: 'Kedua lengan dan jari terentang mengarah ke sasaran umpan, tumit sedikit terangkat, lalu segera bersiap mengawal serangan.',
        keyCue: 'Pertahankan pandangan pada arah umpan hingga bola diterima spiker.',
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
        xPercent: 52,
        yPercent: 18,
        label: 'Jari Membentuk Mangkuk',
        detail: 'Jari-jari terbuka lentur menerima bagian bawah-belakang bola tepat di atas dahi.',
      },
      {
        id: 'pa-2',
        xPercent: 60,
        yPercent: 34,
        label: 'Siku Membuka Seimbang',
        detail: 'Siku sedikit mengarah ke luar dan depan untuk menghasilkan dorongan presisi.',
      },
      {
        id: 'pa-3',
        xPercent: 49,
        yPercent: 74,
        label: 'Keseimbangan Kaki',
        detail: 'Kaki dibuka selebar bahu dengan lutut memegas mengikuti irama dorongan tangan.',
      },
    ],
  },
  {
    id: 'servis-bawah',
    title: 'Servis Bawah',
    shortTitle: 'Servis Bawah',
    category: 'Pembuka Serangan',
    difficulty: 'Dasar',
    image: '/src/assets/images/tech_servis_atas_1795919528285.jpg',
    imageAlt: 'Ilustrasi posisi persiapan servis permainan bola voli',
    summary:
      'Pukulan pembuka permainan dari belakang garis akhir dengan mengayunkan lengan dari bawah ke atas depan untuk pemula dan akurasi.',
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
        xPercent: 45,
        yPercent: 28,
        label: 'Fokus Area Sasaran',
        detail: 'Arahkan pandangan ke zona kosong di lapangan lawan sebelum melepas lambungan.',
      },
      {
        id: 'sb-2',
        xPercent: 60,
        yPercent: 54,
        label: 'Posisi Siap Melangkah',
        detail: 'Kaki berlawanan dengan tangan pemukul berada di depan untuk menjaga stabilitas.',
      },
    ],
  },
  {
    id: 'servis-atas',
    title: 'Servis Atas',
    shortTitle: 'Servis Atas',
    category: 'Pembuka Serangan',
    difficulty: 'Menengah',
    image: '/src/assets/images/tech_servis_atas_1795919528285.jpg',
    imageAlt: 'Ilustrasi teknik servis atas bola voli',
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
        xPercent: 40,
        yPercent: 20,
        label: 'Lambungan Bola Ideal',
        detail: 'Bola dilambungkan ±60 cm di atas depan bahu tangan pemukul.',
      },
      {
        id: 'sa-2',
        xPercent: 66,
        yPercent: 24,
        label: 'Tarikan Lengan Pemukul',
        detail: 'Siku ditarik tinggi ke belakang telinga sebelum lecutan cepat ke depan.',
      },
      {
        id: 'sa-3',
        xPercent: 59,
        yPercent: 80,
        label: 'Posisi Kaki di Belakang Garis',
        detail: 'Kedua kaki bebas garis akhir hingga momen kontak bola terjadi.',
      },
    ],
  },
  {
    id: 'smash',
    title: 'Smash (Spike)',
    shortTitle: 'Smash',
    category: 'Serangan & Net',
    difficulty: 'Lanjutan',
    image: '/src/assets/images/tech_smash_spike_1795919528651.jpg',
    imageAlt: 'Ilustrasi teknik smash atau spike bola voli di atas net',
    summary:
      'Serangan utama dengan awalan langkah, tolakan lompat vertikal setinggi mungkin, dan pukulan keras menukik melewati atas net.',
    purpose: 'Menghasilkan poin langsung dengan menjatuhkan bola secara cepat di bidang permainan lawan.',
    phases: [
      {
        name: '1. Awalan & Tolakan',
        timeRange: [0, 0.38],
        summary: 'Lakukan 2–3 langkah awalan mempercepat gerak mendekati net, ayunkan kedua lengan ke belakang, lalu hentakkan kedua kaki bersama-sama melompat vertikal.',
        keyCue: 'Langkah terakhir lebar dan mengunci tumit untuk mengubah laju horizontal menjadi lompatan vertikal.',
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
        summary: 'Mendarat dengan kedua ujung kaki secara bersamaan sambil mengeperkan lutut (flexi) untuk meredam benturan sendi dan tidak menyentuh net.',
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
        xPercent: 69,
        yPercent: 18,
        label: 'Titik Pukul Tertinggi',
        detail: 'Telapak tangan terbuka memukul bagian atas-belakang bola agar menukik tajam.',
      },
      {
        id: 'sm-2',
        xPercent: 39,
        yPercent: 34,
        label: 'Lengan Keseimbangan',
        detail: 'Lengan kiri mengimbangi putaran bahu dan turun saat lengan kanan memukul.',
      },
      {
        id: 'sm-3',
        xPercent: 36,
        yPercent: 66,
        label: 'Posisi Kaki di Udara',
        detail: 'Lutut sedikit ditekuk di udara untuk memberi daya ledak busur punggung.',
      },
    ],
  },
  {
    id: 'block',
    title: 'Bendungan (Block)',
    shortTitle: 'Bendungan',
    category: 'Serangan & Net',
    difficulty: 'Lanjutan',
    image: '/src/assets/images/tech_block_net_1795919528439.jpg',
    imageAlt: 'Ilustrasi teknik bendungan atau block di depan net bola voli',
    summary:
      'Upaya pertahanan lini depan dengan melompat di dekat net dan menjulurkan kedua lengan lurus ke atas guna menahan atau memantulkan smash lawan.',
    purpose: 'Menghentikan serangan smash lawan langsung di atas net atau mempersempit ruang tembaknya.',
    phases: [
      {
        name: '1. Persiapan & Baca Arah',
        timeRange: [0, 0.35],
        summary: 'Berdiri ±50 cm di depan net, kaki selebar bahu, lutut ditekuk siap melompat, kedua tangan di depan dada sambil membaca gerakan spiker lawan.',
        keyCue: 'Ikuti pergerakan bola dari tosser lawan sebelum melakukan langkah geser.',
      },
      {
        name: '2. Lompatan & Penetrasi',
        timeRange: [0.35, 0.72],
        summary: 'Melompat vertikal tepat setelah spiker lawan melompat. Julurkan kedua lengan lurus ke atas melewati bidang net dengan jari terbuka kaku dan pergelangan mengarah ke bawah.',
        keyCue: 'Rapatkan jarak kedua lengan agar bola tidak lolos di sela tangan.',
      },
      {
        name: '3. Pendaratan & Transisi',
        timeRange: [0.72, 1],
        summary: 'Tarik tangan ke belakang sebelum turun agar tidak menyentuh pita net, mendarat dengan dua kaki mengeper, lalu berbalik siap menyerang.',
        keyCue: 'Hindari menyentuh net atau melewati garis tengah di bawah net.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Jari-jari terlalu lemas sehingga bola smash menembus tangan.',
        correction: 'Tegangkan jari-jari terbuka dan condongkan pergelangan sedikit ke bidang lawan.',
      },
      {
        mistake: 'Menjulurkan tangan menyentuh pita atas net saat turun.',
        correction: 'Lompat vertikal dan tarik kembali lengan ke dada ketika tubuh mulai turun.',
      },
    ],
    hotspots: [
      {
        id: 'bl-1',
        xPercent: 60,
        yPercent: 18,
        label: 'Dinding Tangan Kuat',
        detail: 'Kedua tangan rapat sejajar dengan jari tegang menembus ruang di atas net.',
      },
      {
        id: 'bl-2',
        xPercent: 45,
        yPercent: 44,
        label: 'Posisi Tubuh Tegak',
        detail: 'Badan tegak lurus tidak menabrak pita net maupun garis tengah.',
      },
      {
        id: 'bl-3',
        xPercent: 35,
        yPercent: 72,
        label: 'Lompatan Vertikal Murni',
        detail: 'Tolakan dua kaki lurus ke atas agar pendaratan tetap di sisi lapangan sendiri.',
      },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    topic: 'Peraturan & Lapangan',
    question: 'Berapakah ukuran panjang dan lebar lapangan bola voli standar internasional (FIVB/PBVSI)?',
    options: [
      '16 meter × 8 meter',
      '18 meter × 9 meter',
      '20 meter × 10 meter',
      '24 meter × 12 meter',
    ],
    correctIndex: 1,
    explanation: 'Lapangan bola voli resmi berukuran panjang 18 meter dan lebar 9 meter, yang dibagi menjadi dua petak masing-masing berukuran 9 × 9 meter.',
  },
  {
    id: 2,
    topic: 'Peraturan & Net',
    question: 'Tinggi net resmi permainan bola voli untuk kategori putra dan putri secara berturut-turut adalah...',
    options: [
      '2,43 meter dan 2,24 meter',
      '2,50 meter dan 2,30 meter',
      '2,40 meter dan 2,20 meter',
      '2,35 meter dan 2,15 meter',
    ],
    correctIndex: 0,
    explanation: 'Berdasarkan peraturan resmi FIVB, tinggi net untuk putra adalah 2,43 meter dan untuk putri adalah 2,24 meter.',
  },
  {
    id: 3,
    topic: 'Rotasi & Posisi',
    question: 'Pada permainan bola voli, arah pergeseran (rotasi) posisi pemain ketika tim memperoleh hak servis adalah...',
    options: [
      'Berlawanan arah jarum jam',
      'Searah jarum jam',
      'Hanya bertukar antara baris depan dan belakang',
      'Bebas sesuai keinginan kapten tim',
    ],
    correctIndex: 1,
    explanation: 'Ketika sebuah tim merebut hak servis dari lawan, seluruh pemain bergeser satu posisi searah jarum jam (posisi 2 ke posisi 1 untuk melakukan servis).',
  },
  {
    id: 4,
    topic: 'Passing Bawah',
    question: 'Bagian lengan yang paling tepat digunakan sebagai titik perkenaan bola saat melakukan passing bawah adalah...',
    options: [
      'Kepalan jari tangan',
      'Telapak tangan bagian dalam',
      'Bagian datar lengan bawah di atas pergelangan tangan',
      'Siku bagian dalam',
    ],
    correctIndex: 2,
    explanation: 'Perkenaan bola pada bagian datar lengan bawah (5–10 cm di atas pergelangan tangan) dengan siku terkunci menghasilkan pantulan yang paling stabil dan terkontrol.',
  },
  {
    id: 5,
    topic: 'Passing Atas',
    question: 'Bagaimana posisi jari-jari tangan yang benar saat menerima dan mendorong bola pada teknik passing atas?',
    options: [
      'Dirapatkan lurus menghadap ke bawah',
      'Dikepal kuat seperti meninju bola',
      'Dibuka lebar membentuk mangkuk di atas dahi dengan ibu jari dan telunjuk membentuk segitiga',
      'Digerakkan dengan telapak tangan kaku',
    ],
    correctIndex: 2,
    explanation: 'Jari-jari dibuka lentur membentuk cekungan/mangkuk di atas dahi sehingga seluruh ruas jari dapat mendorong bola secara halus dan akurat.',
  },
  {
    id: 6,
    topic: 'Servis',
    question: 'Pemain yang bertugas melakukan pukulan servis pertama kali berada pada posisi zona nomor...',
    options: ['Posisi 1 (kanan belakang)', 'Posisi 3 (tengah depan)', 'Posisi 4 (kiri depan)', 'Posisi 6 (tengah belakang)'],
    correctIndex: 0,
    explanation: 'Servis selalu dilakukan oleh pemain yang menempati posisi 1 (zona kanan belakang) dari belakang garis akhir lapangan.',
  },
  {
    id: 7,
    topic: 'Servis Atas',
    question: 'Tujuan utama melakukan lecutan pergelangan tangan saat memukul bola pada servis atas adalah...',
    options: [
      'Agar bola melambung sangat tinggi keluar lapangan',
      'Memberikan putaran depan (top-spin) sehingga bola menukik tajam di area lawan',
      'Memperlambat laju bola agar mudah ditangkap lawan',
      'Mengurangi risiko bola mengenai jari',
    ],
    correctIndex: 1,
    explanation: 'Lecutan pergelangan tangan menghasilkan efek top-spin yang membuat bola turun menukik dengan cepat setelah melewati net.',
  },
  {
    id: 8,
    topic: 'Smash & Pendaratan',
    question: 'Sikap kaki yang benar saat mendarat setelah melakukan lompatan smash agar terhindar dari cedera adalah...',
    options: [
      'Mendarat dengan satu kaki terkuat secara lurus kaku',
      'Mendarat dengan tumit terlebih dahulu dengan lutut terkunci',
      'Mendarat menggunakan kedua ujung kaki bersamaan sambil mengeperkan lutut',
      'Melompat ke depan melewati garis tengah net',
    ],
    correctIndex: 2,
    explanation: 'Mendarat menggunakan kedua ujung kaki bersamaan dengan lutut mengeper (flexi) berfungsi meredam beban tumbukan pada sendi lutut dan pergelangan kaki.',
  },
  {
    id: 9,
    topic: 'Bendungan (Block)',
    question: 'Dalam aturan sentuhan tim bola voli, apakah sentuhan pemain saat melakukan block dihitung sebagai sentuhan pertama dari jatah 3 kali sentuhan tim?',
    options: [
      'Ya, selalu dihitung sebagai sentuhan pertama',
      'Tidak, sentuhan block tidak dihitung sehingga tim masih memiliki 3 kali sentuhan',
      'Hanya dihitung jika bola keluar lapangan',
      'Dihitung 2 kali sentuhan sekaligus',
    ],
    correctIndex: 1,
    explanation: 'Sesuai aturan resmi bola voli, sentuhan saat melakukan bendungan (block) tidak dihitung dalam batas 3 kali sentuhan tim.',
  },
  {
    id: 10,
    topic: 'Garis Serang',
    question: 'Berapa jarak garis serang (attack line) dari garis tengah net pada masing-masing sisi lapangan bola voli?',
    options: ['2 meter', '3 meter', '4 meter', '4,5 meter'],
    correctIndex: 1,
    explanation: 'Garis serang berjarak 3 meter dari garis tengah, membagi setiap sisi lapangan menjadi zona depan (3 m) dan zona belakang (6 m).',
  },
];
