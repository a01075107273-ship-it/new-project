import React, { useState } from 'react';
import { EvaluatedReagentRecord } from '../types';
import { Copy, Check, X, ShoppingCart, Filter } from 'lucide-react';

interface OrderCopyModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: EvaluatedReagentRecord[];
}

export const OrderCopyModal: React.FC<OrderCopyModalProps> = ({
  isOpen,
  onClose,
  records,
}) => {
  const [includeExpired, setIncludeExpired] = useState(true);
  const [includeImminent, setIncludeImminent] = useState(true);
  const [includeShortage, setIncludeShortage] = useState(true);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Filter candidate items
  const candidateItems = records.filter((r) => {
    const isExp = includeExpired && r.expiry_state === '만료';
    const isImm = includeImminent && r.expiry_state === '임박';
    const isSho = includeShortage && r.qty_state === '부족';
    return isExp || isImm || isSho;
  });

  const generateTSV = (): string => {
    const headers = [
      '시약ID',
      '시약명',
      'CAS번호',
      '보관위치',
      '위험물등급',
      '보관온도',
      '초기수량',
      '현재잔량',
      '단위',
      '유효기간',
      'D-Day',
      '판정사유',
      '담당자',
      '비고',
    ];

    const rows = candidateItems.map((r) => {
      const reasons: string[] = [];
      if (r.expiry_state === '만료') reasons.push('유효기간 만료');
      if (r.expiry_state === '임박') reasons.push('만료 임박');
      if (r.qty_state === '부족') reasons.push('잔량 부족');

      return [
        r.reagent_id,
        r.reagent_name,
        r.cas_no,
        r.location,
        r.hazard_class,
        r.storage_temp,
        r.init_qty ?? '',
        r.remain_qty ?? '',
        r.qty_unit,
        r.expiry_date ?? '미기재',
        r.d_day_label,
        reasons.join(', '),
        r.emp_name,
        r.remark ?? '',
      ].join('\t');
    });

    return [headers.join('\t'), ...rows].join('\n');
  };

  const handleCopy = async () => {
    const tsv = generateTSV();
    try {
      await navigator.clipboard.writeText(tsv);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('클립보드 복사 실패:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div
        id="order-copy-modal"
        className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-indigo-50 text-indigo-600 border border-indigo-100">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">F-08 발주 후보 목록</span>
              <h3 className="text-base font-bold text-slate-900">시약 발주/교체 대상 목록 복사</h3>
            </div>
          </div>
          <button
            id="close-order-modal-btn"
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
          {/* Filter options */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <span className="font-bold text-slate-700 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              추출 대상 조건:
            </span>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeExpired}
                  onChange={(e) => setIncludeExpired(e.target.checked)}
                  className="rounded text-rose-600 focus:ring-rose-500"
                />
                <span className="font-bold text-rose-800">만료 품목</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeImminent}
                  onChange={(e) => setIncludeImminent(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span className="font-bold text-amber-800">임박 품목</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeShortage}
                  onChange={(e) => setIncludeShortage(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500"
                />
                <span className="font-bold text-orange-800">잔량 부족 품목</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between text-slate-500">
            <span>
              선택된 발주 후보: <strong className="text-slate-900 font-mono font-bold">{candidateItems.length}</strong>개 품목
            </span>
            <span className="text-[11px]">엑셀이나 스프레드시트에 직접 붙여넣을 수 있는 TSV 포맷입니다.</span>
          </div>

          {/* Preview Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-60 bg-white">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 sticky top-0 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-2">ID</th>
                  <th className="p-2">시약명</th>
                  <th className="p-2">위치</th>
                  <th className="p-2">잔량</th>
                  <th className="p-2">유효기간</th>
                  <th className="p-2">사유</th>
                  <th className="p-2">담당자</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {candidateItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-400">
                      해당 조건의 발주 후보 품목이 없습니다.
                    </td>
                  </tr>
                ) : (
                  candidateItems.map((r) => {
                    const isExp = r.expiry_state === '만료';
                    const isImm = r.expiry_state === '임박';
                    const isSho = r.qty_state === '부족';

                    return (
                      <tr key={r.reagent_id} className="hover:bg-indigo-50/30 transition-colors">
                        <td className="p-2 font-mono font-bold text-slate-900">{r.reagent_id}</td>
                        <td className="p-2 font-bold text-slate-900">{r.reagent_name}</td>
                        <td className="p-2 font-mono text-slate-700">{r.location}</td>
                        <td className="p-2 font-mono text-slate-700">
                          {r.remain_qty !== null ? `${r.remain_qty} ${r.qty_unit}` : '-'}
                          {r.remain_percent !== null && ` (${r.remain_percent.toFixed(1)}%)`}
                        </td>
                        <td className="p-2 font-mono text-slate-700">
                          {r.expiry_date} <span className="text-[10px] text-slate-400">({r.d_day_label})</span>
                        </td>
                        <td className="p-2">
                          <div className="flex gap-1 flex-wrap">
                            {isExp && <span className="px-1.5 py-0.2 bg-rose-100 text-rose-700 rounded text-[10px] font-bold">만료</span>}
                            {isImm && <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded text-[10px] font-bold">임박</span>}
                            {isSho && <span className="px-1.5 py-0.2 bg-orange-100 text-orange-800 rounded text-[10px] font-bold">부족</span>}
                          </div>
                        </td>
                        <td className="p-2 text-slate-700 font-medium">{r.emp_name}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            id="cancel-order-modal-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded transition-colors cursor-pointer border border-slate-200"
          >
            닫기
          </button>
          <button
            id="copy-order-tsv-btn"
            type="button"
            onClick={handleCopy}
            disabled={candidateItems.length === 0}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded shadow-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>클립보드에 복사 완료!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>발주 목록 탭 구분 텍스트(TSV) 복사</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
