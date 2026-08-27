export type HazardClass = '인화성' | '독성' | '부식성' | '산화성' | '해당없음' | string;
export type StorageTemp = '-20℃' | '4℃' | 'RT' | string;

export type ExpiryState = '만료' | '임박' | '정상' | '유효기간 미기재';
export type QtyState = '데이터 오류' | '부족' | '정상' | '잔량 미기재';

export interface RawReagentRecord {
  reagent_id: string;
  reagent_name: string;
  cas_no: string;
  hazard_class: string;
  storage_temp: string;
  location: string;
  init_qty: number | null;
  remain_qty: number | null;
  qty_unit: string;
  receipt_date: string;
  expiry_date: string | null;
  emp_name: string;
  remark?: string;
}

export interface EvaluatedReagentRecord extends RawReagentRecord {
  // Calculated fields
  d_day: number | null; // null if expiry_date is null
  d_day_label: string; // e.g. "D-30", "D-DAY", "D+15", "미기재"
  expiry_state: ExpiryState;

  remain_percent: number | null; // rounded to 1 decimal place for display, raw for logic
  remain_percent_raw: number | null;
  qty_state: QtyState;

  is_duplicate_candidate: boolean;
  duplicate_group_cas: string | null;
  duplicate_names?: string[];

  // Warnings collection
  warn_rank: number; // 0: 만료, 1: 데이터 오류, 2: 부족, 3: 임박, 4: 중복 후보, 5: 정상
  warnings: Array<'만료' | '데이터 오류' | '부족' | '임박' | '중복 후보' | '일자 역전' | 'ID 중복'>;
  
  is_missing_data: boolean; // expiry_date or remain_qty is null
  is_date_reversed: boolean; // receipt_date > expiry_date
  is_id_duplicated: boolean;
}

export interface DuplicateGroupInfo {
  cas_no: string;
  distinct_names: string[];
  total_records: number;
  records_by_name: Record<string, { count: number; total_remain_qty: number; qty_unit: string }>;
  candidate_pairs_count: number;
}

export interface WarningSummary {
  expiredCount: number; // 만료
  imminentCount: number; // 임박
  shortageCount: number; // 부족
  dataErrorCount: number; // 데이터 오류
  duplicateGroupCount: number; // 중복 후보 그룹 수
  missingDataCount: number; // 결측 행 수
  totalCount: number; // 전체 건수
  normalCount: number; // 정상 건수
}

export type FilterWarningType = 'all' | '만료' | '임박' | '부족' | '데이터 오류' | '중복 후보' | '결측' | '정상';

export interface ReagentNote {
  id: string;
  reagent_id: string;
  user_id: string;
  user_email?: string;
  note_content: string;
  created_at: string;
  updated_at: string;
}
