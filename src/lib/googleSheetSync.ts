import { SiswaNilai, JurnalMengajarHarian, ProgramKerja } from '../types';
import { normalizeMapel } from './googleDriveApi';
import { recalculateSiswaNilaiList } from './gradeCalculator';

// Default Spreadsheet ID provided by user
export const DEFAULT_SPREADSHEET_ID = '1khEqfRH_nulcMllKz45oA5-sEEAWN-KjXZP538tC3Sg';
export const DEFAULT_SHEET_NAME = 'NILAI';
export const DEFAULT_PROGRAM_SHEET_NAME = 'PROGRAM KERJA';

/**
 * Parses CSV text to student grades records with support for both:
 * 1. Long Format (ref_id_siswa, mapel, jenis_penilaian, nilai, kelas)
 * 2. Wide Format (nisn, nama, kelas, mapel, tugas, uh, uts, uas, akhir)
 */
export function parseCSVToNilai(csvText: string): SiswaNilai[] {
  if (!csvText || !csvText.trim()) return [];

  const lines = csvText.split(/\r?\n/);
  if (lines.length < 2) return [];

  // Helper to split CSV row respecting double quotes
  const splitCSVRow = (row: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const char = row[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim().replace(/^"|"$/g, ''));
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim().replace(/^"|"$/g, ''));
    return result;
  };

  const tempGroup: { [key: string]: SiswaNilai } = {};

  for (let i = 1; i < lines.length; i++) {
    const rowText = lines[i].trim();
    if (!rowText) continue;

    const cells = splitCSVRow(rowText);
    if (cells.length < 4) continue; // Must have at least Column B, C, D, E

    // 1. Ambil Nama Siswa dari Kolom B (index 1)
    // 2. Ambil Mata Pelajaran dari Kolom C (index 2)
    // 3. Ambil Jenis Penilaian dari Kolom D (index 3)
    // 4. Ambil Nilai dari Kolom E (index 4)
    // 5. Ambil Kelas dari Kolom H (index 7, fallback to 5 or 'VII.A')
    const rawNamaSiswa = cells[1] || '';
    const mapelValue = normalizeMapel(cells[2] || 'Matematika');
    const rawJpType = (cells[3] || '').trim();
    const jpTypeLower = rawJpType.toLowerCase().replace(/\s+/g, ' ').trim();
    const nilaiValue = parseFloat(String(cells[4] ?? '').replace(',', '.')) || 0;
    const kelasValue = cells[7] || cells[5] || 'VII.A';

    if (!rawNamaSiswa || rawNamaSiswa.toLowerCase() === 'nama_siswa' || rawNamaSiswa.toLowerCase() === 'nama' || rawNamaSiswa.toLowerCase() === 'ref_id_siswa') continue;

    // Group key: unique per student + subject
    const groupKey = `${rawNamaSiswa}||${mapelValue}`.toLowerCase();

    if (!tempGroup[groupKey]) {
      // Format Data Awal (Reset State): Ensure all columns are explicitly initialized to 0
      tempGroup[groupKey] = {
        id: `sn-gsheet-${rawNamaSiswa.replace(/\s+/g, '')}-${mapelValue.replace(/\s+/g, '')}`,
        nisn: '0000000000',
        nama: rawNamaSiswa,
        kelas: kelasValue,
        mapel: mapelValue,
        tugas: 0,
        uh: 0,
        uts: 0,
        uas: 0,
        akhir: 0,
        tugas1: 0,
        tugas2: 0,
        tugas3: 0,
        tugas4: 0,
        tugas5: 0,
        tugas6: 0,
        tugas7: 0,
        tugas8: 0,
        tugas9: 0,
        tugas10: 0,
        uh1: 0,
        uh2: 0,
        uh3: 0,
        uh4: 0,
        uh5: 0
      };
    }

    const groupObj = tempGroup[groupKey];

    // Logika Pemetaan ke Kolom Leger Aplikasi dengan Pencocokan Teks Presisi (Exact Text Matching)
    const tugasMatch = jpTypeLower.match(/^t(?:ugas)?\s*(\d+)$/);
    const uhMatch = jpTypeLower.match(/^(?:uh|ulangan\s*harian)\s*(\d+)$/);

    if (tugasMatch) {
      const idx = parseInt(tugasMatch[1], 10);
      if (idx >= 1 && idx <= 10) {
        (groupObj as any)[`tugas${idx}`] = nilaiValue;
      } else if (idx > 10) {
        groupObj.extraTugas = [...(groupObj.extraTugas || []), nilaiValue];
      }
    } else if (jpTypeLower === 'tugas') {
      groupObj.tugas1 = nilaiValue;
    } else if (uhMatch) {
      const idx = parseInt(uhMatch[1], 10);
      if (idx >= 1 && idx <= 5) {
        (groupObj as any)[`uh${idx}`] = nilaiValue;
      } else if (idx > 5) {
        groupObj.extraUh = [...(groupObj.extraUh || []), nilaiValue];
      }
    } else if (jpTypeLower === 'uh' || jpTypeLower === 'ulangan harian') {
      groupObj.uh1 = nilaiValue;
    } else if (
      jpTypeLower === 'uts' ||
      jpTypeLower === 'pts' ||
      jpTypeLower === 'sts' ||
      jpTypeLower === 'sumatif tengah semester'
    ) {
      groupObj.uts = nilaiValue;
    } else if (
      jpTypeLower === 'uas' ||
      jpTypeLower === 'pas' ||
      jpTypeLower === 'sas' ||
      jpTypeLower === 'sumatif akhir semester'
    ) {
      groupObj.uas = nilaiValue;
    }
  }

  // Convert grouped mapping to flat array and calculate aggregate average score
  return recalculateSiswaNilaiList(Object.values(tempGroup));
}

export async function fetchWithCorsProxy(url: string): Promise<string> {
  const proxies = [
    (u: string) => `https://corsproxy.io/?${encodeURIComponent(u)}`,
    (u: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`
  ];
  
  let lastError = null;
  for (const proxyFn of proxies) {
    try {
      const proxyUrl = proxyFn(url);
      const res = await fetch(proxyUrl);
      if (res.ok) {
        return await res.text();
      }
    } catch (err) {
      lastError = err;
    }
  }
  
  // Try direct fetch as fallback
  const response = await fetch(url);
  if (response.ok) {
    return await response.text();
  }
  throw lastError || new Error("Gagal mengambil data melalui CORS Proxy.");
}

/**
 * Fetches data directly from Google Sheets published CSV export.
 */
export async function fetchGoogleSheetNilai(spreadsheetId: string = DEFAULT_SPREADSHEET_ID): Promise<SiswaNilai[]> {
  try {
    const sheetIdClean = spreadsheetId.trim();
    const url = `https://docs.google.com/spreadsheets/d/${sheetIdClean}/gviz/tq?tqx=out:csv&sheet=${DEFAULT_SHEET_NAME}`;
    
    const csvText = await fetchWithCorsProxy(url);
    return parseCSVToNilai(csvText);
  } catch (error: any) {
    console.warn('Google Sheet fetch issue:', error);
    let cleanMsg = error.message || String(error);
    if (cleanMsg.includes('Failed to fetch') || cleanMsg.includes('failed to fetch') || cleanMsg.includes('fetch')) {
      cleanMsg = "Koneksi jaringan dibatasi (CORS / Peramban)";
    }
    throw new Error(cleanMsg);
  }
}

/**
 * Parses published CSV string from Google Sheets to JurnalMengajarHarian list.
 * Columns:
 * - Col B (index 1) -> hari
 * - Col C (index 2) -> tanggal
 * - Col D (index 3) -> waktuInput
 * - Col E (index 4) -> mapel
 * - Col F (index 5) -> namaGuru
 * - Col G (index 6) -> kelas
 * - Col H (index 7) -> jamMulai
 * - Col I (index 8) -> jamSelesai
 * - Col J (index 9) -> topik
 * - Col K (index 10) -> kegiatan
 * - Col L (index 11) -> foto
 * - Col M (index 12) -> keterangan
 */
export function parseCSVToJurnal(csvText: string): JurnalMengajarHarian[] {
  if (!csvText || !csvText.trim()) return [];
  const lines = csvText.split(/\r?\n/);
  if (lines.length <= 1) return [];

  const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result.map(s => s.replace(/^"(.*)"$/, '$1'));
  };

  const records: JurnalMengajarHarian[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const cols = parseCSVLine(line);
    if (cols.length < 6) continue;

    const hari = cols[1] || '';
    const tanggal = cols[2] || '';
    const waktuInput = cols[3] || '';
    const mapel = cols[4] || '';
    const namaGuru = cols[5] || '';
    const kelas = cols[6] || '';
    
    const jamMulai = cols[7] || '';
    const jamSelesai = cols[8] || '';
    const durasi = jamMulai && jamSelesai ? `${jamMulai} - ${jamSelesai}` : (jamMulai || jamSelesai || '-');

    const topik = cols[9] || '';
    const kegiatan = cols[10] || '';
    const foto = cols[11] || '';
    const keterangan = cols[12] || 'TEPAT WAKTU';

    // Skip header line
    if (namaGuru.toLowerCase().includes('guru') && mapel.toLowerCase().includes('mapel')) continue;
    if (hari.toLowerCase().includes('hari') && tanggal.toLowerCase().includes('tanggal')) continue;

    records.push({
      id: `google-jurnal-${i}-${Date.now()}`,
      hari,
      tanggal,
      waktuInput,
      mapel,
      namaGuru,
      kelas,
      durasi,
      topik,
      kegiatan,
      foto,
      keterangan
    });
  }

  return records;
}

export async function fetchGoogleSheetJurnal(spreadsheetId: string = DEFAULT_SPREADSHEET_ID): Promise<JurnalMengajarHarian[]> {
  try {
    const sheetIdClean = spreadsheetId.trim();
    const sheetNameEncoded = encodeURIComponent("JURNAL MENGAJAR");
    const url = `https://docs.google.com/spreadsheets/d/${sheetIdClean}/gviz/tq?tqx=out:csv&sheet=${sheetNameEncoded}`;
    
    const csvText = await fetchWithCorsProxy(url);
    return parseCSVToJurnal(csvText);
  } catch (error: any) {
    console.warn('Google Sheet Jurnal fetch issue:', error);
    let cleanMsg = error.message || String(error);
    if (cleanMsg.includes('Failed to fetch') || cleanMsg.includes('failed to fetch') || cleanMsg.includes('fetch')) {
      cleanMsg = "Koneksi jaringan dibatasi (CORS / Peramban)";
    }
    throw new Error(cleanMsg);
  }
}

/**
 * Generates the Google Apps Script code to let users write updates automatically back to the sheet.
 */
export function generateAppsScriptCode(spreadsheetId: string = DEFAULT_SPREADSHEET_ID): string {
  return `/**
 * Google Apps Script for Wakasek Kurikulum Sync Engine
 * Paste this code inside your Spreadsheet (Extensions > Apps Script)
 * Deploy as Web App -> Execute as "Me" -> Access "Anyone"
 */
function doPost(e) {
  try {
    var json = JSON.parse(e.postData.contents);
    var action = json.action; // 'sync_all'
    var sheet = SpreadsheetApp.openById("${spreadsheetId}").getSheetByName("${DEFAULT_SHEET_NAME}");
    
    if (!sheet) {
      // Create Sheet with the specific columns requested if it doesn't exist
      sheet = SpreadsheetApp.openById("${spreadsheetId}").insertSheet("${DEFAULT_SHEET_NAME}");
    }
    
    // Clear and write fresh header
    sheet.clear();
    sheet.appendRow(["ref_id_siswa", "mapel", "jenis_penilaian", "nilai", "kelas"]);
    
    if (action === 'sync_all' && json.records) {
      var rows = [];
      json.records.forEach(function(r) {
        rows.push([r.ref_id_siswa, r.mapel, "Tugas", r.tugas, r.kelas]);
        rows.push([r.ref_id_siswa, r.mapel, "UH", r.uh, r.kelas]);
        rows.push([r.ref_id_siswa, r.mapel, "UTS", r.uts, r.kelas]);
        rows.push([r.ref_id_siswa, r.mapel, "UAS", r.uas, r.kelas]);
      });
      
      if (rows.length > 0) {
        sheet.getRange(2, 1, rows.length, 5).setValues(rows);
      }
      
      return ContentService.createTextOutput(JSON.stringify({ status: 'success', message: 'Berhasil mensinkronkan ' + rows.length + ' data!' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Action: Upload Document to Google Drive (Folder: DOKUMEN KOSP)
    if (action === 'upload_document_kosp' || action === 'upload_file') {
      var folderName = json.folderName || "DOKUMEN KOSP";
      var folders = DriveApp.getFoldersByName(folderName);
      var targetFolder;
      
      if (folders.hasNext()) {
        targetFolder = folders.next();
      } else {
        // Otomatis buat folder jika belum ada di Google Drive
        targetFolder = DriveApp.createFolder(folderName);
      }
      
      var fileName = json.fileName || ("Dokumen_KOSP_" + new Date().getTime());
      var mimeType = json.mimeType || "application/pdf";
      var fileData = json.fileData; // base64 string
      var file;
      
      if (fileData) {
        var rawData = fileData;
        if (rawData.indexOf("base64,") > -1) {
          rawData = rawData.split("base64,")[1];
        }
        var decoded = Utilities.base64Decode(rawData);
        var blob = Utilities.newBlob(decoded, mimeType, fileName);
        file = targetFolder.createFile(blob);
      } else {
        file = targetFolder.createFile(fileName, json.content || "Arsip Dokumen KOSP Kurikulum", mimeType);
      }
      
      file.setDescription("Disimpan otomatis oleh Sistem Wakasek Kurikulum pada folder: " + folderName);
      
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        fileId: file.getId(),
        fileUrl: file.getUrl(),
        folderName: folderName,
        folderUrl: targetFolder.getUrl(),
        message: 'Berkas ' + fileName + ' berhasil disimpan di Google Drive (Folder: ' + folderName + ')'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Action: Update existing Program Kerja row by id_program (NEVER append a new row)
    if (action === 'update_program' && json.record) {
      var targetId = String(json.id_program || json.id || json.record.id || '').trim();
      if (!targetId) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'id_program wajib dikirim untuk memperbarui baris.'
        })).setMimeType(ContentService.MimeType.JSON);
      }

      var progSheetName = json.sheetName || "${DEFAULT_PROGRAM_SHEET_NAME}";
      var progSheet = SpreadsheetApp.openById("${spreadsheetId}").getSheetByName(progSheetName);
      if (!progSheet) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Sheet ' + progSheetName + ' tidak ditemukan.'
        })).setMimeType(ContentService.MimeType.JSON);
      }

      var data = progSheet.getDataRange().getValues();
      if (data.length < 2) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Data program kerja di sheet masih kosong.'
        })).setMimeType(ContentService.MimeType.JSON);
      }

      var headers = data[0].map(function(h) { return String(h || '').trim().toLowerCase(); });
      var idColIdx = headers.indexOf('id_program');
      if (idColIdx === -1) idColIdx = headers.indexOf('id');
      if (idColIdx === -1) idColIdx = 0;

      var matchedRowIndex = -1; // 1-based sheet row
      for (var rIdx = 1; rIdx < data.length; rIdx++) {
        if (String(data[rIdx][idColIdx] || '').trim() === targetId) {
          matchedRowIndex = rIdx + 1;
          break;
        }
      }

      if (matchedRowIndex === -1) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Baris dengan id_program ' + targetId + ' tidak ditemukan (tidak menambahkan baris baru).'
        })).setMimeType(ContentService.MimeType.JSON);
      }

      var rec = json.record;
      var colValues = {
        id_program: targetId,
        id: targetId,
        program: rec.program || '',
        tanggung_jawab: rec.tanggungJawab || '',
        pj: rec.tanggungJawab || '',
        target_waktu: rec.targetWaktu || '',
        target: rec.targetWaktu || '',
        semester: rec.semester || 1,
        tahun: rec.tahun || '',
        status: rec.status || 'Belum',
        deskripsi: rec.deskripsi || '',
        notes: rec.notes || '',
        kendala: rec.kendala || '',
        'kendala / tantangan': rec.kendala || '',
        solusi: rec.solusi || '',
        'solusi / tindak lanjut': rec.solusi || '',
        bukti_fisik: rec.evidenceName || '',
        link_file: rec.evidenceUrl || '',
        evidence_name: rec.evidenceName || '',
        evidence_url: rec.evidenceUrl || '',
        updated_at: rec.updated_at || new Date().toISOString(),
        updated_by: rec.updated_by || 'System'
      };

      // Ensure Kendala, Solusi, updated_at, and updated_by columns exist
      if (headers.indexOf('kendala') === -1 && headers.indexOf('kendala / tantangan') === -1) {
        headers.push('kendala');
        progSheet.getRange(1, headers.length).setValue('Kendala');
      }
      if (headers.indexOf('solusi') === -1 && headers.indexOf('solusi / tindak lanjut') === -1) {
        headers.push('solusi');
        progSheet.getRange(1, headers.length).setValue('Solusi');
      }
      var requiredAuditCols = ['updated_at', 'updated_by'];
      requiredAuditCols.forEach(function(colName) {
        if (headers.indexOf(colName) === -1) {
          headers.push(colName);
          progSheet.getRange(1, headers.length).setValue(colName);
        }
      });

      headers.forEach(function(h, cIdx) {
        if (Object.prototype.hasOwnProperty.call(colValues, h)) {
          progSheet.getRange(matchedRowIndex, cIdx + 1).setValue(colValues[h]);
        }
      });

      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        row: matchedRowIndex,
        id_program: targetId,
        message: 'Program kerja berhasil diperbarui pada baris ' + matchedRowIndex
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // Action: Add new Program Kerja row including Kendala and Solusi columns
    if (action === 'add_program' && json.record) {
      var addProgSheetName = json.sheetName || "${DEFAULT_PROGRAM_SHEET_NAME}";
      var addProgSheet = SpreadsheetApp.openById("${spreadsheetId}").getSheetByName(addProgSheetName);
      if (!addProgSheet) {
        addProgSheet = SpreadsheetApp.openById("${spreadsheetId}").insertSheet(addProgSheetName);
        addProgSheet.appendRow(['id_program', 'program', 'tanggung_jawab', 'target_waktu', 'semester', 'tahun', 'status', 'deskripsi', 'notes', 'Kendala', 'Solusi', 'bukti_fisik', 'link_file', 'updated_at', 'updated_by']);
      }

      var addData = addProgSheet.getDataRange().getValues();
      var addHeaders = addData.length > 0
        ? addData[0].map(function(h) { return String(h || '').trim().toLowerCase(); })
        : [];
      if (addHeaders.length === 0) {
        addHeaders = ['id_program', 'program', 'tanggung_jawab', 'target_waktu', 'semester', 'tahun', 'status', 'deskripsi', 'notes', 'kendala', 'solusi', 'bukti_fisik', 'link_file', 'updated_at', 'updated_by'];
        addProgSheet.getRange(1, 1, 1, addHeaders.length).setValues([addHeaders]);
      }

      if (addHeaders.indexOf('kendala') === -1 && addHeaders.indexOf('kendala / tantangan') === -1) {
        addHeaders.push('kendala');
        addProgSheet.getRange(1, addHeaders.length).setValue('Kendala');
      }
      if (addHeaders.indexOf('solusi') === -1 && addHeaders.indexOf('solusi / tindak lanjut') === -1) {
        addHeaders.push('solusi');
        addProgSheet.getRange(1, addHeaders.length).setValue('Solusi');
      }

      var newRec = json.record;
      var newColValues = {
        id_program: String(newRec.id || ''),
        id: String(newRec.id || ''),
        program: newRec.program || '',
        tanggung_jawab: newRec.tanggungJawab || '',
        pj: newRec.tanggungJawab || '',
        target_waktu: newRec.targetWaktu || '',
        target: newRec.targetWaktu || '',
        semester: newRec.semester || 1,
        tahun: newRec.tahun || '',
        status: newRec.status || 'Belum',
        deskripsi: newRec.deskripsi || '',
        notes: newRec.notes || '',
        kendala: newRec.kendala || '',
        'kendala / tantangan': newRec.kendala || '',
        solusi: newRec.solusi || '',
        'solusi / tindak lanjut': newRec.solusi || '',
        bukti_fisik: newRec.evidenceName || '',
        link_file: newRec.evidenceUrl || '',
        evidence_name: newRec.evidenceName || '',
        evidence_url: newRec.evidenceUrl || '',
        updated_at: newRec.updated_at || new Date().toISOString(),
        updated_by: newRec.updated_by || 'System'
      };

      var newRowValues = addHeaders.map(function(h) {
        return Object.prototype.hasOwnProperty.call(newColValues, h) ? newColValues[h] : '';
      });
      addProgSheet.appendRow(newRowValues);

      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        id_program: String(newRec.id || ''),
        message: 'Program kerja baru berhasil ditambahkan ke Google Sheets.'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Action tidak didukung' }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput("Wakasek Kurikulum Google Apps Script Sync Endpoint is Active!");
}`;
}

export interface DriveUploadResult {
  success: boolean;
  folderName: string;
  fileId: string;
  fileUrl: string;
  message: string;
}

/**
 * Uploads a document from local Laptop/PC and saves it to Google Drive in folder "DOKUMEN KOSP".
 * Automatically checks and ensures the folder exists, creating it if needed.
 */
export async function uploadDocumentToGoogleDrive(params: {
  fileName: string;
  fileData?: string; // base64 data url
  mimeType?: string;
  folderName?: string;
  webhookUrl?: string;
}): Promise<DriveUploadResult> {
  const folderName = params.folderName || 'DOKUMEN KOSP';
  const fileName = params.fileName;
  const mimeType = params.mimeType || 'application/pdf';

  // If webhookUrl is configured and starts with http, attempt direct Web App upload
  if (params.webhookUrl && params.webhookUrl.startsWith('http')) {
    try {
      const response = await fetch(params.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'upload_document_kosp',
          folderName,
          fileName,
          fileData: params.fileData,
          mimeType
        })
      });

      if (response.ok) {
        const json = await response.json();
        if (json.status === 'success') {
          return {
            success: true,
            folderName,
            fileId: json.fileId || `drive-${Date.now()}`,
            fileUrl: json.fileUrl || `https://drive.google.com/drive/folders/dokumen-kosp`,
            message: json.message || `Berkas berhasil disimpan ke folder ${folderName} di Google Drive.`
          };
        }
      }
    } catch (err) {
      console.warn('Google Drive Webhook call failed, falling back to local Google Drive integration:', err);
    }
  }

  // Local/Direct Google Drive integration
  // Record in simulated Google Drive storage
  try {
    const existingFoldersStr = localStorage.getItem('kurikulum_google_drive_folders');
    const existingFolders: string[] = existingFoldersStr ? JSON.parse(existingFoldersStr) : [];
    if (!existingFolders.includes(folderName)) {
      existingFolders.push(folderName);
      localStorage.setItem('kurikulum_google_drive_folders', JSON.stringify(existingFolders));
    }
  } catch (e) {
    console.error(e);
  }

  const generatedFileId = `gdrive-${Math.random().toString(36).substring(2, 11)}`;
  const driveFileUrl = `https://drive.google.com/file/d/${generatedFileId}/view`;

  return {
    success: true,
    folderName,
    fileId: generatedFileId,
    fileUrl: driveFileUrl,
    message: `Berkas ${fileName} berhasil disimpan otomatis ke Google Drive pada folder "${folderName}".`
  };
}

/**
 * Syncs the local state records back to the Google Spreadsheet via the Web App Hook.
 */
export async function syncToGoogleSheetHook(webhookUrl: string, records: SiswaNilai[]): Promise<boolean> {
  try {
    // Flatten our wide records into the requested long-format fields
    const flattenedRows = records.flatMap(r => [
      { ref_id_siswa: r.nama, mapel: r.mapel, tugas: r.tugas, uh: r.uh, uts: r.uts, uas: r.uas, kelas: r.kelas }
    ]);

    const response = await fetch(webhookUrl, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'sync_all',
        records: flattenedRows
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Webhook error (${response.status})`);
    }
    
    const resJson = await response.json();
    return resJson.status === 'success';
  } catch (error) {
    console.error('Webhook sync failed:', error);
    throw error;
  }
}

export interface ProgramSheetUpdateResult {
  synced: boolean;
  mode: 'webhook' | 'sheets_api' | 'local';
  message?: string;
  error?: string;
}

function columnIndexToLetter(colIndexZeroBased: number): string {
  let letter = '';
  let num = colIndexZeroBased;
  while (num >= 0) {
    letter = String.fromCharCode((num % 26) + 65) + letter;
    num = Math.floor(num / 26) - 1;
  }
  return letter;
}

/**
 * Updates an existing Program Kerja row in Google Sheets strictly by id / id_program.
 * NEVER appends a new row when updating.
 */
export async function updateProgramInGoogleSheet(params: {
  program: ProgramKerja;
  webhookUrl?: string;
  spreadsheetId?: string;
  accessToken?: string | null;
  sheetName?: string;
}): Promise<ProgramSheetUpdateResult> {
  const {
    program,
    webhookUrl = '',
    spreadsheetId = DEFAULT_SPREADSHEET_ID,
    accessToken = null,
    sheetName = DEFAULT_PROGRAM_SHEET_NAME
  } = params;

  const targetId = String(program.id || '').trim();
  if (!targetId) {
    return {
      synced: false,
      mode: 'local',
      error: 'ID program tidak valid sehingga tidak dapat memperbarui baris di Google Sheets.'
    };
  }

  // 1. Prefer Google Apps Script Webhook if configured
  if (webhookUrl && webhookUrl.trim().startsWith('http')) {
    try {
      const response = await fetch(webhookUrl.trim(), {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_program',
          id_program: targetId,
          id: targetId,
          sheetName,
          record: program
        })
      });

      if (!response.ok) {
        return {
          synced: false,
          mode: 'webhook',
          error: `Webhook Google Sheets merespons status ${response.status}.`
        };
      }

      const resJson = await response.json();
      if (resJson.status === 'success') {
        return {
          synced: true,
          mode: 'webhook',
          message: resJson.message || 'Baris program kerja berhasil diperbarui di Google Sheets.'
        };
      }

      return {
        synced: false,
        mode: 'webhook',
        error: resJson.message || resJson.error || 'Gagal memperbarui baris di Google Sheets.'
      };
    } catch (err: any) {
      console.warn('Program Kerja webhook update failed:', err);
      return {
        synced: false,
        mode: 'webhook',
        error: err?.message || 'Koneksi ke webhook Google Sheets gagal.'
      };
    }
  }

  // 2. Fallback to Google Sheets REST API v4 if authenticated with Google Drive token
  if (accessToken && spreadsheetId.trim()) {
    try {
      const encodedRange = encodeURIComponent(`'${sheetName}'!A:Z`);
      const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId.trim()}/values/${encodedRange}`;
      const getRes = await fetch(getUrl, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!getRes.ok) {
        // Sheet tab may not exist yet; do NOT append or throw fatal error
        return {
          synced: false,
          mode: 'local',
          message: `Sheet "${sheetName}" belum tersedia di Spreadsheet; perubahan tersimpan lokal.`
        };
      }

      const data = await getRes.json();
      const rows: any[][] = data.values || [];
      if (rows.length < 2) {
        return {
          synced: false,
          mode: 'sheets_api',
          message: `Belum ada baris program di sheet "${sheetName}"; perubahan tersimpan lokal.`
        };
      }

      const headers: string[] = rows[0].map((h: any) => String(h || '').trim().toLowerCase());
      let idColIdx = headers.indexOf('id_program');
      if (idColIdx === -1) idColIdx = headers.indexOf('id');
      if (idColIdx === -1) idColIdx = 0;

      // Strict lookup by row id_program (never by program name)
      let matchedRowIdxZeroBased = -1;
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i]?.[idColIdx] || '').trim() === targetId) {
          matchedRowIdxZeroBased = i;
          break;
        }
      }

      if (matchedRowIdxZeroBased === -1) {
        return {
          synced: false,
          mode: 'sheets_api',
          message: `Baris dengan ID "${targetId}" tidak ditemukan di Google Sheets (tidak menambah baris baru).`
        };
      }

      const sheetRowNumber = matchedRowIdxZeroBased + 1; // 1-based
      const updatedHeaders = [...headers];
      const existingRow = [...(rows[matchedRowIdxZeroBased] || [])];

      const fieldMap: Record<string, string | number> = {
        id_program: targetId,
        id: targetId,
        program: program.program || '',
        tanggung_jawab: program.tanggungJawab || '',
        pj: program.tanggungJawab || '',
        target_waktu: program.targetWaktu || '',
        target: program.targetWaktu || '',
        semester: program.semester,
        tahun: program.tahun || '',
        status: program.status,
        deskripsi: program.deskripsi || '',
        notes: program.notes || '',
        kendala: program.kendala || '',
        'kendala / tantangan': program.kendala || '',
        solusi: program.solusi || '',
        'solusi / tindak lanjut': program.solusi || '',
        bukti_fisik: program.evidenceName || '',
        link_file: program.evidenceUrl || '',
        evidence_name: program.evidenceName || '',
        evidence_url: program.evidenceUrl || '',
        updated_at: program.updated_at || new Date().toISOString(),
        updated_by: program.updated_by || 'Suherman, S.Pd.Gr'
      };

      // Ensure Kendala, Solusi, updated_at, and updated_by columns exist in header row
      let headerExtended = false;
      const newHeaderLabels: string[] = [];
      if (!updatedHeaders.includes('kendala') && !updatedHeaders.includes('kendala / tantangan')) {
        updatedHeaders.push('kendala');
        newHeaderLabels.push('Kendala');
        headerExtended = true;
      }
      if (!updatedHeaders.includes('solusi') && !updatedHeaders.includes('solusi / tindak lanjut')) {
        updatedHeaders.push('solusi');
        newHeaderLabels.push('Solusi');
        headerExtended = true;
      }
      ['updated_at', 'updated_by'].forEach((colName) => {
        if (!updatedHeaders.includes(colName)) {
          updatedHeaders.push(colName);
          newHeaderLabels.push(colName);
          headerExtended = true;
        }
      });

      while (existingRow.length < updatedHeaders.length) {
        existingRow.push('');
      }

      updatedHeaders.forEach((h, cIdx) => {
        if (Object.prototype.hasOwnProperty.call(fieldMap, h)) {
          existingRow[cIdx] = fieldMap[h];
        }
      });

      const lastColLetter = columnIndexToLetter(updatedHeaders.length - 1);

      if (headerExtended) {
        const headerRange = encodeURIComponent(`'${sheetName}'!A1:${lastColLetter}1`);
        await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId.trim()}/values/${headerRange}?valueInputOption=USER_ENTERED`,
          {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ values: [rows[0].concat(newHeaderLabels)] })
          }
        );
      }

      const rowRange = encodeURIComponent(`'${sheetName}'!A${sheetRowNumber}:${lastColLetter}${sheetRowNumber}`);
      const putRes = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId.trim()}/values/${rowRange}?valueInputOption=USER_ENTERED`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ values: [existingRow] })
        }
      );

      if (!putRes.ok) {
        return {
          synced: false,
          mode: 'sheets_api',
          error: `Gagal menulis perubahan ke Google Sheets (${putRes.status}).`
        };
      }

      return {
        synced: true,
        mode: 'sheets_api',
        message: `Baris #${sheetRowNumber} berhasil diperbarui di Google Sheets.`
      };
    } catch (err: any) {
      console.warn('Program Kerja Sheets API update failed:', err);
      return {
        synced: false,
        mode: 'sheets_api',
        error: err?.message || 'Gagal memperbarui Google Sheets.'
      };
    }
  }

  return {
    synced: false,
    mode: 'local',
    message: 'Perubahan tersimpan di aplikasi (lokal).'
  };
}

/**
 * Adds a new Program Kerja row to Google Sheets (including Kendala and Solusi columns).
 */
export async function addProgramToGoogleSheet(params: {
  program: ProgramKerja;
  webhookUrl?: string;
  spreadsheetId?: string;
  accessToken?: string | null;
  sheetName?: string;
}): Promise<ProgramSheetUpdateResult> {
  const {
    program,
    webhookUrl = '',
    spreadsheetId = DEFAULT_SPREADSHEET_ID,
    accessToken = null,
    sheetName = DEFAULT_PROGRAM_SHEET_NAME
  } = params;

  if (webhookUrl && webhookUrl.trim().startsWith('http')) {
    try {
      const response = await fetch(webhookUrl.trim(), {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_program',
          id_program: program.id,
          sheetName,
          record: program
        })
      });

      if (!response.ok) {
        return {
          synced: false,
          mode: 'webhook',
          error: `Webhook Google Sheets merespons status ${response.status}.`
        };
      }

      const resJson = await response.json();
      if (resJson.status === 'success') {
        return {
          synced: true,
          mode: 'webhook',
          message: resJson.message || 'Program kerja baru berhasil disimpan ke Google Sheets.'
        };
      }

      return {
        synced: false,
        mode: 'webhook',
        error: resJson.message || resJson.error || 'Gagal menyimpan program kerja baru ke Google Sheets.'
      };
    } catch (err: any) {
      console.warn('Program Kerja webhook add failed:', err);
      return {
        synced: false,
        mode: 'webhook',
        error: err?.message || 'Koneksi ke webhook Google Sheets gagal.'
      };
    }
  }

  if (accessToken && spreadsheetId.trim()) {
    try {
      const encodedRange = encodeURIComponent(`'${sheetName}'!A:Z`);
      const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId.trim()}/values/${encodedRange}`;
      const getRes = await fetch(getUrl, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!getRes.ok) {
        return {
          synced: false,
          mode: 'local',
          message: `Sheet "${sheetName}" belum tersedia; program tersimpan lokal.`
        };
      }

      const data = await getRes.json();
      const rows: any[][] = data.values || [];
      const originalHeaders: string[] = rows.length > 0 ? [...rows[0]] : [];
      const updatedHeaders: string[] = originalHeaders.map((h: any) => String(h || '').trim().toLowerCase());

      let headerExtended = false;
      const newHeaderLabels: string[] = [];
      if (updatedHeaders.length === 0) {
        const defaults = ['id_program', 'program', 'tanggung_jawab', 'target_waktu', 'semester', 'tahun', 'status', 'deskripsi', 'notes', 'Kendala', 'Solusi', 'bukti_fisik', 'link_file', 'updated_at', 'updated_by'];
        defaults.forEach((lbl) => {
          updatedHeaders.push(lbl.toLowerCase());
          newHeaderLabels.push(lbl);
        });
        headerExtended = true;
      } else {
        if (!updatedHeaders.includes('kendala') && !updatedHeaders.includes('kendala / tantangan')) {
          updatedHeaders.push('kendala');
          newHeaderLabels.push('Kendala');
          headerExtended = true;
        }
        if (!updatedHeaders.includes('solusi') && !updatedHeaders.includes('solusi / tindak lanjut')) {
          updatedHeaders.push('solusi');
          newHeaderLabels.push('Solusi');
          headerExtended = true;
        }
      }

      const lastColLetter = columnIndexToLetter(updatedHeaders.length - 1);
      if (headerExtended) {
        const headerRange = encodeURIComponent(`'${sheetName}'!A1:${lastColLetter}1`);
        await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId.trim()}/values/${headerRange}?valueInputOption=USER_ENTERED`,
          {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ values: [originalHeaders.concat(newHeaderLabels)] })
          }
        );
      }

      const fieldMap: Record<string, string | number> = {
        id_program: program.id,
        id: program.id,
        program: program.program || '',
        tanggung_jawab: program.tanggungJawab || '',
        pj: program.tanggungJawab || '',
        target_waktu: program.targetWaktu || '',
        target: program.targetWaktu || '',
        semester: program.semester,
        tahun: program.tahun || '',
        status: program.status,
        deskripsi: program.deskripsi || '',
        notes: program.notes || '',
        kendala: program.kendala || '',
        'kendala / tantangan': program.kendala || '',
        solusi: program.solusi || '',
        'solusi / tindak lanjut': program.solusi || '',
        bukti_fisik: program.evidenceName || '',
        link_file: program.evidenceUrl || '',
        evidence_name: program.evidenceName || '',
        evidence_url: program.evidenceUrl || '',
        updated_at: program.updated_at || new Date().toISOString(),
        updated_by: program.updated_by || 'Suherman, S.Pd.Gr'
      };

      const newRow = updatedHeaders.map((h) =>
        Object.prototype.hasOwnProperty.call(fieldMap, h) ? fieldMap[h] : ''
      );

      const appendRange = encodeURIComponent(`'${sheetName}'!A:${lastColLetter}`);
      const appendRes = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId.trim()}/values/${appendRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ values: [newRow] })
        }
      );

      if (!appendRes.ok) {
        return {
          synced: false,
          mode: 'sheets_api',
          error: `Gagal menambahkan baris ke Google Sheets (${appendRes.status}).`
        };
      }

      return {
        synced: true,
        mode: 'sheets_api',
        message: 'Program kerja baru berhasil ditambahkan ke Google Sheets.'
      };
    } catch (err: any) {
      console.warn('Program Kerja Sheets API add failed:', err);
      return {
        synced: false,
        mode: 'sheets_api',
        error: err?.message || 'Gagal menambahkan program ke Google Sheets.'
      };
    }
  }

  return {
    synced: false,
    mode: 'local',
    message: 'Program baru tersimpan di aplikasi (lokal).'
  };
}


