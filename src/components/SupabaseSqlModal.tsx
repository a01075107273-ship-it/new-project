import React, { useState } from 'react';
import { SUPABASE_NOTES_SQL } from '../lib/supabase';
import { Code, Copy, Check, X, ShieldCheck, Terminal, ExternalLink } from 'lucide-react';

interface SupabaseSqlModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseSqlModal: React.FC<SupabaseSqlModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(SUPABASE_NOTES_SQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div
        id="supabase-sql-modal"
        className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                Supabase SQL Editor Query
              </span>
              <h3 className="text-base font-bold text-white">연구원 개별 메모 테이블 & RLS 보안 정책</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-xs overflow-y-auto flex-1 bg-slate-50">
          <div className="p-3.5 bg-indigo-50 border border-indigo-200 rounded-lg text-slate-700 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-indigo-950">
                Row Level Security(RLS) 보안 정책이 적용된 SQL 쿼리입니다.
              </p>
              <p className="text-[11px] text-indigo-800 leading-relaxed">
                아래 쿼리를 Supabase 대시보드의 <strong>SQL Editor</strong>에 붙여넣고 <strong>[Run]</strong> 버튼을 누르면,
                각 연구원이 작성한 메모가 다른 연구원에게 노출되지 않고 <strong>본인만 조회 및 수정</strong>할 수 있도록 데이터베이스 차원에서 완벽하게 통제됩니다.
              </p>
            </div>
          </div>

          {/* SQL Code Block */}
          <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950 shadow-inner">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-slate-400 text-[11px] font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
                <span className="ml-2 text-slate-300 font-semibold">reagent_notes_rls.sql</span>
              </div>

              <button
                id="copy-supabase-sql-btn"
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>복사 완료!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>SQL 복사하기</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 text-emerald-300 font-mono text-[11px] leading-relaxed overflow-x-auto whitespace-pre select-all">
              {SUPABASE_NOTES_SQL}
            </pre>
          </div>

          {/* Steps Guide */}
          <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-2">
            <h4 className="font-bold text-slate-900 text-xs">적용 방법 3단계</h4>
            <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-600">
              <li>상단의 <strong>[SQL 복사하기]</strong> 버튼을 클릭합니다.</li>
              <li>
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 hover:underline font-semibold inline-flex items-center gap-0.5"
                >
                  Supabase 대시보드 <ExternalLink className="w-3 h-3" />
                </a>
                로 이동하여 본인 프로젝트의 좌측 메뉴 중 <strong>SQL Editor</strong>를 엽니다.
              </li>
              <li>복사한 SQL을 붙여넣고 우측 하단의 <strong>[Run]</strong> 버튼을 실행하면 즉시 적용됩니다.</li>
            </ol>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex items-center justify-between">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded text-xs transition-colors cursor-pointer border border-slate-300"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-600" />}
            <span>{copied ? 'SQL 복사 완료' : '전체 쿼리 복사'}</span>
          </button>

          <button
            id="close-sql-modal-btn"
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded transition-colors cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
