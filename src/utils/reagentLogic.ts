import {
  RawReagentRecord,
  EvaluatedReagentRecord,
  WarningSummary,
  DuplicateGroupInfo,
  ExpiryState,
  QtyState,
} from '../types';

export const BASE_DATE = '2026-08-27';

/**
 * Calculates calendar day difference between target date and base date (2026-08-27)
 * Ignores time components and timezone shifts by parsing YYYY-MM-DD
 */
export function calculateDDay(expiryDateStr: string | null | undefined, baseDateStr: string = BASE_DATE): { dDay: number | null; label: string } {
  if (!expiryDateStr || expiryDateStr.trim() === '') {
    return { dDay: null, label: '미기재' };
  }

  // Parse YYYY-MM-DD or YYYY/MM/DD
  const expMatch = expiryDateStr.trim().match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  const baseMatch = baseDateStr.trim().match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);

  if (!expMatch || !baseMatch) {
    return { dDay: null, label: '미기재' };
  }

  const expYear = parseInt(expMatch[1], 10);
  const expMonth = parseInt(expMatch[2], 10) - 1;
  const expDay = parseInt(expMatch[3], 10);

  const baseYear = parseInt(baseMatch[1], 10);
  const baseMonth = parseInt(baseMatch[2], 10) - 1;
  const baseDay = parseInt(baseMatch[3], 10);

  const expDate = new Date(Date.UTC(expYear, expMonth, expDay));
  const baseDate = new Date(Date.UTC(baseYear, baseMonth, baseDay));

  const diffMs = expDate.getTime() - baseDate.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays > 0) {
    return { dDay: diffDays, label: `D-${diffDays}` };
  } else if (diffDays === 0) {
    return { dDay: 0, label: 'D-DAY' };
  } else {
    return { dDay: diffDays, label: `D+${Math.abs(diffDays)}` };
  }
}

/**
 * Evaluates expiry state according to PRD section 5.3:
 * D = null -> 유효기간 미기재
 * D <= 0 -> 만료 (D=0 is 만료)
 * 0 < D <= 30 -> 임박
 * D > 30 -> 정상
 */
export function evaluateExpiryState(dDay: number | null): ExpiryState {
  if (dDay === null) {
    return '유효기간 미기재';
  }
  if (dDay <= 0) {
    return '만료';
  }
  if (dDay <= 30) {
    return '임박';
  }
  return '정상';
}

/**
 * Evaluates residual state according to PRD section 5.4:
 * remain_qty is blank -> 잔량 미기재
 * init_qty <= 0 or blank -> 데이터 오류
 * remain_percent_raw > 100 -> 데이터 오류
 * 0 <= remain_percent_raw <= 20 -> 부족
 * 20 < remain_percent_raw <= 100 -> 정상
 */
export function evaluateQtyState(
  initQty: number | null,
  remainQty: number | null
): { remainPercent: number | null; remainPercentRaw: number | null; qtyState: QtyState } {
  if (remainQty === null || remainQty === undefined) {
    return { remainPercent: null, remainPercentRaw: null, qtyState: '잔량 미기재' };
  }

  if (initQty === null || initQty === undefined || initQty <= 0) {
    return { remainPercent: null, remainPercentRaw: null, qtyState: '데이터 오류' };
  }

  if (remainQty < 0) {
    return { remainPercent: 0, remainPercentRaw: (remainQty / initQty) * 100, qtyState: '데이터 오류' };
  }

  const rawPercent = (remainQty / initQty) * 100;
  // HALF_UP round to 1 decimal place for display
  const roundedPercent = Math.round(rawPercent * 10) / 10;

  if (rawPercent > 100) {
    return { remainPercent: roundedPercent, remainPercentRaw: rawPercent, qtyState: '데이터 오류' };
  } else if (rawPercent <= 20) {
    return { remainPercent: roundedPercent, remainPercentRaw: rawPercent, qtyState: '부족' };
  } else {
    return { remainPercent: roundedPercent, remainPercentRaw: rawPercent, qtyState: '정상' };
  }
}

/**
 * Evaluate full list of raw records with duplicate candidate detection,
 * warning prioritization, date inversion, and summary statistics.
 */
export function evaluateReagents(rawRecords: RawReagentRecord[]): {
  evaluated: EvaluatedReagentRecord[];
  summary: WarningSummary;
  duplicateGroups: DuplicateGroupInfo[];
} {
  // 1. Group by CAS number to find duplicate candidate names without normalization
  const casGroupMap = new Map<string, RawReagentRecord[]>();
  const idCountMap = new Map<string, number>();

  rawRecords.forEach((rec) => {
    const cas = rec.cas_no ? rec.cas_no.trim() : '';
    if (cas) {
      if (!casGroupMap.has(cas)) {
        casGroupMap.set(cas, []);
      }
      casGroupMap.get(cas)!.push(rec);
    }

    const id = rec.reagent_id ? rec.reagent_id.trim() : '';
    if (id) {
      idCountMap.set(id, (idCountMap.get(id) || 0) + 1);
    }
  });

  // Calculate duplicate groups (count(distinct reagent_name) >= 2)
  const duplicateCasSet = new Set<string>();
  const duplicateGroups: DuplicateGroupInfo[] = [];

  casGroupMap.forEach((records, cas) => {
    // Collect distinct exact names (raw string)
    const distinctNameSet = new Set<string>();
    const recordsByName: Record<string, { count: number; total_remain_qty: number; qty_unit: string }> = {};

    records.forEach((r) => {
      const name = r.reagent_name; // Exact raw string
      distinctNameSet.add(name);

      if (!recordsByName[name]) {
        recordsByName[name] = {
          count: 0,
          total_remain_qty: 0,
          qty_unit: r.qty_unit || '',
        };
      }
      recordsByName[name].count += 1;
      if (r.remain_qty !== null && r.remain_qty !== undefined) {
        recordsByName[name].total_remain_qty = Math.round((recordsByName[name].total_remain_qty + r.remain_qty) * 100) / 100;
      }
    });

    if (distinctNameSet.size >= 2) {
      duplicateCasSet.add(cas);
      const nameCount = distinctNameSet.size;
      const candidatePairsCount = (nameCount * (nameCount - 1)) / 2;

      duplicateGroups.push({
        cas_no: cas,
        distinct_names: Array.from(distinctNameSet),
        total_records: records.length,
        records_by_name: recordsByName,
        candidate_pairs_count: candidatePairsCount,
      });
    }
  });

  // 2. Evaluate each record
  const seenIds = new Set<string>();
  const evaluated: EvaluatedReagentRecord[] = [];

  let expiredCount = 0;
  let imminentCount = 0;
  let shortageCount = 0;
  let dataErrorCount = 0;
  let missingDataCount = 0;
  let normalCount = 0;

  rawRecords.forEach((rec) => {
    const { dDay, label: dDayLabel } = calculateDDay(rec.expiry_date);
    const expiryState = evaluateExpiryState(dDay);
    const { remainPercent, remainPercentRaw, qtyState } = evaluateQtyState(rec.init_qty, rec.remain_qty);

    const isMissingData = rec.expiry_date === null || rec.remain_qty === null;
    if (isMissingData) {
      missingDataCount += 1;
    }

    if (expiryState === '만료') expiredCount += 1;
    if (expiryState === '임박') imminentCount += 1;
    if (qtyState === '부족') shortageCount += 1;
    if (qtyState === '데이터 오류') dataErrorCount += 1;

    const cas = rec.cas_no ? rec.cas_no.trim() : '';
    const isDuplicateCandidate = duplicateCasSet.has(cas);

    // Date reversed check (receipt_date > expiry_date)
    let isDateReversed = false;
    if (rec.receipt_date && rec.expiry_date) {
      const rDate = rec.receipt_date.trim();
      const eDate = rec.expiry_date.trim();
      if (rDate > eDate) {
        isDateReversed = true;
      }
    }

    // ID duplication check
    let isIdDuplicated = false;
    if (rec.reagent_id) {
      const id = rec.reagent_id.trim();
      if (seenIds.has(id)) {
        isIdDuplicated = true;
      } else {
        seenIds.add(id);
        if ((idCountMap.get(id) || 0) > 1) {
          isIdDuplicated = true;
        }
      }
    }

    // Collect all warnings
    const warnings: Array<'만료' | '데이터 오류' | '부족' | '임박' | '중복 후보' | '일자 역전' | 'ID 중복'> = [];
    if (expiryState === '만료') warnings.push('만료');
    if (qtyState === '데이터 오류') warnings.push('데이터 오류');
    if (qtyState === '부족') warnings.push('부족');
    if (expiryState === '임박') warnings.push('임박');
    if (isDuplicateCandidate) warnings.push('중복 후보');
    if (isDateReversed) warnings.push('일자 역전');
    if (isIdDuplicated) warnings.push('ID 중복');

    // warn_rank determination (PRD 5.7)
    // warn_rank: 만료 0 / 데이터 오류 1 / 부족 2 / 임박 3 / 중복 후보 4 / 정상 5
    let warnRank = 5;
    if (warnings.includes('만료')) {
      warnRank = 0;
    } else if (warnings.includes('데이터 오류')) {
      warnRank = 1;
    } else if (warnings.includes('부족')) {
      warnRank = 2;
    } else if (warnings.includes('임박')) {
      warnRank = 3;
    } else if (warnings.includes('중복 후보')) {
      warnRank = 4;
    } else {
      warnRank = 5;
    }

    if (warnRank === 5 && !isMissingData && !isDateReversed && !isIdDuplicated) {
      normalCount += 1;
    }

    evaluated.push({
      ...rec,
      d_day: dDay,
      d_day_label: dDayLabel,
      expiry_state: expiryState,
      remain_percent: remainPercent,
      remain_percent_raw: remainPercentRaw,
      qty_state: qtyState,
      is_duplicate_candidate: isDuplicateCandidate,
      duplicate_group_cas: isDuplicateCandidate ? cas : null,
      duplicate_names: isDuplicateCandidate ? Array.from(new Set(casGroupMap.get(cas)?.map((r) => r.reagent_name) || [])) : undefined,
      warn_rank: warnRank,
      warnings,
      is_missing_data: isMissingData,
      is_date_reversed: isDateReversed,
      is_id_duplicated: isIdDuplicated,
    });
  });

  const summary: WarningSummary = {
    expiredCount,
    imminentCount,
    shortageCount,
    dataErrorCount,
    duplicateGroupCount: duplicateGroups.length,
    missingDataCount,
    totalCount: evaluated.length,
    normalCount,
  };

  return { evaluated, summary, duplicateGroups };
}

/**
 * Default sorting according to PRD section 5.7:
 * (warn_rank ASC, D ASC (nulls last), 잔량률 ASC (nulls last), reagent_id ASC)
 */
export function defaultSort(records: EvaluatedReagentRecord[]): EvaluatedReagentRecord[] {
  return [...records].sort((a, b) => {
    // 1. warn_rank ASC
    if (a.warn_rank !== b.warn_rank) {
      return a.warn_rank - b.warn_rank;
    }

    // 2. D-day ASC (nulls last)
    if (a.d_day !== null && b.d_day !== null) {
      if (a.d_day !== b.d_day) return a.d_day - b.d_day;
    } else if (a.d_day === null && b.d_day !== null) {
      return 1;
    } else if (a.d_day !== null && b.d_day === null) {
      return -1;
    }

    // 3. 잔량률 ASC (nulls last)
    if (a.remain_percent_raw !== null && b.remain_percent_raw !== null) {
      if (a.remain_percent_raw !== b.remain_percent_raw) return a.remain_percent_raw - b.remain_percent_raw;
    } else if (a.remain_percent_raw === null && b.remain_percent_raw !== null) {
      return 1;
    } else if (a.remain_percent_raw !== null && b.remain_percent_raw === null) {
      return -1;
    }

    // 4. reagent_id ASC
    return (a.reagent_id || '').localeCompare(b.reagent_id || '');
  });
}
