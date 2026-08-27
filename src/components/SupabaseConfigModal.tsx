import React, { useState } from 'react';
import {
  getStoredSupabaseConfig,
  saveSupabaseConfig,
  testSupabaseConnection,
  SupabaseConfig,
} from '../lib/supabase';
import { Database, Key, CheckCircle2, AlertCircle, RefreshCw, X, HelpCircle, ExternalLink, Terminal } from 'lucide-react';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: (config: SupabaseConfig) => void;
  onOpenSqlModal?: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
  onConfigSaved,
  onOpenSqlModal,
}) => {
  const currentConfig = getStoredSupabaseConfig();
  const [url, setUrl] = useState(currentConfig.url);
  const [anonKey, setAnonKey] = useState(currentConfig.anonKey);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await testSupabaseConnection(url, anonKey);
      setTestResult(result);
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err?.message || '연결 테스트 중 에러가 발생했습니다.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    const newConfig: SupabaseConfig = {
      url: url.trim(),
      anonKey: anonKey.trim(),
    };
    saveSupabaseConfig(newConfig);
    onConfigSaved(newConfig);
    onClose();
  };

  const handleReset = () => {
    setUrl('');
    setAnonKey('');
    saveSupabaseConfig({ url: '', anonKey: '' });
    setTestResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div
        id="supabase-config-modal"
        className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">
                Database & Auth Settings
              </span>
              <h3 className="text-base font-bold text-slate-900">Supabase 연결 파라미터 설정</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs">
          <p className="text-slate-600 leading-relaxed">
            사용자 로그인 및 계정 인증 데이터가 저장될 <strong>Supabase</strong> 프로젝트의 URL 및 Anon Key(공개 API 키)를 입력해주세요.
          </p>

          <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-slate-700 font-bold mb-1 flex items-center justify-between">
                <span>Supabase Project URL</span>
                <span className="text-[10px] font-normal text-slate-400">https://xyz.supabase.co</span>
              </label>
              <div className="relative">
                <input
                  id="supabase-url-input"
                  type="text"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setTestResult(null);
                  }}
                  placeholder="https://your-project.supabase.co"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-mono text-xs text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1 flex items-center justify-between">
                <span>Supabase Anon / Public API Key</span>
                <span className="text-[10px] font-normal text-slate-400">eyJhbGciOiJIUzI1NiIsInR...</span>
              </label>
              <div className="relative">
                <input
                  id="supabase-key-input"
                  type="password"
                  value={anonKey}
                  onChange={(e) => {
                    setAnonKey(e.target.value);
                    setTestResult(null);
                  }}
                  placeholder="anon_key 또는 public key를 붙여넣으세요"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-mono text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing || !url.trim() || !anonKey.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-700 font-bold rounded text-xs transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
                <span>연결 테스트</span>
              </button>

              {url && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-slate-400 hover:text-rose-600 text-xs transition-colors cursor-pointer"
                >
                  초기화
                </button>
              )}
            </div>

            {/* Test Result Message */}
            {testResult && (
              <div
                className={`p-3 rounded-lg flex items-start gap-2 text-xs ${
                  testResult.success
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span className="leading-relaxed">{testResult.message}</span>
              </div>
            )}
          </div>

          {/* Guide Box */}
          <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-lg text-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-bold flex items-center gap-1.5 text-indigo-900">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                <span>파라미터 확인 및 SQL 테이블 생성</span>
              </div>
              {onOpenSqlModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSqlModal();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[11px] font-bold transition-colors cursor-pointer"
                >
                  <Terminal className="w-3 h-3" />
                  <span>SQL 쿼리 보기</span>
                </button>
              )}
            </div>
            <ol className="list-decimal list-inside space-y-0.5 text-[11px] text-slate-600">
              <li>Supabase 대시보드(supabase.com)에 로그인 후 프로젝트 선택</li>
              <li><strong>Project Settings → API</strong> 메뉴에서 Project URL 및 anon key 복사</li>
              <li><strong>SQL Editor</strong>에서 제공된 RLS 보안 메모 테이블 생성 쿼리 실행</li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded transition-colors cursor-pointer border border-slate-200"
          >
            취소
          </button>
          <button
            id="save-supabase-config-btn"
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded shadow-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>설정 저장하기</span>
          </button>
        </div>
      </div>
    </div>
  );
};
