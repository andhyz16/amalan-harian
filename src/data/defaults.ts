import { AmalanItem, CategoryId } from '../types';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'sholat_wajib',
    label: 'Sholat Wajib 5 Waktu',
    shortLabel: 'Sholat Wajib',
    description: 'Tiang agama — catat kualitas pelaksanaan setiap waktu',
    accent: '#0F6B51',
  },
  {
    id: 'sholat_sunnah',
    label: 'Sholat Sunnah',
    shortLabel: 'Sunnah',
    description: 'Penyempurna sholat wajib dan pembuka keberkahan',
    accent: '#1E7F74',
  },
  {
    id: 'tilawah',
    label: 'Tilawah Al-Qur’an',
    shortLabel: 'Tilawah',
    description: 'Interaksi harian bersama Al-Qur’an dengan target terukur',
    accent: '#B7882B',
  },
  {
    id: 'dzikir',
    label: 'Dzikir & Doa',
    shortLabel: 'Dzikir',
    description: 'Penjaga hati di pagi, petang, dan sepanjang hari',
    accent: '#2D6A9F',
  },
  {
    id: 'amal',
    label: 'Amal & Akhlak Harian',
    shortLabel: 'Amal Lain',
    description: 'Sedekah, puasa sunnah, dan kebaikan sosial',
    accent: '#7A549E',
  },
];

export const DEFAULT_AMALAN_ITEMS: AmalanItem[] = [
  // Sholat Wajib 5 Waktu (5 x 12 = 60 bobot)
  {
    id: 'sholat-subuh',
    name: 'Sholat Subuh',
    subtitle: '2 rakaat · Awal hari penuh berkah',
    category: 'sholat_wajib',
    type: 'prayer',
    weight: 12,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'sholat-dzuhur',
    name: 'Sholat Dzuhur',
    subtitle: '4 rakaat · Jeda di tengah aktivitas',
    category: 'sholat_wajib',
    type: 'prayer',
    weight: 12,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'sholat-ashar',
    name: 'Sholat Ashar',
    subtitle: '4 rakaat · Sholat wustha yang dijaga',
    category: 'sholat_wajib',
    type: 'prayer',
    weight: 12,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'sholat-maghrib',
    name: 'Sholat Maghrib',
    subtitle: '3 rakaat · Menyambut waktu petang',
    category: 'sholat_wajib',
    type: 'prayer',
    weight: 12,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'sholat-isya',
    name: 'Sholat Isya',
    subtitle: '4 rakaat · Penutup kewajiban harian',
    category: 'sholat_wajib',
    type: 'prayer',
    weight: 12,
    schedule: 'daily',
    active: true,
  },

  // Sholat Sunnah
  {
    id: 'sunnah-qabliyah-subuh',
    name: 'Sunnah Qabliyah Subuh',
    subtitle: '2 rakaat sebelum Subuh — lebih baik dari dunia dan seisinya',
    category: 'sholat_sunnah',
    type: 'boolean',
    weight: 5,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'sunnah-dhuha',
    name: 'Sholat Dhuha',
    subtitle: 'Minimal 2 rakaat di waktu pagi',
    category: 'sholat_sunnah',
    type: 'boolean',
    weight: 5,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'sunnah-rawatib',
    name: 'Sholat Rawatib',
    subtitle: 'Menjaga sunnah muakkad sebelum/sesudah sholat wajib',
    category: 'sholat_sunnah',
    type: 'boolean',
    weight: 5,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'sunnah-tahajud',
    name: 'Qiyamullail / Tahajud & Witir',
    subtitle: 'Sholat malam di sepertiga malam terakhir',
    category: 'sholat_sunnah',
    type: 'boolean',
    weight: 6,
    schedule: 'daily',
    active: true,
  },

  // Tilawah Al-Qur'an
  {
    id: 'tilawah-halaman',
    name: 'Tilawah Al-Qur’an',
    subtitle: 'Target minimal 4 halaman (2 lembar) per hari',
    category: 'tilawah',
    type: 'counter',
    weight: 10,
    target: 4,
    unit: 'halaman',
    step: 1,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'tilawah-almulk',
    name: 'Membaca Surah Al-Mulk',
    subtitle: 'Sebelum tidur di malam hari',
    category: 'tilawah',
    type: 'boolean',
    weight: 4,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'tilawah-alkahfi',
    name: 'Membaca Surah Al-Kahfi',
    subtitle: 'Khusus hari Jumat — cahaya di antara dua Jumat',
    category: 'tilawah',
    type: 'boolean',
    weight: 5,
    schedule: 'jumat',
    active: true,
  },

  // Dzikir & Doa
  {
    id: 'dzikir-pagi',
    name: 'Dzikir Pagi',
    subtitle: 'Setelah Subuh hingga menjelang Dhuha',
    category: 'dzikir',
    type: 'boolean',
    weight: 5,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'dzikir-petang',
    name: 'Dzikir Petang',
    subtitle: 'Setelah Ashar hingga menjelang malam',
    category: 'dzikir',
    type: 'boolean',
    weight: 5,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'dzikir-istighfar',
    name: 'Istighfar & Shalawat',
    subtitle: 'Target harian 100x dzikir ringan di sela aktivitas',
    category: 'dzikir',
    type: 'counter',
    weight: 5,
    target: 100,
    unit: 'kali',
    step: 10,
    schedule: 'daily',
    active: true,
  },

  // Amal & Akhlak
  {
    id: 'amal-sedekah',
    name: 'Sedekah Harian',
    subtitle: 'Berapapun nominalnya, termasuk sedekah subuh',
    category: 'amal',
    type: 'boolean',
    weight: 5,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'amal-birrul-walidain',
    name: 'Mendoakan & Menyapa Orang Tua',
    subtitle: 'Berbakti dan menjaga silaturahmi',
    category: 'amal',
    type: 'boolean',
    weight: 4,
    schedule: 'daily',
    active: true,
  },
  {
    id: 'amal-puasa-sunnah',
    name: 'Puasa Sunnah Senin / Kamis',
    subtitle: 'Amalan sunnah di hari diangkatnya amal',
    category: 'amal',
    type: 'boolean',
    weight: 6,
    schedule: 'senin_kamis',
    active: true,
  },
];

export const DAILY_QUOTES: { text: string; source: string }[] = [
  {
    text: 'Amalan yang paling dicintai oleh Allah adalah amalan yang kontinu (istiqamah), walaupun sedikit.',
    source: 'HR. Bukhari & Muslim',
  },
  {
    text: 'Maka tetaplah engkau (istiqamah) pada jalan yang benar, sebagaimana diperintahkan kepadamu.',
    source: 'QS. Hud: 112',
  },
  {
    text: 'Sesungguhnya bersama kesulitan ada kemudahan. Maka apabila engkau telah selesai dari suatu urusan, tetaplah bekerja keras untuk urusan yang lain.',
    source: 'QS. Al-Insyirah: 6–7',
  },
  {
    text: 'Barang siapa yang menjaga sholatnya, maka sholat itu akan menjadi cahaya, bukti, dan keselamatan baginya pada hari kiamat.',
    source: 'HR. Ahmad',
  },
  {
    text: 'Sebaik-baik kalian adalah orang yang mempelajari Al-Qur’an dan mengajarkannya.',
    source: 'HR. Bukhari',
  },
  {
    text: 'Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.',
    source: 'QS. Ar-Ra’d: 28',
  },
  {
    text: 'Perumpamaan orang yang berdzikir kepada Tuhannya dengan orang yang tidak berdzikir seperti orang yang hidup dan orang yang mati.',
    source: 'HR. Bukhari',
  },
];
