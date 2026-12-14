import React, { useMemo, useState } from 'react';
import {
  Trophy,
  Medal,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Users,
  TrendingUp,
  Award,
  BookOpen
} from 'lucide-react';
import { SiswaNilai, MASTER_MAPEL_LIST } from '../types';
import { computeGlobalStudentRankings } from '../lib/gradeCalculator';

interface PeringkatSiswaProps {
  nilaiSiswa: SiswaNilai[];
}

export default function PeringkatSiswa({ nilaiSiswa }: PeringkatSiswaProps) {
  const KKM = 70;

  const [kelasFilter, setKelasFilter] = useState<string>('Semua Kelas');
  const [semesterFilter, setSemesterFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedRowKey, setExpandedRowKey] = useState<string | null>(null);

  // Collect all distinct classes present in data for granular dropdown options
  const specificKelasList = useMemo(() => {
    const set = new Set<string>();
    nilaiSiswa.forEach((n) => {
      const k = n.kelas?.trim();
      if (k) set.add(k);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
  }, [nilaiSiswa]);

  // Compute global rankings across all classes & subjects using strict NA formula
  const rankings = useMemo(() => {
    return computeGlobalStudentRankings(nilaiSiswa, {
      kelasFilter,
      semesterFilter,
      kkm: KKM
    });
  }, [nilaiSiswa, kelasFilter, semesterFilter]);

  // Apply search query without altering original rank number
  const displayedRankings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rankings;
    return rankings.filter(
      (r) =>
        r.nama.toLowerCase().includes(q) ||
        r.kelas.toLowerCase().includes(q)
    );
  }, [rankings, searchQuery]);

  // Summary metrics
  const summary = useMemo(() => {
    if (rankings.length === 0) {
      return {
        totalStudents: 0,
        globalMean: 0,
        fullPassCount: 0,
        highAchieverCount: 0
      };
    }
    const totalGlobalNA = rankings.reduce((sum, r) => sum + r.rataRataNAGlobal, 0);
    const fullPassCount = rankings.filter((r) => r.mapelTuntas === r.totalMapel).length;
    const highAchieverCount = rankings.filter((r) => r.rataRataNAGlobal >= 80).length;

    return {
      totalStudents: rankings.length,
      globalMean: Number((totalGlobalNA / rankings.length).toFixed(2)),
      fullPassCount,
      highAchieverCount
    };
  }, [rankings]);

  const topThree = rankings.slice(0, 3);

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 border border-amber-300 font-extrabold text-xs shadow-2xs">
          <Trophy className="h-3.5 w-3.5 text-amber-600" />
          1
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-300 font-extrabold text-xs">
          <Medal className="h-3.5 w-3.5 text-slate-500" />
          2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg bg-orange-50 text-orange-800 border border-orange-200 font-extrabold text-xs">
          <Medal className="h-3.5 w-3.5 text-orange-600" />
          3
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-50 text-slate-600 border border-slate-200 font-bold text-xs">
        {rank}
      </span>
    );
  };

  return (
    <div className="space-y-6" id="peringkat-siswa-wrapper">
      {/* Header Panel */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-200/70">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Peringkat Siswa (Global)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Mengambil langsung Nilai Akhir (NA) per mapel dari Analisis Akademik lintas seluruh kelas &amp; {MASTER_MAPEL_LIST.length} mapel master (Rata-rata NA Global = Total NA / {MASTER_MAPEL_LIST.length}; mapel kosong bernilai 0).
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-[11px] bg-slate-50 border border-slate-200/80 px-3 py-2 rounded-xl">
          <Award className="h-4 w-4 text-emerald-600" />
          <span className="text-slate-600">
            Total Mapel: <strong className="text-slate-800">{MASTER_MAPEL_LIST.length}</strong> • KKM: <strong className="text-slate-800">{KKM}</strong> • Hijau jika NA Global <strong className="text-emerald-700">&ge; 80</strong>
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/60 flex flex-col md:flex-row md:items-center justify-between gap-4" id="peringkat-filter-bar">
        <div className="flex flex-wrap items-center gap-3">
          {/* Filter Kelas Dropdown */}
          <div className="space-y-1">
            <label htmlFor="filter-kelas-select" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Filter className="h-3 w-3" />
              Filter Kelas
            </label>
            <select
              id="filter-kelas-select"
              value={kelasFilter}
              onChange={(e) => setKelasFilter(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-semibold text-slate-700 cursor-pointer outline-none focus:border-indigo-500"
            >
              <option value="Semua Kelas">Semua Kelas</option>
              <optgroup label="Tingkat Kelas">
                <option value="Kelas VII">Hanya Kelas VII</option>
                <option value="Kelas VIII">Hanya Kelas VIII</option>
                <option value="Kelas IX">Hanya Kelas IX</option>
              </optgroup>
              {specificKelasList.length > 0 && (
                <optgroup label="Rombel Spesifik">
                  {specificKelasList.map((k) => (
                    <option key={k} value={k}>
                      Kelas {k}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          {/* Filter Semester Dropdown */}
          <div className="space-y-1">
            <label htmlFor="filter-semester-select" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Semester
            </label>
            <select
              id="filter-semester-select"
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-semibold text-slate-700 cursor-pointer outline-none focus:border-indigo-500"
            >
              <option value="Semua">Semua Semester</option>
              <option value="Ganjil">Semester Ganjil (1)</option>
              <option value="Genap">Semester Genap (2)</option>
            </select>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama siswa atau kelas..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-lg text-xs outline-none transition-all"
          />
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Siswa Diperingkat</p>
            <p className="text-xl font-extrabold text-slate-800">{summary.totalStudents}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rata-rata NA Global</p>
            <p className="text-xl font-extrabold text-slate-800">{summary.globalMean.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">NA Global &ge; 80</p>
            <p className="text-xl font-extrabold text-emerald-700">{summary.highAchieverCount} Siswa</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tuntas Seluruh Mapel</p>
            <p className="text-xl font-extrabold text-slate-800">{summary.fullPassCount} Siswa</p>
          </div>
        </div>
      </div>

      {/* Top 3 Performers Cards */}
      {topThree.length > 0 && !searchQuery && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="top-three-podium">
          {topThree.map((student) => {
            const isFirst = student.rank === 1;
            const isSecond = student.rank === 2;
            return (
              <div
                key={`top-${student.nama}-${student.kelas}`}
                className={`p-5 rounded-2xl border shadow-xs flex flex-col justify-between gap-3 ${
                  isFirst
                    ? 'bg-gradient-to-br from-amber-50 via-white to-emerald-50/40 border-amber-200'
                    : isSecond
                    ? 'bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 border-slate-200'
                    : 'bg-gradient-to-br from-orange-50/60 via-white to-slate-50 border-orange-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Peringkat #{student.rank}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-800 leading-snug">{student.nama}</h3>
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      Kelas {student.kelas}
                    </span>
                  </div>
                  {getRankBadge(student.rank)}
                </div>

                <div className="pt-3 border-t border-slate-200/60 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Rata-rata NA Global</p>
                    <p
                      className={`text-2xl font-black leading-none mt-1 ${
                        student.rataRataNAGlobal >= 80 ? 'text-emerald-600' : 'text-slate-800'
                      }`}
                    >
                      {student.rataRataNAGlobal.toFixed(2)}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500 mt-1.5">
                      Total: <strong className="text-slate-700">{student.totalNA.toFixed(2)}</strong> dari{' '}
                      <strong className="text-slate-700">{student.totalMapel}</strong> Mapel
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block text-[10px] font-bold text-slate-600 bg-white/90 border border-slate-200 px-2.5 py-1 rounded-lg">
                      {student.statusKetuntasanText}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Global Ranking Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden" id="peringkat-table-card">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-slate-50/40">
          <div>
            <h3 className="font-bold text-sm text-slate-800">
              Tabel Peringkat Performa Akademik Siswa • {kelasFilter}
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Klik baris siswa untuk melihat rincian Nilai Akhir (NA) pada masing-masing mata pelajaran.
            </p>
          </div>
          <span className="text-[10px] font-semibold text-slate-400">
            Menampilkan {displayedRankings.length} dari {rankings.length} siswa
          </span>
        </div>

        <div className="overflow-x-auto">
          {displayedRankings.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <Trophy className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">Belum ada data peringkat siswa untuk filter ini</p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Ubah filter kelas/semester atau tarik data nilai terbaru pada menu Analisis Akademik.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse" id="peringkat-siswa-table">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase bg-slate-50/30">
                  <th className="py-3.5 px-5 w-24 text-center">Peringkat</th>
                  <th className="py-3.5 px-4">Nama Siswa</th>
                  <th className="py-3.5 px-4">Kelas</th>
                  <th className="py-3.5 px-4 text-center">Total Nilai Akhir</th>
                  <th className="py-3.5 px-4 text-center">Rata-rata NA Global</th>
                  <th className="py-3.5 px-5">Status Ketuntasan Mapel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                {displayedRankings.map((student) => {
                  const rowKey = `${student.nama}||${student.kelas}`;
                  const isExpanded = expandedRowKey === rowKey;
                  const isHighAchiever = student.rataRataNAGlobal >= 80;
                  const isAllTuntas = student.mapelTuntas === student.totalMapel;

                  return (
                    <React.Fragment key={rowKey}>
                      <tr
                        onClick={() => setExpandedRowKey(isExpanded ? null : rowKey)}
                        className={`transition-colors cursor-pointer ${
                          isExpanded ? 'bg-indigo-50/30' : 'hover:bg-slate-50/60'
                        }`}
                      >
                        <td className="py-3.5 px-5 text-center">{getRankBadge(student.rank)}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800">{student.nama}</span>
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="bg-slate-100 text-slate-700 font-semibold px-2.5 py-0.5 rounded">
                            {student.kelas}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="font-extrabold text-slate-800 tabular-nums">
                            {student.totalNA.toFixed(2)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-block font-extrabold px-3 py-1 rounded-lg border tabular-nums ${
                              isHighAchiever
                                ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                : student.rataRataNAGlobal >= KKM
                                ? 'text-slate-700 bg-slate-50 border-slate-200'
                                : 'text-rose-600 bg-rose-50 border-rose-200'
                            }`}
                          >
                            {student.rataRataNAGlobal.toFixed(2)}
                          </span>
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-2">
                            {isAllTuntas ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
                            )}
                            <span
                              className={`font-semibold ${
                                isAllTuntas ? 'text-emerald-700' : 'text-slate-700'
                              }`}
                            >
                              {student.statusKetuntasanText}
                            </span>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Per-Subject NA Breakdown */}
                      {isExpanded && (
                        <tr className="bg-slate-50/70">
                          <td colSpan={6} className="px-6 py-4">
                            <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
                                <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                                  <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                                  Rincian Nilai Akhir ({student.totalMapel} Mapel Master) — {student.nama} ({student.kelas})
                                </span>
                                <span className="text-[10px] text-slate-500">
                                  Terinput: <strong className="text-slate-700">{student.mapelDiikuti}/{student.totalMapel}</strong> Mapel • Total NA:{' '}
                                  <strong className="text-slate-800">{student.totalNA.toFixed(2)}</strong> • Rata-rata Global:{' '}
                                  <strong className={isHighAchiever ? 'text-emerald-700' : 'text-slate-800'}>
                                    {student.rataRataNAGlobal.toFixed(2)}
                                  </strong>
                                </span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                {student.mapelDetails.map((m) => (
                                  <div
                                    key={m.mapel}
                                    className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
                                      m.hasScore
                                        ? 'border-slate-100 bg-slate-50/60'
                                        : 'border-dashed border-slate-200 bg-slate-50/30 opacity-80'
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <p className="text-[11px] font-bold text-slate-700 truncate">{m.mapel}</p>
                                      {m.hasScore ? (
                                        <p className="text-[9px] text-slate-400">
                                          Tgs {m.rataTugas.toFixed(1)} • UH {m.rataUH.toFixed(1)} • UTS {m.uts} • UAS {m.uas}
                                        </p>
                                      ) : (
                                        <p className="text-[9px] text-slate-400 italic">
                                          Belum diinput guru (dihitung 0)
                                        </p>
                                      )}
                                    </div>
                                    <span
                                      className={`shrink-0 text-[11px] font-extrabold px-2 py-0.5 rounded border tabular-nums ${
                                        !m.hasScore
                                          ? 'text-slate-500 bg-slate-100 border-slate-200'
                                          : m.tuntas
                                          ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                          : 'text-rose-600 bg-rose-50 border-rose-200'
                                      }`}
                                    >
                                      {m.nilaiAkhir.toFixed(2)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
