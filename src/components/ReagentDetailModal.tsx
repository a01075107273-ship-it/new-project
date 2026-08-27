import React from 'react';
import { EvaluatedReagentRecord, DuplicateGroupInfo } from '../types';
import { HazardBadge, TempBadge, ExpiryBadge, ResidualBar, DuplicateBadge } from './Badges';
import { BASE_DATE } from '../utils/reagentLogic';
import { AuthUserProfile } from '../lib/supabase';
import { ReagentNoteSection } from './ReagentNoteSection';
import { X, Edit2, Trash2, Calendar, MapPin, User, Calculator, Layers, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface ReagentDetailModalProps {
  record: EvaluatedReagentRecord | null;
  onClose: () => void;
  onEdit: (record: EvaluatedReagentRecord) => void;
  onDelete: (reagentId: string) => void;
  currentUser?: AuthUserProfile | null;
  onOpenSqlModal?: () => void;
  duplicateGroupInfo?: DuplicateGroupInfo | null;
  onOpenDuplicateGroupModal?: (casNo: string) => void;
  onNotesUpdated?: () => void;
}

export const ReagentDetailModal: React.FC<ReagentDetailModalProps> = ({
  record,
  onClose,
  onEdit,
  onDelete,
  currentUser,
  onOpenSqlModal,
  duplicateGroupInfo,
  onOpenDuplicateGroupModal,
  onNotesUpdated,
}) => {
  if (!record) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div
        id="reagent-detail-modal"
        className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs font-bold text-slate-800 bg-slate-200 px-2 py-0.5 rounded border border-slate-300">
                {record.reagent_id}
              </span>
              <span className="text-xs font-mono text-slate-500 font-medium">CAS: {record.cas_no || '미등록'}</span>
              {record.is_duplicate_candidate && (
                <DuplicateBadge
                  onClick={() => {
                    if (record.duplicate_group_cas && onOpenDuplicateGroupModal) {
                      onOpenDuplicateGroupModal(record.duplicate_group_cas);
                    }
                  }}
                />
              )}
            </div>
            <h2 className="text-xl font-bold text-slate-900">{record.reagent_name}</h2>
          </div>

          <button
            id="close-reagent-detail-btn"
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Status & Badges Section */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <div className="text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">위험물 등급</div>
              <HazardBadge hazard={record.hazard_class} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">보관 온도</div>
              <TempBadge temp={record.storage_temp} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">유효기간 판정</div>
              <ExpiryBadge state={record.expiry_state} dDayLabel={record.d_day_label} dDay={record.d_day} size="sm" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">잔량 판정</div>
              <span
                className={`inline-flex items-center text-xs font-bold px-2 py-0.5 rounded ${
                  record.qty_state === '데이터 오류'
                    ? 'bg-rose-100 text-rose-800'
                    : record.qty_state === '부족'
                    ? 'bg-orange-100 text-orange-800'
                    : record.qty_state === '정상'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {record.qty_state}
              </span>
            </div>
          </div>

          {/* Core Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-3 p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <MapPin className="w-4 h-4 text-indigo-600" />
                보관 및 관리 정보
              </h4>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">보관 위치</span>
                <span className="font-bold text-slate-900 font-mono">{record.location || '-'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">담당 연구원</span>
                <span className="font-semibold text-slate-900 flex items-center gap-1">
                  <User className="w-3 h-3 text-slate-400" />
                  {record.emp_name || '-'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">입고 일자</span>
                <span className="font-semibold text-slate-900 font-mono flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  {record.receipt_date || '-'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">유효기간</span>
                <span className="font-bold text-slate-900 font-mono">
                  {record.expiry_date || <span className="text-slate-400">미기재</span>}
                </span>
              </div>
              {record.remark && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-slate-400 block mb-0.5">특이사항 (비고)</span>
                  <p className="text-slate-700 bg-slate-50 p-2 rounded text-xs border border-slate-200">{record.remark}</p>
                </div>
              )}
            </div>

            <div className="space-y-3 p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Calculator className="w-4 h-4 text-indigo-600" />
                재고 수량 현황
              </h4>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">초기 입고량</span>
                <span className="font-bold text-slate-900 font-mono">
                  {record.init_qty !== null ? `${record.init_qty} ${record.qty_unit}` : '-'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">현재 잔량</span>
                <span className="font-bold text-slate-900 font-mono">
                  {record.remain_qty !== null ? `${record.remain_qty} ${record.qty_unit}` : '미기재'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">잔량률</span>
                <span className="font-bold text-indigo-600 font-mono text-sm">
                  {record.remain_percent !== null ? `${record.remain_percent.toFixed(1)}%` : '-'}
                </span>
              </div>
              <div className="pt-2">
                <ResidualBar
                  state={record.qty_state}
                  percent={record.remain_percent}
                  remainQty={record.remain_qty}
                  initQty={record.init_qty}
                  unit={record.qty_unit}
                />
              </div>
            </div>
          </div>

          {/* Calculation Basis (PRD 5.2, 5.3, 5.4, 5.5 Logic Evidence) */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5 text-indigo-600" />
              자동 판정 산출 근거 (기준일: {BASE_DATE})
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* D-Day calculation evidence */}
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <div className="font-bold text-slate-800 mb-1">유효기간 D-day 산출</div>
                <div className="font-mono text-[11px] text-slate-700 bg-slate-50 p-1.5 rounded mb-1.5 border border-slate-100">
                  D = ({record.expiry_date || 'null'} - {BASE_DATE}) ={' '}
                  <strong className="text-slate-900">{record.d_day !== null ? `${record.d_day}일` : '미기재'}</strong>
                </div>
                <div className="text-[11px] text-slate-500 leading-relaxed">
                  {record.d_day === null && '• 유효기간이 공란이므로 미기재 처리됨'}
                  {record.d_day !== null && record.d_day <= 0 && '• D ≤ 0 이므로 즉시 폐기/교체 대상 [만료] 판정'}
                  {record.d_day !== null && record.d_day > 0 && record.d_day <= 30 && '• 0 < D ≤ 30 이므로 재발주 검토 대상 [임박] 판정'}
                  {record.d_day !== null && record.d_day > 30 && '• D > 30 이므로 유효기간 내 [정상] 상태'}
                </div>
              </div>

              {/* Residual % calculation evidence */}
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <div className="font-bold text-slate-800 mb-1">잔량률 및 상태 산출</div>
                <div className="font-mono text-[11px] text-slate-700 bg-slate-50 p-1.5 rounded mb-1.5 border border-slate-100">
                  잔량률 = ({record.remain_qty ?? 'null'} / {record.init_qty ?? 'null'}) × 100 ={' '}
                  <strong className="text-slate-900">
                    {record.remain_percent !== null ? `${record.remain_percent.toFixed(1)}%` : '미기재'}
                  </strong>
                </div>
                <div className="text-[11px] text-slate-500 leading-relaxed">
                  {record.qty_state === '잔량 미기재' && '• 잔량이 공란이므로 집계에서 제외'}
                  {record.qty_state === '데이터 오류' && '• 잔량이 초기량보다 크거나(>100%) 초기량이 0 이하인 [데이터 오류]'}
                  {record.qty_state === '부족' && '• 잔량률 ≤ 20% 이므로 발주 필요 [부족] 판정'}
                  {record.qty_state === '정상' && '• 20% < 잔량률 ≤ 100% 이므로 [정상] 상태'}
                </div>
              </div>
            </div>

            {/* Duplicate group evidence */}
            {record.is_duplicate_candidate && duplicateGroupInfo && (
              <div className="bg-purple-50/70 p-3.5 rounded-lg border border-purple-200 text-xs">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="font-bold text-purple-900 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-purple-600" />
                    동일 CAS({record.cas_no}) 중복 등록 후보 검출
                  </div>
                  {onOpenDuplicateGroupModal && (
                    <button
                      id="view-cas-group-btn"
                      type="button"
                      onClick={() => onOpenDuplicateGroupModal(record.cas_no)}
                      className="text-purple-700 font-bold hover:underline cursor-pointer"
                    >
                      전체 그룹({duplicateGroupInfo.total_records}건) 상세 보기 →
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-purple-800 mb-2">
                  동일한 CAS 번호에 서로 다른 명칭({duplicateGroupInfo.distinct_names.join(' vs ')})이 등록되어
                  물질별 재고 집계 왜곡 가능성이 있습니다.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(Object.entries(duplicateGroupInfo.records_by_name) as [string, { count: number; total_remain_qty: number; qty_unit: string }][]).map(([name, stat]) => (
                    <div key={name} className="bg-white p-2 rounded border border-purple-200/80">
                      <div className="font-bold text-slate-800 truncate">{name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {stat.count}개 용기 | 합산 잔량: <strong className="text-slate-800">{stat.total_remain_qty} {stat.qty_unit}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Researcher Private Notes Section (Protected by Supabase RLS) */}
          {currentUser && (
            <ReagentNoteSection
              reagentId={record.reagent_id}
              reagentName={record.reagent_name}
              currentUser={currentUser}
              onOpenSqlModal={onOpenSqlModal}
              onNotesUpdated={onNotesUpdated}
            />
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button
            id="delete-reagent-btn"
            type="button"
            onClick={() => {
              if (window.confirm(`[${record.reagent_id}] ${record.reagent_name} 시약을 삭제하시겠습니까?`)) {
                onDelete(record.reagent_id);
                onClose();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 rounded transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            삭제
          </button>

          <div className="flex items-center gap-2">
            <button
              id="edit-reagent-btn"
              type="button"
              onClick={() => {
                onEdit(record);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded shadow-xs transition-colors cursor-pointer"
            >
              <Edit2 className="w-4 h-4 text-slate-500" />
              수정
            </button>
            <button
              id="close-detail-modal-bottom-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded transition-colors cursor-pointer uppercase tracking-wider"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
