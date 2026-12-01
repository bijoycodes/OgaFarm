/* Console state: signed-in staff role, current page (in the URL hash, so pages can be linked), theme,
   toast, and a confirm dialog. Sample data only; nothing is saved. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export type Role = 'super' | 'verification' | 'moderation' | 'finance' | 'support';
export type Theme = 'system' | 'light' | 'dark';
export interface Staff { name: string; initials: string; role: Role; title: string; email: string }
export const STAFF: Record<Role, Staff> = {
  super: { name: 'Tunde Adeyemi', initials: 'TA', role: 'super', title: 'Super admin', email: 'tunde.adeyemi@farmoga.com' },
  verification: { name: 'Aisha Bello', initials: 'AB', role: 'verification', title: 'Verification reviewer', email: 'aisha.bello@farmoga.com' },
  moderation: { name: 'Ifeoma Nnaji', initials: 'IN', role: 'moderation', title: 'Content moderator', email: 'ifeoma.nnaji@farmoga.com' },
  finance: { name: 'Kelechi Obi', initials: 'KO', role: 'finance', title: 'Finance officer', email: 'kelechi.obi@farmoga.com' },
  support: { name: 'Zainab Musa', initials: 'ZM', role: 'support', title: 'Support agent', email: 'zainab.musa@farmoga.com' }
};

interface Confirm { title: string; body?: ReactNode; ok: string; danger?: boolean; reason?: boolean; onOk: (reason: string) => void }
interface Ctx {
  signedIn: boolean; signIn: (r: Role) => void; signOut: () => void;
  role: Role; setRole: (r: Role) => void; staff: Staff;
  page: string; id: string | null; go: (page: string, id?: string | null) => void;
  theme: Theme; setTheme: (t: Theme) => void;
  toast: (m: string) => void; toastMsg: string | null;
  confirm: (c: Confirm) => void; dialog: Confirm | null; closeDialog: () => void;
}
const C = createContext<Ctx | null>(null);

const readHash = () => { const [p, id] = location.hash.replace(/^#\/?/, '').split('/'); return { page: p || 'overview', id: id ? decodeURIComponent(id) : null }; };

export function AdminProvider({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState(() => { try { return sessionStorage.getItem('oga-admin') !== null; } catch { return false; } });
  const [role, setRoleState] = useState<Role>(() => { try { return (sessionStorage.getItem('oga-admin') as Role) || 'super'; } catch { return 'super'; } });
  const [{ page, id }, setLoc] = useState(readHash);
  const [theme, setThemeState] = useState<Theme>(() => { try { return (localStorage.getItem('oga-theme') as Theme) || 'system'; } catch { return 'system'; } });
  const [toastMsg, setToast] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Confirm | null>(null);
  const t = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => { const on = () => setLoc(readHash()); addEventListener('hashchange', on); return () => removeEventListener('hashchange', on); }, []);
  const go = useCallback((p: string, i: string | null = null) => { location.hash = `/${p}${i ? `/${encodeURIComponent(i)}` : ''}`; scrollTo({ top: 0 }); }, []);
  const remember = (r: Role | null) => { try { if (r) sessionStorage.setItem('oga-admin', r); else sessionStorage.removeItem('oga-admin'); } catch { /* private mode */ } };
  const signIn = useCallback((r: Role) => { setRoleState(r); setSignedIn(true); remember(r); go('overview'); }, [go]);
  const signOut = useCallback(() => { setSignedIn(false); remember(null); location.hash = ''; }, []);
  const setRole = useCallback((r: Role) => { setRoleState(r); remember(r); }, []);
  const setTheme = useCallback((v: Theme) => {
    setThemeState(v);
    try { localStorage.setItem('oga-theme', v); } catch { /* ignore */ }
    if (v === 'system') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', v);
  }, []);
  const toast = useCallback((m: string) => { setToast(m); clearTimeout(t.current); t.current = setTimeout(() => setToast(null), 3000); }, []);
  const value = useMemo<Ctx>(() => ({
    signedIn, signIn, signOut, role, setRole, staff: STAFF[role], page, id, go, theme, setTheme, toast, toastMsg,
    confirm: setDialog, dialog, closeDialog: () => setDialog(null)
  }), [signedIn, signIn, signOut, role, setRole, page, id, go, theme, setTheme, toast, toastMsg, dialog]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useAdmin() { const v = useContext(C); if (!v) throw new Error('useAdmin outside AdminProvider'); return v; }
