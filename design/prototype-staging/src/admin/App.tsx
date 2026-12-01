/* OgaFarm admin console (web only). Staff sign in with work email and password. The sidebar shows
   only the modules the signed-in role can open (roles-and-permissions.md §2). Every action is audited. */
import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '@shared/ui/Icon';
import { canOpen, MODULES } from './nav';
import { STAFF, useAdmin, type Role } from './state';
import { Avatar, Badge, Btn, Empty, IconBtn, Logo, ThemeToggle } from './ui';
import { PAGES } from './pages';

export function AdminApp() {
  const { signedIn, dialog, toastMsg } = useAdmin();
  return <>
    {signedIn ? <Shell /> : <SignIn />}
    {dialog && <ConfirmDialog key={dialog.title} />}
    {toastMsg && <div className="toast-wrap" role="status"><div className="toast-msg"><Icon name="check" size={18} />{toastMsg}</div></div>}
  </>;
}

function SignIn() {
  const { signIn } = useAdmin();
  const [step, setStep] = useState<'password' | 'locked' | 'forgot'>('password');
  const [role, setRole] = useState<Role>('super');
  const [show, setShow] = useState(false);
  const s = STAFF[role];
  return (
    <div className="auth">
      <div className="theme-corner"><ThemeToggle /></div>
      <form className="card stack-lg" onSubmit={e => { e.preventDefault(); if (step === 'password') signIn(role); }}>
        <Logo />
        {step === 'locked' ? <>
          <div><div className="eyebrow">Admin console</div><h2>Account locked</h2><p className="small muted">5 wrong attempts. For safety this account is locked for 30 minutes. A super admin has been told.</p></div>
          <Btn block variant="secondary" onClick={() => setStep('password')}>Back to sign in</Btn>
        </> : step === 'forgot' ? <>
          <div><div className="eyebrow">Admin console</div><h2>Reset your password</h2><p className="small muted">Staff accounts are managed by a super admin. Ask them to send you a reset link to your work email. Reset links last 30 minutes.</p></div>
          <Btn block variant="secondary" onClick={() => setStep('password')}>Back to sign in</Btn>
        </> : <>
          <div><div className="eyebrow">Admin console</div><h2>Staff sign in</h2><p className="small muted">For OgaFarm staff only. Buyers and sellers use the mobile app. Every action here is recorded.</p></div>
          <label className="field"><span>Sign in as (prototype)</span>
            <select className="select" value={role} onChange={e => setRole(e.target.value as Role)}>
              {(Object.keys(STAFF) as Role[]).map(r => <option key={r} value={r}>{STAFF[r].title} · {STAFF[r].name}</option>)}
            </select>
          </label>
          <label className="field"><span>Work email</span><input className="input" type="email" autoComplete="username" value={s.email} readOnly /></label>
          <label className="field"><span>Password</span>
            <div className="input-group"><input className="input" type={show ? 'text' : 'password'} autoComplete="current-password" defaultValue="prototype-only" /><button type="button" className="icon-btn" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(v => !v)}><Icon name={show ? 'eyeOff' : 'eye'} /></button></div>
          </label>
          <Btn block onClick={() => signIn(role)}>Sign in</Btn>
          <div className="row-between"><button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep('forgot')}>Forgot password?</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep('locked')}>Show locked state</button></div>
        </>}
        <p className="xs muted row" style={{ gap: 6, flexWrap: 'nowrap' }}><Icon name="lock" size={16} />Sessions end after 30 minutes idle. 5 wrong passwords lock the account for 30 minutes.</p>
      </form>
    </div>
  );
}

function Shell() {
  const { role, setRole, staff, page, go, signOut, toast } = useAdmin();
  const [nav, setNav] = useState(false);
  useEffect(() => setNav(false), [page]);
  const mods = MODULES.filter(m => m.roles.includes(role));
  const groups = [...new Set(mods.map(m => m.group))];
  const Page = PAGES[page];
  let body: ReactNode;
  if (!Page) body = <Empty icon="search" title="Page not found">That page does not exist in the admin console.</Empty>;
  else if (!canOpen(role, page)) body = (
    <div className="denied"><Empty icon="lock" title="You don’t have access to this page">{staff.title}s can’t open {MODULES.find(m => m.id === page)?.label}. Ask a super admin if you need it.</Empty><div className="row" style={{ justifyContent: 'center', marginTop: 16 }}><Btn variant="secondary" onClick={() => go('overview')}>Back to overview</Btn></div></div>
  );
  else body = <Page />;
  return (
    <div className={`shell ${nav ? 'nav-open' : ''}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      {nav && <div className="drawer-back" style={{ zIndex: 'var(--z-overlay)' as never }} onClick={() => setNav(false)} />}
      <aside className="sidebar" aria-label="Admin modules">
        <Logo onClick={() => go('overview')} />
        <span className="eyebrow" style={{ padding: '0 12px' }}>Admin console</span>
        {groups.map(g => <div key={g}>
          {g !== 'Home' && <div className="side-label">{g}</div>}
          {mods.filter(m => m.group === g).map(m => (
            <button key={m.id} type="button" className="side-link" aria-current={page === m.id ? 'page' : undefined} onClick={() => go(m.id)}>
              <Icon name={m.icon} />{m.label}{m.count && <span className={`count ${m.urgent ? 'danger' : ''}`}>{m.count}</span>}
            </button>
          ))}
        </div>)}
        <div className="side-foot" style={{ marginTop: 16 }}>
          <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}><Avatar t={staff.initials} /><div className="grow"><b className="small">{staff.name}</b><div className="xs muted">{staff.title}</div></div></div>
          <Btn variant="secondary" size="sm" icon="logout" onClick={signOut}>Sign out</Btn>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <span className="menu-btn"><IconBtn icon="menu" label="Open menu" onClick={() => setNav(true)} /></span>
          <label className="search"><Icon name="search" size={18} /><input placeholder="Search users, orders, payments, cases…" aria-label="Search the console" onKeyDown={e => { if (e.key === 'Enter') toast('Search shows matching users, orders and cases'); }} /></label>
          <div className="acts">
            <label className="role-switch"><span className="lbl xs muted">View as</span>
              <select value={role} onChange={e => setRole(e.target.value as Role)} aria-label="View the console as role (prototype)">
                {(Object.keys(STAFF) as Role[]).map(r => <option key={r} value={r}>{STAFF[r].title}</option>)}
              </select>
            </label>
            <ThemeToggle />
            <IconBtn icon="bell" label="Alerts" dot onClick={() => go('overview')} />
          </div>
        </header>
        <main id="main" className="page" key={page + role}>{body}</main>
      </div>
    </div>
  );
}

function ConfirmDialog() {
  const { dialog, closeDialog } = useAdmin();
  const [reason, setReason] = useState('');
  if (!dialog) return null;
  const need = dialog.reason;
  return (
    <div className="dialog-back" onClick={closeDialog}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-label={dialog.title} onClick={e => e.stopPropagation()}>
        <h3>{dialog.title}</h3>
        {dialog.body && <div className="small">{dialog.body}</div>}
        {need && <label className="field"><span>Reason (shown to the user and saved in the audit log)</span><textarea className="textarea" rows={3} value={reason} onChange={e => setReason(e.target.value)} placeholder="Be specific. Quote the policy if it applies." /></label>}
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Btn variant="secondary" onClick={closeDialog}>Cancel</Btn>
          <Btn variant={dialog.danger ? 'danger' : 'primary'} disabled={need && reason.trim().length < 5} onClick={() => { dialog.onOk(reason); closeDialog(); }}>{dialog.ok}</Btn>
        </div>
      </div>
    </div>
  );
}
