import React, { useState } from 'react';
import { DuplicateGroupInfo, EvaluatedReagentRecord } from '../types';
import { Layers, X, AlertCircle, ChevronRight, Package, FileWarning } from 'lucide-react';
import { ExpiryBadge, ResidualBar, HazardBadge, TempBadge } from './Badges';

interface DuplicateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  duplicateGroups: DuplicateGroupInfo[];
  allRecords: EvaluatedReagentRecord[];
  initialCasNo?: string | null;
  onSelectRecord: (record: EvaluatedReagentRecord) => void;
}

export const DuplicateGroupModal: React.FC<DuplicateGroupModalProps> = ({
  isOpen,
  onClose,
  duplicateGroups,
  allRecords,
  initialCasNo,
  onSelectRecord,
}) => {
  const [selectedCas, setSelectedCas] = useState<string>(
    initialCasNo || (duplicateGroups.length > 0 ? duplicateGroups[0].cas_no : '')
  );

  if (!isOpen) return null;

  const currentGroup = duplicateGroups.find((g) => g.cas_no === selectedCas) || duplicateGroups[0];
  const groupRecords = currentGroup
    ? allRecords.filter((r) => r.cas_no === currentGroup.cas_no)
    : [];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div
        id="duplicate-group-modal"
        className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-3xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">
                F-04 중복 등록 후보 검출
              </span>
              <h3 className="text-base font-bold text-slate-900">동일 CAS 내 시약명 상이 등록 그룹</h3>
            </div>
          </div>
          <button
            id="close-duplicate-group-modal-btn"
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          {/* PRD Logic Explanation Note */}
          <div className="p-3.5 bg-indigo-50/70 rounded-xl border border-indigo-200 text-indigo-950 flex items-start gap-2.5">
            <FileWarning className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-slate-900">중복 검출 판정 기준 및 주의사항</div>
              <p className="text-[11px] text-slate-700 leading-relaxed">
                동일한 화학물질(CAS No.)이 하이픈 표기 차이(예: U+002D ↔ U+2011)나 안정제 부기 등으로 인해
                서로 다른 시약명으로 등록된 후보군입니다. 물질별 총 재고는 <strong className="text-indigo-900">CAS 번호 기준</strong>으로 합산 관리해야 합니다.
              </p>
            </div>
          </div>

          {/* Group Tabs */}
          {duplicateGroups.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-slate-200">
              검출된 중복 후보 그룹이 없습니다.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
                {duplicateGroups.map((grp) => {
                  const isSelected = (currentGroup?.cas_no === grp.cas_no);
                  return (
                    <button
                      id={`cas-group-tab-${grp.cas_no}`}
                      key={grp.cas_no}
                      type="button"
                      onClick={() => setSelectedCas(grp.cas_no)}
                      className={`px-3.5 py-2 rounded font-bold text-xs cursor-pointer transition-colors flex items-center gap-2 ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                      }`}
                    >
                      <span className="font-mono">CAS {grp.cas_no}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[10px] ${isSelected ? 'bg-indigo-900/60' : 'bg-slate-200'}`}>
                        {grp.total_records}건 ({grp.distinct_names.length}종 명칭)
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Current Group Breakdown */}
              {currentGroup && (
                <div className="space-y-4">
                  {/* Name Variants Cards */}
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs mb-2">등록된 명칭별 현황</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(Object.entries(currentGroup.records_by_name) as [string, { count: number; total_remain_qty: number; qty_unit: string }][]).map(([name, stat]) => (
                        <div
                          key={name}
                          className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900 text-sm">{name}</span>
                            <span className="text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded">
                              {stat.count}개 용기
                            </span>
                          </div>
                          <div className="flex justify-between text-slate-500 text-xs">
                            <span>합산 잔량:</span>
                            <span className="font-mono font-bold text-slate-800">
                              {stat.total_remain_qty.toLocaleString()} {stat.qty_unit}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Group Records Table */}
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs mb-2 flex items-center justify-between">
                      <span>해당 CAS 전체 개별 시약 용기 목록 ({groupRecords.length}건)</span>
                      <span className="text-slate-400 font-medium text-[11px]">행 클릭 시 상세 조회</span>
                    </h4>

                    <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold uppercase text-[10px]">
                          <tr>
                            <th className="p-2.5">ID</th>
                            <th className="p-2.5">표기된 시약명</th>
                            <th className="p-2.5">위험물/보관</th>
                            <th className="p-2.5">위치</th>
                            <th className="p-2.5">잔량</th>
                            <th className="p-2.5">유효기간</th>
                            <th className="p-2.5">담당자</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {groupRecords.map((r) => (
                            <tr
                              key={r.reagent_id}
                              onClick={() => {
                                onSelectRecord(r);
                                onClose();
                              }}
                              className="hover:bg-indigo-50/40 transition-colors cursor-pointer"
                            >
                              <td className="p-2.5 font-mono font-bold text-slate-900">{r.reagent_id}</td>
                              <td className="p-2.5 font-bold text-slate-900">{r.reagent_name}</td>
                              <td className="p-2.5">
                                <div className="flex items-center gap-1">
                                  <HazardBadge hazard={r.hazard_class} size="sm" />
                                  <TempBadge temp={r.storage_temp} size="sm" />
                                </div>
                              </td>
                              <td className="p-2.5 font-mono text-slate-700">{r.location}</td>
                              <td className="p-2.5 font-mono text-slate-800">
                                {r.remain_qty !== null ? `${r.remain_qty} ${r.qty_unit}` : '-'}
                              </td>
                              <td className="p-2.5">
                                <ExpiryBadge state={r.expiry_state} dDayLabel={r.d_day_label} dDay={r.d_day} size="sm" />
                              </td>
                              <td className="p-2.5 text-slate-700 font-medium">{r.emp_name}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            id="close-duplicate-group-bottom-btn"
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded transition-colors cursor-pointer uppercase tracking-wider"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
