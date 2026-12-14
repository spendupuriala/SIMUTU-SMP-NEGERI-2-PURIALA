import { SiswaNilai, MASTER_MAPEL_LIST } from '../types';

export interface GradeCalculationResult {
  rataTugas: number;
  rataUH: number;
  uts: number;
  uas: number;
  nilaiAkhir: number;
  jumlahTugasKelas: number;
  jumlahUHKelas: number;
}

export interface ClassGroupDivisor {
  activeTugasIndices: number[]; // 0-based indices across T1..T10 + extraTugas
  activeUhIndices: number[]; // 0-based indices across UH1..UH5 + extraUh
  hasDetailedTugas: boolean;
  hasDetailedUH: boolean;
}

const TUGAS_KEYS: (keyof SiswaNilai)[] = [
  'tugas1', 'tugas2', 'tugas3', 'tugas4', 'tugas5',
  'tugas6', 'tugas7', 'tugas8', 'tugas9', 'tugas10'
];

const UH_KEYS: (keyof SiswaNilai)[] = [
  'uh1', 'uh2', 'uh3', 'uh4', 'uh5'
];

function roundToTwoDecimals(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function toNumericScore(value: unknown): number {
  if (value === null || value === undefined || value === '') return 0;
  const parsed = typeof value === 'number' ? value : parseFloat(String(value).replace(',', '.'));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function getTugasArray(record: Partial<SiswaNilai>): number[] {
  const base = TUGAS_KEYS.map((key) => toNumericScore(record[key]));
  const extra = Array.isArray(record.extraTugas) ? record.extraTugas.map(toNumericScore) : [];
  return [...base, ...extra];
}

function getUhArray(record: Partial<SiswaNilai>): number[] {
  const base = UH_KEYS.map((key) => toNumericScore(record[key]));
  const extra = Array.isArray(record.extraUh) ? record.extraUh.map(toNumericScore) : [];
  return [...base, ...extra];
}

function recordHasDetailedTugas(record: Partial<SiswaNilai>): boolean {
  return (
    TUGAS_KEYS.some((key) => record[key] !== undefined) ||
    (Array.isArray(record.extraTugas) && record.extraTugas.length > 0)
  );
}

function recordHasDetailedUH(record: Partial<SiswaNilai>): boolean {
  return (
    UH_KEYS.some((key) => record[key] !== undefined) ||
    (Array.isArray(record.extraUh) && record.extraUh.length > 0)
  );
}

export function getClassMapelKey(kelas?: string, mapel?: string): string {
  return `${String(kelas || '').trim().toLowerCase()}||${String(mapel || '').trim().toLowerCase()}`;
}

/**
 * Menentukan pembagi Tugas & UH berdasarkan siswa dengan jumlah tugas/UH terbanyak
 * di masing-masing kelompok Kelas + Mapel.
 * Nilai 0 TIDAK diabaikan saat menghitung rata-rata masing-masing siswa.
 */
export function buildClassDivisorMap(records: Partial<SiswaNilai>[]): Record<string, ClassGroupDivisor> {
  const map: Record<string, ClassGroupDivisor> = {};

  records.forEach((record) => {
    const key = getClassMapelKey(record.kelas, record.mapel);
    if (!map[key]) {
      map[key] = {
        activeTugasIndices: [],
        activeUhIndices: [],
        hasDetailedTugas: false,
        hasDetailedUH: false
      };
    }

    const entry = map[key];

    if (recordHasDetailedTugas(record)) {
      entry.hasDetailedTugas = true;
      const tugasArr = getTugasArray(record);
      tugasArr.forEach((val, idx) => {
        if (val > 0 && !entry.activeTugasIndices.includes(idx)) {
          entry.activeTugasIndices.push(idx);
        }
      });
    }

    if (recordHasDetailedUH(record)) {
      entry.hasDetailedUH = true;
      const uhArr = getUhArray(record);
      uhArr.forEach((val, idx) => {
        if (val > 0 && !entry.activeUhIndices.includes(idx)) {
          entry.activeUhIndices.push(idx);
        }
      });
    }
  });

  Object.values(map).forEach((entry) => {
    entry.activeTugasIndices.sort((a, b) => a - b);
    entry.activeUhIndices.sort((a, b) => a - b);
  });

  return map;
}

/**
 * Menghitung Rata-rata Tugas, Rata-rata UH, dan Nilai Akhir (NA) sesuai aturan ketat kelas/mapel:
 * - Jumlah Tugas di kelas = jumlah slot tugas yang terisi oleh siapapun di kelas/mapel tsb.
 * - Rata-rata Tugas = Total semua nilai Tugas pada slot kelas (TERMASUK nilai 0) / Jumlah Tugas di kelas.
 * - Jumlah UH di kelas = jumlah slot UH yang terisi oleh siapapun di kelas/mapel tsb.
 * - Rata-rata UH = Total semua nilai UH pada slot kelas (TERMASUK nilai 0) / Jumlah UH di kelas.
 * - NA = (Rata-rata Tugas * 0.2) + (Rata-rata UH * 0.1) + (Nilai UTS * 0.3) + (Nilai UAS * 0.4)
 */
export function calculateGradeBreakdown(
  record: Partial<SiswaNilai>,
  classDivisor?: ClassGroupDivisor
): GradeCalculationResult {
  let rataTugas = 0;
  let jumlahTugasKelas = 0;

  if (classDivisor?.hasDetailedTugas) {
    const tugasArr = getTugasArray(record);
    const activeIndices = classDivisor.activeTugasIndices;
    jumlahTugasKelas = activeIndices.length;
    if (jumlahTugasKelas > 0) {
      const totalTugas = activeIndices.reduce((sum, idx) => sum + (tugasArr[idx] ?? 0), 0);
      rataTugas = roundToTwoDecimals(totalTugas / jumlahTugasKelas);
    }
  } else if (recordHasDetailedTugas(record)) {
    const tugasArr = getTugasArray(record);
    const activeIndices = tugasArr
      .map((val, idx) => (val > 0 ? idx : -1))
      .filter((idx) => idx !== -1);
    jumlahTugasKelas = activeIndices.length;
    if (jumlahTugasKelas > 0) {
      const totalTugas = activeIndices.reduce((sum, idx) => sum + (tugasArr[idx] ?? 0), 0);
      rataTugas = roundToTwoDecimals(totalTugas / jumlahTugasKelas);
    }
  } else {
    const fallbackTugas = toNumericScore(record.tugas);
    rataTugas = roundToTwoDecimals(fallbackTugas);
    jumlahTugasKelas = fallbackTugas > 0 ? 1 : 0;
  }

  let rataUH = 0;
  let jumlahUHKelas = 0;

  if (classDivisor?.hasDetailedUH) {
    const uhArr = getUhArray(record);
    const activeIndices = classDivisor.activeUhIndices;
    jumlahUHKelas = activeIndices.length;
    if (jumlahUHKelas > 0) {
      const totalUH = activeIndices.reduce((sum, idx) => sum + (uhArr[idx] ?? 0), 0);
      rataUH = roundToTwoDecimals(totalUH / jumlahUHKelas);
    }
  } else if (recordHasDetailedUH(record)) {
    const uhArr = getUhArray(record);
    const activeIndices = uhArr
      .map((val, idx) => (val > 0 ? idx : -1))
      .filter((idx) => idx !== -1);
    jumlahUHKelas = activeIndices.length;
    if (jumlahUHKelas > 0) {
      const totalUH = activeIndices.reduce((sum, idx) => sum + (uhArr[idx] ?? 0), 0);
      rataUH = roundToTwoDecimals(totalUH / jumlahUHKelas);
    }
  } else {
    const fallbackUH = toNumericScore(record.uh);
    rataUH = roundToTwoDecimals(fallbackUH);
    jumlahUHKelas = fallbackUH > 0 ? 1 : 0;
  }

  const uts = roundToTwoDecimals(toNumericScore(record.uts));
  const uas = roundToTwoDecimals(toNumericScore(record.uas));

  const rawNA = (rataTugas * 0.2) + (rataUH * 0.1) + (uts * 0.3) + (uas * 0.4);

  return {
    rataTugas,
    rataUH,
    uts,
    uas,
    nilaiAkhir: roundToTwoDecimals(rawNA),
    jumlahTugasKelas,
    jumlahUHKelas
  };
}

export function recalculateSiswaNilai(
  record: SiswaNilai,
  classDivisor?: ClassGroupDivisor
): SiswaNilai {
  const breakdown = calculateGradeBreakdown(record, classDivisor);
  return {
    ...record,
    tugas: breakdown.rataTugas,
    uh: breakdown.rataUH,
    uts: breakdown.uts,
    uas: breakdown.uas,
    akhir: breakdown.nilaiAkhir
  };
}

export function recalculateSiswaNilaiList(records: SiswaNilai[]): SiswaNilai[] {
  const divisorMap = buildClassDivisorMap(records);
  return records.map((record) => {
    const key = getClassMapelKey(record.kelas, record.mapel);
    return recalculateSiswaNilai(record, divisorMap[key]);
  });
}

export interface StudentMapelScore {
  mapel: string;
  rataTugas: number;
  rataUH: number;
  uts: number;
  uas: number;
  nilaiAkhir: number;
  tuntas: boolean;
  hasScore: boolean;
}

export interface GlobalStudentRanking {
  rank: number;
  id: string;
  nisn: string;
  nama: string;
  kelas: string;
  semester: 'Ganjil' | 'Genap';
  totalNA: number;
  rataRataNAGlobal: number;
  totalMapel: number;
  mapelDiikuti: number;
  mapelTuntas: number;
  statusKetuntasanText: string;
  mapelDetails: StudentMapelScore[];
}

export function matchesKelasFilter(kelasValue: string, filterValue: string): boolean {
  if (!filterValue || filterValue === 'Semua Kelas') return true;
  const k = kelasValue.trim().toUpperCase();
  if (filterValue === 'Kelas VII') {
    return /^(VII|7)(?!I)/.test(k);
  }
  if (filterValue === 'Kelas VIII') {
    return /^(VIII|8)(?!I)/.test(k);
  }
  if (filterValue === 'Kelas IX') {
    return /^(IX|9)/.test(k);
  }
  return kelasValue.trim().toLowerCase() === filterValue.trim().toLowerCase();
}

function resolveMasterMapel(rawMapel: string): string {
  const cleaned = String(rawMapel || '').trim();
  const compact = cleaned.toLowerCase().replace(/\s+/g, '');

  const exactMatch = MASTER_MAPEL_LIST.find(
    (m) => m.toLowerCase().replace(/\s+/g, '') === compact
  );
  if (exactMatch) return exactMatch;

  if (compact.includes('pancasila') || compact.includes('kewarganegaraan') || compact === 'ppkn' || compact === 'pkn') {
    return 'Pendidikan Pancasila';
  }
  if (compact.includes('matematika') || compact === 'mtk') {
    return 'Matematika';
  }
  if (compact.includes('pjok') || compact.includes('penjas') || compact.includes('olahraga') || compact.includes('jasmani')) {
    return 'PJOK';
  }
  if (compact === 'ips' || compact.includes('sosial')) {
    return 'IPS';
  }
  if (compact.includes('prakarya') || compact.includes('kerajinan')) {
    return 'Prakarya';
  }
  if (compact === 'ipa' || compact.includes('alam') || compact.includes('sains')) {
    return 'IPA';
  }
  if (compact.includes('agama') || compact === 'pai') {
    return 'Pendidikan Agama Islam';
  }
  if (compact.includes('koding') || compact.includes('coding')) {
    return 'Koding';
  }
  if (compact.includes('informatika') || compact === 'tik') {
    return 'Informatika';
  }
  if (compact.includes('inggris') || compact === 'ing' || compact === 'english') {
    return 'Bahasa Inggris';
  }
  if (compact.includes('indonesia') || compact === 'ind') {
    return 'Bahasa Indonesia';
  }
  if (compact.includes('mulok') || compact.includes('muatanlokal')) {
    return 'Mulok';
  }

  return cleaned;
}

export function computeGlobalStudentRankings(
  computedRecords: SiswaNilai[],
  options: { kelasFilter?: string; semesterFilter?: string; kkm?: number } = {}
): GlobalStudentRanking[] {
  const { kelasFilter = 'Semua Kelas', semesterFilter = 'Semua', kkm = 70 } = options;

  // 1. JANGAN menghitung ulang dari data mentah (Tugas, UH, UTS, UAS).
  //    Ambil langsung Nilai Akhir (NA / rec.akhir) per mata pelajaran yang sudah dihitung oleh logika Analisis Akademik.
  // 2. Filter berdasarkan semester jika dipilih (default record tanpa semester = Ganjil)
  const semesterFiltered = computedRecords.filter((r) => {
    const recSemester = r.semester || 'Ganjil';
    if (!semesterFilter || semesterFilter === 'Semua') return true;
    return recSemester === semesterFilter;
  });

  // 3. Agregasi nilai mapel yang sudah diinput per siswa (berdasarkan nama + kelas)
  const studentMap = new Map<
    string,
    {
      id: string;
      nisn: string;
      nama: string;
      kelas: string;
      semester: 'Ganjil' | 'Genap';
      mapelMap: Map<string, StudentMapelScore>;
    }
  >();

  semesterFiltered.forEach((rec) => {
    const namaClean = rec.nama.trim();
    const kelasClean = rec.kelas.trim();
    if (!namaClean) return;

    const studentKey = `${namaClean.toLowerCase()}||${kelasClean.toLowerCase()}`;
    if (!studentMap.has(studentKey)) {
      studentMap.set(studentKey, {
        id: rec.id,
        nisn: rec.nisn,
        nama: namaClean,
        kelas: kelasClean,
        semester: rec.semester || 'Ganjil',
        mapelMap: new Map()
      });
    }

    const entry = studentMap.get(studentKey)!;
    const canonicalMapel = resolveMasterMapel(rec.mapel);
    const mapelKey = canonicalMapel.toLowerCase();

    // Hindari double counting: ambil 1 Nilai Akhir (NA) per mata pelajaran per siswa
    if (!entry.mapelMap.has(mapelKey)) {
      const parsedNA = Number(rec.akhir);
      const nilaiAkhir = Number.isFinite(parsedNA)
        ? roundToTwoDecimals(Math.min(100, Math.max(0, parsedNA)))
        : 0;

      entry.mapelMap.set(mapelKey, {
        mapel: canonicalMapel,
        rataTugas: roundToTwoDecimals(Number(rec.tugas) || 0),
        rataUH: roundToTwoDecimals(Number(rec.uh) || 0),
        uts: roundToTwoDecimals(Number(rec.uts) || 0),
        uas: roundToTwoDecimals(Number(rec.uas) || 0),
        nilaiAkhir,
        tuntas: nilaiAkhir >= kkm,
        hasScore: true
      });
    }
  });

  // 4. Gunakan seluruh daftar master mapel statis sebagai Total Mapel Keseluruhan.
  //    Mapel yang nilainya masih kosong (belum diinput guru) dihitung sebagai NA = 0.
  const totalMapelKeseluruhan = MASTER_MAPEL_LIST.length;
  const aggregated: Omit<GlobalStudentRanking, 'rank'>[] = [];

  studentMap.forEach((student) => {
    if (!matchesKelasFilter(student.kelas, kelasFilter)) return;
    if (totalMapelKeseluruhan === 0) return;

    const mapelDetails: StudentMapelScore[] = MASTER_MAPEL_LIST.map((masterMapel) => {
      const existing = student.mapelMap.get(masterMapel.toLowerCase());
      if (existing) {
        return existing;
      }
      return {
        mapel: masterMapel,
        rataTugas: 0,
        rataUH: 0,
        uts: 0,
        uas: 0,
        nilaiAkhir: 0,
        tuntas: false,
        hasScore: false
      };
    });

    // Urutkan detail mapel: yang sudah ada nilai di atas (tertinggi ke terendah), lalu yang belum diinput
    mapelDetails.sort((a, b) => {
      if (a.hasScore !== b.hasScore) return a.hasScore ? -1 : 1;
      return b.nilaiAkhir - a.nilaiAkhir;
    });

    const mapelDiikuti = mapelDetails.filter((m) => m.hasScore).length;
    const totalNA = roundToTwoDecimals(
      mapelDetails.reduce((sum, m) => sum + m.nilaiAkhir, 0)
    );
    const rataRataNAGlobal = roundToTwoDecimals(totalNA / totalMapelKeseluruhan);
    const mapelTuntas = mapelDetails.filter((m) => m.tuntas).length;

    aggregated.push({
      id: student.id,
      nisn: student.nisn,
      nama: student.nama,
      kelas: student.kelas,
      semester: student.semester,
      totalNA,
      rataRataNAGlobal,
      totalMapel: totalMapelKeseluruhan,
      mapelDiikuti,
      mapelTuntas,
      statusKetuntasanText: `${mapelTuntas} dari ${totalMapelKeseluruhan} Mapel Tuntas`,
      mapelDetails
    });
  });

  // 5. Urutkan dari Rata-rata NA Global tertinggi ke terendah
  aggregated.sort((a, b) => {
    if (b.rataRataNAGlobal !== a.rataRataNAGlobal) {
      return b.rataRataNAGlobal - a.rataRataNAGlobal;
    }
    if (b.totalNA !== a.totalNA) {
      return b.totalNA - a.totalNA;
    }
    if (b.mapelTuntas !== a.mapelTuntas) {
      return b.mapelTuntas - a.mapelTuntas;
    }
    return a.nama.localeCompare(b.nama, 'id');
  });

  return aggregated.map((item, idx) => ({
    ...item,
    rank: idx + 1
  }));
}
