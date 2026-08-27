import React from 'react';
import { EvaluatedReagentRecord } from '../types';
import { HazardBadge, TempBadge, ExpiryBadge, ResidualBar, DuplicateBadge } from './Badges';
import { ChevronRight, FileX2, Inbox, MapPin, User, Calendar, AlertOctagon, FileText } from 'lucide-react';

interface ReagentListProps {
  records: EvaluatedReagentRecord[];
  onSelectRecord: (record: EvaluatedReagentRecord) => void;
  onOpenDuplicateGroup: (casNo: string) => void;
  viewMode: 'table' | 'cards';
  onResetFilters?: () => void;
  onOpenImport?: () => void;
  hasRawData: boolean;
  userNotesCountMap?: Record<string, number>;
}

export const ReagentList: React.FC<ReagentListProps> = ({
  records,
  onSelectRecord,
  onOpenDuplicateGroup,
  viewMode,
  onResetFilters,
  onOpenImport,
  hasRawData,
  userNotesCountMap,
}) => {
  // Empty State: No data imported at all
  if (!hasRawData) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center my-6 flex flex-col items-center justify-center max-w-lg mx-auto shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4 border border-indigo-100">
          <Inbox className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">재고대장 파일을 반입하세요</h3>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">
          시약 재고대장 CSV, Excel(XLSX) 파일을 업로드하거나 텍스트를 붙여넣어 유효기간 및 재고 상태를 즉시 판정해보세요.
        </p>
        <button
          id="empty-state-import-btn"
          type="button"
          onClick={onOpenImport}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded shadow-xs uppercase tracking-wider transition-colors cursor-pointer"
        >
          대장 파일 반입하기
        </button>
      </div>
    );
  }

  // Empty State: Filter result is 0
  if (records.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center my-6 flex flex-col items-center justify-center shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
          <FileX2 className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900 mb-1">조건에 해당하는 시약 없음</h3>
        <p className="text-xs text-slate-500 mb-4">설정한 검색어나 필터 조건에 일치하는 시약 데이터가 없습니다.</p>
        {onResetFilters && (
          <button
            id="empty-filter-reset-btn"
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded transition-colors cursor-pointer border border-slate-200"
          >
            필터 초기화
          </button>
        )}
      </div>
    );
  }

  // Table View
  if (viewMode === 'table') {
    return (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-[0.12em]">
                <th className="py-3 px-3.5 w-24">ID</th>
                <th className="py-3 px-3.5 min-w-[160px]">시약명 / CAS No.</th>
                <th className="py-3 px-3.5">위험물 / 보관</th>
                <th className="py-3 px-3.5">보관 위치</th>
                <th className="py-3 px-3.5 min-w-[150px]">잔량 (잔량률)</th>
                <th className="py-3 px-3.5 min-w-[130px]">유효기간 (D-Day)</th>
                <th className="py-3 px-3.5">담당자</th>
                <th className="py-3 px-3.5 w-16 text-right">상세</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((rec) => {
                const hasCriticalError = rec.warn_rank === 0 || rec.warn_rank === 1;

                return (
                  <tr
                    key={rec.reagent_id + '-' + rec.cas_no}
                    id={`reagent-row-${rec.reagent_id}`}
                    onClick={() => onSelectRecord(rec)}
                    className={`hover:bg-indigo-50/40 transition-colors cursor-pointer ${
                      hasCriticalError ? 'bg-rose-50/20' : ''
                    }`}
                  >
                    {/* ID & Duplication warning */}
                    <td className="py-3 px-3.5 font-mono font-medium text-slate-700 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900">{rec.reagent_id}</span>
                        {rec.is_id_duplicated && (
                          <span className="text-[10px] bg-rose-100 text-rose-700 px-1 rounded font-sans font-bold">
                            ID중복
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Reagent Name & CAS */}
                    <td className="py-3 px-3.5">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-900 text-[13px]">{rec.reagent_name}</span>
                          {userNotesCountMap && userNotesCountMap[rec.reagent_id] ? (
                            <span
                              className="inline-flex items-center gap-1 text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded"
                              title={`내 보안 메모 ${userNotesCountMap[rec.reagent_id]}건`}
                            >
                              <FileText className="w-3 h-3 text-indigo-600" />
                              <span>메모 {userNotesCountMap[rec.reagent_id]}</span>
                            </span>
                          ) : null}
                          {rec.is_duplicate_candidate && (
                            <DuplicateBadge
                              onClick={(e?: any) => {
                                if (e) e.stopPropagation();
                                if (rec.duplicate_group_cas) {
                                  onOpenDuplicateGroup(rec.duplicate_group_cas);
                                }
                              }}
                            />
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">CAS: {rec.cas_no || '-'}</span>
                      </div>
                    </td>

                    {/* Badges: Hazard & Temp */}
                    <td className="py-3 px-3.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <HazardBadge hazard={rec.hazard_class} size="sm" />
                        <TempBadge temp={rec.storage_temp} size="sm" />
                      </div>
                    </td>

                    {/* Location */}
                    <td className="py-3 px-3.5 font-medium text-slate-700 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded text-slate-700 text-xs border border-slate-200">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {rec.location || '-'}
                      </span>
                    </td>

                    {/* Residual Progress Bar */}
                    <td className="py-3 px-3.5">
                      <ResidualBar
                        state={rec.qty_state}
                        percent={rec.remain_percent}
                        remainQty={rec.remain_qty}
                        initQty={rec.init_qty}
                        unit={rec.qty_unit}
                      />
                    </td>

                    {/* Expiry Badge */}
                    <td className="py-3 px-3.5">
                      <div className="flex flex-col gap-0.5">
                        <ExpiryBadge state={rec.expiry_state} dDayLabel={rec.d_day_label} dDay={rec.d_day} size="sm" />
                        {rec.expiry_date && (
                          <span className="text-[10px] text-slate-400 font-mono">{rec.expiry_date}</span>
                        )}
                        {rec.is_date_reversed && (
                          <span className="text-[10px] text-rose-600 font-bold flex items-center gap-0.5">
                            <AlertOctagon className="w-3 h-3" /> 일자 역전
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Manager & Remark */}
                    <td className="py-3 px-3.5 text-slate-600 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800">{rec.emp_name || '-'}</span>
                        {rec.remark && (
                          <span className="text-[10px] text-slate-400 truncate max-w-[90px]">{rec.remark}</span>
                        )}
                      </div>
                    </td>

                    {/* Action Arrow */}
                    <td className="py-3 px-3.5 text-right text-slate-400">
                      <ChevronRight className="w-4 h-4 ml-auto text-slate-400" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Cards View (Mobile Optimized & Touch Friendly)
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {records.map((rec) => {
        const isCritical = rec.warn_rank === 0 || rec.warn_rank === 1;

        return (
          <div
            key={rec.reagent_id + '-' + rec.cas_no}
            id={`reagent-card-${rec.reagent_id}`}
            onClick={() => onSelectRecord(rec)}
            className={`p-4 rounded-xl border bg-white shadow-sm hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3 ${
              isCritical ? 'border-rose-200 bg-rose-50/20' : 'border-slate-200'
            }`}
          >
            {/* Header: ID, Name, Duplicate, Expiry */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                    {rec.reagent_id}
                  </span>
                  {userNotesCountMap && userNotesCountMap[rec.reagent_id] ? (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded"
                      title={`내 보안 메모 ${userNotesCountMap[rec.reagent_id]}건`}
                    >
                      <FileText className="w-3 h-3 text-indigo-600" />
                      <span>메모 {userNotesCountMap[rec.reagent_id]}</span>
                    </span>
                  ) : null}
                  <span className="text-xs font-mono text-slate-400 truncate">CAS: {rec.cas_no || '-'}</span>
                  {rec.is_duplicate_candidate && (
                    <DuplicateBadge
                      onClick={(e?: any) => {
                        if (e) e.stopPropagation();
                        if (rec.duplicate_group_cas) {
                          onOpenDuplicateGroup(rec.duplicate_group_cas);
                        }
                      }}
                    />
                  )}
                </div>
                <h4 className="font-bold text-base text-slate-900 truncate">{rec.reagent_name}</h4>
              </div>

              {/* Expiry Badge */}
              <div className="shrink-0 flex flex-col items-end gap-0.5">
                <ExpiryBadge state={rec.expiry_state} dDayLabel={rec.d_day_label} dDay={rec.d_day} size="sm" />
                {rec.expiry_date && <span className="text-[10px] text-slate-400 font-mono">{rec.expiry_date}</span>}
              </div>
            </div>

            {/* Badges and Location */}
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
              <div className="flex items-center gap-1.5">
                <HazardBadge hazard={rec.hazard_class} size="sm" />
                <TempBadge temp={rec.storage_temp} size="sm" />
              </div>
              <span className="inline-flex items-center gap-1 text-slate-700 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 font-medium">
                <MapPin className="w-3 h-3 text-slate-400" />
                {rec.location || '-'}
              </span>
            </div>

            {/* Residual bar */}
            <div className="pt-1 border-t border-slate-100">
              <ResidualBar
                state={rec.qty_state}
                percent={rec.remain_percent}
                remainQty={rec.remain_qty}
                initQty={rec.init_qty}
                unit={rec.qty_unit}
              />
            </div>

            {/* Footer: Manager, Date, Remark */}
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-slate-700 font-medium">
                  <User className="w-3 h-3 text-slate-400" />
                  {rec.emp_name || '-'}
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  입고 {rec.receipt_date}
                </span>
              </div>
              {rec.remark && <span className="text-slate-500 font-medium truncate max-w-[120px]">{rec.remark}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
};
