import React, { useState, useRef } from 'react';
import { 
  ClipboardList, 
  Plus, 
  Search, 
  Filter, 
  Upload, 
  FileCheck, 
  Printer, 
  X, 
  CheckCircle2, 
  Clock, 
  HelpCircle, 
  ChevronRight, 
  FileText,
  Trash2,
  Pencil,
  AlertCircle,
  ExternalLink,
  Loader2,
  Eye,
  Paperclip,
  Download
} from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { ProgramKerja } from '../types';

const LPPK_PRINT_STYLES = `
  @page {
    size: A4 landscape;
    margin: 1cm;
  }

  * {
    box-sizing: border-box;
  }

  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #0f172a;
    font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
    font-size: 11px;
    line-height: 1.4;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .lppk-print-root {
    width: 100%;
    max-width: 100%;
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #0f172a;
    overflow: visible;
    max-height: none;
  }

  .lppk-print-root p,
  .lppk-print-root h1,
  .lppk-print-root h2,
  .lppk-print-root h3,
  .lppk-print-root h4 {
    margin: 0;
  }

  .lppk-print-root .text-center {
    text-align: center;
  }

  .lppk-print-root .uppercase {
    text-transform: uppercase;
  }

  .lppk-print-root .italic {
    font-style: italic;
  }

  .lppk-print-root .underline {
    text-decoration: underline;
  }

  .lppk-print-root .font-medium {
    font-weight: 500;
  }

  .lppk-print-root .font-semibold {
    font-weight: 600;
  }

  .lppk-print-root .font-bold {
    font-weight: 700;
  }

  .lppk-print-root .font-extrabold {
    font-weight: 800;
  }

  .lppk-print-root .leading-tight {
    line-height: 1.25;
  }

  .lppk-print-root .leading-snug {
    line-height: 1.35;
  }

  .lppk-print-root .leading-relaxed {
    line-height: 1.5;
  }

  .lppk-print-root .tracking-wide {
    letter-spacing: 0.025em;
  }

  .lppk-print-root .tracking-wider {
    letter-spacing: 0.05em;
  }

  /* Colors */
  .lppk-print-root .text-slate-900 { color: #0f172a; }
  .lppk-print-root .text-slate-800 { color: #1e293b; }
  .lppk-print-root .text-slate-700 { color: #334155; }
  .lppk-print-root .text-slate-600 { color: #475569; }
  .lppk-print-root .text-slate-500 { color: #64748b; }
  .lppk-print-root .text-indigo-950 { color: #1e1b4b; }
  .lppk-print-root .text-indigo-700 { color: #4338ca; }
  .lppk-print-root .text-indigo-600 { color: #4f46e5; }
  .lppk-print-root .text-emerald-700 { color: #047857; }
  .lppk-print-root .text-emerald-600 { color: #059669; }
  .lppk-print-root .text-rose-700 { color: #be123c; }
  .lppk-print-root .text-rose-600 { color: #e11d48; }

  /* Kop Surat */
  .lppk-print-root .border-double {
    border-bottom: 4px double #0f172a;
    padding-bottom: 12px;
  }

  .lppk-print-root .space-y-1 > * + * {
    margin-top: 4px;
  }

  .lppk-print-root .space-y-0\\.5 > * + * {
    margin-top: 2px;
  }

  .lppk-print-root .space-y-2 > * + * {
    margin-top: 8px;
  }

  .lppk-print-root h2 {
    font-size: 14px;
  }

  .lppk-print-root h1 {
    font-size: 17px;
  }

  .lppk-print-root h3 {
    font-size: 13px;
  }

  .lppk-print-root h4 {
    font-size: 12px;
  }

  /* Title spacing */
  .lppk-print-root .mt-6 {
    margin-top: 16px;
  }

  .lppk-print-root .mb-5 {
    margin-bottom: 14px;
  }

  .lppk-print-root .mb-6 {
    margin-bottom: 16px;
  }

  .lppk-print-root .mt-4 {
    margin-top: 12px;
  }

  .lppk-print-root .mt-1 {
    margin-top: 3px;
  }

  .lppk-print-root .mt-12 {
    margin-top: 32px;
  }

  /* Font sizes */
  .lppk-print-root .text-xs {
    font-size: 11px;
  }

  .lppk-print-root .text-\\[10px\\] {
    font-size: 9.5px;
  }

  .lppk-print-root .text-\\[9px\\] {
    font-size: 8.5px;
  }

  /* Flex layouts (compatible with both print and html2canvas) */
  .lppk-print-root .grid {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
  }

  .lppk-print-root .grid-cols-2 > * {
    width: 48%;
  }

  .lppk-print-root .grid-cols-3 > * {
    width: 32%;
  }

  /* Meta box */
  .lppk-print-root .bg-slate-50 {
    background-color: #f8fafc;
    padding: 12px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
  }

  .lppk-print-root .inline-block.w-28 {
    display: inline-block;
    width: 118px;
  }

  .lppk-print-root .flex.items-center.gap-1 {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .lppk-print-root .bg-emerald-100\\/60 {
    background-color: #d1fae5;
    padding: 1px 7px;
    border-radius: 4px;
    display: inline-block;
  }

  /* Table */
  .lppk-print-root table {
    width: 100%;
    border-collapse: collapse;
    border: 1px solid #94a3b8;
    font-size: 10px;
    margin-top: 10px;
    table-layout: auto;
  }

  .lppk-print-root thead {
    display: table-header-group;
  }

  .lppk-print-root tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .lppk-print-root thead tr {
    background-color: #f1f5f9;
  }

  .lppk-print-root th,
  .lppk-print-root td {
    border: 1px solid #94a3b8;
    padding: 6px 8px;
    vertical-align: top;
    text-align: left;
  }

  .lppk-print-root th {
    font-size: 9.5px;
    font-weight: 700;
    color: #1e293b;
    text-transform: uppercase;
  }

  .lppk-print-root th.text-center,
  .lppk-print-root td.text-center {
    text-align: center;
  }

  .lppk-print-root th.w-10 {
    width: 36px;
  }

  /* Summary box */
  .lppk-print-root .border.border-slate-300.rounded-xl {
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 8px 12px;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  /* LPPK Official Intro Paragraph */
  .lppk-print-root .lppk-intro {
    font-size: 10px;
    line-height: 1.45;
    color: #334155;
    text-align: justify;
    margin: 0 0 10px 0;
  }

  /* LPPK Compact Rekap Status Bar */
  .lppk-print-root .lppk-rekap-bar {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 7px 12px;
    margin: 0 0 12px 0;
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    font-size: 10px;
    color: #1e293b;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .lppk-print-root .lppk-rekap-bar strong {
    font-weight: 700;
  }

  /* LPPK Kendala & Tindak Lanjut Section */
  .lppk-print-root .lppk-kendala-section {
    margin-top: 14px;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .lppk-print-root .lppk-kendala-title {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #0f172a;
    margin: 0 0 5px 0;
  }

  .lppk-print-root .lppk-kendala-table {
    width: 100%;
    border-collapse: collapse;
    border: 1px solid #94a3b8;
    font-size: 9.5px;
    margin-top: 0;
  }

  .lppk-print-root .lppk-kendala-table th,
  .lppk-print-root .lppk-kendala-table td {
    border: 1px solid #94a3b8;
    padding: 5px 7px;
    vertical-align: top;
    text-align: left;
  }

  .lppk-print-root .lppk-kendala-table th {
    background-color: #f1f5f9;
    font-size: 9px;
    font-weight: 700;
    color: #1e293b;
    text-transform: uppercase;
  }

  .lppk-print-root .lppk-kendala-table tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  /* Signatures */
  .lppk-print-root .lppk-signatures,
  .lppk-print-root .mt-12.grid {
    margin-top: 22px;
    break-inside: avoid;
    page-break-inside: avoid;
    padding-top: 4px;
  }

  .lppk-print-root .space-y-16 > * + *,
  .lppk-print-root .space-y-14 > * + * {
    margin-top: 46px;
  }

  /* Official Footer */
  .lppk-print-root .lppk-footer {
    margin-top: 18px;
    padding-top: 6px;
    border-top: 1px solid #cbd5e1;
    font-size: 8.5px;
    color: #64748b;
    text-align: center;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  @media print {
    html, body {
      width: 100%;
      margin: 0;
      padding: 0;
    }

    .lppk-print-root {
      padding: 0;
    }
  }
`;


export interface UpdateProgramResult {
  success: boolean;
  synced?: boolean;
  message?: string;
  error?: string;
}

interface ProgramKerjaProps {
  programs: ProgramKerja[];
  onAddProgram: (program: Omit<ProgramKerja, 'id'>) => void;
  onUpdateProgram?: (id: string, updates: Partial<ProgramKerja>) => Promise<UpdateProgramResult> | UpdateProgramResult | void;
  onUpdateProgramStatus: (id: string, status: ProgramKerja['status']) => void;
  onUploadEvidence: (id: string, fileInfo: { name: string; size: string; date: string }) => void;
  onUpdateProgramNotes: (id: string, notes: string) => void;
  onDeleteProgram?: (id: string) => void;
  currentUserName?: string;
}

export default function ProgramKerjaView({
  programs,
  onAddProgram,
  onUpdateProgram,
  onUpdateProgramStatus,
  onUploadEvidence,
  onUpdateProgramNotes,
  onDeleteProgram,
  currentUserName = 'Suherman, S.Pd.Gr'
}: ProgramKerjaProps) {
  // States
  const [searchTerm, setSearchTerm] = useState('');
  const [semesterFilter, setSemesterFilter] = useState<'all' | '1' | '2'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Belum' | 'Sedang' | 'Selesai'>('all');
  
  // Modals / Detail drawer states
  const [selectedProgram, setSelectedProgram] = useState<ProgramKerja | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
  const [printError, setPrintError] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const lppkSheetRef = useRef<HTMLDivElement>(null);

  // Edit Modal states
  const [editingProgram, setEditingProgram] = useState<ProgramKerja | null>(null);
  const [editNama, setEditNama] = useState('');
  const [editPJ, setEditPJ] = useState('');
  const [editTarget, setEditTarget] = useState('');
  const [editSemester, setEditSemester] = useState<'1' | '2'>('1');
  const [editTahun, setEditTahun] = useState('');
  const [editDeskripsi, setEditDeskripsi] = useState('');
  const [editKendala, setEditKendala] = useState('');
  const [editSolusi, setEditSolusi] = useState('');
  const [editEvidenceName, setEditEvidenceName] = useState('');
  const [editEvidenceUrl, setEditEvidenceUrl] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Inline Right Panel Edit states
  const [isPanelEditing, setIsPanelEditing] = useState(false);
  const [panelEditNama, setPanelEditNama] = useState('');
  const [panelEditPJ, setPanelEditPJ] = useState('');
  const [panelEditTarget, setPanelEditTarget] = useState('');
  const [panelEditSemester, setPanelEditSemester] = useState<'1' | '2'>('1');
  const [panelEditTahun, setPanelEditTahun] = useState('');
  const [panelEditDeskripsi, setPanelEditDeskripsi] = useState('');
  const [panelEditKendala, setPanelEditKendala] = useState('');
  const [panelEditSolusi, setPanelEditSolusi] = useState('');
  const [panelEditError, setPanelEditError] = useState<string | null>(null);
  const [isSavingPanelEdit, setIsSavingPanelEdit] = useState(false);

  // Keep selected program in sync with latest state
  const activeSelectedProgram = selectedProgram
    ? programs.find((p) => p.id === selectedProgram.id) || null
    : null;

  // Toast notification state
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string; detail?: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (type: 'success' | 'error', message: string, detail?: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message, detail });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Form input states
  const [newProgramName, setNewProgramName] = useState('');
  const [newProgramSemester, setNewProgramSemester] = useState<'1' | '2'>('1');
  const [newProgramTarget, setNewProgramTarget] = useState('');
  const [newProgramPJ, setNewProgramPJ] = useState('');
  const [newProgramNotes, setNewProgramNotes] = useState('');
  const [newProgramKendala, setNewProgramKendala] = useState('');
  const [newProgramSolusi, setNewProgramSolusi] = useState('');

  // File Upload Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractYear = (value: string) => {
    const match = value?.match(/\b(20\d{2})\b/);
    return match ? match[1] : String(new Date().getFullYear());
  };

  const formatUpdatedAt = (iso?: string) => {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isSafeUrl = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return true;
    return /^https?:\/\//i.test(trimmed) || trimmed.startsWith('/');
  };

  const openEditModal = (program: ProgramKerja) => {
    setEditingProgram(program);
    setEditNama(program.program || '');
    setEditPJ(program.tanggungJawab || '');
    setEditTarget(program.targetWaktu || '');
    setEditSemester(String(program.semester) === '2' ? '2' : '1');
    setEditTahun(program.tahun || extractYear(program.targetWaktu));
    setEditDeskripsi(program.deskripsi ?? program.notes ?? '');
    setEditKendala(program.kendala || '');
    setEditSolusi(program.solusi || '');
    setEditEvidenceName(program.evidenceName || '');
    setEditEvidenceUrl(program.evidenceUrl || '');
    setEditError(null);
  };

  const closeEditModal = () => {
    if (isSavingEdit) return;
    setEditingProgram(null);
    setEditError(null);
  };

  const selectProgramRow = (program: ProgramKerja) => {
    setSelectedProgram(program);
    setIsPanelEditing(false);
    setPanelEditError(null);
  };

  const openPanelEdit = (program: ProgramKerja) => {
    setPanelEditNama(program.program || '');
    setPanelEditPJ(program.tanggungJawab || '');
    setPanelEditTarget(program.targetWaktu || '');
    setPanelEditSemester(String(program.semester) === '2' ? '2' : '1');
    setPanelEditTahun(program.tahun || extractYear(program.targetWaktu));
    setPanelEditDeskripsi(program.deskripsi ?? program.notes ?? '');
    setPanelEditKendala(program.kendala || '');
    setPanelEditSolusi(program.solusi || '');
    setPanelEditError(null);
    setIsPanelEditing(true);
  };

  const cancelPanelEdit = () => {
    if (isSavingPanelEdit) return;
    setIsPanelEditing(false);
    setPanelEditError(null);
  };

  const handlePanelEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSelectedProgram) return;

    const trimmedNama = panelEditNama.trim();
    if (!trimmedNama) {
      setPanelEditError('Nama Program wajib diisi. Silakan lengkapi nama program terlebih dahulu.');
      return;
    }

    setPanelEditError(null);
    setIsSavingPanelEdit(true);

    const nowIso = new Date().toISOString();
    const trimmedDeskripsi = panelEditDeskripsi.trim();
    const updates: Partial<ProgramKerja> = {
      program: trimmedNama,
      tanggungJawab: panelEditPJ.trim(),
      targetWaktu: panelEditTarget.trim(),
      semester: parseInt(panelEditSemester, 10) as 1 | 2,
      tahun: panelEditTahun.trim() || undefined,
      deskripsi: trimmedDeskripsi || undefined,
      notes: activeSelectedProgram.deskripsi === undefined ? (trimmedDeskripsi || undefined) : activeSelectedProgram.notes,
      kendala: panelEditKendala.trim() || undefined,
      solusi: panelEditSolusi.trim() || undefined,
      updated_at: nowIso,
      updated_by: currentUserName
    };

    try {
      const result = onUpdateProgram
        ? await onUpdateProgram(activeSelectedProgram.id, updates)
        : { success: true };

      if (result && result.success === false) {
        setPanelEditError(result.error || 'Gagal memperbarui program kerja. Silakan coba lagi.');
        setIsSavingPanelEdit(false);
        return;
      }

      setSelectedProgram({
        ...activeSelectedProgram,
        ...updates
      });
      setIsSavingPanelEdit(false);
      setIsPanelEditing(false);
      setPanelEditError(null);
      showToast(
        'success',
        'Program kerja berhasil diperbarui',
        result && result.error
          ? `Tersimpan di aplikasi (${result.error})`
          : result && result.message
          ? result.message
          : undefined
      );
    } catch (err: any) {
      setPanelEditError(err?.message || 'Terjadi kesalahan saat menyimpan perubahan. Silakan coba lagi.');
      setIsSavingPanelEdit(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProgram) return;

    const trimmedNama = editNama.trim();
    if (!trimmedNama) {
      setEditError('Nama Program wajib diisi. Silakan lengkapi nama program terlebih dahulu.');
      return;
    }

    const trimmedUrl = editEvidenceUrl.trim();
    if (trimmedUrl && !isSafeUrl(trimmedUrl)) {
      setEditError('Link bukti fisik tidak valid. Gunakan awalan https:// atau http://.');
      return;
    }

    setEditError(null);
    setIsSavingEdit(true);

    const nowIso = new Date().toISOString();
    const trimmedDeskripsi = editDeskripsi.trim();
    const updates: Partial<ProgramKerja> = {
      program: trimmedNama,
      tanggungJawab: editPJ.trim(),
      targetWaktu: editTarget.trim(),
      semester: parseInt(editSemester, 10) as 1 | 2,
      tahun: editTahun.trim() || undefined,
      deskripsi: trimmedDeskripsi || undefined,
      notes: trimmedDeskripsi || (editingProgram.deskripsi !== undefined ? editingProgram.notes : undefined),
      kendala: editKendala.trim() || undefined,
      solusi: editSolusi.trim() || undefined,
      evidenceName: editEvidenceName.trim() || undefined,
      evidenceUrl: trimmedUrl || undefined,
      updated_at: nowIso,
      updated_by: currentUserName
    };

    try {
      const result = onUpdateProgram
        ? await onUpdateProgram(editingProgram.id, updates)
        : { success: true };

      if (result && result.success === false) {
        setEditError(result.error || 'Gagal memperbarui program kerja. Silakan coba lagi.');
        setIsSavingEdit(false);
        return;
      }

      if (selectedProgram && selectedProgram.id === editingProgram.id) {
        setSelectedProgram({
          ...selectedProgram,
          ...updates
        });
      }

      setIsSavingEdit(false);
      setEditingProgram(null);
      setEditError(null);
      showToast(
        'success',
        'Program kerja berhasil diperbarui',
        result && result.error
          ? `Tersimpan di aplikasi (${result.error})`
          : result && result.message
          ? result.message
          : undefined
      );
    } catch (err: any) {
      setEditError(err?.message || 'Terjadi kesalahan saat menyimpan perubahan. Silakan coba lagi.');
      setIsSavingEdit(false);
    }
  };

  // Filters
  const filteredPrograms = programs.filter(p => {
    const matchesSearch = p.program.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.tanggungJawab.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSemester = semesterFilter === 'all' ? true : p.semester.toString() === semesterFilter;
    const matchesStatus = statusFilter === 'all' ? true : p.status === statusFilter;
    
    return matchesSearch && matchesSemester && matchesStatus;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProgramName || !newProgramTarget || !newProgramPJ) return;

    onAddProgram({
      program: newProgramName,
      semester: parseInt(newProgramSemester) as 1 | 2,
      targetWaktu: newProgramTarget,
      tanggungJawab: newProgramPJ,
      status: 'Belum',
      notes: newProgramNotes || undefined,
      kendala: newProgramKendala.trim() || undefined,
      solusi: newProgramSolusi.trim() || undefined
    });

    // Reset Form
    setNewProgramName('');
    setNewProgramSemester('1');
    setNewProgramTarget('');
    setNewProgramPJ('');
    setNewProgramNotes('');
    setNewProgramKendala('');
    setNewProgramSolusi('');
    setIsAddModalOpen(false);
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    setDragOverId(id);
  };

  const handleDragLeave = () => {
    setDragOverId(null);
  };

  const handleDrop = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    setDragOverId(null);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      const sizeStr = file.size > 1024 * 1024 
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
        : `${Math.round(file.size / 1024)} KB`;
      
      onUploadEvidence(id, {
        name: file.name,
        size: sizeStr,
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
      });

      // Update selected view if open
      if (selectedProgram && selectedProgram.id === id) {
        setSelectedProgram({
          ...selectedProgram,
          evidenceName: file.name,
          evidenceSize: sizeStr,
          evidenceDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
          status: 'Selesai' // Auto complete on upload if needed or let user choose
        });
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const sizeStr = file.size > 1024 * 1024 
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
        : `${Math.round(file.size / 1024)} KB`;

      onUploadEvidence(id, {
        name: file.name,
        size: sizeStr,
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
      });

      // Update selected view if open
      if (selectedProgram && selectedProgram.id === id) {
        setSelectedProgram({
          ...selectedProgram,
          evidenceName: file.name,
          evidenceSize: sizeStr,
          evidenceDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
        });
      }
    }
  };

  // Completion calculation for LPPK
  const completedCount = programs.filter(p => p.status === 'Selesai').length;
  const inProgressCount = programs.filter(p => p.status === 'Sedang').length;
  const notStartedCount = programs.filter(p => p.status === 'Belum').length;
  const totalCount = programs.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const programsWithIssues = programs.filter(p => Boolean(p.kendala?.trim() || p.solusi?.trim()));
  const printDateFormatted = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const reporterName = currentUserName || 'Suherman, S.Pd.Gr';
  const reporterNip = reporterName.toLowerCase().includes('suherman') ? '19821105 200801 1 003' : '';

  const POPUP_BLOCKED_MESSAGE = 'Izinkan pop-up untuk mencetak, atau gunakan tombol Unduh PDF.';

  const handlePrintLPPK = () => {
    setPrintError(null);
    const sourceEl = lppkSheetRef.current || document.getElementById('lppk-document-sheet');
    if (!sourceEl) {
      showToast('error', 'Konten preview LPPK tidak ditemukan.');
      return;
    }

    const printWindow = window.open('', '_blank', 'width=1100,height=800');
    if (!printWindow) {
      setPrintError(POPUP_BLOCKED_MESSAGE);
      showToast('error', POPUP_BLOCKED_MESSAGE);
      return;
    }

    try {
      const doc = printWindow.document;
      doc.open();
      doc.write(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Laporan Pelaksanaan Program Kerja (LPPK)</title>
    <style>${LPPK_PRINT_STYLES}</style>
  </head>
  <body></body>
</html>`);
      doc.close();

      const wrapper = doc.createElement('div');
      wrapper.className = 'lppk-print-root';
      const clone = sourceEl.cloneNode(true) as HTMLElement;
      clone.removeAttribute('id');
      clone.className = 'lppk-print-content';
      wrapper.appendChild(doc.importNode(clone, true));
      doc.body.appendChild(wrapper);

      const triggerPrint = () => {
        try {
          printWindow.focus();
          printWindow.print();
        } catch {
          setPrintError(POPUP_BLOCKED_MESSAGE);
          showToast('error', POPUP_BLOCKED_MESSAGE);
        }
      };

      // Small delay ensures styles and layout are painted before opening the print dialog
      window.setTimeout(triggerPrint, 250);
    } catch {
      try {
        printWindow.close();
      } catch {
        // ignore close failure
      }
      setPrintError(POPUP_BLOCKED_MESSAGE);
      showToast('error', POPUP_BLOCKED_MESSAGE);
    }
  };

  const handleDownloadLPPKPdf = async () => {
    const sourceEl = lppkSheetRef.current || document.getElementById('lppk-document-sheet');
    if (!sourceEl) {
      showToast('error', 'Konten preview LPPK tidak ditemukan.');
      return;
    }

    setIsDownloadingPdf(true);
    setPrintError(null);

    try {
      const clone = sourceEl.cloneNode(true) as HTMLElement;
      clone.removeAttribute('id');
      clone.className = 'lppk-print-root';
      clone.style.padding = '0';
      clone.style.margin = '0';
      clone.style.maxHeight = 'none';
      clone.style.overflow = 'visible';
      clone.style.background = '#ffffff';
      clone.style.width = '100%';

      const dateSlug = new Date().toISOString().slice(0, 10);
      const options = {
        margin: [1, 1, 1, 1] as [number, number, number, number],
        filename: `LPPK_Kurikulum_${dateSlug}.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          windowWidth: 1050,
          onclone: (clonedDoc: Document) => {
            // Strip Tailwind v4 stylesheets containing oklch()/color-mix() which html2canvas 1.4.1 cannot parse
            clonedDoc.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
              node.remove();
            });
            const styleEl = clonedDoc.createElement('style');
            styleEl.textContent = LPPK_PRINT_STYLES;
            clonedDoc.head.appendChild(styleEl);
          },
        },
        jsPDF: {
          unit: 'cm',
          format: 'a4',
          orientation: 'landscape' as const,
        },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      };

      await html2pdf().set(options).from(clone).save();
      showToast('success', 'Dokumen LPPK berhasil diunduh sebagai PDF.');
    } catch (error) {
      console.error('Gagal mengunduh PDF LPPK:', error);
      showToast('error', 'Gagal mengunduh PDF LPPK. Silakan coba lagi.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div className="space-y-6" id="program-kerja-container">
      {/* Toast Notification */}
      {toast && (
        <div
          id="program-kerja-toast"
          className={`fixed bottom-5 right-5 z-50 max-w-sm w-full sm:w-auto flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg border animate-fade-in ${
            toast.type === 'success'
              ? 'bg-emerald-600 text-white border-emerald-500'
              : 'bg-rose-600 text-white border-rose-500'
          }`}
          role="status"
          aria-live="polite"
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-100" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-100" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold leading-snug">{toast.message}</p>
            {toast.detail && (
              <p className="text-[10px] opacity-90 mt-0.5 leading-snug">{toast.detail}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="p-0.5 rounded hover:bg-white/15 transition-colors cursor-pointer"
            title="Tutup Notifikasi"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs" id="program-kerja-header">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-800">Manajemen Program Kerja Kurikulum</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Urus draf program kerja tahunan sekolah, pantau bukti fisik pelaksanaan, dan cetak Laporan Pelaksanaan Program Kerja (LPPK) otomatis.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start md:self-center shrink-0">
          <button 
            onClick={() => {
              setPrintError(null);
              setIsPrintPreviewOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-colors cursor-pointer"
            id="btn-cetak-lppk"
          >
            <Printer className="h-4 w-4" />
            Cetak LPPK
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/15 transition-all cursor-pointer"
            id="btn-tambah-program"
          >
            <Plus className="h-4 w-4" />
            Tambah Program
          </button>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white p-4 rounded-xl border border-slate-200/60" id="program-filters-bar">
        <div className="md:col-span-4 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Cari program kerja atau penanggung jawab..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white text-xs rounded-lg transition-all outline-none"
            id="input-search-program"
          />
        </div>
        <div className="md:col-span-8 flex flex-wrap items-center gap-3 md:justify-end">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <span>Filter:</span>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
            <button 
              onClick={() => setSemesterFilter('all')}
              className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-colors ${semesterFilter === 'all' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Semua Semester
            </button>
            <button 
              onClick={() => setSemesterFilter('1')}
              className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-colors ${semesterFilter === '1' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Semester 1 (Ganjil)
            </button>
            <button 
              onClick={() => setSemesterFilter('2')}
              className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-colors ${semesterFilter === '2' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Semester 2 (Genap)
            </button>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
            <button 
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-colors ${statusFilter === 'all' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Semua Status
            </button>
            <button 
              onClick={() => setStatusFilter('Belum')}
              className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-colors ${statusFilter === 'Belum' ? 'bg-rose-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Belum
            </button>
            <button 
              onClick={() => setStatusFilter('Sedang')}
              className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-colors ${statusFilter === 'Sedang' ? 'bg-indigo-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Sedang
            </button>
            <button 
              onClick={() => setStatusFilter('Selesai')}
              className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-colors ${statusFilter === 'Selesai' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Selesai
            </button>
          </div>
        </div>
      </div>

      {/* Main Full-Width Compact Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden" id="program-list-card">
        <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/40">
          <h3 className="font-bold text-xs text-slate-800">Master Daftar Program Kerja ({filteredPrograms.length})</h3>
          <span className="text-[10px] text-slate-400 font-semibold hidden sm:inline">Klik &quot;Lihat Detail&quot; untuk deskripsi &amp; bukti fisik</span>
        </div>

        <div className="overflow-x-auto">
          {filteredPrograms.length === 0 ? (
            <div className="p-10 text-center text-slate-500">
              <HelpCircle className="h-9 w-9 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">Tidak ada program kerja ditemukan</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Sesuaikan filter atau tambahkan program kerja baru.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse table-fixed min-w-[880px]" id="program-kerja-table">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase bg-slate-50/30">
                  <th className="py-2 px-4 w-[28%]">Program</th>
                  <th className="py-2 px-3 w-[19%]">PJ &amp; Target</th>
                  <th className="py-2 px-2 w-[8%] text-center">Semester</th>
                  <th className="py-2 px-2 w-[10%] text-center">Status</th>
                  <th className="py-2 px-2 w-[17%] text-center">Detail &amp; Bukti Fisik</th>
                  <th className="py-2 px-4 w-[18%] text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px] text-slate-600">
                {filteredPrograms.map((p) => {
                  const isSelected = activeSelectedProgram?.id === p.id;
                  const pjTargetText = `${p.tanggungJawab}${p.targetWaktu ? ` • ${p.targetWaktu}` : ''}`;
                  const evidenceCount = (p.evidenceName?.trim() || p.evidenceUrl?.trim()) ? 1 : 0;
                  return (
                    <tr 
                      key={p.id} 
                      onClick={() => selectProgramRow(p)}
                      className={`hover:bg-slate-50/80 cursor-pointer transition-colors ${isSelected ? 'bg-indigo-50/50' : ''}`}
                    >
                      {/* 1. Program (max 2 lines, truncate) */}
                      <td className="py-2 px-4 align-middle">
                        <p
                          className="font-semibold text-slate-700 leading-snug line-clamp-2"
                          title={p.program}
                        >
                          {p.program}
                        </p>
                      </td>

                      {/* 2. PJ & Target (max 1 line, truncate) */}
                      <td className="py-2 px-3 align-middle">
                        <p
                          className="font-medium text-slate-600 truncate whitespace-nowrap"
                          title={pjTargetText}
                        >
                          {p.tanggungJawab}
                          {p.targetWaktu && (
                            <span className="text-slate-400 font-normal"> • {p.targetWaktu}</span>
                          )}
                        </p>
                      </td>

                      {/* 3. Semester badge */}
                      <td className="py-2 px-2 text-center align-middle whitespace-nowrap">
                        <span className={`inline-block font-semibold px-2 py-0.5 rounded text-[10px] ${
                          p.semester === 1 ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-purple-50 text-purple-700 border border-purple-100'
                        }`}>
                          Smt {p.semester}
                        </span>
                      </td>

                      {/* 4. Status badge */}
                      <td className="py-2 px-2 text-center align-middle whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                          p.status === 'Selesai' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          p.status === 'Sedang' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                          'bg-slate-50 text-slate-600 border-slate-200'
                        }`}>
                          {p.status === 'Selesai' && <CheckCircle2 className="h-2.5 w-2.5 text-emerald-500 shrink-0" />}
                          {p.status === 'Sedang' && <Clock className="h-2.5 w-2.5 text-indigo-500 shrink-0" />}
                          {p.status === 'Belum' && <HelpCircle className="h-2.5 w-2.5 text-slate-400 shrink-0" />}
                          {p.status}
                        </span>
                      </td>

                      {/* 5. Detail & Bukti Fisik (compact summary + button) */}
                      <td className="py-2 px-2 text-center align-middle whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex flex-col items-center gap-0.5">
                          <button
                            type="button"
                            id={`btn-lihat-detail-${p.id}`}
                            onClick={() => selectProgramRow(p)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 rounded-md transition-colors cursor-pointer"
                            title="Lihat Detail & Bukti Fisik"
                          >
                            <Eye className="h-3 w-3 shrink-0" />
                            Lihat Detail
                          </button>
                          <span
                            className={`inline-flex items-center gap-1 text-[9px] font-medium ${
                              evidenceCount > 0 ? 'text-emerald-600' : 'text-slate-400'
                            }`}
                          >
                            {evidenceCount > 0 ? (
                              <>
                                <Paperclip className="h-2.5 w-2.5 shrink-0" />
                                {evidenceCount} file
                              </>
                            ) : (
                              'Belum ada bukti'
                            )}
                          </span>
                        </div>
                      </td>

                      {/* 6. Aksi (dropdown status + Edit + Hapus) */}
                      <td className="py-2 px-4 text-right align-middle whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <select 
                            value={p.status}
                            onChange={(e) => {
                              const newStat = e.target.value as ProgramKerja['status'];
                              onUpdateProgramStatus(p.id, newStat);
                              if (selectedProgram?.id === p.id) {
                                setSelectedProgram({ ...selectedProgram, status: newStat });
                              }
                            }}
                            className="text-[10px] font-semibold bg-slate-50 hover:bg-slate-100 border border-slate-200 px-1.5 py-1 rounded cursor-pointer outline-none focus:border-indigo-500"
                          >
                            <option value="Belum">Belum</option>
                            <option value="Sedang">Sedang</option>
                            <option value="Selesai">Selesai</option>
                          </select>

                          <button
                            type="button"
                            id={`btn-edit-program-${p.id}`}
                            onClick={() => openEditModal(p)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors cursor-pointer"
                            title="Edit Program"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          
                          {onDeleteProgram && (
                            <button 
                              onClick={() => {
                                if (confirm('Yakin ingin menghapus program kerja ini?')) {
                                  onDeleteProgram(p.id);
                                  if (selectedProgram?.id === p.id) {
                                    setSelectedProgram(null);
                                    setIsPanelEditing(false);
                                  }
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Hapus Program"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* DETAIL & BUKTI FISIK MODAL */}
      {activeSelectedProgram && (
        <div
          id="detail-program-modal"
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex justify-center items-center p-4"
          onClick={() => {
            if (isSavingPanelEdit) return;
            setSelectedProgram(null);
            setIsPanelEditing(false);
            setPanelEditError(null);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-fade-in my-4 max-h-[90vh] flex flex-col"
            id="evidence-upload-panel"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
              <div className="flex items-center gap-2 text-slate-800">
                <FileText className="h-4.5 w-4.5 text-indigo-600 shrink-0" />
                <div>
                  <h3 className="font-bold text-sm leading-none">Detail &amp; Bukti Fisik Program</h3>
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">ID: {activeSelectedProgram.id}</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => {
                  if (isSavingPanelEdit) return;
                  setSelectedProgram(null);
                  setIsPanelEditing(false);
                  setPanelEditError(null);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition-colors cursor-pointer"
                title="Tutup Modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
              {/* Detail View or Inline Edit Detail Form */}
              {isPanelEditing ? (
                <form onSubmit={handlePanelEditSubmit} noValidate className="space-y-3" id="panel-edit-detail-form">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Edit Detail Program</p>
                    <span className="text-[9px] text-slate-400">Menyimpan ke baris id_program yang sama</span>
                  </div>

                  {panelEditError && (
                    <div
                      className="flex items-start gap-2 p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-[11px] text-rose-700"
                      role="alert"
                    >
                      <AlertCircle className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <p className="font-medium leading-snug">{panelEditError}</p>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label htmlFor="panel-edit-nama" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Nama Program <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="panel-edit-nama"
                      rows={2}
                      value={panelEditNama}
                      onChange={(e) => {
                        setPanelEditNama(e.target.value);
                        if (panelEditError) setPanelEditError(null);
                      }}
                      className={`w-full text-xs p-2.5 bg-slate-50 border rounded-lg outline-none resize-none transition-all ${
                        panelEditError && !panelEditNama.trim()
                          ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                          : 'border-slate-200 focus:border-indigo-500 focus:bg-white'
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="panel-edit-pj" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Penanggung Jawab (PJ)
                      </label>
                      <input
                        id="panel-edit-pj"
                        type="text"
                        value={panelEditPJ}
                        onChange={(e) => setPanelEditPJ(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="panel-edit-target" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Target Waktu
                      </label>
                      <input
                        id="panel-edit-target"
                        type="text"
                        value={panelEditTarget}
                        onChange={(e) => setPanelEditTarget(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="panel-edit-semester" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Semester
                      </label>
                      <select
                        id="panel-edit-semester"
                        value={panelEditSemester}
                        onChange={(e) => setPanelEditSemester(e.target.value as '1' | '2')}
                        className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg outline-none cursor-pointer"
                      >
                        <option value="1">Smt 1 (Ganjil)</option>
                        <option value="2">Smt 2 (Genap)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="panel-edit-tahun" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Tahun
                      </label>
                      <input
                        id="panel-edit-tahun"
                        type="text"
                        placeholder="2026"
                        value={panelEditTahun}
                        onChange={(e) => setPanelEditTahun(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="panel-edit-deskripsi" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Deskripsi Lengkap
                    </label>
                    <textarea
                      id="panel-edit-deskripsi"
                      rows={3}
                      placeholder="Deskripsi kegiatan atau rincian pelaksanaan..."
                      value={panelEditDeskripsi}
                      onChange={(e) => setPanelEditDeskripsi(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none resize-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="panel-edit-kendala" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Kendala / Tantangan (Opsional)
                    </label>
                    <textarea
                      id="panel-edit-kendala"
                      rows={2}
                      placeholder="Tuliskan kendala atau tantangan pelaksanaan jika ada..."
                      value={panelEditKendala}
                      onChange={(e) => setPanelEditKendala(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none resize-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="panel-edit-solusi" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Solusi / Tindak Lanjut (Opsional)
                    </label>
                    <textarea
                      id="panel-edit-solusi"
                      rows={2}
                      placeholder="Tuliskan solusi atau rencana tindak lanjut jika ada..."
                      value={panelEditSolusi}
                      onChange={(e) => setPanelEditSolusi(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={cancelPanelEdit}
                      disabled={isSavingPanelEdit}
                      className="px-3.5 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      id="btn-panel-simpan-perubahan"
                      disabled={isSavingPanelEdit}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isSavingPanelEdit && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {isSavingPanelEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        activeSelectedProgram.semester === 1
                          ? 'bg-blue-50 text-blue-700 border border-blue-100'
                          : 'bg-purple-50 text-purple-700 border border-purple-100'
                      }`}>
                        Smt {activeSelectedProgram.semester}
                      </span>
                      <span className="inline-block text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                        Tahun {activeSelectedProgram.tahun || extractYear(activeSelectedProgram.targetWaktu)}
                      </span>
                    </div>
                    <button
                      type="button"
                      id="btn-panel-edit-detail"
                      onClick={() => openPanelEdit(activeSelectedProgram)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-lg border border-indigo-200/70 transition-colors cursor-pointer shrink-0"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit Detail
                    </button>
                  </div>

                  <h4 className="font-bold text-sm text-slate-800 leading-snug">
                    {activeSelectedProgram.program}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50/80 border border-slate-100 rounded-xl p-3">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Penanggung Jawab</p>
                      <p className="text-slate-700 font-semibold mt-0.5">{activeSelectedProgram.tanggungJawab}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Target Waktu</p>
                      <p className="text-slate-700 font-semibold mt-0.5">{activeSelectedProgram.targetWaktu}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Deskripsi Lengkap</p>
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg p-3 leading-relaxed">
                      {activeSelectedProgram.deskripsi || activeSelectedProgram.notes || 'Belum ada deskripsi untuk program kerja ini.'}
                    </p>
                  </div>

                  {/* Catatan Pelaksanaan: Kendala & Solusi */}
                  <div className="space-y-1.5 pt-1" id="detail-catatan-pelaksanaan">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Catatan Pelaksanaan</p>
                    <div className="grid grid-cols-1 gap-2 bg-amber-50/50 border border-amber-200/70 rounded-xl p-3 text-xs">
                      <div>
                        <p className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Kendala / Tantangan</p>
                        <p className="text-slate-700 mt-0.5 leading-relaxed">
                          {activeSelectedProgram.kendala?.trim() || 'Tidak ada kendala yang dicatat.'}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-amber-200/60">
                        <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Solusi / Tindak Lanjut</p>
                        <p className="text-slate-700 mt-0.5 leading-relaxed">
                          {activeSelectedProgram.solusi?.trim() || 'Tidak ada catatan solusi / tindak lanjut.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {activeSelectedProgram.updated_at && (
                    <p className="text-[10px] text-slate-400">
                      Terakhir diperbarui: {formatUpdatedAt(activeSelectedProgram.updated_at)}
                      {activeSelectedProgram.updated_by ? ` oleh ${activeSelectedProgram.updated_by}` : ''}
                    </p>
                  )}
                </div>
              )}

              {/* Daftar Bukti Fisik / File & Uploader */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Daftar Bukti Fisik / File</p>
                
                {(activeSelectedProgram.evidenceName || activeSelectedProgram.evidenceUrl) ? (
                  <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileCheck className="h-7 w-7 text-emerald-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-emerald-950 truncate" title={activeSelectedProgram.evidenceName || activeSelectedProgram.evidenceUrl}>
                          {activeSelectedProgram.evidenceName || 'Dokumen Link Bukti Fisik'}
                        </p>
                        {(activeSelectedProgram.evidenceSize || activeSelectedProgram.evidenceDate) && (
                          <p className="text-[10px] text-emerald-600/80 font-medium">
                            {activeSelectedProgram.evidenceSize ? `Ukuran: ${activeSelectedProgram.evidenceSize}` : ''}
                            {activeSelectedProgram.evidenceSize && activeSelectedProgram.evidenceDate ? ' • ' : ''}
                            {activeSelectedProgram.evidenceDate ? `Diunggah: ${activeSelectedProgram.evidenceDate}` : ''}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {activeSelectedProgram.evidenceUrl && isSafeUrl(activeSelectedProgram.evidenceUrl) && (
                        <a
                          href={activeSelectedProgram.evidenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-white hover:bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded transition-colors"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Buka Link
                        </a>
                      )}
                      {activeSelectedProgram.evidenceName && (
                        <button
                          type="button"
                          onClick={() => {
                            onUploadEvidence(activeSelectedProgram.id, { name: '', size: '', date: '' });
                            setSelectedProgram({
                              ...activeSelectedProgram,
                              evidenceName: undefined,
                              evidenceSize: undefined,
                              evidenceDate: undefined
                            });
                          }}
                          className="text-[10px] text-rose-600 hover:text-rose-700 font-bold bg-white hover:bg-rose-50 border border-rose-200 px-2.5 py-1 rounded transition-colors cursor-pointer"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div 
                    onDragOver={(e) => handleDragOver(e, activeSelectedProgram.id)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, activeSelectedProgram.id)}
                    className={`border-2 border-dashed rounded-xl p-5 text-center transition-all ${
                      dragOverId === activeSelectedProgram.id 
                        ? 'border-indigo-500 bg-indigo-50/40 scale-98 shadow-inner' 
                        : 'border-slate-300 hover:border-indigo-400 bg-slate-50/30'
                    }`}
                  >
                    <Upload className="h-5 w-5 text-slate-400 mx-auto mb-1.5" />
                    <p className="text-[11px] font-bold text-slate-600">Drag &amp; Drop Bukti Fisik</p>
                    <p className="text-[9px] text-slate-400 mt-0.5 mb-3">Mendukung Gambar, Notulen, SK (Maks 10MB)</p>
                    
                    <input 
                      type="file" 
                      id={`sidebar-file-upload-${activeSelectedProgram.id}`} 
                      ref={fileInputRef}
                      onChange={(e) => handleFileSelect(e, activeSelectedProgram.id)}
                      className="hidden" 
                    />
                    <label 
                      htmlFor={`sidebar-file-upload-${activeSelectedProgram.id}`}
                      className="inline-block text-[10px] text-indigo-600 hover:text-indigo-700 font-bold bg-white hover:bg-indigo-50 border border-indigo-200 shadow-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer select-none"
                    >
                      Unggah Bukti File
                    </label>
                  </div>
                )}
              </div>

              {/* Catatan Evaluasi / Hambatan */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Catatan Evaluasi / Hambatan</p>
                <textarea
                  value={activeSelectedProgram.notes || ''}
                  onChange={(e) => {
                    onUpdateProgramNotes(activeSelectedProgram.id, e.target.value);
                    setSelectedProgram({ ...activeSelectedProgram, notes: e.target.value });
                  }}
                  placeholder="Tambahkan catatan kelancaran program atau hambatan di sini..."
                  rows={2}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-lg transition-all outline-none resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LPPK PRINT PREVIEW MODAL */}
      {isPrintPreviewOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex justify-center items-start p-4 md:p-8" id="lppk-print-modal">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full flex flex-col overflow-hidden animate-fade-in my-4 border border-slate-200">
            {/* Modal Actions Header */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between shrink-0 non-printable">
              <div className="flex items-center gap-2">
                <Printer className="h-4 w-4 text-emerald-400" />
                <span className="font-bold text-xs tracking-wider">PRINTOUT PREVIEW: LAPORAN PELAKSANAAN PROGRAM KERJA (LPPK)</span>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap justify-end">
                <button 
                  type="button"
                  onClick={handleDownloadLPPKPdf}
                  disabled={isDownloadingPdf}
                  id="btn-unduh-pdf-lppk"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {isDownloadingPdf ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  {isDownloadingPdf ? 'Memproses PDF...' : 'Unduh PDF'}
                </button>
                <button 
                  type="button"
                  onClick={handlePrintLPPK}
                  id="btn-print-dokumen-lppk"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Cetak Dokumen
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    setPrintError(null);
                    setIsPrintPreviewOpen(false);
                  }}
                  className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors text-slate-300 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {printError && (
              <div
                id="lppk-popup-warning"
                role="alert"
                className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3 shrink-0"
              >
                <div className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>{printError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPrintError(null)}
                  className="p-0.5 text-amber-700 hover:bg-amber-100 rounded transition-colors cursor-pointer"
                  aria-label="Tutup peringatan"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Document Content */}
            <div ref={lppkSheetRef} className="p-8 md:p-10 bg-white overflow-y-auto print-container flex-1 max-h-[80vh] custom-scrollbar" id="lppk-document-sheet">
              {/* Kop Surat (Letterhead) */}
              <div className="text-center space-y-1 pb-4 border-b-3 border-double border-slate-900">
                <h2 className="font-bold text-base uppercase leading-tight tracking-wider text-slate-900">PEMERINTAH KOTA INDONESIA</h2>
                <h1 className="font-extrabold text-lg uppercase leading-tight tracking-wide text-slate-900">DINAS PENDIDIKAN NASIONAL</h1>
                <h3 className="font-bold text-md uppercase leading-tight tracking-wide text-indigo-950">SMP NEGERI INDONESIA</h3>
                <p className="text-[10px] text-slate-500 italic font-medium">Jalan Pendidikan No. 45, Kecamatan Kurikulum, Kota Belajar • Telp: (021) 123456</p>
              </div>

              {/* Document Title */}
              <div className="text-center mt-5 mb-3 space-y-0.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900 underline">LAPORAN PELAKSANAAN PROGRAM KERJA (LPPK) BIDANG KURIKULUM</h4>
                <p className="text-[10px] text-slate-600 font-semibold uppercase">TAHUN PELAJARAN 2026/2027 • SEMESTER GANJIL</p>
              </div>

              {/* Paragraf Pendahuluan */}
              <p className="lppk-intro text-[11px] text-slate-700 leading-relaxed text-justify mb-4">
                Laporan ini disusun sebagai bentuk pertanggungjawaban pelaksanaan program kerja Bidang Kurikulum SMP Negeri 2 Puriala pada Tahun Pelajaran 2026/2027 Semester Ganjil. Laporan memuat daftar kegiatan, target waktu, penanggung jawab, status pelaksanaan, serta bukti fisik yang telah dihimpun.
              </p>

              {/* LPPK Meta Information */}
              <div className="grid grid-cols-2 gap-4 text-xs text-slate-800 bg-slate-50 p-3.5 rounded-xl mb-3">
                <div className="space-y-1">
                  <p><span className="font-bold text-slate-500 inline-block w-28">Pelapor</span>: {reporterName}</p>
                  <p><span className="font-bold text-slate-500 inline-block w-28">Jabatan</span>: Wakasek Kurikulum</p>
                  <p><span className="font-bold text-slate-500 inline-block w-28">Tanggal Laporan</span>: {printDateFormatted}</p>
                </div>
                <div className="space-y-1">
                  <p><span className="font-bold text-slate-500 inline-block w-28">Penerima</span>: Kepala SMP Negeri 2 Puriala</p>
                  <p><span className="font-bold text-slate-500 inline-block w-28">Jumlah Program</span>: {totalCount} Kegiatan</p>
                  <p className="flex items-center gap-1">
                    <span className="font-bold text-slate-500 inline-block w-28">Tingkat Ketercapaian</span>: 
                    <span className="font-bold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded text-[10px]">
                      {completionRate}% Terlaksana
                    </span>
                  </p>
                </div>
              </div>

              {/* Rekap Status (1 baris ringkas di bawah blok info pelapor) */}
              <div className="lppk-rekap-bar flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 mb-4 bg-slate-50 border border-slate-300 rounded-lg text-[11px] text-slate-800">
                <span>
                  <strong>Selesai:</strong> <span className="font-bold text-emerald-700">{completedCount}</span>
                  {' '}|{' '}
                  <strong>Sedang:</strong> <span className="font-bold text-indigo-700">{inProgressCount}</span>
                  {' '}|{' '}
                  <strong>Belum:</strong> <span className="font-bold text-rose-700">{notStartedCount}</span> program
                </span>
                <span className="font-bold text-emerald-700">
                  Ketercapaian: {completionRate}%
                </span>
              </div>

              {/* Table of Programs */}
              <table className="w-full text-left border border-slate-300 border-collapse mt-2 text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-bold text-slate-800 uppercase">
                    <th className="py-2 px-2.5 border-r border-slate-300 text-center w-10">No</th>
                    <th className="py-2 px-2.5 border-r border-slate-300">Kegiatan / Program Kerja</th>
                    <th className="py-2 px-2.5 border-r border-slate-300">Target Waktu</th>
                    <th className="py-2 px-2.5 border-r border-slate-300">Penanggung Jawab</th>
                    <th className="py-2 px-2.5 border-r border-slate-300 text-center">Status</th>
                    <th className="py-2 px-2.5">Keterangan / Bukti Fisik</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300 text-slate-700">
                  {programs.map((p, index) => (
                    <tr key={p.id} className="border-b border-slate-300 hover:bg-slate-50">
                      <td className="py-2 px-2.5 border-r border-slate-300 text-center">{index + 1}</td>
                      <td className="py-2 px-2.5 border-r border-slate-300 font-bold text-slate-900 leading-snug">{p.program}</td>
                      <td className="py-2 px-2.5 border-r border-slate-300 font-medium">{p.targetWaktu}</td>
                      <td className="py-2 px-2.5 border-r border-slate-300 font-medium">{p.tanggungJawab}</td>
                      <td className="py-2 px-2.5 border-r border-slate-300 text-center">
                        <span className="font-bold uppercase text-[9px]">
                          {p.status}
                        </span>
                      </td>
                      <td className="py-2 px-2.5">
                        <p className="leading-relaxed">{p.notes || '-'}</p>
                        {p.evidenceName && (
                          <p className="text-[9px] text-emerald-600 font-bold mt-1">Bukti: {p.evidenceName}{p.evidenceSize ? ` (${p.evidenceSize})` : ''}</p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Bagian Catatan Kendala dan Tindak Lanjut (hanya tampil jika ada minimal 1 data) */}
              {programsWithIssues.length > 0 && (
                <div className="lppk-kendala-section mt-5" id="lppk-kendala-section">
                  <p className="lppk-kendala-title text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-2">
                    Catatan Kendala dan Tindak Lanjut
                  </p>
                  <table className="lppk-kendala-table w-full text-left border border-slate-300 border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-bold text-slate-800 uppercase">
                        <th className="py-2 px-2.5 border-r border-slate-300 text-center w-10">No</th>
                        <th className="py-2 px-2.5 border-r border-slate-300">Program</th>
                        <th className="py-2 px-2.5 border-r border-slate-300">Kendala</th>
                        <th className="py-2 px-2.5">Solusi / Tindak Lanjut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-300 text-slate-700">
                      {programsWithIssues.map((p, idx) => (
                        <tr key={`kendala-${p.id}`} className="border-b border-slate-300">
                          <td className="py-1.5 px-2.5 border-r border-slate-300 text-center">{idx + 1}</td>
                          <td className="py-1.5 px-2.5 border-r border-slate-300 font-bold text-slate-900 leading-snug">{p.program}</td>
                          <td className="py-1.5 px-2.5 border-r border-slate-300 leading-relaxed">{p.kendala?.trim() || '-'}</td>
                          <td className="py-1.5 px-2.5 leading-relaxed">{p.solusi?.trim() || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Blok Tanda Tangan Resmi */}
              <div className="lppk-signatures mt-8 grid grid-cols-2 gap-12 text-xs text-center text-slate-900 font-medium">
                <div className="space-y-14">
                  <p>Mengetahui,<br /><span className="font-bold">Kepala SMP Negeri 2 Puriala</span></p>
                  <div>
                    <p className="font-bold underline">H. Supardi, M.Pd.</p>
                    <p className="text-[10px] text-slate-500">NIP. 19680321 199203 1 002</p>
                  </div>
                </div>
                <div className="space-y-14">
                  <p>Puriala, {printDateFormatted}<br /><span className="font-bold">Wakasek Kurikulum</span></p>
                  <div>
                    <p className="font-bold underline">{reporterName}</p>
                    <p className="text-[10px] text-slate-500">{reporterNip ? `NIP. ${reporterNip}` : 'NIP. -'}</p>
                  </div>
                </div>
              </div>

              {/* Footer Kecil */}
              <div className="lppk-footer mt-6 pt-2 border-t border-slate-200 text-center text-[9px] text-slate-500">
                Dicetak dari SIMUTU - SMP Negeri 2 Puriala | {printDateFormatted}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD PROGRAM MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex justify-center items-center p-4" id="add-program-modal">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4.5 w-4.5 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-800">Tambah Program Kerja Baru</h3>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Program Kerja / Kegiatan</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: Pelaksanaan Asesmen Akhir Semester"
                  value={newProgramName}
                  onChange={(e) => setNewProgramName(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Semester</label>
                  <select 
                    value={newProgramSemester}
                    onChange={(e) => setNewProgramSemester(e.target.value as '1' | '2')}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg outline-none cursor-pointer"
                  >
                    <option value="1">Semester 1 (Ganjil)</option>
                    <option value="2">Semester 2 (Genap)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Waktu Pelaksanaan</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Contoh: September 2026"
                    value={newProgramTarget}
                    onChange={(e) => setNewProgramTarget(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Penanggung Jawab (PJ)</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: Drs. Ahmad Junaedi / MGMP IPA"
                  value={newProgramPJ}
                  onChange={(e) => setNewProgramPJ(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg outline-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Catatan Pendukung (Opsional)</label>
                <textarea 
                  placeholder="Kebutuhan sarpras atau deskripsi ringkas..."
                  rows={2}
                  value={newProgramNotes}
                  onChange={(e) => setNewProgramNotes(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg outline-none resize-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="add-kendala-program" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kendala / Tantangan (Opsional)</label>
                <textarea
                  id="add-kendala-program"
                  placeholder="Kosongkan jika tidak ada kendala pelaksanaan..."
                  rows={2}
                  value={newProgramKendala}
                  onChange={(e) => setNewProgramKendala(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg outline-none resize-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="add-solusi-program" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Solusi / Tindak Lanjut (Opsional)</label>
                <textarea
                  id="add-solusi-program"
                  placeholder="Kosongkan jika tidak ada solusi / tindak lanjut..."
                  rows={2}
                  value={newProgramSolusi}
                  onChange={(e) => setNewProgramSolusi(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg outline-none resize-none transition-all"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200 transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/10 transition-all"
                >
                  Simpan Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PROGRAM MODAL */}
      {editingProgram && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex justify-center items-center p-4"
          id="edit-program-modal"
          onClick={closeEditModal}
        >
          <div
            className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200 animate-fade-in my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-indigo-600" />
                <div>
                  <h3 className="font-bold text-sm text-slate-800 leading-none">Edit Program Kerja</h3>
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">ID Baris: {editingProgram.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                disabled={isSavingEdit}
                className="p-1 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors cursor-pointer disabled:opacity-50"
                title="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} noValidate className="p-5 space-y-4">
              {editError && (
                <div
                  id="edit-program-error"
                  className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700"
                  role="alert"
                >
                  <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                  <p className="font-medium leading-snug">{editError}</p>
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="edit-nama-program" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Nama Program <span className="text-rose-500">*</span>
                </label>
                <input
                  id="edit-nama-program"
                  type="text"
                  placeholder="Contoh: Pelaksanaan Asesmen Akhir Semester"
                  value={editNama}
                  onChange={(e) => {
                    setEditNama(e.target.value);
                    if (editError) setEditError(null);
                  }}
                  className={`w-full text-xs p-2.5 bg-slate-50 border rounded-lg outline-none transition-all ${
                    editError && !editNama.trim()
                      ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                      : 'border-slate-200 focus:border-indigo-500 focus:bg-white'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="edit-pj-program" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Penanggung Jawab (PJ)
                  </label>
                  <input
                    id="edit-pj-program"
                    type="text"
                    placeholder="Contoh: Wakasek Kurikulum"
                    value={editPJ}
                    onChange={(e) => setEditPJ(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="edit-target-program" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Target Waktu
                  </label>
                  <input
                    id="edit-target-program"
                    type="text"
                    placeholder="Contoh: September 2026"
                    value={editTarget}
                    onChange={(e) => setEditTarget(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="edit-semester-program" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Semester
                  </label>
                  <select
                    id="edit-semester-program"
                    value={editSemester}
                    onChange={(e) => setEditSemester(e.target.value as '1' | '2')}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg outline-none cursor-pointer"
                  >
                    <option value="1">Smt 1 (Ganjil)</option>
                    <option value="2">Smt 2 (Genap)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="edit-tahun-program" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Tahun
                  </label>
                  <input
                    id="edit-tahun-program"
                    type="text"
                    placeholder="Contoh: 2026"
                    value={editTahun}
                    onChange={(e) => setEditTahun(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-deskripsi-program" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Deskripsi (Opsional)
                </label>
                <textarea
                  id="edit-deskripsi-program"
                  placeholder="Deskripsi kegiatan, catatan pelaksanaan, atau hambatan..."
                  rows={3}
                  value={editDeskripsi}
                  onChange={(e) => setEditDeskripsi(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none resize-none transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="edit-kendala-program" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Kendala / Tantangan (Opsional)
                  </label>
                  <textarea
                    id="edit-kendala-program"
                    placeholder="Kosongkan jika tidak ada kendala..."
                    rows={2}
                    value={editKendala}
                    onChange={(e) => setEditKendala(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none resize-none transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="edit-solusi-program" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Solusi / Tindak Lanjut (Opsional)
                  </label>
                  <textarea
                    id="edit-solusi-program"
                    placeholder="Kosongkan jika tidak ada solusi..."
                    rows={2}
                    value={editSolusi}
                    onChange={(e) => setEditSolusi(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none resize-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="edit-bukti-nama" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Bukti Fisik (Nama File)
                  </label>
                  <input
                    id="edit-bukti-nama"
                    type="text"
                    placeholder="Contoh: SK_KOSP_2026.pdf"
                    value={editEvidenceName}
                    onChange={(e) => setEditEvidenceName(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="edit-bukti-url" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Link File Bukti (Opsional)
                  </label>
                  <input
                    id="edit-bukti-url"
                    type="url"
                    placeholder="https://drive.google.com/..."
                    value={editEvidenceUrl}
                    onChange={(e) => setEditEvidenceUrl(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg outline-none transition-all"
                  />
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/70 rounded-lg px-3 py-2 text-[10px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Diperbarui oleh: <strong className="text-slate-700">{currentUserName}</strong>
                </span>
                {editingProgram.updated_at && (
                  <span>Sebelumnya: {formatUpdatedAt(editingProgram.updated_at)}</span>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={isSavingEdit}
                  className="px-4 py-2 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-xl border border-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  id="btn-simpan-edit-program"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-600/15 transition-all cursor-pointer disabled:opacity-60"
                >
                  {isSavingEdit && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {isSavingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
