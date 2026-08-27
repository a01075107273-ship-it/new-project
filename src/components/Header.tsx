import React from 'react';
import { BASE_DATE } from '../utils/reagentLogic';
import { FlaskConical, Upload, Plus, ShoppingCart, Layers, Calendar, LogOut, Database, Terminal, User as UserIcon } from 'lucide-react';
import { AuthUserProfile } from '../lib/supabase';

interface HeaderProps {
  currentUser: AuthUserProfile | null;
  onSignOut: () => void;
  onOpenSupabaseConfig: () => void;
  onOpenSqlModal?: () => void;
  onOpenImport: () => void;
  onOpenAddReagent: () => void;
  onOpenOrderModal: () => void;
  onOpenDuplicateModal: () => void;
  duplicateGroupsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onSignOut,
  onOpenSupabaseConfig,
  onOpenSqlModal,
  onOpenImport,
  onOpenAddReagent,
  onOpenOrderModal,
  onOpenDuplicateModal,
  duplicateGroupsCount,
}) => {
  return (
    <header className="sticky top-0 z-30 shadow-xs">
      {/* Top Primary Navigation Bar */}
      <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold text-base shrink-0 shadow-xs">
            <FlaskConical className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-bold text-base sm:text-lg tracking-tight uppercase text-slate-800">
              시약·시료 재고 관리대장
            </span>
            <span className="text-[10px] uppercase font-black tracking-[0.15em] bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
              PRD-R02 EX-R02
            </span>
          </div>
        </div>

        {/* Right Status & User Profile */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden lg:flex items-center gap-1.5 font-mono text-xs font-bold text-indigo-700 bg-indigo-50/80 px-2.5 py-1 rounded border border-indigo-200/80">
            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
            <span>기준일: {BASE_DATE} (KST)</span>
          </div>

          <button
            id="header-supabase-config-btn"
            type="button"
            onClick={onOpenSupabaseConfig}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded shadow-2xs transition-colors cursor-pointer"
            title="Supabase 파라미터 및 연결 설정"
          >
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Supabase 설정</span>
          </button>

          {onOpenSqlModal && (
            <button
              id="header-sql-query-btn"
              type="button"
              onClick={onOpenSqlModal}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 rounded shadow-2xs transition-colors cursor-pointer"
              title="Supabase SQL 쿼리 가이드"
            >
              <Terminal className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">SQL 쿼리</span>
            </button>
          )}

          <div className="h-6 w-[1px] bg-slate-200 hidden sm:block" />

          {/* User Profile Pill & Sign Out */}
          {currentUser && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 py-1 px-2.5 rounded text-xs text-slate-800">
                <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                  {currentUser.fullName ? currentUser.fullName[0] : 'U'}
                </div>
                <div className="hidden md:flex flex-col text-left">
                  <span className="font-bold text-slate-900 leading-none">
                    {currentUser.fullName || '연구원'}
                  </span>
                  <span className="text-[10px] text-slate-500 leading-none mt-0.5 truncate max-w-[120px]">
                    {currentUser.email}
                  </span>
                </div>
              </div>

              <button
                id="header-signout-btn"
                type="button"
                onClick={onSignOut}
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                title="로그아웃"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Sub Header & Quick Action Rail */}
      <div className="h-13 bg-slate-100 border-b border-slate-200 flex items-center px-4 sm:px-8 justify-between shrink-0 overflow-x-auto gap-4">
        {/* Sub Nav Info */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[10px] uppercase font-black text-slate-400 tracking-[0.2em] hidden lg:inline">
            Inventory Horizon
          </span>
          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
            <span className="font-semibold text-slate-800">실시간 자동 판정:</span>
            <span className="text-slate-500">유효기간 3구간 • 잔량률 • 동일 CAS 중복 검출</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {duplicateGroupsCount > 0 && (
            <button
              id="header-duplicate-groups-btn"
              type="button"
              onClick={onOpenDuplicateModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-300 rounded shadow-xs transition-colors cursor-pointer"
              title="중복 후보 그룹 현황 확인"
            >
              <Layers className="w-3.5 h-3.5 text-purple-600" />
              <span>중복 후보 ({duplicateGroupsCount})</span>
            </button>
          )}

          <button
            id="header-order-copy-btn"
            type="button"
            onClick={onOpenOrderModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-xs transition-colors cursor-pointer"
            title="만료/임박/부족 품목 TSV 클립보드 복사"
          >
            <ShoppingCart className="w-3.5 h-3.5 text-slate-500" />
            <span>발주 후보 복사</span>
          </button>

          <button
            id="header-add-reagent-btn"
            type="button"
            onClick={onOpenAddReagent}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-slate-500" />
            <span>단건 등록</span>
          </button>

          <button
            id="header-import-modal-btn"
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded uppercase tracking-wider shadow-xs transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>대장 반입</span>
          </button>
        </div>
      </div>
    </header>
  );
};

