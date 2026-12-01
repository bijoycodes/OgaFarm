/* People: users, verification queue, suspensions and appeals. */
import { useState } from 'react';
import { Icon } from '@shared/ui/Icon';
import { APPEALS, AUDIT, ORDERS, USERS, VERIFY } from '../data';
import { useAdmin } from '../state';
import { Alert, AuditNote, Badge, Btn, Check, Drawer, Field, Kv, PageHead, Search, Section, Seg, Status, Table, Who } from '../ui';

/** Local status overrides so actions show their result (sample data is not saved). */
export function useStatuses() {
  const [s, set] = useState<Record<string, string>>({});
  return [(id: string, base: string) => s[id] ?? base, (id: string, v: string) => set(x => ({ ...x, [id]: v }))] as const;
}

/* ---------- Users ---------- */
export function Users() {
  const { id, go, role, confirm, toast, staff } = useAdmin();
  const [q, setQ] = useState('');
  const [type, setType] = useState('All types');
  const [st, setSt] = useStatuses();
  const list = USERS.filter(u => (type === 'All types' || u.type === type) && (u.name + u.email + u.phone + u.id).toLowerCase().includes(q.toLowerCase()));
  const u = USERS.find(x => x.id === id);
  const readOnly = role === 'verification';
  const canAct = role === 'super' || role === 'support';
  return <>
    <PageHead title="Users" sub="Every account on the mobile app. One person can hold several roles." actions={<Btn variant="secondary" icon="download" onClick={() => toast('CSV export started. It is logged in the audit log.')}>Export</Btn>} />
    <div className="toolbar">
      <Search placeholder="Name, email, phone or ID" value={q} onChange={setQ} />
      <select value={type} onChange={e => setType(e.target.value)} aria-label="Account type">{['All types', 'Farmer', 'Buyer', 'Business buyer', 'Transporter', 'Farm supplier', 'Farm owner', 'Job seeker', 'Consultant'].map(t => <option key={t}>{t}</option>)}</select>
    </div>
    <Table head={['User', 'Type', 'Roles', 'Place', 'Status', 'Joined']} onRow={k => go('users', k)}
      rows={list.map(x => ({ key: x.id, cells: [<Who name={x.name} sub={x.id} />, x.type, <span className="xs">{x.roles.join(', ')}</span>, x.place, <Status s={st(x.id, x.status)} />, x.joined] }))} />
    <Drawer open={!!u} onClose={() => go('users')} title={u?.name ?? ''} sub={u ? `${u.id} · ${u.type}` : ''} badge={u && <Status s={st(u.id, u.status)} />}
      foot={u && canAct ? <>
        {st(u.id, u.status) === 'Suspended'
          ? <Btn variant="secondary" icon="check" onClick={() => confirm({ title: `Lift the suspension on ${u.name}?`, ok: 'Lift suspension', reason: true, onOk: () => { setSt(u.id, 'Active'); toast('Suspension lifted. The user is told.'); } })}>Lift suspension</Btn>
          : <Btn variant="danger" icon="prohibit" onClick={() => confirm({ title: `Suspend ${u.name}?`, danger: true, reason: true, ok: 'Suspend account', body: 'Their listings are hidden and they can’t sell or buy. Open orders continue. They see the reason and can appeal.', onOk: () => { setSt(u.id, 'Suspended'); toast('Account suspended. Reason sent to the user.'); } })}>Suspend</Btn>}
        <Btn variant="secondary" icon="key" onClick={() => toast('Password reset link sent to the user’s email')}>Send password reset</Btn>
        <Btn variant="secondary" icon="chat" onClick={() => toast('Opens a support conversation with the user')}>Message</Btn>
      </> : undefined}>
      {u && <>
        {readOnly && <Alert tone="info" icon="eye">Read only. Verification reviewers can see accounts but not change them.</Alert>}
        {u.flags ? <Alert tone="warn" icon="flag" title={`${u.flags} reports on this account`}>See Listings and reports, and Suspensions and appeals.</Alert> : null}
        <Section title="Account">
          <Kv rows={[['Phone', u.phone], ['Email', u.email], ['Place', u.place], ['Roles', u.roles.join(', ')], ['Plan', u.plan ?? 'No plan (free account)'], ['Joined', u.joined], ['Orders', String(u.orders)], ['Marketing consent', u.id === 'U-1002' ? 'Yes · 2 Apr 2026, sign-up v1.0' : 'No']]} />
        </Section>
        <Section title="Recent orders">
          <div className="list">{ORDERS.filter(o => o.buyer === u.name || o.seller === u.name).slice(0, 4).map(o => (
            <button key={o.id} type="button" className="list-row" onClick={() => go('orders', o.id)}><div className="grow"><div className="t">{o.id}</div><div className="xs muted">{o.item}</div></div><Status s={o.status} /></button>
          ))}</div>
          {!ORDERS.some(o => o.buyer === u.name || o.seller === u.name) && <p className="small muted">No orders yet.</p>}
        </Section>
        <Section title="Private documents"><p className="small muted">ID and verification documents are visible only to verification reviewers and super admins, through a link that expires in 10 minutes.</p></Section>
        <AuditNote>Opening this account was logged as {staff.name}, just now.</AuditNote>
      </>}
    </Drawer>
  </>;
}

/* ---------- Verification ---------- */
export function Verification() {
  const { id, go, confirm, toast, staff } = useAdmin();
  const [tab, setTab] = useState<'Waiting' | 'Needs info' | 'Done'>('Waiting');
  const [st, setSt] = useStatuses();
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const status = (v: typeof VERIFY[number]) => st(v.id, v.status);
  const inTab = (s: string) => tab === 'Waiting' ? s === 'Pending review' : tab === 'Needs info' ? s === 'More info needed' : s === 'Approved' || s === 'Rejected';
  const list = VERIFY.filter(v => inTab(status(v)));
  const v = VERIFY.find(x => x.id === id);
  return <>
    <PageHead title="Verification" sub="Check identity, documents and the farm or vehicle before an account gets the Verified badge. Oldest first." />
    <Seg items={[['Waiting', VERIFY.filter(v => status(v) === 'Pending review').length], ['Needs info', VERIFY.filter(v => status(v) === 'More info needed').length], ['Done', VERIFY.filter(v => ['Approved', 'Rejected'].includes(status(v))).length]]} value={tab} onChange={setTab} />
    <Table head={['Applicant', 'Type', 'Place', 'Submitted', 'Waiting', 'Status']} onRow={k => go('verification', k)}
      rows={list.map(x => ({ key: x.id, cells: [<Who name={x.who} sub={x.id} />, x.kind, x.place, x.submitted, x.waited, <Status s={status(x)} />] }))} />
    <Drawer open={!!v} onClose={() => go('verification')} title={v?.who ?? ''} sub={v ? `${v.id} · ${v.kind} · ${v.place}` : ''} badge={v && <Status s={status(v)} />}
      foot={v && status(v) !== 'Approved' && status(v) !== 'Rejected' ? <>
        <Btn variant="danger" onClick={() => confirm({ title: 'Reject this application?', danger: true, reason: true, ok: 'Reject', body: 'The applicant sees the reason and can apply again. Raw ID documents are deleted within 90 days.', onOk: () => { setSt(v.id, 'Rejected'); toast('Rejected. The applicant is told why.'); } })}>Reject</Btn>
        <Btn variant="secondary" onClick={() => confirm({ title: 'Ask for more information?', reason: true, ok: 'Send request', body: 'Say exactly which document or photo is needed.', onOk: () => { setSt(v.id, 'More info needed'); toast('Request sent to the applicant'); } })}>Ask for more info</Btn>
        <Btn icon="check" onClick={() => confirm({ title: `Approve ${v.who}?`, ok: 'Approve and verify', body: 'They get the Verified badge. Verification checks the seller, not every product.', onOk: () => { setSt(v.id, 'Approved'); toast('Approved. The Verified badge is now live.'); } })}>Approve</Btn>
      </> : undefined}>
      {v && <>
        {v.note && <Alert tone="info" icon="chat">{v.note}</Alert>}
        {v.plan && <Kv rows={[['Plan', v.plan], ['Submitted', v.submitted], ['Waiting', v.waited]]} />}
        <Section title="Documents">
          {v.docs.map(d => <div key={d} className="doc-tile"><span className="thumb"><Icon name="doc" /></span><div className="grow"><b className="small">{d}</b><div className="xs muted">Opens in a secure viewer · link expires in 10 min</div></div><Btn size="sm" variant="soft" icon="eye" onClick={() => toast(`Opened ${d} (logged)`)}>View</Btn></div>)}
        </Section>
        <Section title="Checklist">
          {v.checks.map(([t, ok]) => {
            const key = v.id + t, on = ticks[key] ?? ok === true;
            return <div key={t} className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
              <Check label={t} on={on} onChange={x => setTicks(s => ({ ...s, [key]: x }))} />
              {ok === false && !ticks[key] && <Badge tone="danger">Failed</Badge>}{ok === null && !ticks[key] && <Badge tone="warn">To check</Badge>}
            </div>;
          })}
        </Section>
        <Field label="Note for the record (not shown to the applicant)"><textarea className="textarea" rows={2} placeholder="e.g. Called the farmer to confirm the location" /></Field>
        <AuditNote>Every view and decision is logged with your name ({staff.name}) and time.</AuditNote>
      </>}
    </Drawer>
  </>;
}

/* ---------- Suspensions and appeals ---------- */
export function Appeals() {
  const { id, go, confirm, toast } = useAdmin();
  const [st, setSt] = useStatuses();
  const a = APPEALS.find(x => x.id === id);
  return <>
    <PageHead title="Suspensions and appeals" sub="Users always see why they were restricted and can appeal. A different reviewer decides the appeal, usually within 5 business days." />
    <Table head={['Appeal', 'User', 'Restriction', 'Sent', 'Status']} onRow={k => go('appeals', k)}
      rows={APPEALS.map(x => ({ key: x.id, cells: [x.id, <Who name={x.who} />, x.what, x.sent, <Status s={st(x.id, x.status)} />] }))} />
    <Section title="Restricted accounts"><Table head={['User', 'Restriction', 'Since', 'By']} rows={[
      { key: '1', cells: [<Who name="Bayo Agrochem" />, 'Suspended: selling and payouts', '30 Nov', 'Ifeoma Nnaji'] },
      { key: '2', cells: [<Who name="Chuka Obi" />, 'Can’t write reviews for 30 days', '29 Nov', 'Ifeoma Nnaji'] },
      { key: '3', cells: [<Who name="Quick Agro Jobs" />, 'Can’t post jobs', '27 Nov', 'Tunde Adeyemi'] }]} /></Section>
    <Drawer open={!!a} onClose={() => go('appeals')} title={a?.who ?? ''} sub={a ? `${a.id} · ${a.what}` : ''} badge={a && <Status s={st(a.id, a.status)} />}
      foot={a && st(a.id, a.status) === 'Appeal sent' ? <>
        <Btn variant="secondary" onClick={() => confirm({ title: 'Keep the restriction?', reason: true, ok: 'Uphold', onOk: () => { setSt(a.id, 'Upheld'); toast('Decision sent: restriction stays'); } })}>Uphold</Btn>
        <Btn icon="check" onClick={() => confirm({ title: 'Overturn and lift the restriction?', reason: true, ok: 'Overturn', onOk: () => { setSt(a.id, 'Overturned'); toast('Restriction lifted. The user is told.'); } })}>Overturn</Btn>
      </> : undefined}>
      {a && <>
        <Section title="Why they were restricted"><p className="small">{a.reason}</p></Section>
        <Section title="Their appeal"><p className="small">“{a.text}”</p><div className="doc-tile"><span className="thumb"><Icon name="image" /></span><div className="grow"><b className="small">Label photo.jpg</b><div className="xs muted">Attached by the user</div></div></div></Section>
        <Alert tone="info" icon="users">You did not make the original decision, so you can review this appeal.</Alert>
        <AuditNote>{AUDIT[6][0]} · {AUDIT[6][1]}: {AUDIT[6][3]}</AuditNote>
      </>}
    </Drawer>
  </>;
}
