import * as XLSX from 'xlsx';
import { RawReagentRecord } from '../types';

export interface ParseResult {
  records: RawReagentRecord[];
  totalParsedRows: number;
  cappedRows: boolean;
  missingColumnErrors: string[];
  mappingUsed: Record<string, string>;
  rawHeaders: string[];
}

export const CANONICAL_COLUMNS: Array<{ key: keyof RawReagentRecord; label: string; required: boolean; aliases: string[] }> = [
  { key: 'reagent_id', label: '시약 ID', required: true, aliases: ['reagent_id', 'reagentid', 'id', '시약id', '시약코드', '코드', '관리번호', '번호'] },
  { key: 'reagent_name', label: '시약명', required: true, aliases: ['reagent_name', 'reagentname', 'name', '시약명', '품명', '물질명', '화학물질명', '약품명'] },
  { key: 'cas_no', label: 'CAS No.', required: true, aliases: ['cas_no', 'casno', 'cas', 'cas_number', 'cas번호', 'cas no', 'cas 번호'] },
  { key: 'hazard_class', label: '위험물 등급', required: true, aliases: ['hazard_class', 'hazardclass', 'hazard', '위험물', '위험물등급', '위험성', '유해위험성'] },
  { key: 'storage_temp', label: '보관 온도', required: true, aliases: ['storage_temp', 'storagetemp', 'temp', '보관온도', '저장온도', '온도'] },
  { key: 'location', label: '보관 위치', required: true, aliases: ['location', 'storage_location', 'loc', '보관위치', '위치', '시약장', '시약장위치'] },
  { key: 'init_qty', label: '초기량', required: true, aliases: ['init_qty', 'initqty', 'initial_qty', '초기량', '초기입고량', '입고수량', '초기수량'] },
  { key: 'remain_qty', label: '현재 잔량', required: false, aliases: ['remain_qty', 'remainqty', 'remaining_qty', '잔량', '현재잔량', '재고량', '남은수량'] },
  { key: 'qty_unit', label: '단위', required: true, aliases: ['qty_unit', 'qtyunit', 'unit', '단위', '수량단위'] },
  { key: 'receipt_date', label: '입고 일자', required: true, aliases: ['receipt_date', 'receiptdate', 'in_date', '입고일자', '입고일', '구입일', '수령일'] },
  { key: 'expiry_date', label: '유효기간', required: false, aliases: ['expiry_date', 'expirydate', 'exp_date', '유효기간', '사용기한', '만료일', '유통기한'] },
  { key: 'emp_name', label: '담당자', required: true, aliases: ['emp_name', 'empname', 'manager', '담당자', '관리자', '책임자', '사용자'] },
  { key: 'remark', label: '비고', required: false, aliases: ['remark', 'remarks', 'note', 'notes', '비고', '메모', '특이사항'] },
];

/**
 * Strips UTF-8 BOM if present
 */
function cleanText(text: string): string {
  if (text.charCodeAt(0) === 0xfeff) {
    return text.slice(1);
  }
  return text;
}

/**
 * Fast RFC 4180 CSV / TSV splitter
 */
export function parseDelimitedText(text: string, delimiter?: string): string[][] {
  const cleaned = cleanText(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = cleaned.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];

  // Auto-detect delimiter if not specified: tab or comma
  let delim = delimiter;
  if (!delim) {
    const firstLine = lines[0];
    const tabCount = (firstLine.match(/\t/g) || []).length;
    const commaCount = (firstLine.match(/,/g) || []).length;
    delim = tabCount > commaCount ? '\t' : ',';
  }

  const rows: string[][] = [];

  for (const line of lines) {
    const row: string[] = [];
    let insideQuotes = false;
    let currentCell = '';

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        if (insideQuotes && line[i + 1] === '"') {
          currentCell += '"';
          i++;
        } else {
          insideQuotes = !insideQuotes;
        }
      } else if (char === delim && !insideQuotes) {
        row.push(currentCell);
        currentCell = '';
      } else {
        currentCell += char;
      }
    }
    row.push(currentCell);
    rows.push(row);
  }

  return rows;
}

/**
 * Match raw headers to canonical column keys
 */
export function autoMapHeaders(headers: string[]): Record<string, keyof RawReagentRecord> {
  const mapping: Record<string, keyof RawReagentRecord> = {};
  const usedKeys = new Set<string>();

  headers.forEach((header, colIndex) => {
    const cleanHeader = header.toLowerCase().replace(/[\s_\-.]/g, '');

    for (const col of CANONICAL_COLUMNS) {
      if (usedKeys.has(col.key)) continue;

      const matches = col.aliases.some((alias) => {
        const cleanAlias = alias.toLowerCase().replace(/[\s_\-.]/g, '');
        return cleanHeader === cleanAlias;
      });

      if (matches) {
        mapping[colIndex.toString()] = col.key;
        usedKeys.add(col.key);
        break;
      }
    }
  });

  return mapping;
}

/**
 * Parse numeric values safely. Empty string, '-', 'N/A' -> null
 */
function parseNumber(val: any): number | null {
  if (val === undefined || val === null) return null;
  const str = String(val).trim().replace(/,/g, '');
  if (str === '' || str === '-' || str.toLowerCase() === 'n/a' || str.toLowerCase() === 'null') {
    return null;
  }
  const n = Number(str);
  return isNaN(n) ? null : n;
}

/**
 * Parse date values safely to YYYY-MM-DD
 */
function parseDate(val: any): string | null {
  if (val === undefined || val === null) return null;
  const str = String(val).trim();
  if (str === '' || str === '-' || str.toLowerCase() === 'n/a' || str.toLowerCase() === 'null') {
    return null;
  }

  // If Excel serial number
  if (typeof val === 'number') {
    try {
      const date = new Date(Math.round((val - 25569) * 86400 * 1000));
      return date.toISOString().split('T')[0];
    } catch {
      // fallback
    }
  }

  // Regex for YYYY-MM-DD or YYYY/MM/DD or YYYY.MM.DD
  const m = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) {
    const y = m[1];
    const mon = m[2].padStart(2, '0');
    const d = m[3].padStart(2, '0');
    return `${y}-${mon}-${d}`;
  }

  return str;
}

/**
 * Convert 2D table array into RawReagentRecord array using column index mapping
 */
export function buildRecordsFromRows(
  rows: string[][],
  customMapping?: Record<string, keyof RawReagentRecord>
): ParseResult {
  if (rows.length === 0) {
    return {
      records: [],
      totalParsedRows: 0,
      cappedRows: false,
      missingColumnErrors: ['데이터 행이 없습니다.'],
      mappingUsed: {},
      rawHeaders: [],
    };
  }

  const rawHeaders = rows[0].map((h) => h.trim());
  const mapping = customMapping || autoMapHeaders(rawHeaders);

  // Check required columns
  const mappedKeys = new Set(Object.values(mapping));
  const missingRequired = CANONICAL_COLUMNS.filter((c) => c.required && !mappedKeys.has(c.key)).map((c) => c.label);

  const dataRows = rows.slice(1);
  const totalParsedRows = dataRows.length;
  const cappedRows = totalParsedRows > 1000;
  const rowsToProcess = cappedRows ? dataRows.slice(0, 1000) : dataRows;

  const records: RawReagentRecord[] = [];

  rowsToProcess.forEach((row, rowIndex) => {
    // If entire row is blank, skip
    if (row.every((cell) => cell.trim() === '')) return;

    const record: RawReagentRecord = {
      reagent_id: `RG-${String(rowIndex + 1).padStart(3, '0')}`,
      reagent_name: '',
      cas_no: '',
      hazard_class: '해당없음',
      storage_temp: 'RT',
      location: '',
      init_qty: null,
      remain_qty: null,
      qty_unit: 'mL',
      receipt_date: '2026-08-27',
      expiry_date: null,
      emp_name: '',
      remark: '',
    };

    row.forEach((cell, colIndex) => {
      const key = mapping[colIndex.toString()];
      if (!key) return;

      const rawVal = cell !== undefined ? String(cell) : '';
      const trimmed = rawVal.trim();

      if (key === 'init_qty' || key === 'remain_qty') {
        record[key] = parseNumber(trimmed);
      } else if (key === 'receipt_date') {
        record[key] = parseDate(trimmed) || trimmed;
      } else if (key === 'expiry_date') {
        record[key] = parseDate(trimmed);
      } else if (key === 'reagent_name') {
        // Keep EXACT raw string (PRD 5.5: raw comparison without trimming interior spaces or unifying hyphens)
        record[key] = trimmed;
      } else if (key === 'remark') {
        record[key] = trimmed;
      } else {
        record[key] = trimmed;
      }
    });

    records.push(record);
  });

  return {
    records,
    totalParsedRows,
    cappedRows,
    missingColumnErrors: missingRequired,
    mappingUsed: Object.fromEntries(
      Object.entries(mapping).map(([k, v]) => [rawHeaders[Number(k)] || `열 ${k}`, String(v)])
    ),
    rawHeaders,
  };
}

/**
 * Parses an ArrayBuffer of XLSX / XLS or CSV file
 */
export async function parseExcelOrCsvFile(file: File): Promise<ParseResult> {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith('.csv') || fileName.endsWith('.txt')) {
    const text = await file.text();
    const rows = parseDelimitedText(text);
    return buildRecordsFromRows(rows);
  }

  // Parse with XLSX
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: false });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return {
      records: [],
      totalParsedRows: 0,
      cappedRows: false,
      missingColumnErrors: ['시트가 비어있습니다.'],
      mappingUsed: {},
      rawHeaders: [],
    };
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' });

  const stringRows: string[][] = rows.map((r) => r.map((c) => (c !== undefined && c !== null ? String(c) : '')));
  return buildRecordsFromRows(stringRows);
}
