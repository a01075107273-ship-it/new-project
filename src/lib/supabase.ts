import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';

const STORAGE_KEY_URL = 'sb_project_url';
const STORAGE_KEY_ANON = 'sb_anon_key';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

// Retrieve stored or environment Supabase configuration
export function getStoredSupabaseConfig(): SupabaseConfig {
  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

  const storedUrl = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY_URL) || '' : '';
  const storedKey = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY_ANON) || '' : '';

  return {
    url: storedUrl || envUrl || '',
    anonKey: storedKey || envKey || '',
  };
}

export function saveSupabaseConfig(config: SupabaseConfig): void {
  if (typeof window !== 'undefined') {
    if (config.url) {
      localStorage.setItem(STORAGE_KEY_URL, config.url.trim());
    } else {
      localStorage.removeItem(STORAGE_KEY_URL);
    }

    if (config.anonKey) {
      localStorage.setItem(STORAGE_KEY_ANON, config.anonKey.trim());
    } else {
      localStorage.removeItem(STORAGE_KEY_ANON);
    }
  }
  // Reset singleton so next call recreates client
  activeClient = null;
}

let activeClient: SupabaseClient | null = null;
let currentConfigKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const config = getStoredSupabaseConfig();
  const configKey = `${config.url}___${config.anonKey}`;

  if (!config.url || !config.anonKey) {
    return null;
  }

  if (activeClient && currentConfigKey === configKey) {
    return activeClient;
  }

  try {
    activeClient = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    currentConfigKey = configKey;
    return activeClient;
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
    return null;
  }
}

// Test connection to Supabase instance
export async function testSupabaseConnection(
  url: string,
  anonKey: string
): Promise<{ success: boolean; message: string }> {
  if (!url || !anonKey) {
    return { success: false, message: 'Supabase URL과 Anon Key를 모두 입력해주세요.' };
  }

  try {
    const trimmedUrl = url.trim().replace(/\/$/, '');
    const client = createClient(trimmedUrl, anonKey.trim());

    // Try a lightweight auth or health call
    const { error } = await client.auth.getSession();
    if (error) {
      return { success: false, message: `연결 실패: ${error.message}` };
    }

    return { success: true, message: 'Supabase 연결이 성공적으로 확인되었습니다.' };
  } catch (err: any) {
    return { success: false, message: `연결 테스트 중 오류 발생: ${err?.message || '알 수 없는 오류'}` };
  }
}

export interface AuthUserProfile {
  id: string;
  email: string;
  fullName?: string;
  lastSignInAt?: string;
  createdAt?: string;
}

// Map Supabase User to App User Profile
export function mapSupabaseUser(user: User): AuthUserProfile {
  return {
    id: user.id,
    email: user.email || '',
    fullName: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || '연구원',
    lastSignInAt: user.last_sign_in_at || new Date().toISOString(),
    createdAt: user.created_at,
  };
}

// Log auth event to Supabase if user has created an audit table, with fallback
export async function recordLoginAudit(client: SupabaseClient, user: User) {
  try {
    // Attempt to log into a login_history table if it exists
    await client.from('login_history').insert([
      {
        user_id: user.id,
        email: user.email,
        logged_in_at: new Date().toISOString(),
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
      },
    ]);
  } catch {
    // Ignore if table does not exist; Supabase Auth already tracks user sessions and metadata natively
  }
}

// SQL Schema for Supabase with Row Level Security (RLS)
export const SUPABASE_NOTES_SQL = `-- [시약 재고 관리대장] 연구원 개별 보안 메모 테이블 및 RLS 보안 정책
-- Supabase SQL Editor 에 복사하여 'Run' 버튼을 실행하세요.

-- 1. 시약 개별 메모 테이블 생성
CREATE TABLE IF NOT EXISTS public.reagent_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reagent_id TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    user_email TEXT,
    note_content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. 고속 검색 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_reagent_notes_user_id ON public.reagent_notes(user_id);
CREATE INDEX IF NOT EXISTS idx_reagent_notes_reagent_id ON public.reagent_notes(reagent_id);

-- 3. Row Level Security (RLS) 활성화 (데이터 접근 제어 필수 활성화)
ALTER TABLE public.reagent_notes ENABLE ROW LEVEL SECURITY;

-- 4. 본인 작성 메모만 조회 가능 정책 (SELECT)
DROP POLICY IF EXISTS "Users can only view their own reagent notes" ON public.reagent_notes;
CREATE POLICY "Users can only view their own reagent notes"
    ON public.reagent_notes
    FOR SELECT
    USING (auth.uid() = user_id);

-- 5. 본인 메모만 등록 가능 정책 (INSERT)
DROP POLICY IF EXISTS "Users can insert their own reagent notes" ON public.reagent_notes;
CREATE POLICY "Users can insert their own reagent notes"
    ON public.reagent_notes
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- 6. 본인 메모만 수정 가능 정책 (UPDATE)
DROP POLICY IF EXISTS "Users can update their own reagent notes" ON public.reagent_notes;
CREATE POLICY "Users can update their own reagent notes"
    ON public.reagent_notes
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 7. 본인 메모만 삭제 가능 정책 (DELETE)
DROP POLICY IF EXISTS "Users can delete their own reagent notes" ON public.reagent_notes;
CREATE POLICY "Users can delete their own reagent notes"
    ON public.reagent_notes
    FOR DELETE
    USING (auth.uid() = user_id);
`;

import { ReagentNote } from '../types';

const LOCAL_NOTES_PREFIX = 'reagent_notes_user_';

// Local storage fallback partitioned strictly by user ID
function getLocalNotes(userId: string): ReagentNote[] {
  if (typeof window === 'undefined' || !userId) return [];
  try {
    const raw = localStorage.getItem(`${LOCAL_NOTES_PREFIX}${userId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalNotes(userId: string, notes: ReagentNote[]): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    localStorage.setItem(`${LOCAL_NOTES_PREFIX}${userId}`, JSON.stringify(notes));
  } catch {
    // ignore
  }
}

// Fetch notes for the current user (optionally filtered by reagent_id)
export async function fetchUserReagentNotes(
  userId: string,
  reagentId?: string
): Promise<{ notes: ReagentNote[]; error?: string; isDbTableMissing?: boolean }> {
  const localNotes = getLocalNotes(userId);
  const filteredLocal = reagentId ? localNotes.filter((n) => n.reagent_id === reagentId) : localNotes;

  const client = getSupabaseClient();
  if (!client) {
    return { notes: filteredLocal };
  }

  try {
    let query = client
      .from('reagent_notes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (reagentId) {
      query = query.eq('reagent_id', reagentId);
    }

    const { data, error } = await query;

    if (error) {
      // If table doesn't exist yet in Supabase (relation does not exist)
      const isMissing = error.code === '42P01' || error.message.includes('relation "public.reagent_notes" does not exist') || error.message.includes('not found');
      return { notes: filteredLocal, error: error.message, isDbTableMissing: isMissing };
    }

    if (data) {
      // Sync fetched data into local cache
      const serverNotes: ReagentNote[] = data.map((d: any) => ({
        id: d.id,
        reagent_id: d.reagent_id,
        user_id: d.user_id,
        user_email: d.user_email,
        note_content: d.note_content,
        created_at: d.created_at,
        updated_at: d.updated_at,
      }));

      // Update local storage cache for offline reliability
      if (!reagentId) {
        saveLocalNotes(userId, serverNotes);
      }
      return { notes: serverNotes };
    }

    return { notes: filteredLocal };
  } catch (err: any) {
    return { notes: filteredLocal, error: err?.message };
  }
}

// Insert or update a note
export async function saveUserReagentNote(
  userId: string,
  userEmail: string,
  reagentId: string,
  noteContent: string,
  existingNoteId?: string
): Promise<{ note: ReagentNote; error?: string; isDbTableMissing?: boolean }> {
  const now = new Date().toISOString();
  const targetId = existingNoteId || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'note-' + Date.now());

  const newNote: ReagentNote = {
    id: targetId,
    reagent_id: reagentId,
    user_id: userId,
    user_email: userEmail,
    note_content: noteContent.trim(),
    created_at: now,
    updated_at: now,
  };

  // Always update local partitioned cache
  const localList = getLocalNotes(userId);
  const existingIdx = localList.findIndex((n) => n.id === targetId);
  let updatedList: ReagentNote[];
  if (existingIdx >= 0) {
    updatedList = [...localList];
    updatedList[existingIdx] = {
      ...updatedList[existingIdx],
      note_content: noteContent.trim(),
      updated_at: now,
    };
  } else {
    updatedList = [newNote, ...localList];
  }
  saveLocalNotes(userId, updatedList);

  const client = getSupabaseClient();
  if (!client) {
    return { note: newNote };
  }

  try {
    if (existingNoteId) {
      const { data, error } = await client
        .from('reagent_notes')
        .update({
          note_content: noteContent.trim(),
          updated_at: now,
        })
        .eq('id', existingNoteId)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        const isMissing = error.code === '42P01' || error.message.includes('relation "public.reagent_notes" does not exist');
        return { note: newNote, error: error.message, isDbTableMissing: isMissing };
      }
      return { note: data || newNote };
    } else {
      const { data, error } = await client
        .from('reagent_notes')
        .insert([
          {
            id: targetId,
            reagent_id: reagentId,
            user_id: userId,
            user_email: userEmail,
            note_content: noteContent.trim(),
            created_at: now,
            updated_at: now,
          },
        ])
        .select()
        .single();

      if (error) {
        const isMissing = error.code === '42P01' || error.message.includes('relation "public.reagent_notes" does not exist');
        return { note: newNote, error: error.message, isDbTableMissing: isMissing };
      }
      return { note: data || newNote };
    }
  } catch (err: any) {
    return { note: newNote, error: err?.message };
  }
}

// Delete a note
export async function deleteUserReagentNote(
  userId: string,
  noteId: string
): Promise<{ success: boolean; error?: string }> {
  // Update local storage
  const localList = getLocalNotes(userId);
  const updatedList = localList.filter((n) => n.id !== noteId);
  saveLocalNotes(userId, updatedList);

  const client = getSupabaseClient();
  if (!client) {
    return { success: true };
  }

  try {
    const { error } = await client
      .from('reagent_notes')
      .delete()
      .eq('id', noteId)
      .eq('user_id', userId);

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message };
  }
}
