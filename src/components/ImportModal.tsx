import React, { useState, useRef } from 'react';
import { RawReagentRecord } from '../types';
import { DEFAULT_CSV_DATA } from '../data/defaultData';
import { parseDelimitedText, buildRecordsFromRows, parseExcelOrCsvFile, CANONICAL_COLUMNS } from '../utils/parser';
import { UploadCloud, FileText, Sparkles, X, Check, AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: (records: RawReagentRecord[], append: boolean) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImportComplete,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste' | 'preset'>('preset');
  const [pastedText, setPastedText] = useState('');
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [parsingError, setParsingError] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<{
    records: RawReagentRecord[];
    totalRows: number;
    capped: boolean;
    missingColumns: string[];
    headers: string[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setParsingError(null);
      const result = await parseExcelOrCsvFile(file);
      if (result.records.length === 0) {
        setParsingError('유효한 데이터 행을 찾을 수 없습니다.');
        setParsedPreview(null);
        return;
      }
      setParsedPreview({
        records: result.records,
        totalRows: result.totalParsedRows,
        capped: result.cappedRows,
        missingColumns: result.missingColumnErrors,
        headers: result.rawHeaders,
      });
    } catch (err: any) {
      setParsingError(`파일 파싱 중 오류가 발생했습니다: ${err?.message || err}`);
      setParsedPreview(null);
    }
  };

  const handleParsePasted = () => {
    if (!pastedText.trim()) {
      setParsingError('붙여넣을 텍스트를 입력해주세요.');
      return;
    }

    try {
      setParsingError(null);
      const rows = parseDelimitedText(pastedText);
      const result = buildRecordsFromRows(rows);
      if (result.records.length === 0) {
        setParsingError('유효한 데이터 행을 찾을 수 없습니다.');
        setParsedPreview(null);
        return;
      }
      setParsedPreview({
        records: result.records,
        totalRows: result.totalParsedRows,
        capped: result.cappedRows,
        missingColumns: result.missingColumnErrors,
        headers: result.rawHeaders,
      });
    } catch (err: any) {
      setParsingError(`텍스트 파싱 오류: ${err?.message || err}`);
      setParsedPreview(null);
    }
  };

  const handleLoadPreset = () => {
    setParsingError(null);
    const rows = parseDelimitedText(DEFAULT_CSV_DATA);
    const result = buildRecordsFromRows(rows);
    setParsedPreview({
      records: result.records,
      totalRows: result.totalParsedRows,
      capped: result.cappedRows,
      missingColumns: result.missingColumnErrors,
      headers: result.rawHeaders,
    });
  };

  const handleApplyImport = () => {
    if (!parsedPreview || parsedPreview.records.length === 0) return;
    onImportComplete(parsedPreview.records, importMode === 'append');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div
        id="import-modal"
        className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">S-01 반입 화면</span>
            <h3 className="text-base font-bold text-slate-900">시약 재고대장 데이터 반입</h3>
          </div>
          <button
            id="close-import-modal-btn"
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 gap-2">
          <button
            id="tab-preset-btn"
            type="button"
            onClick={() => {
              setActiveTab('preset');
              handleLoadPreset();
            }}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'preset'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-indigo-500" />
            기준 실습 데이터 (80행)
          </button>
          <button
            id="tab-upload-btn"
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'upload'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            CSV / XLSX 파일 업로드
          </button>
          <button
            id="tab-paste-btn"
            type="button"
            onClick={() => setActiveTab('paste')}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'paste'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            텍스트 붙여넣기 (TSV/CSV)
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
          {/* Preset Tab */}
          {activeTab === 'preset' && (
            <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">실습 재고대장 원본 (dr01_reagent_inventory.csv)</h4>
                  <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">
                    PRD 기준 검증 레코드(당일만료 2건, 잔량초과 2건, 중복후보 2쌍, 결측 4건)가 포함된 80행 데이터셋입니다.
                  </p>
                </div>
                <button
                  id="reload-preset-btn"
                  type="button"
                  onClick={handleLoadPreset}
                  className="px-3.5 py-1.5 bg-indigo-600 text-white rounded font-bold hover:bg-indigo-700 transition-colors shadow-2xs flex items-center gap-1 shrink-0 cursor-pointer text-xs uppercase tracking-wider"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  미리보기 불러오기
                </button>
              </div>
            </div>
          )}

          {/* Upload Tab */}
          {activeTab === 'upload' && (
            <div className="space-y-3">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-indigo-500 bg-slate-50 hover:bg-indigo-50/20 rounded-xl p-8 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-2"
              >
                <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-xs text-indigo-600">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="font-bold text-slate-800 text-sm">파일을 드래그하거나 클릭하여 선택하세요</div>
                <p className="text-slate-400 text-xs">지원 형식: CSV, XLSX, XLS, TXT (최대 1,000행)</p>
                <input
                  id="reagent-file-upload-input"
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            </div>
          )}

          {/* Paste Tab */}
          {activeTab === 'paste' && (
            <div className="space-y-3">
              <label className="block text-slate-700 font-bold">
                엑셀이나 CSV에서 복사한 텍스트를 붙여넣으세요 (헤더 포함)
              </label>
              <textarea
                id="reagent-paste-textarea"
                rows={6}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="reagent_id,reagent_name,cas_no,hazard_class,storage_temp,location,init_qty,remain_qty,qty_unit,receipt_date,expiry_date,emp_name,remark&#10;RG-001,AO-11,900-08-8,해당없음,RT,LAB-3 D-09,500.0,432.6,g,2026-08-10,2029-03-14,김철수,"
                className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
              <button
                id="parse-pasted-text-btn"
                type="button"
                onClick={handleParsePasted}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded shadow-2xs transition-colors cursor-pointer uppercase tracking-wider"
              >
                텍스트 파싱 및 미리보기
              </button>
            </div>
          )}

          {/* Error Message */}
          {parsingError && (
            <div className="p-3 bg-rose-50 text-rose-700 rounded-lg border border-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{parsingError}</span>
            </div>
          )}

          {/* Parsing Result Summary Preview */}
          {parsedPreview && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  파싱 완료: {parsedPreview.records.length}개 품목 준비됨
                </span>
                {parsedPreview.capped && (
                  <span className="text-orange-800 bg-orange-100 border border-orange-200 px-2 py-0.5 rounded text-[11px] font-bold">
                    상위 1,000행 제한 적용
                  </span>
                )}
              </div>

              {parsedPreview.missingColumns.length > 0 && (
                <div className="p-2.5 bg-orange-50 rounded border border-orange-200 text-orange-800 text-[11px]">
                  <strong>주의 (필수 열 누락):</strong> {parsedPreview.missingColumns.join(', ')} — 기본값으로 대체됩니다.
                </div>
              )}

              {/* Sample preview table (top 3 rows) */}
              <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-2">ID</th>
                      <th className="p-2">시약명</th>
                      <th className="p-2">CAS No.</th>
                      <th className="p-2">위치</th>
                      <th className="p-2">초기량</th>
                      <th className="p-2">잔량</th>
                      <th className="p-2">유효기간</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {parsedPreview.records.slice(0, 3).map((r, i) => (
                      <tr key={i}>
                        <td className="p-2 font-bold text-slate-900">{r.reagent_id}</td>
                        <td className="p-2 font-sans font-bold text-slate-900">{r.reagent_name}</td>
                        <td className="p-2 text-slate-500">{r.cas_no}</td>
                        <td className="p-2 font-sans text-slate-700">{r.location}</td>
                        <td className="p-2 text-slate-700">{r.init_qty} {r.qty_unit}</td>
                        <td className="p-2 text-slate-700">{r.remain_qty ?? '-'} {r.qty_unit}</td>
                        <td className="p-2 text-slate-700">{r.expiry_date ?? '미기재'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Import Mode selection */}
              <div className="flex items-center gap-4 pt-1">
                <span className="text-slate-700 font-bold">반입 옵션:</span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-800">
                  <input
                    type="radio"
                    name="importMode"
                    value="replace"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="text-indigo-600"
                  />
                  <span>기존 대장 교체 (덮어쓰기)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-800">
                  <input
                    type="radio"
                    name="importMode"
                    value="append"
                    checked={importMode === 'append'}
                    onChange={() => setImportMode('append')}
                    className="text-indigo-600"
                  />
                  <span>기존 대장에 추가 (Append)</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            id="cancel-import-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded transition-colors cursor-pointer border border-slate-200"
          >
            취소
          </button>
          <button
            id="apply-import-btn"
            type="button"
            onClick={handleApplyImport}
            disabled={!parsedPreview || parsedPreview.records.length === 0}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded shadow-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            <span>재고대장에 적용 ({parsedPreview ? `${parsedPreview.records.length}건` : '0건'})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
