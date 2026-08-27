import React from 'react';
import { FilterWarningType } from '../types';
import { Search, X, RotateCcw, LayoutGrid, Table, ArrowUpDown, Filter } from 'lucide-react';

export type SortField = 'default' | 'd_day' | 'remain_percent' | 'reagent_id' | 'reagent_name' | 'cas_no' | 'receipt_date';
export type SortOrder = 'asc' | 'desc';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  warningFilter: FilterWarningType;
  onWarningFilterChange: (w: FilterWarningType) => void;
  hazardFilter: string;
  onHazardFilterChange: (h: string) => void;
  tempFilter: string;
  onTempFilterChange: (t: string) => void;
  labFilter: string;
  onLabFilterChange: (lab: string) => void;
  sortField: SortField;
  onSortFieldChange: (field: SortField) => void;
  sortOrder: SortOrder;
  onSortOrderToggle: () => void;
  viewMode: 'table' | 'cards';
  onViewModeChange: (mode: 'table' | 'cards') => void;
  onResetFilters: () => void;
  totalFilteredCount: number;
  totalRecordsCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchTerm,
  onSearchChange,
  warningFilter,
  onWarningFilterChange,
  hazardFilter,
  onHazardFilterChange,
  tempFilter,
  onTempFilterChange,
  labFilter,
  onLabFilterChange,
  sortField,
  onSortFieldChange,
  sortOrder,
  onSortOrderToggle,
  viewMode,
  onViewModeChange,
  onResetFilters,
  totalFilteredCount,
  totalRecordsCount,
}) => {
  const warningChips: Array<{ value: FilterWarningType; label: string }> = [
    { value: 'all', label: '전체' },
    { value: '만료', label: '만료' },
    { value: '임박', label: '임박' },
    { value: '부족', label: '잔량부족' },
    { value: '데이터 오류', label: '데이터 오류' },
    { value: '중복 후보', label: '중복 후보' },
    { value: '결측', label: '결측' },
    { value: '정상', label: '정상' },
  ];

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    warningFilter !== 'all' ||
    hazardFilter !== 'all' ||
    tempFilter !== 'all' ||
    labFilter !== 'all' ||
    sortField !== 'default';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm mb-5 space-y-4">
      {/* Top row: Search input + View toggle + Sort dropdown */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search Box */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="reagent-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="시약명, CAS 번호, 보관위치(LAB-1 등), 담당자 검색..."
            className="w-full pl-9 pr-9 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-xs sm:text-sm text-slate-900 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all placeholder:text-slate-400 font-medium"
          />
          {searchTerm && (
            <button
              id="clear-search-btn"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort Controls & View Mode */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <select
              id="sort-field-select"
              value={sortField}
              onChange={(e) => onSortFieldChange(e.target.value as SortField)}
              className="bg-transparent border-none text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="default">기본 (경고우선순위)</option>
              <option value="d_day">유효기간 (D-Day순)</option>
              <option value="remain_percent">잔량률순</option>
              <option value="reagent_id">시약 ID순</option>
              <option value="reagent_name">시약명순</option>
              <option value="cas_no">CAS 번호순</option>
              <option value="receipt_date">입고일자순</option>
            </select>
            <button
              id="sort-order-toggle-btn"
              type="button"
              onClick={onSortOrderToggle}
              className="px-1.5 py-0.5 rounded bg-slate-200 hover:bg-slate-300 font-mono text-[10px] font-bold text-slate-700 cursor-pointer"
              title={sortOrder === 'asc' ? '오름차순' : '내림차순'}
            >
              {sortOrder === 'asc' ? '▲ 오름' : '▼ 내림'}
            </button>
          </div>

          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              id="view-mode-table-btn"
              type="button"
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded cursor-pointer transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-indigo-600 font-bold shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="테이블 보기"
            >
              <Table className="w-4 h-4" />
            </button>
            <button
              id="view-mode-card-btn"
              type="button"
              onClick={() => onViewModeChange('cards')}
              className={`p-1.5 rounded cursor-pointer transition-colors ${
                viewMode === 'cards'
                  ? 'bg-white text-indigo-600 font-bold shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="카드 보기"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Middle row: Warning filter chips */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-[10px] uppercase font-black text-slate-400 tracking-[0.15em] mr-1 flex items-center gap-1">
          <Filter className="w-3 h-3 text-slate-400" />
          Status Filter
        </span>
        {warningChips.map((chip) => {
          const isSelected = warningFilter === chip.value;
          return (
            <button
              id={`filter-chip-${chip.value}`}
              key={chip.value}
              type="button"
              onClick={() => onWarningFilterChange(chip.value)}
              className={`px-3 py-1 text-xs rounded font-bold transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Bottom row: Secondary filters (Hazard, Temp, Lab) & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Lab Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">연구실</span>
            <select
              id="filter-lab-select"
              value={labFilter}
              onChange={(e) => onLabFilterChange(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="all">전체 연구실</option>
              <option value="LAB-1">LAB-1</option>
              <option value="LAB-2">LAB-2</option>
              <option value="LAB-3">LAB-3</option>
            </select>
          </div>

          {/* Hazard Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">위험물</span>
            <select
              id="filter-hazard-select"
              value={hazardFilter}
              onChange={(e) => onHazardFilterChange(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="all">전체 등급</option>
              <option value="인화성">인화성</option>
              <option value="독성">독성</option>
              <option value="부식성">부식성</option>
              <option value="산화성">산화성</option>
              <option value="해당없음">해당없음</option>
            </select>
          </div>

          {/* Temp Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">보관온도</span>
            <select
              id="filter-temp-select"
              value={tempFilter}
              onChange={(e) => onTempFilterChange(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="all">전체 온도</option>
              <option value="-20℃">-20℃</option>
              <option value="4℃">4℃</option>
              <option value="RT">RT (상온)</option>
            </select>
          </div>
        </div>

        {/* Count & Reset */}
        <div className="flex items-center gap-3">
          <span className="text-slate-500 text-xs font-mono">
            Showing <strong className="text-slate-900 font-bold">{totalFilteredCount}</strong> / {totalRecordsCount}
          </span>
          {hasActiveFilters && (
            <button
              id="reset-all-filters-btn"
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded text-xs font-bold cursor-pointer transition-colors border border-slate-200"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
