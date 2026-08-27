import React, { useState, useEffect, useMemo } from 'react';
import { RawReagentRecord, EvaluatedReagentRecord, FilterWarningType } from './types';
import { DEFAULT_CSV_DATA } from './data/defaultData';
import { parseDelimitedText, buildRecordsFromRows } from './utils/parser';
import { evaluateReagents, defaultSort } from './utils/reagentLogic';
import { Header } from './components/Header';
import { SummaryCards } from './components/SummaryCards';
import { FilterBar, SortField, SortOrder } from './components/FilterBar';
import { ReagentList } from './components/ReagentList';
import { ReagentDetailModal } from './components/ReagentDetailModal';
import { ReagentFormModal } from './components/ReagentFormModal';
import { ImportModal } from './components/ImportModal';
import { OrderCopyModal } from './components/OrderCopyModal';
import { DuplicateGroupModal } from './components/DuplicateGroupModal';
import { AuthScreen } from './components/AuthScreen';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { SupabaseSqlModal } from './components/SupabaseSqlModal';
import { getSupabaseClient, mapSupabaseUser, fetchUserReagentNotes, AuthUserProfile } from './lib/supabase';
import { ReagentNote } from './types';
import { FlaskConical } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'reagent_inventory_data_v1';
const SESSION_CACHE_KEY = 'sb_cached_user_profile';

export default function App() {
  // --- Auth State ---
  const [currentUser, setCurrentUser] = useState<AuthUserProfile | null>(() => {
    try {
      const cached = localStorage.getItem(SESSION_CACHE_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isSupabaseConfigOpen, setIsSupabaseConfigOpen] = useState(false);
  const [isSqlModalOpen, setIsSqlModalOpen] = useState(false);
  const [userNotes, setUserNotes] = useState<ReagentNote[]>([]);

  // Load user notes when authenticated
  const refreshUserNotes = async (userId?: string) => {
    const targetUserId = userId || currentUser?.id;
    if (!targetUserId) {
      setUserNotes([]);
      return;
    }
    try {
      const res = await fetchUserReagentNotes(targetUserId);
      setUserNotes(res.notes);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (currentUser?.id) {
      refreshUserNotes(currentUser.id);
    } else {
      setUserNotes([]);
    }
  }, [currentUser?.id]);

  // Memo count map per reagent_id
  const userNotesCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const note of userNotes) {
      map[note.reagent_id] = (map[note.reagent_id] || 0) + 1;
    }
    return map;
  }, [userNotes]);

  // Initialize Supabase Auth session & listener
  useEffect(() => {
    let isMounted = true;
    const client = getSupabaseClient();

    if (!client) {
      setIsAuthChecking(false);
      return;
    }

    client.auth.getSession().then(({ data: { session }, error }) => {
      if (!isMounted) return;
      if (session?.user) {
        const profile = mapSupabaseUser(session.user);
        setCurrentUser(profile);
        try {
          localStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(profile));
        } catch {
          // ignore
        }
      }
      setIsAuthChecking(false);
    }).catch(() => {
      if (isMounted) setIsAuthChecking(false);
    });

    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      if (session?.user) {
        const profile = mapSupabaseUser(session.user);
        setCurrentUser(profile);
        try {
          localStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(profile));
        } catch {
          // ignore
        }
      } else {
        // Only clear if not in demo session or if session explicitly ended
        localStorage.removeItem(SESSION_CACHE_KEY);
        setCurrentUser(null);
      }
    });

    return () => {
      isMounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const handleLoginSuccess = (user: AuthUserProfile) => {
    setCurrentUser(user);
    try {
      localStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
    refreshUserNotes(user.id);
  };

  const handleSignOut = async () => {
    const client = getSupabaseClient();
    if (client) {
      try {
        await client.auth.signOut();
      } catch (err) {
        console.error('Supabase sign out error:', err);
      }
    }
    localStorage.removeItem(SESSION_CACHE_KEY);
    setCurrentUser(null);
  };

  // 1. Raw inventory dataset state
  const [rawRecords, setRawRecords] = useState<RawReagentRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    // Default initial seed from 80-item benchmark dataset
    const rows = parseDelimitedText(DEFAULT_CSV_DATA);
    const parsed = buildRecordsFromRows(rows);
    return parsed.records;
  });

  // Save to localStorage when rawRecords changes
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(rawRecords));
    } catch {
      // localStorage might be unavailable or full
    }
  }, [rawRecords]);

  // 2. Evaluated records and summary metrics
  const { evaluated, summary, duplicateGroups } = useMemo(() => {
    return evaluateReagents(rawRecords);
  }, [rawRecords]);

  // 3. Filter and search states
  const [searchTerm, setSearchTerm] = useState('');
  const [warningFilter, setWarningFilter] = useState<FilterWarningType>('all');
  const [hazardFilter, setHazardFilter] = useState('all');
  const [tempFilter, setTempFilter] = useState('all');
  const [labFilter, setLabFilter] = useState('all');
  const [sortField, setSortField] = useState<SortField>('default');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // 4. Modal management states
  const [selectedRecord, setSelectedRecord] = useState<EvaluatedReagentRecord | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [formInitialRecord, setFormInitialRecord] = useState<RawReagentRecord | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] = useState(false);
  const [selectedDuplicateCas, setSelectedDuplicateCas] = useState<string | null>(null);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchTerm('');
    setWarningFilter('all');
    setHazardFilter('all');
    setTempFilter('all');
    setLabFilter('all');
    setSortField('default');
    setSortOrder('asc');
  };

  // 5. Filter & Sort Execution
  const filteredAndSortedRecords = useMemo(() => {
    let list = evaluated.filter((rec) => {
      // Search text filter
      if (searchTerm.trim() !== '') {
        const q = searchTerm.trim().toLowerCase();
        const nameMatch = (rec.reagent_name || '').toLowerCase().includes(q);
        const casMatch = (rec.cas_no || '').toLowerCase().includes(q);
        const locMatch = (rec.location || '').toLowerCase().includes(q);
        const empMatch = (rec.emp_name || '').toLowerCase().includes(q);
        if (!nameMatch && !casMatch && !locMatch && !empMatch) {
          return false;
        }
      }

      // Warning category filter
      if (warningFilter !== 'all') {
        if (warningFilter === '만료' && rec.expiry_state !== '만료') return false;
        if (warningFilter === '임박' && rec.expiry_state !== '임박') return false;
        if (warningFilter === '부족' && rec.qty_state !== '부족') return false;
        if (warningFilter === '데이터 오류' && rec.qty_state !== '데이터 오류') return false;
        if (warningFilter === '중복 후보' && !rec.is_duplicate_candidate) return false;
        if (warningFilter === '결측' && !rec.is_missing_data) return false;
        if (warningFilter === '정상' && (rec.warn_rank !== 5 || rec.is_missing_data)) return false;
      }

      // Hazard class filter
      if (hazardFilter !== 'all') {
        if ((rec.hazard_class || '').trim() !== hazardFilter) return false;
      }

      // Temp filter
      if (tempFilter !== 'all') {
        const curTemp = (rec.storage_temp || '').trim();
        if (tempFilter === 'RT') {
          if (curTemp !== 'RT' && curTemp !== '상온' && curTemp !== '실온') return false;
        } else if (tempFilter === '4℃') {
          if (curTemp !== '4℃' && curTemp !== '4C' && curTemp !== '4') return false;
        } else if (tempFilter === '-20℃') {
          if (curTemp !== '-20℃' && curTemp !== '-20C' && curTemp !== '-20') return false;
        } else {
          if (curTemp !== tempFilter) return false;
        }
      }

      // Lab filter (LAB-1, LAB-2, LAB-3)
      if (labFilter !== 'all') {
        if (!rec.location.toUpperCase().startsWith(labFilter)) return false;
      }

      return true;
    });

    // Sorting
    if (sortField === 'default') {
      const sorted = defaultSort(list);
      return sortOrder === 'desc' ? sorted.reverse() : sorted;
    }

    return [...list].sort((a, b) => {
      let comparison = 0;

      if (sortField === 'd_day') {
        if (a.d_day !== null && b.d_day !== null) {
          comparison = a.d_day - b.d_day;
        } else if (a.d_day === null && b.d_day !== null) {
          comparison = 1;
        } else if (a.d_day !== null && b.d_day === null) {
          comparison = -1;
        }
      } else if (sortField === 'remain_percent') {
        if (a.remain_percent_raw !== null && b.remain_percent_raw !== null) {
          comparison = a.remain_percent_raw - b.remain_percent_raw;
        } else if (a.remain_percent_raw === null && b.remain_percent_raw !== null) {
          comparison = 1;
        } else if (a.remain_percent_raw !== null && b.remain_percent_raw === null) {
          comparison = -1;
        }
      } else if (sortField === 'reagent_id') {
        comparison = (a.reagent_id || '').localeCompare(b.reagent_id || '');
      } else if (sortField === 'reagent_name') {
        comparison = (a.reagent_name || '').localeCompare(b.reagent_name || '');
      } else if (sortField === 'cas_no') {
        comparison = (a.cas_no || '').localeCompare(b.cas_no || '');
      } else if (sortField === 'receipt_date') {
        comparison = (a.receipt_date || '').localeCompare(b.receipt_date || '');
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });
  }, [evaluated, searchTerm, warningFilter, hazardFilter, tempFilter, labFilter, sortField, sortOrder]);

  // Handlers for Data Mutations
  const handleImportRecords = (newRecords: RawReagentRecord[], append: boolean) => {
    if (append) {
      setRawRecords((prev) => [...prev, ...newRecords]);
    } else {
      setRawRecords(newRecords);
    }
  };

  const handleSaveReagent = (record: RawReagentRecord) => {
    setRawRecords((prev) => {
      const existsIndex = prev.findIndex((r) => r.reagent_id === record.reagent_id);
      if (existsIndex >= 0) {
        const updated = [...prev];
        updated[existsIndex] = record;
        return updated;
      } else {
        return [record, ...prev];
      }
    });

    // Update selected record view if currently open
    if (selectedRecord && selectedRecord.reagent_id === record.reagent_id) {
      const updatedEval = evaluateReagents([record]).evaluated[0];
      setSelectedRecord(updatedEval);
    }
  };

  const handleDeleteReagent = (reagentId: string) => {
    setRawRecords((prev) => prev.filter((r) => r.reagent_id !== reagentId));
    if (selectedRecord?.reagent_id === reagentId) {
      setSelectedRecord(null);
    }
  };

  const handleOpenEdit = (rec: EvaluatedReagentRecord) => {
    setFormMode('edit');
    setFormInitialRecord(rec);
    setIsFormOpen(true);
  };

  const handleOpenAdd = () => {
    setFormMode('add');
    setFormInitialRecord(null);
    setIsFormOpen(true);
  };

  const handleOpenDuplicateGroupModal = (casNo: string) => {
    setSelectedDuplicateCas(casNo);
    setIsDuplicateModalOpen(true);
  };

  // Find duplicate group info for selected record
  const selectedDuplicateGroupInfo = useMemo(() => {
    if (!selectedRecord || !selectedRecord.duplicate_group_cas) return null;
    return duplicateGroups.find((g) => g.cas_no === selectedRecord.duplicate_group_cas) || null;
  }, [selectedRecord, duplicateGroups]);

  // Loading state while checking auth session
  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded flex items-center justify-center text-white font-bold shadow-md animate-pulse">
          <FlaskConical className="w-6 h-6" />
        </div>
        <span className="text-xs font-bold text-slate-600">사용자 보안 세션 확인 중...</span>
      </div>
    );
  }

  // If not logged in, display Auth Screen
  if (!currentUser) {
    return (
      <>
        <AuthScreen
          onLoginSuccess={handleLoginSuccess}
          onOpenConfigModal={() => setIsSupabaseConfigOpen(true)}
        />
        <SupabaseConfigModal
          isOpen={isSupabaseConfigOpen}
          onClose={() => setIsSupabaseConfigOpen(false)}
          onConfigSaved={() => {
            // Force re-trigger check
            window.location.reload();
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased">
      {/* Header with User Info & Logout */}
      <Header
        currentUser={currentUser}
        onSignOut={handleSignOut}
        onOpenSupabaseConfig={() => setIsSupabaseConfigOpen(true)}
        onOpenSqlModal={() => setIsSqlModalOpen(true)}
        onOpenImport={() => setIsImportOpen(true)}
        onOpenAddReagent={handleOpenAdd}
        onOpenOrderModal={() => setIsOrderModalOpen(true)}
        onOpenDuplicateModal={() => {
          setSelectedDuplicateCas(duplicateGroups[0]?.cas_no || null);
          setIsDuplicateModalOpen(true);
        }}
        duplicateGroupsCount={duplicateGroups.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">
        {/* Warning Summary Cards Dashboard (PRD 5.8) */}
        <SummaryCards
          summary={summary}
          activeFilter={warningFilter}
          onSelectFilter={(filter) => setWarningFilter(filter)}
        />

        {/* Filter and Search Bar */}
        <FilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          warningFilter={warningFilter}
          onWarningFilterChange={setWarningFilter}
          hazardFilter={hazardFilter}
          onHazardFilterChange={setHazardFilter}
          tempFilter={tempFilter}
          onTempFilterChange={setTempFilter}
          labFilter={labFilter}
          onLabFilterChange={setLabFilter}
          sortField={sortField}
          onSortFieldChange={setSortField}
          sortOrder={sortOrder}
          onSortOrderToggle={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onResetFilters={handleResetFilters}
          totalFilteredCount={filteredAndSortedRecords.length}
          totalRecordsCount={evaluated.length}
        />

        {/* Inventory Items List (Table or Card View) */}
        <ReagentList
          records={filteredAndSortedRecords}
          onSelectRecord={(rec) => setSelectedRecord(rec)}
          onOpenDuplicateGroup={handleOpenDuplicateGroupModal}
          viewMode={viewMode}
          onResetFilters={handleResetFilters}
          onOpenImport={() => setIsImportOpen(true)}
          hasRawData={rawRecords.length > 0}
          userNotesCountMap={userNotesCountMap}
        />
      </main>

      {/* Detail Modal (S-03) with Private Notes */}
      <ReagentDetailModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
        onEdit={(rec) => handleOpenEdit(rec)}
        onDelete={handleDeleteReagent}
        currentUser={currentUser}
        onOpenSqlModal={() => setIsSqlModalOpen(true)}
        duplicateGroupInfo={selectedDuplicateGroupInfo}
        onOpenDuplicateGroupModal={handleOpenDuplicateGroupModal}
        onNotesUpdated={() => refreshUserNotes()}
      />

      {/* Add / Edit Form Modal */}
      <ReagentFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveReagent}
        initialRecord={formInitialRecord}
        mode={formMode}
      />

      {/* Import Modal (S-01) */}
      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportComplete={handleImportRecords}
      />

      {/* Order Candidates Copy Modal (F-08) */}
      <OrderCopyModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        records={evaluated}
      />

      {/* Duplicate Candidate Groups Modal (F-04) */}
      <DuplicateGroupModal
        isOpen={isDuplicateModalOpen}
        onClose={() => setIsDuplicateModalOpen(false)}
        duplicateGroups={duplicateGroups}
        allRecords={evaluated}
        initialCasNo={selectedDuplicateCas}
        onSelectRecord={(rec) => setSelectedRecord(rec)}
      />

      {/* Supabase Connection & Parameter Modal */}
      <SupabaseConfigModal
        isOpen={isSupabaseConfigOpen}
        onClose={() => setIsSupabaseConfigOpen(false)}
        onOpenSqlModal={() => setIsSqlModalOpen(true)}
        onConfigSaved={() => {
          // Keep current state or refresh connection
        }}
      />

      {/* Supabase SQL Query & RLS Guide Modal */}
      <SupabaseSqlModal
        isOpen={isSqlModalOpen}
        onClose={() => setIsSqlModalOpen(false)}
      />
    </div>
  );
}

