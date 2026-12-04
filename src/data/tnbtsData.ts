import type {
  DestinationInfo,
  Locale,
  OfficialAnnouncement,
  PlanCategoryItem,
} from '../types/tnbts';

export const DESTINATIONS: DestinationInfo[] = [
  {
    id: 'bromo',
    name: {
      id: 'Gunung Bromo',
      en: 'Mount Bromo',
    },
    shortName: {
      id: 'Gunung Bromo',
      en: 'Mount Bromo',
    },
    tagline: {
      id: 'Kaldera vulkanik aktif, Lautan Pasir, dan fajar di punggungan Penanjakan.',
      en: 'Active volcanic caldera, Sea of Sand, and sunrise across Penanjakan ridge.',
    },
    summary: {
      id: 'Akses harian melintasi kawasan Penanjakan, Bukit Kingkong, Lautan Pasir, hingga bibir Kawah Bromo melalui empat pintu masuk resmi.',
      en: 'Day-visit access across Penanjakan, Kingkong Hill, the Sea of Sand, and Bromo crater rim through four official gates.',
    },
    gates: ['Cemoro Lawang', 'Wonokitri', 'Coban Trisula', 'Senduro'],
    stayRange: {
      id: 'Kunjungan harian',
      en: 'Day visit',
    },
    requirements: {
      id: [
        'KTP atau paspor asli ketua rombongan',
        'Registrasi kendaraan saat pemesanan izin masuk',
        'Izin terpisah untuk penggunaan drone dan sesi komersial',
        'Dilarang menyalakan petasan, flare, atau suar asap',
      ],
      en: [
        'Original National ID or passport of the group leader',
        'Vehicle registration during permit reservation',
        'Separate permit required for drones and commercial shoots',
        'Fireworks, smoke flares, and open flames are strictly prohibited',
      ],
    },
    image: '/images/dest-bromo.jpg',
    imageAlt: {
      id: 'Kaldera Lautan Pasir Bromo, Pura Luhur Poten, dan lereng Gunung Batok diselimuti kabut fajar',
      en: 'Bromo Sea of Sand caldera, Pura Luhur Poten, and Mount Batok ridges in morning mist',
    },
    coordinates: { lat: -7.9425, lng: 112.953 },
  },
  {
    id: 'ranu-regulo',
    name: {
      id: 'Ranu Regulo',
      en: 'Ranu Regulo',
    },
    shortName: {
      id: 'Ranu Regulo',
      en: 'Ranu Regulo',
    },
    tagline: {
      id: 'Telaga pegunungan tenang yang dikelilingi kabut pagi dan hutan cemara.',
      en: 'A tranquil highland lake framed by morning mist and montane forest.',
    },
    summary: {
      id: 'Kawasan danau dan perkemahan di dataran tinggi Ranu Pani untuk kunjungan harian maupun menginap dalam batas zona yang ditetapkan.',
      en: 'Highland lakeside sanctuary at Ranu Pani open for day visits and regulated camping within marked zones.',
    },
    gates: ['Pos Ranu Pani'],
    stayRange: {
      id: 'Kunjungan hingga 3 malam',
      en: 'Stays up to 3 nights',
    },
    requirements: {
      id: [
        'KTP atau paspor asli ketua rombongan',
        'Pendirian tenda hanya pada zona berkemah yang ditetapkan',
        'Dilarang mandi, mencuci, atau memancing di danau',
        'Seluruh sampah anorganik wajib dibawa kembali keluar kawasan',
      ],
      en: [
        'Original National ID or passport of the group leader',
        'Camping permitted only within marked lakeside zones',
        'Swimming, washing, and fishing in the lake are prohibited',
        'All inorganic waste must be carried back out of the park',
      ],
    },
    image: '/images/dest-ranu-regulo.jpg',
    imageAlt: {
      id: 'Danau Ranu Regulo berair tenang memantulkan hutan pegunungan berkabut di pagi hari',
      en: 'Still waters of Lake Ranu Regulo reflecting misty montane forest at dawn',
    },
    coordinates: { lat: -8.013, lng: 112.923 },
  },
  {
    id: 'semeru',
    name: {
      id: 'Gunung Semeru',
      en: 'Mount Semeru',
    },
    shortName: {
      id: 'Gunung Semeru',
      en: 'Mount Semeru',
    },
    tagline: {
      id: 'Puncak tertinggi di Pulau Jawa dengan padang sabana dan danau glasial.',
      en: 'Java’s highest volcanic peak rising above alpine savannas and glacial lakes.',
    },
    summary: {
      id: 'Jalur pendakian melalui Pos Ranu Pani dan lembah Ranu Kumbolo dengan pemeriksaan kelengkapan serta pendampingan resmi kawasan.',
      en: 'Alpine trail via Ranu Pani Post and Ranu Kumbolo valley with mandatory gear checks and safety supervision.',
    },
    gates: ['Pos Ranu Pani'],
    stayRange: {
      id: 'Pendakian resmi via Ranu Pani',
      en: 'Regulated trek via Ranu Pani',
    },
    requirements: {
      id: [
        'Nomor WhatsApp akun telah terverifikasi',
        'Surat keterangan sehat dari dokter sebelum keberangkatan',
        'Usia peserta minimal 17 tahun atau dengan izin wali',
        'Mengikuti pemeriksaan perlengkapan dan batas aman jalur petugas',
      ],
      en: [
        'Verified WhatsApp contact tied to applicant account',
        'Physician-signed medical fitness certificate prior to departure',
        'Minimum age 17 years or accompanied by guardian consent',
        'Mandatory gear check and adherence to ranger trail boundaries',
      ],
    },
    image: '/images/dest-semeru.jpg',
    imageAlt: {
      id: 'Puncak Gunung Semeru menjulang di balik padang rumput Ranu Kumbolo di pagi cerah',
      en: 'Mount Semeru volcanic cone rising above the Ranu Kumbolo highland valley at sunrise',
    },
    coordinates: { lat: -8.1078, lng: 112.92 },
  },
];

export const PLAN_VISIT_CATEGORIES: PlanCategoryItem[] = [
  {
    id: 'how-to-get-there',
    title: {
      id: 'Cara Menuju Kawasan',
      en: 'How to Get There',
    },
    shortLine: {
      id: 'Akses melalui pintu masuk Probolinggo, Pasuruan, Malang, dan Lumajang.',
      en: 'Access via official park gates in Probolinggo, Pasuruan, Malang, and Lumajang.',
    },
    details: {
      id: [
        'Gunung Bromo dapat diakses melalui Cemoro Lawang (Probolinggo), Wonokitri (Pasuruan), Coban Trisula (Malang), serta Senduro (Lumajang).',
        'Danau Ranu Regulo dan jalur Pendakian Semeru diakses melalui Pos Ranu Pani di Kecamatan Senduro, Lumajang.',
        'Pastikan kendaraan dalam kondisi prima untuk tanjakan curam dan jalur berpasir vulkanik.',
      ],
      en: [
        'Mount Bromo is accessible through Cemoro Lawang (Probolinggo), Wonokitri (Pasuruan), Coban Trisula (Malang), and Senduro (Lumajang).',
        'Lake Ranu Regulo and the Semeru trailhead are accessed exclusively through Ranu Pani Post in Lumajang.',
        'Ensure vehicles are suited for steep highland gradients and volcanic sand terrain.',
      ],
    },
  },
  {
    id: 'regulations',
    title: {
      id: 'Ketentuan Pengunjung',
      en: 'Visitor Regulations',
    },
    shortLine: {
      id: 'Prinsip zero waste, larangan api terbuka, dan penghormatan adat Tengger.',
      en: 'Zero-waste pack-out, no open fires, and respect for Tengger sacred sites.',
    },
    details: {
      id: [
        'Setiap pengunjung wajib membawa kembali seluruh sampah keluar kawasan taman nasional.',
        'Dilarang menyalakan flare, petasan, maupun api unggun di luar area yang diizinkan.',
        'Jaga ketenangan dan etika di sekitar Pura Luhur Poten serta lokasi upacara masyarakat Tengger.',
        'Penggunaan drone dan pengambilan gambar komersial memerlukan perizinan khusus.',
      ],
      en: [
        'All visitors must pack out every piece of waste from the national park.',
        'Smoke flares, fireworks, and unpermitted campfires are strictly prohibited.',
        'Maintain respect and quiet around Pura Luhur Poten and Tengger ceremonial sites.',
        'Drone flights and commercial filming require separate official authorization.',
      ],
    },
  },
  {
    id: 'safety',
    title: {
      id: 'Keselamatan & Persiapan',
      en: 'Safety & Preparation',
    },
    shortLine: {
      id: 'Kesiapan cuaca dingin pegunungan, batas aman kawah, dan kelengkapan jalur.',
      en: 'Cold-weather layering, active crater perimeters, and trail readiness.',
    },
    details: {
      id: [
        'Suhu di kaldera dan dataran tinggi dapat turun tajam pada malam hingga fajar; siapkan pakaian hangat berlapis.',
        'Patuhi batas jarak aman di sekitar bibir kawah aktif serta arahan petugas di lapangan.',
        'Pendakian Semeru mewajibkan surat keterangan sehat dokter dan pemeriksaan perlengkapan di Pos Ranu Pani.',
      ],
      en: [
        'Highland temperatures drop sharply overnight and before dawn; bring insulated windproof layers.',
        'Observe official safety perimeters around active volcanic craters and follow ranger instructions.',
        'Semeru treks require a physician-signed medical certificate and gear inspection at Ranu Pani.',
      ],
    },
  },
  {
    id: 'ticketing',
    title: {
      id: 'Informasi Tiket',
      en: 'Ticketing Information',
    },
    shortLine: {
      id: 'Izin masuk diterbitkan secara daring sebelum kedatangan tanpa loket di tempat.',
      en: 'Entry permits are issued online prior to arrival with no on-site ticket booths.',
    },
    details: {
      id: [
        'Seluruh pemesanan tiket masuk kawasan dilakukan secara daring sebelum berangkat.',
        'Satu nomor identitas hanya dapat terdaftar pada satu pemesanan aktif untuk tujuan dan tanggal yang sama.',
        'Tunjukkan kode QR izin masuk bersama KTP atau paspor asli ketua rombongan saat tiba di pintu masuk.',
      ],
      en: [
        'All park entry permits must be reserved online prior to arriving at any gate.',
        'Each ID number may hold only one active reservation for the same zone and date.',
        'Present your digital QR permit along with the group leader’s original ID at gate check-in.',
      ],
    },
  },
];

// Populated from official Balai Besar announcements feed when available.
export const OFFICIAL_ANNOUNCEMENTS: OfficialAnnouncement[] = [];

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(base: Date, days: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

export function formatDateLong(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatDateShort(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatIDR(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}
