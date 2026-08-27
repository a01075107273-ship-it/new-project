import React from 'react';
import { ExpiryState, QtyState } from '../types';
import { AlertCircle, AlertTriangle, CheckCircle2, Clock, HelpCircle, Layers } from 'lucide-react';

interface HazardBadgeProps {
  hazard: string;
  size?: 'sm' | 'md';
}

export const HazardBadge: React.FC<HazardBadgeProps> = ({ hazard, size = 'md' }) => {
  const normalized = (hazard || '').trim();
  const px = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';

  switch (normalized) {
    case '인화성':
      return (
        <span className={`inline-flex items-center font-bold rounded bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap ${px}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5" />
          인화성
        </span>
      );
    case '독성':
      return (
        <span className={`inline-flex items-center font-bold rounded bg-purple-50 text-purple-700 border border-purple-200 whitespace-nowrap ${px}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mr-1.5" />
          독성
        </span>
      );
    case '부식성':
      return (
        <span className={`inline-flex items-center font-bold rounded bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap ${px}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5" />
          부식성
        </span>
      );
    case '산화성':
      return (
        <span className={`inline-flex items-center font-bold rounded bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap ${px}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1.5" />
          산화성
        </span>
      );
    case '해당없음':
      return (
        <span className={`inline-flex items-center font-medium rounded bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap ${px}`}>
          해당없음
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center font-medium rounded bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap ${px}`}>
          미분류 ({normalized || '없음'})
        </span>
      );
  }
};

interface TempBadgeProps {
  temp: string;
  size?: 'sm' | 'md';
}

export const TempBadge: React.FC<TempBadgeProps> = ({ temp, size = 'md' }) => {
  const normalized = (temp || '').trim();
  const px = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';

  switch (normalized) {
    case '-20℃':
    case '-20C':
    case '-20':
      return (
        <span className={`inline-flex items-center font-bold rounded bg-indigo-50 text-indigo-700 border border-indigo-200 whitespace-nowrap ${px}`}>
          ❄️ -20℃
        </span>
      );
    case '4℃':
    case '4C':
    case '4':
      return (
        <span className={`inline-flex items-center font-bold rounded bg-sky-50 text-sky-700 border border-sky-200 whitespace-nowrap ${px}`}>
          🧊 4℃
        </span>
      );
    case 'RT':
    case '상온':
    case '실온':
      return (
        <span className={`inline-flex items-center font-medium rounded bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap ${px}`}>
          RT
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center font-medium rounded bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap ${px}`}>
          {normalized || '미분류'}
        </span>
      );
  }
};

interface ExpiryBadgeProps {
  state: ExpiryState;
  dDayLabel: string;
  dDay: number | null;
  size?: 'sm' | 'md';
}

export const ExpiryBadge: React.FC<ExpiryBadgeProps> = ({ state, dDayLabel, size = 'md' }) => {
  const px = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';

  switch (state) {
    case '만료':
      return (
        <span className={`inline-flex items-center font-bold rounded bg-rose-100 text-rose-800 border border-rose-300 whitespace-nowrap ${px}`}>
          <AlertCircle className="w-3.5 h-3.5 mr-1 text-rose-600 shrink-0" />
          <span>만료</span>
          <span className="ml-1.5 px-1.5 py-0.2 bg-rose-200/90 rounded text-[10px] font-mono font-black">{dDayLabel}</span>
        </span>
      );
    case '임박':
      return (
        <span className={`inline-flex items-center font-bold rounded bg-amber-100 text-amber-900 border border-amber-300 whitespace-nowrap ${px}`}>
          <Clock className="w-3.5 h-3.5 mr-1 text-amber-600 shrink-0" />
          <span>임박</span>
          <span className="ml-1.5 px-1.5 py-0.2 bg-amber-200/90 rounded text-[10px] font-mono font-black">{dDayLabel}</span>
        </span>
      );
    case '정상':
      return (
        <span className={`inline-flex items-center font-medium rounded bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap ${px}`}>
          <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600 shrink-0" />
          <span>정상</span>
          <span className="ml-1.5 text-emerald-700 font-mono text-[10px] font-bold">{dDayLabel}</span>
        </span>
      );
    case '유효기간 미기재':
    default:
      return (
        <span className={`inline-flex items-center font-normal rounded bg-slate-100 text-slate-500 border border-slate-200 whitespace-nowrap ${px}`}>
          <HelpCircle className="w-3.5 h-3.5 mr-1 text-slate-400 shrink-0" />
          미기재
        </span>
      );
  }
};

interface ResidualBarProps {
  state: QtyState;
  percent: number | null;
  remainQty: number | null;
  initQty: number | null;
  unit: string;
  compact?: boolean;
}

export const ResidualBar: React.FC<ResidualBarProps> = ({
  state,
  percent,
  remainQty,
  initQty,
  unit,
  compact = false,
}) => {
  if (state === '잔량 미기재' || percent === null || remainQty === null) {
    return (
      <div className="flex flex-col gap-1 w-full min-w-[120px]">
        <div className="flex justify-between items-center text-xs text-slate-400">
          <span>잔량 미기재</span>
          <span className="font-mono">{initQty !== null ? `${initQty} ${unit}` : '-'}</span>
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
          <div
            className="h-full bg-slate-200 w-full"
            style={{
              backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(0,0,0,0.05) 4px, rgba(0,0,0,0.05) 8px)',
            }}
          />
        </div>
      </div>
    );
  }

  if (state === '데이터 오류') {
    return (
      <div className="flex flex-col gap-1 w-full min-w-[120px]">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold text-rose-600 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-rose-600" />
            데이터 오류 ({percent.toFixed(1)}%)
          </span>
          <span className="text-slate-600 text-[11px] font-mono">
            {remainQty} / {initQty} {unit}
          </span>
        </div>
        <div className="h-2 w-full bg-rose-100 rounded-full overflow-hidden border border-rose-300 relative">
          <div
            className="h-full bg-rose-500 rounded-full transition-all duration-300"
            style={{
              width: '100%',
              backgroundImage: 'repeating-linear-gradient(45deg, #f43f5e, #f43f5e 6px, #e11d48 6px, #e11d48 12px)',
            }}
          />
        </div>
      </div>
    );
  }

  const isShortage = state === '부족';
  const barColor = isShortage ? 'bg-orange-500' : 'bg-emerald-500';
  const textColor = isShortage ? 'text-orange-700 font-bold' : 'text-slate-700';

  const clampedPercent = Math.min(Math.max(percent, 0), 100);

  return (
    <div className={`flex flex-col gap-1 w-full ${compact ? 'min-w-[100px]' : 'min-w-[130px]'}`}>
      <div className="flex justify-between items-center text-xs">
        <span className={`${textColor} flex items-center gap-1`}>
          {isShortage && <AlertTriangle className="w-3 h-3 text-orange-500 shrink-0" />}
          <span className="font-mono">{percent.toFixed(1)}%</span>
          {isShortage && <span className="text-[10px] text-orange-600 font-bold">(부족)</span>}
        </span>
        <span className="text-slate-500 text-[11px] font-mono">
          {remainQty} / {initQty} {unit}
        </span>
      </div>
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
        <div
          className={`h-full ${barColor} rounded-full transition-all duration-300`}
          style={{ width: `${clampedPercent}%` }}
        />
      </div>
    </div>
  );
};

interface DuplicateBadgeProps {
  onClick?: () => void;
}

export const DuplicateBadge: React.FC<DuplicateBadgeProps> = ({ onClick }) => {
  return (
    <button
      id="duplicate-candidate-badge-btn"
      onClick={onClick}
      type="button"
      className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold text-purple-700 bg-purple-100 hover:bg-purple-200 border border-purple-300 rounded cursor-pointer transition-colors whitespace-nowrap shadow-2xs"
      title="동일 CAS 번호에 상이한 시약명이 등록된 중복 후보입니다. 클릭하여 그룹 상세 확인"
    >
      <Layers className="w-3 h-3" />
      <span>중복?</span>
    </button>
  );
};
