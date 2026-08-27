import React from 'react';
import { WarningSummary, FilterWarningType } from '../types';
import { AlertCircle, Clock, BatteryWarning, AlertTriangle, Layers, FileQuestion, CheckCircle2, ListFilter, Activity } from 'lucide-react';

interface SummaryCardsProps {
  summary: WarningSummary;
  activeFilter: FilterWarningType;
  onSelectFilter: (filter: FilterWarningType) => void;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  summary,
  activeFilter,
  onSelectFilter,
}) => {
  const normalPercentage =
    summary.totalCount > 0 ? Math.round((summary.normalCount / summary.totalCount) * 100) : 0;

  const cards: Array<{
    id: string;
    key: FilterWarningType;
    title: string;
    count: number;
    description: string;
    icon: React.ReactNode;
    leftBorder: string;
    badgeBg: string;
  }> = [
    {
      id: 'summary-card-expired',
      key: '만료',
      title: '유효기간 만료',
      count: summary.expiredCount,
      description: 'D ≤ 0 (당일 포함)',
      icon: <AlertCircle className="w-4 h-4 text-rose-600" />,
      leftBorder: 'border-l-4 border-rose-500',
      badgeBg: 'bg-rose-100 text-rose-700',
    },
    {
      id: 'summary-card-imminent',
      key: '임박',
      title: '만료 임박',
      count: summary.imminentCount,
      description: '1일 ~ 30일 이내',
      icon: <Clock className="w-4 h-4 text-amber-600" />,
      leftBorder: 'border-l-4 border-amber-500',
      badgeBg: 'bg-amber-100 text-amber-800',
    },
    {
      id: 'summary-card-shortage',
      key: '부족',
      title: '잔량 부족',
      count: summary.shortageCount,
      description: '잔량률 ≤ 20%',
      icon: <BatteryWarning className="w-4 h-4 text-orange-600" />,
      leftBorder: 'border-l-4 border-orange-500',
      badgeBg: 'bg-orange-100 text-orange-800',
    },
    {
      id: 'summary-card-error',
      key: '데이터 오류',
      title: '데이터 오류',
      count: summary.dataErrorCount,
      description: '잔량 > 초기량 등',
      icon: <AlertTriangle className="w-4 h-4 text-rose-600" />,
      leftBorder: 'border-l-4 border-rose-600',
      badgeBg: 'bg-rose-100 text-rose-800',
    },
    {
      id: 'summary-card-duplicate',
      key: '중복 후보',
      title: '중복 후보 그룹',
      count: summary.duplicateGroupCount,
      description: '동일 CAS 명칭 상이',
      icon: <Layers className="w-4 h-4 text-purple-600" />,
      leftBorder: 'border-l-4 border-purple-500',
      badgeBg: 'bg-purple-100 text-purple-800',
    },
    {
      id: 'summary-card-missing',
      key: '결측',
      title: '결측 행',
      count: summary.missingDataCount,
      description: '유효기간/잔량 공란',
      icon: <FileQuestion className="w-4 h-4 text-slate-500" />,
      leftBorder: 'border-l-4 border-slate-400',
      badgeBg: 'bg-slate-200 text-slate-700',
    },
  ];

  return (
    <div className="w-full mb-6 space-y-4">
      {/* Top Section Header & Health Indicator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Core Metric Banner */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[10px] uppercase font-black text-slate-400 tracking-[0.2em]">
              Executive Inventory Status
            </h2>
            {activeFilter !== 'all' && (
              <button
                id="clear-summary-filter-btn"
                onClick={() => onSelectFilter('all')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer underline flex items-center gap-1"
              >
                전체 필터 해제
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-1">
            <div className="border-l-4 border-indigo-500 pl-3.5">
              <div className="text-2xl sm:text-3xl font-bold text-slate-900">{summary.totalCount}</div>
              <div className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider mt-0.5">
                Total Reagents
              </div>
            </div>
            <div className="border-l-4 border-emerald-500 pl-3.5">
              <div className="text-2xl sm:text-3xl font-bold text-emerald-600">{summary.normalCount}</div>
              <div className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider mt-0.5">
                Normal & Compliant
              </div>
            </div>
            <div className="border-l-4 border-rose-500 pl-3.5">
              <div className="text-2xl sm:text-3xl font-bold text-rose-600">
                {summary.expiredCount + summary.imminentCount + summary.shortageCount + summary.dataErrorCount}
              </div>
              <div className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider mt-0.5">
                Total Action Required
              </div>
            </div>
          </div>
        </div>

        {/* Project Health / Compliance Widget */}
        <div className="lg:col-span-4 bg-indigo-600 text-white rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] uppercase font-black text-indigo-200 tracking-[0.2em] flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              Inventory Health
            </h2>
            <span className="text-[10px] font-bold bg-indigo-500/80 px-2 py-0.5 rounded text-white font-mono">
              KST 2026-08-27
            </span>
          </div>

          <div className="my-2">
            <div className="flex items-end justify-between mb-1.5">
              <div className="text-3xl font-black">{normalPercentage}%</div>
              <span className="text-xs font-semibold text-indigo-100">
                {summary.normalCount} / {summary.totalCount} 정상 품목
              </span>
            </div>
            <div className="w-full h-2.5 bg-indigo-950/40 rounded-full overflow-hidden p-0.5 border border-indigo-400/30">
              <div
                className="h-full bg-white rounded-full transition-all duration-500"
                style={{ width: `${Math.min(Math.max(normalPercentage, 0), 100)}%` }}
              />
            </div>
          </div>

          <p className="text-[10px] text-indigo-100 font-medium">
            유효기간 및 잔량 기준 충족 비율 • 즉시 조치 품목 확인 요망
          </p>
        </div>
      </div>

      {/* Warning Cards Grid (Interactive Filters) */}
      <div>
        <div className="flex items-center justify-between mb-2 px-1">
          <h3 className="text-[10px] uppercase font-black text-slate-400 tracking-[0.2em]">
            Warning & Classification Breakdown
          </h3>
          <span className="text-[11px] text-slate-500">카드를 클릭하여 해당 분류 항목을 필터링하세요</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {cards.map((card) => {
            const isActive = activeFilter === card.key;
            return (
              <button
                id={card.id}
                key={card.key}
                type="button"
                onClick={() => onSelectFilter(isActive ? 'all' : card.key)}
                className={`bg-white border rounded-xl p-3.5 text-left transition-all duration-150 relative cursor-pointer flex flex-col justify-between min-h-[92px] shadow-sm ${
                  card.leftBorder
                } ${
                  isActive
                    ? 'ring-2 ring-indigo-600 border-indigo-600 bg-indigo-50/20'
                    : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between gap-1 mb-1">
                  <div className="p-1 rounded bg-slate-100/90 text-slate-700">{card.icon}</div>
                  <span className={`text-xs px-2 py-0.5 rounded font-bold font-mono ${card.badgeBg}`}>
                    {card.count}건
                  </span>
                </div>
                <div>
                  <div className="text-xs font-bold truncate text-slate-900">{card.title}</div>
                  <div className="text-[10px] text-slate-500 font-medium truncate mt-0.5">{card.description}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
