import React, { useState, useEffect } from 'react';
import {
  fetchUserReagentNotes,
  saveUserReagentNote,
  deleteUserReagentNote,
  AuthUserProfile,
} from '../lib/supabase';
import { ReagentNote } from '../types';
import {
  FileText,
  Lock,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  AlertCircle,
  Clock,
  Terminal,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface ReagentNoteSectionProps {
  reagentId: string;
  reagentName: string;
  currentUser: AuthUserProfile;
  onOpenSqlModal?: () => void;
  onNotesUpdated?: () => void;
}

const QUICK_TAGS = ['[실험 주의]', '[재고 실사]', '[발주 요청]', '[폐기 예정]', '[대체품 검토]'];

export const ReagentNoteSection: React.FC<ReagentNoteSectionProps> = ({
  reagentId,
  reagentName,
  currentUser,
  onOpenSqlModal,
  onNotesUpdated,
}) => {
  const [notes, setNotes] = useState<ReagentNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDbTableMissing, setIsDbTableMissing] = useState(false);

  const loadNotes = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetchUserReagentNotes(currentUser.id, reagentId);
      setNotes(res.notes);
      if (res.isDbTableMissing) {
        setIsDbTableMissing(true);
      }
      if (res.error && !res.isDbTableMissing) {
        setErrorMsg(res.error);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || '메모를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, [reagentId, currentUser.id]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;

    setSaving(true);
    setErrorMsg(null);

    try {
      const res = await saveUserReagentNote(
        currentUser.id,
        currentUser.email,
        reagentId,
        noteInput.trim()
      );

      if (res.isDbTableMissing) {
        setIsDbTableMissing(true);
      }

      setNoteInput('');
      await loadNotes();
      if (onNotesUpdated) onNotesUpdated();
    } catch (err: any) {
      setErrorMsg(err?.message || '메모를 저장하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateNote = async (noteId: string) => {
    if (!editInput.trim()) return;
    setSaving(true);
    setErrorMsg(null);

    try {
      await saveUserReagentNote(
        currentUser.id,
        currentUser.email,
        reagentId,
        editInput.trim(),
        noteId
      );
      setEditingNoteId(null);
      setEditInput('');
      await loadNotes();
      if (onNotesUpdated) onNotesUpdated();
    } catch (err: any) {
      setErrorMsg(err?.message || '메모를 수정하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!window.confirm('이 메모를 삭제하시겠습니까?')) return;
    setSaving(true);
    try {
      await deleteUserReagentNote(currentUser.id, noteId);
      await loadNotes();
      if (onNotesUpdated) onNotesUpdated();
    } catch (err: any) {
      setErrorMsg(err?.message || '메모를 삭제하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleTagClick = (tag: string) => {
    if (noteInput.includes(tag)) return;
    setNoteInput((prev) => (prev ? `${tag} ${prev}` : `${tag} `));
  };

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="space-y-3 bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded bg-indigo-50 text-indigo-700">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              연구원 개별 보안 메모 (Private Notes)
              <span className="text-[11px] font-normal text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 flex items-center gap-1">
                <Lock className="w-3 h-3 text-indigo-600" />
                {currentUser.fullName || currentUser.email} 본인만 열람 가능
              </span>
            </h4>
          </div>
        </div>

        {onOpenSqlModal && (
          <button
            type="button"
            onClick={onOpenSqlModal}
            className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-indigo-700 font-semibold cursor-pointer"
            title="Supabase RLS SQL 쿼리 확인"
          >
            <Terminal className="w-3 h-3" />
            <span>SQL 스키마</span>
          </button>
        )}
      </div>

      {/* Supabase Table Missing Warning & Action */}
      {isDbTableMissing && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold block">Supabase에 reagent_notes 테이블이 아직 생성되지 않았습니다.</span>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                현재 메모는 로컬 브라우저 세션에 안전하게 보관되고 있습니다. Supabase 클라우드에 영구 저장하려면 SQL 스키마를 실행해주세요.
              </p>
            </div>
          </div>
          {onOpenSqlModal && (
            <button
              type="button"
              onClick={onOpenSqlModal}
              className="shrink-0 px-2.5 py-1 bg-amber-700 hover:bg-amber-800 text-white rounded text-[11px] font-bold transition-colors cursor-pointer"
            >
              SQL 쿼리 복사
            </button>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="p-2.5 bg-rose-50 border border-rose-200 rounded text-xs text-rose-800 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Quick Tag Pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-indigo-500" />
          빠른 태그:
        </span>
        {QUICK_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => handleTagClick(tag)}
            className="px-2 py-0.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 text-slate-600 rounded border border-slate-200 text-[11px] font-medium transition-colors cursor-pointer"
          >
            {tag}
          </button>
        ))}
      </div>

      {/* New Note Form */}
      <form onSubmit={handleAddNote} className="space-y-2">
        <div className="relative">
          <textarea
            id="reagent-note-input"
            rows={2}
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder={`[${reagentName}] 관련 실험 특이사항, 잔량 실사 메모, 사용 주의점을 남겨보세요. (작성자 본인에게만 안전하게 보관됩니다)`}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden resize-none"
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Supabase Row Level Security(RLS)로 보호됨</span>
          </div>

          <button
            id="save-reagent-note-btn"
            type="submit"
            disabled={saving || !noteInput.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded text-xs transition-colors cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{saving ? '저장 중...' : '메모 등록'}</span>
          </button>
        </div>
      </form>

      {/* Saved Notes List */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <div className="text-xs font-bold text-slate-700 flex items-center justify-between">
          <span>작성된 메모 내역</span>
          <span className="font-mono text-[11px] text-slate-400">총 {notes.length}건</span>
        </div>

        {loading ? (
          <div className="py-4 text-center text-xs text-slate-400">메모를 불러오는 중...</div>
        ) : notes.length === 0 ? (
          <div className="py-4 px-3 bg-slate-50 rounded-lg border border-dashed border-slate-200 text-center text-xs text-slate-400">
            작성된 개별 메모가 없습니다. 위의 입력창에 메모를 남겨보세요.
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {notes.map((item) => (
              <div
                key={item.id}
                id={`note-item-${item.id}`}
                className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-lg border border-slate-200 space-y-1.5 transition-colors text-xs"
              >
                {editingNoteId === item.id ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={editInput}
                      onChange={(e) => setEditInput(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-indigo-400 rounded text-xs text-slate-900 focus:outline-hidden"
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(null);
                          setEditInput('');
                        }}
                        className="px-2 py-1 text-[11px] text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        취소
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateNote(item.id)}
                        disabled={saving}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-600 text-white rounded text-[11px] font-bold hover:bg-indigo-700 cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>수정 완료</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{formatDate(item.updated_at || item.created_at)}</span>
                        {item.updated_at && item.updated_at !== item.created_at && (
                          <span className="text-[10px] text-slate-400">(수정됨)</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(item.id);
                            setEditInput(item.note_content);
                          }}
                          className="p-1 text-slate-400 hover:text-indigo-600 rounded hover:bg-indigo-50 cursor-pointer"
                          title="메모 수정"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(item.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 cursor-pointer"
                          title="메모 삭제"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">
                      {item.note_content}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
