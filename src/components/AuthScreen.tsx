import React, { useState, useEffect } from 'react';
import {
  getSupabaseClient,
  getStoredSupabaseConfig,
  mapSupabaseUser,
  recordLoginAudit,
  AuthUserProfile,
} from '../lib/supabase';
import {
  FlaskConical,
  Lock,
  Mail,
  User as UserIcon,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  Database,
  CheckCircle2,
  AlertCircle,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface AuthScreenProps {
  onLoginSuccess: (user: AuthUserProfile) => void;
  onOpenConfigModal: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onLoginSuccess,
  onOpenConfigModal,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [supabaseConnected, setSupabaseConnected] = useState<boolean>(false);
  const [supabaseUrlDisplay, setSupabaseUrlDisplay] = useState<string>('');

  const checkConfig = () => {
    const config = getStoredSupabaseConfig();
    const isConfigured = Boolean(config.url && config.anonKey);
    setSupabaseConnected(isConfigured);
    if (config.url) {
      try {
        const parsed = new URL(config.url);
        setSupabaseUrlDisplay(parsed.hostname);
      } catch {
        setSupabaseUrlDisplay(config.url.slice(0, 30));
      }
    } else {
      setSupabaseUrlDisplay('');
    }
  };

  useEffect(() => {
    checkConfig();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const client = getSupabaseClient();
    if (!client) {
      setErrorMsg('Supabase 설정이 완료되지 않았습니다. 우측 상단의 [Supabase 설정] 버튼을 눌러 URL과 Key를 입력해주세요.');
      return;
    }

    if (!email || !password) {
      setErrorMsg('이메일과 비밀번호를 모두 입력해주세요.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('비밀번호는 최소 6자리 이상이어야 합니다.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'signin') {
        const { data, error } = await client.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.');
          } else if (error.message.includes('Email not confirmed')) {
            throw new Error('이메일 인증이 완료되지 않은 계정입니다. Supabase 대시보드(Auth Settings)에서 이메일 인증을 끄거나 받은 메일함에서 링크를 클릭하세요.');
          } else {
            throw error;
          }
        }

        if (data.user) {
          await recordLoginAudit(client, data.user);
          const profile = mapSupabaseUser(data.user);
          onLoginSuccess(profile);
        }
      } else {
        // Sign up
        const { data, error } = await client.auth.signUp({
          email: email.trim(),
          password: password,
          options: {
            data: {
              full_name: fullName.trim() || '연구원',
            },
          },
        });

        if (error) {
          if (error.message.includes('User already registered')) {
            throw new Error('이미 등록된 이메일 주소입니다. 로그인 탭으로 이동해주세요.');
          } else {
            throw error;
          }
        }

        if (data.user) {
          if (data.session) {
            // Auto sign-in immediately if email confirmation is disabled
            await recordLoginAudit(client, data.user);
            const profile = mapSupabaseUser(data.user);
            onLoginSuccess(profile);
          } else {
            // Confirmation required
            setSuccessMsg(
              '회원가입이 완료되었습니다! Supabase 이메일 인증이 활성화되어 있는 경우 이메일을 확인하거나, 대시보드에서 Confirm Email을 끈 뒤 로그인해주세요.'
            );
            setMode('signin');
          }
        }
      }
    } catch (err: any) {
      console.error('Supabase Auth Error:', err);
      setErrorMsg(err.message || '인증 처리 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // Demo Sandbox Login for quick preview or offline testing
  const handleDemoLogin = () => {
    const demoProfile: AuthUserProfile = {
      id: 'demo-researcher-01',
      email: 'researcher@lab.ac.kr',
      fullName: '김연구 책임연구원',
      lastSignInAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    onLoginSuccess(demoProfile);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4 antialiased">
      {/* Top Brand Indicator */}
      <div className="w-full max-w-md mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-indigo-600 rounded flex items-center justify-center text-white font-bold text-lg shadow-sm">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base text-slate-900 leading-tight">시약·시료 재고 관리대장</h1>
            <p className="text-[11px] text-slate-500 font-medium">안전성 및 재고 통제 인증 포털</p>
          </div>
        </div>

        <button
          id="open-supabase-config-from-auth-btn"
          type="button"
          onClick={onOpenConfigModal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded text-xs font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5 text-slate-500" />
          <span>Supabase 설정</span>
        </button>
      </div>

      {/* Main Auth Card */}
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
        {/* Supabase Connection Status Header */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-semibold text-slate-700">Supabase Auth:</span>
            {supabaseConnected ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px] font-bold font-mono">
                <CheckCircle2 className="w-3 h-3" />
                {supabaseUrlDisplay || '연결됨'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[11px] font-bold">
                <AlertCircle className="w-3 h-3" />
                설정 대기 중
              </span>
            )}
          </div>

          {!supabaseConnected && (
            <button
              type="button"
              onClick={onOpenConfigModal}
              className="text-indigo-600 hover:text-indigo-800 font-bold text-[11px] underline cursor-pointer"
            >
              키 입력하기
            </button>
          )}
        </div>

        {/* Tab Toggle */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            id="tab-signin-btn"
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-3 text-center text-xs font-bold transition-colors border-b-2 cursor-pointer ${
              mode === 'signin'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            로그인 (Sign In)
          </button>
          <button
            id="tab-signup-btn"
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-3 text-center text-xs font-bold transition-colors border-b-2 cursor-pointer ${
              mode === 'signup'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            연구원 등록 (Sign Up)
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Missing config guidance notice */}
          {!supabaseConnected && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs space-y-1.5">
              <div className="font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Supabase 프로젝트 연결 안내</span>
              </div>
              <p className="text-[11px] leading-relaxed text-amber-800">
                로그인 정보가 저장될 Supabase 프로젝트의 <strong>URL</strong>과 <strong>Anon Key</strong>를 입력해 주시면 실제 Supabase Auth 데이터베이스에 안전하게 저장됩니다.
              </p>
              <button
                type="button"
                onClick={onOpenConfigModal}
                className="w-full mt-1 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded text-xs transition-colors cursor-pointer flex items-center justify-center gap-1"
              >
                <Settings className="w-3.5 h-3.5" />
                Supabase URL & API Key 입력하기
              </button>
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 flex items-start gap-2 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{errorMsg}</span>
            </div>
          )}

          {/* Success Message */}
          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 flex items-start gap-2 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{successMsg}</span>
            </div>
          )}

          {/* Full Name field (Sign Up only) */}
          {mode === 'signup' && (
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                연구원 성명 / 담당자명
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  id="auth-fullname-input"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="예: 홍길동 (책임연구원)"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden text-xs text-slate-900"
                />
              </div>
            </div>
          )}

          {/* Email field */}
          <div>
            <label className="block text-slate-700 font-bold mb-1">
              이메일 계정 (ID)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="auth-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="researcher@lab.ac.kr"
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden text-xs text-slate-900"
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <label className="block text-slate-700 font-bold mb-1 flex items-center justify-between">
              <span>비밀번호</span>
              {mode === 'signin' && (
                <span className="text-[10px] text-slate-400 font-normal">최소 6자리 이상</span>
              )}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="auth-password-input"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-300 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden text-xs text-slate-900 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold rounded shadow-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 text-xs"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : mode === 'signin' ? (
              <>
                <LogIn className="w-4 h-4" />
                <span>시약 관리대장 로그인</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Supabase 계정 생성 및 가입</span>
              </>
            )}
          </button>

          {/* Divider */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-white px-2 text-slate-400 font-semibold tracking-wider">
                인증 안내 & 빠른 체험
              </span>
            </div>
          </div>

          {/* Sandbox Demo Button */}
          <div className="space-y-2">
            <button
              id="demo-login-btn"
              type="button"
              onClick={handleDemoLogin}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded border border-slate-300 transition-colors cursor-pointer flex items-center justify-center gap-1.5 text-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>체험 계정으로 즉시 대장 확인 (Demo Access)</span>
            </button>
            <p className="text-[10px] text-slate-400 text-center leading-relaxed">
              정식 운영 시에는 상단의 [Supabase 설정]에서 연구실 자체 Supabase DB를 연결하여 사용하세요.
            </p>
          </div>
        </form>

        {/* Security Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>연구실 보안 관리 규정에 따라 인증된 사용자만 재고를 열람할 수 있습니다.</span>
        </div>
      </div>
    </div>
  );
};
