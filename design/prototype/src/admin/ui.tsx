/* Admin UI kit on the shared OgaFarm components (buttons, badges, alerts, cards, fields from components.css). */
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '@shared/ui/Icon';
import { useAdmin } from './state';

type Variant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger' | 'wheat';
export function Btn({ children, variant = 'primary', size, icon, disabled, onClick, block, style, label }:
  { children?: ReactNode; variant?: Variant; size?: 'sm'; icon?: string; disabled?: boolean; onClick?: () => void; block?: boolean; style?: CSSProperties; label?: string }) {
  return <button type="button" className={`btn btn-${variant} ${size === 'sm' ? 'btn-sm' : ''} ${block ? 'btn-block' : ''}`} style={style} disabled={disabled} onClick={onClick} aria-label={label}>{icon && <Icon name={icon} />}{children}</button>;
}
export const IconBtn = ({ icon, label, onClick, dot }: { icon: string; label: string; onClick?: () => void; dot?: boolean }) =>
  <button type="button" className="icon-btn" aria-label={label} title={label} onClick={onClick}><Icon name={icon} />{dot && <span className="dot" />}</button>;

const TONE: Record<string, string> = {
  // people and checks
  'Active': 'ok', 'Verified': 'ok', 'Approved': 'ok', 'Pending review': 'warn', 'More info needed': 'info', 'Rejected': 'danger', 'Suspended': 'danger', 'Restricted': 'warn', 'Unverified': 'neutral', 'Deleted': 'neutral', 'Deletion pending': 'warn',
  // listings, reviews
  'Published': 'ok', 'Reported': 'danger', 'Hidden': 'danger', 'Removed': 'danger', 'Kept': 'neutral', 'Under review': 'warn', 'Needs info': 'info', 'Stale stock': 'warn',
  // orders, delivery
  'Paid': 'ok', 'Preparing': 'info', 'Ready for pickup': 'ok', 'In transit': 'info', 'Delivered': 'ok', 'Collected': 'ok', 'Cancelled': 'neutral', 'Code pending': 'warn', 'Code help': 'danger', 'Completed': 'ok', 'Payment pending': 'warn',
  // money
  'Open': 'warn', 'Waiting for reply': 'warn', 'Resolved': 'ok', 'Requested': 'warn', 'Refund started': 'info', 'Refunded': 'ok', 'Declined': 'neutral', 'Eligible': 'ok', '48 h hold': 'warn', 'On hold': 'danger', 'Paid out': 'neutral', 'Failed': 'danger', 'Mismatch': 'danger', 'Matched': 'ok', 'Expiring': 'warn', 'Expired': 'danger', 'Grace period': 'warn', 'Renewal off': 'neutral', 'Free trial': 'info',
  // groups, community
  'Funded': 'ok', 'Filling': 'info', 'Fulfilment': 'info', 'Waiting for farmer': 'warn', 'Sold out': 'neutral', 'Live': 'ok', 'Flagged': 'danger', 'Closed': 'neutral',
  // compliance
  'New': 'wheat', 'In progress': 'info', 'Switched off': 'warn', 'On legal hold': 'danger', 'Cancelled by user': 'neutral', 'Anonymised': 'ok', 'Redacted': 'info', '48 h pause': 'warn', 'Frozen by user': 'danger', 'Review first payout': 'wheat', 'Blocked: name mismatch': 'danger', 'Done': 'ok', 'Sent': 'ok', 'Scheduled': 'info', 'Draft': 'neutral', 'Appeal sent': 'warn', 'Upheld': 'neutral', 'Overturned': 'ok'
};
export const Status = ({ s }: { s: string }) => <span className={`badge b-${TONE[s] ?? 'neutral'}`}>{s}</span>;
export const Badge = ({ tone = 'neutral', icon, children }: { tone?: 'ok' | 'warn' | 'danger' | 'info' | 'neutral' | 'wheat'; icon?: string; children: ReactNode }) =>
  <span className={`badge b-${tone}`}>{icon && <Icon name={icon} />}{children}</span>;
export function Alert({ tone, icon, title, children, action }: { tone: 'ok' | 'warn' | 'danger' | 'info'; icon: string; title?: string; children?: ReactNode; action?: ReactNode }) {
  return <div className={`alert alert-${tone}`} role={tone === 'danger' ? 'alert' : undefined}><Icon name={icon} /><div className="alert-body">{title && <b>{title}</b>}{children}</div>{action}</div>;
}
export const Kv = ({ rows }: { rows: [ReactNode, ReactNode][] }) =>
  <dl className="kv">{rows.map(([k, v], i) => <div key={i} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
export const Avatar = ({ t, gold }: { t: string; gold?: boolean }) => <span className="avatar" style={gold ? { background: 'var(--harvest-soft)', color: 'var(--warn)' } : undefined}>{t}</span>;
export const initials = (n: string) => n.split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();
export const naira = (n: number) => '₦' + n.toLocaleString('en-NG');

export function Empty({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) {
  return <div className="card empty"><span className="em-ic"><Icon name={icon} /></span><h3>{title}</h3>{children && <p className="small muted" style={{ maxWidth: '44ch' }}>{children}</p>}</div>;
}
export function Stat({ icon, label, value, sub, tone, onClick }: { icon: string; label: string; value: string; sub?: string; tone?: 'gold' | 'red'; onClick?: () => void }) {
  const body = <><span className={`si ${tone ?? ''}`}><Icon name={icon} /></span><span className="l">{label}</span><span className="v">{value}</span>{sub && <span className="xs muted">{sub}</span>}</>;
  return onClick ? <button type="button" className="card card-tight stat-card" style={{ textAlign: 'left', cursor: 'pointer', font: 'inherit' }} onClick={onClick}>{body}</button> : <div className="card card-tight stat-card">{body}</div>;
}
export function PageHead({ title, sub, actions, crumb }: { title: string; sub?: ReactNode; actions?: ReactNode; crumb?: [string, string] }) {
  const { go } = useAdmin();
  return (
    <div className="stack" style={{ gap: 6 }}>
      {crumb && <div className="crumb"><button type="button" onClick={() => go(crumb[1])}>{crumb[0]}</button><Icon name="chev" size={14} /></div>}
      <div className="page-head"><div><h1>{title}</h1>{sub && <p className="muted small">{sub}</p>}</div>{actions && <div className="row">{actions}</div>}</div>
    </div>
  );
}
/** Segmented filter with counts. */
export function Seg<T extends string>({ items, value, onChange }: { items: [T, number?][]; value: T; onChange: (v: T) => void }) {
  return <div className="seg" role="group">{items.map(([k, n]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>{k}{n !== undefined && <span className="n">{n}</span>}</button>)}</div>;
}
export function Search({ placeholder, value, onChange }: { placeholder: string; value: string; onChange: (v: string) => void }) {
  return <label className="search-in"><Icon name="search" size={18} /><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} /></label>;
}
/** Table: head labels, rows of cells; clicking a row opens its detail. */
export function Table({ head, rows, onRow, right = [] }: { head: string[]; rows: { key: string; cells: ReactNode[] }[]; onRow?: (key: string) => void; right?: number[] }) {
  if (!rows.length) return <Empty icon="search" title="Nothing here">No items match these filters.</Empty>;
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead><tr>{head.map((h, i) => <th key={h + i} className={right.includes(i) ? 'r' : ''}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(r => (
          <tr key={r.key} className={onRow ? 'click' : ''} onClick={onRow ? () => onRow(r.key) : undefined} tabIndex={onRow ? 0 : undefined} onKeyDown={onRow ? e => { if (e.key === 'Enter') onRow(r.key); } : undefined}>
            {r.cells.map((c, i) => <td key={i} data-label={head[i] || undefined} className={right.includes(i) ? 'r num' : ''}>{c}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
export const Who = ({ name, sub, gold }: { name: string; sub?: string; gold?: boolean }) =>
  <div className="who"><Avatar t={initials(name)} gold={gold} /><div><b>{name}</b>{sub && <span className="xs muted">{sub}</span>}</div></div>;

/** Right-side detail panel. */
export function Drawer({ open, onClose, title, sub, badge, children, foot }: { open: boolean; onClose: () => void; title: string; sub?: string; badge?: ReactNode; children: ReactNode; foot?: ReactNode }) {
  if (!open) return null;
  return <>
    <div className="drawer-back" onClick={onClose} />
    <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
      <div className="drawer-head"><div className="grow"><div className="row" style={{ gap: 8 }}><h2>{title}</h2>{badge}</div>{sub && <p className="small muted">{sub}</p>}</div><IconBtn icon="close" label="Close" onClick={onClose} /></div>
      <div className="drawer-body">{children}</div>
      {foot && <div className="drawer-foot">{foot}</div>}
    </aside>
  </>;
}
export function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <div className="card stack"><div className="row-between"><h3>{title}</h3>{action}</div>{children}</div>;
}
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}{hint && <span className="hint">{hint}</span>}</label>;
}
export function Check({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return <label className="check-row"><input type="checkbox" checked={on} onChange={e => onChange(e.target.checked)} />{label}</label>;
}
export function Toggle({ label, sub, on: initial = false, onChange, locked }: { label: string; sub?: string; on?: boolean; onChange?: (v: boolean) => void; locked?: boolean }) {
  const [on, setOn] = useState(initial);
  return (
    <button type="button" role="switch" aria-checked={on} className={`switch-card ${on ? 'is-on' : ''}`} onClick={() => { if (!locked) setOn(!on); onChange?.(!on); }}>
      <span className="sw-dot" aria-hidden="true" />
      <span className="sw-text"><b>{label}</b>{sub && <span className="xs muted">{sub}</span>}</span>
      <span className="sw-track" aria-hidden="true"><span className="sw-thumb" /></span>
    </button>
  );
}
/** Mini bar chart. */
export function Bars({ data, gold = [] }: { data: [string, number][]; gold?: number[] }) {
  const max = Math.max(...data.map(d => d[1]));
  return <div className="chart" role="img" aria-label={data.map(([l, v]) => `${l}: ${v}`).join(', ')}>{data.map(([l, v], i) => <div key={l} className="col"><span className={`b ${gold.includes(i) ? 'gold' : ''}`} style={{ height: `${Math.max(6, (v / max) * 100)}%` }} /><small>{l}</small></div>)}</div>;
}
/** Audit line shown under each decision. */
export const AuditNote = ({ children }: { children: ReactNode }) => <p className="xs muted row" style={{ gap: 6, flexWrap: 'nowrap' }}><Icon name="list" size={14} />{children}</p>;

export function ThemeToggle() {
  const { theme, setTheme } = useAdmin();
  const dark = theme === 'dark' || (theme === 'system' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches);
  return <IconBtn icon={dark ? 'sun' : 'moon'} label={dark ? 'Switch to day mode' : 'Switch to night mode'} onClick={() => setTheme(dark ? 'light' : 'dark')} />;
}
export const Logo = ({ onClick }: { onClick?: () => void }) =>
  <button type="button" className="logo" onClick={onClick} aria-label="OgaFarm admin home">
    <img className="lm" src="./logo-mark.png" alt="" /><img className="ln ln-light" src="./logo-name.png" alt="OgaFarm" /><img className="ln ln-dark" src="./logo-name-dark.png" alt="OgaFarm" />
  </button>;
