/* Community and compliance: jobs, consultants and markets; privacy and deletion requests; notifications;
   audit log; settings (plans, fees, policies, staff). */
import { useState } from 'react';
import { Icon } from '@shared/ui/Icon';
import { AUDIT, BROADCASTS, CONSULTANTS, JOBS, MARKETS, PLANS, PRIVACY } from '../data';
import { STAFF, useAdmin, type Role } from '../state';
import { Alert, AuditNote, Badge, Btn, Drawer, Field, Kv, naira, PageHead, Search, Section, Seg, Status, Table, Toggle, Who } from '../ui';
import { useStatuses } from './people';

/* ---------- Jobs, consultants, markets ---------- */
export function Directory() {
  const { confirm, toast } = useAdmin();
  const [tab, setTab] = useState<'Jobs' | 'Consultants' | 'Markets'>('Jobs');
  const [st, setSt] = useStatuses();
  return <>
    <PageHead title="Jobs, consultants, markets" sub="Job posts that ask workers for a fee are removed. Consultants are listed only after their credentials are checked. Suggested markets are reviewed before they show." />
    <Seg items={[['Jobs', JOBS.length], ['Consultants', CONSULTANTS.length], ['Markets', MARKETS.length]]} value={tab} onChange={setTab} />
    {tab === 'Jobs' && <Table head={['Job', 'Employer', 'Pay', 'Status', '']} rows={JOBS.map(j => ({ key: j.id, cells: [<div><b>{j.title}</b><div className="xs muted">{j.id}{j.flag ? ` · ${j.flag}` : ''}</div></div>, j.who, j.pay, <Status s={st(j.id, j.status)} />,
      st(j.id, j.status) === 'Flagged' ? <Btn size="sm" variant="danger" onClick={() => confirm({ title: 'Remove this job and block the employer from posting?', danger: true, reason: true, ok: 'Remove and block', body: 'Asking workers to pay is never allowed (BR-JOB-05). Applicants are warned.', onOk: () => { setSt(j.id, 'Removed'); toast('Job removed. Applicants warned.'); } })}>Remove</Btn> : null] }))} />}
    {tab === 'Consultants' && <Table head={['Consultant', 'Field', 'Place', 'Status', '']} rows={CONSULTANTS.map(c => ({ key: c.name, cells: [<Who name={c.name} />, c.field, c.place, <Status s={st(c.name, c.status)} />,
      st(c.name, c.status) === 'Pending review' ? <Btn size="sm" variant="soft" onClick={() => { setSt(c.name, 'Live'); toast('Consultant listed in the directory'); }}>Approve listing</Btn> : null] }))} />}
    {tab === 'Markets' && <Table head={['Market', 'Town', 'Added by', 'Status', '']} rows={MARKETS.map(m => ({ key: m.name, cells: [<b>{m.name}</b>, m.town, m.by, <Status s={st(m.name, m.status)} />,
      st(m.name, m.status) === 'Under review' ? <div className="row" style={{ gap: 6 }}><Btn size="sm" variant="secondary" onClick={() => { setSt(m.name, 'Removed'); toast('Suggestion declined. The user is thanked.'); }}>Decline</Btn><Btn size="sm" variant="soft" onClick={() => { setSt(m.name, 'Live'); toast('Market published'); }}>Publish</Btn></div> : null] }))} />}
  </>;
}

/* ---------- Privacy and deletion ---------- */
export function Privacy() {
  const { id, go, confirm, toast } = useAdmin();
  const [st, setSt] = useStatuses();
  const r = PRIVACY.find(x => x.id === id);
  const del = r?.kind === 'Delete account';
  return <>
    <PageHead title="Privacy and deletion" sub="Data requests: acknowledge within 5 business days, complete within 30 days. Nothing is ever deleted instantly: a deletion switches the account off, the user can cancel for 30 days, then personal details are anonymised automatically." />
    <Alert tone="info" icon="lock" title="No delete button, by design">Staff can’t delete accounts or data. After 30 days the system removes or anonymises personal details, and keeps orders, payments and invoices for 6 years under an anonymous ID. A legal hold pauses this.</Alert>
    <Table head={['Request', 'Who', 'Type', 'Asked', 'Due', 'Status']} onRow={k => go('privacy', k)}
      rows={PRIVACY.map(x => ({ key: x.id, cells: [<b>{x.id}</b>, <Who name={x.who} />, x.kind, x.asked, x.due, <Status s={st(x.id, x.status)} />] }))} />
    <Section title="Retention"><Kv rows={[['Closed account, personal details', 'Removed or anonymised 30 days after a verified request'], ['Orders, payments, invoices', '6 years, under an anonymous ID (law)'], ['Raw ID documents', '90 days after verification'], ['Chatbot conversations, security logs', '12 months'], ['Backups', 'Up to 90 days, rolling, kept off the main server']]} /></Section>
    <Drawer open={!!r} onClose={() => go('privacy')} title={r ? `${r.kind} · ${r.who}` : ''} sub={r ? `${r.id} · asked ${r.asked}` : ''} badge={r && <Status s={st(r.id, r.status)} />}
      foot={r && !['Done', 'Anonymised', 'Cancelled by user'].includes(st(r.id, r.status)) ? <>
        {r.identity === 'Not checked' && <Btn variant="secondary" onClick={() => toast('Identity check sent: code to the email on the account')}>Check identity</Btn>}
        {del
          ? (st(r.id, r.status) === 'On legal hold'
            ? <Btn variant="secondary" onClick={() => confirm({ title: 'Release the legal hold?', reason: true, ok: 'Release hold', body: 'Only when the dispute, order or investigation is closed. The 30-day timer then continues.', onOk: () => { setSt(r.id, 'Switched off'); toast('Hold released. Timer continues.'); } })}>Release legal hold</Btn>
            : <Btn variant="secondary" icon="gavel" onClick={() => confirm({ title: 'Add a legal hold?', reason: true, ok: 'Add hold', body: 'Pauses anonymisation for an open dispute, order, investigation or legal request. Keep only what that needs.', onOk: () => { setSt(r.id, 'On legal hold'); toast('Legal hold added and logged'); } })}>Add legal hold</Btn>)
          : <Btn icon="check" onClick={() => { setSt(r.id, 'Done'); toast(r.kind === 'Download my data' ? 'Data copy ready. Secure link emailed (expires in 7 days).' : 'Details corrected. The user is told.'); }}>{r.kind === 'Download my data' ? 'Prepare data copy' : 'Mark corrected'}</Btn>}
      </> : undefined}>
      {r && <>
        {del && r.daysLeft !== undefined && !['Anonymised', 'Cancelled by user'].includes(st(r.id, r.status)) && <div className="card card-tight stack" style={{ gap: 8 }}>
          <div className="row-between"><b>{st(r.id, r.status) === 'On legal hold' ? 'Timer paused by a legal hold' : `${r.daysLeft} days until anonymisation`}</b><span className="xs muted">{r.anonymiseOn}</span></div>
          <div className="bar"><span style={{ width: `${((30 - r.daysLeft) / 30) * 100}%`, background: st(r.id, r.status) === 'On legal hold' ? 'var(--danger)' : undefined }} /></div>
          <span className="xs muted">The user can cancel until {r.cancelUntil} and everything comes back.</span>
        </div>}
        <Kv rows={[['Identity', r.identity], ['Due', r.due], ...(r.off ? [['Account switched off', r.off] as [string, string]] : []), ...(r.blockers ? [['Open items', r.blockers] as [string, string]] : [])]} />
        {r.hold && st(r.id, r.status) === 'On legal hold' && <Alert tone="danger" icon="gavel" title="Legal hold">{r.hold}</Alert>}
        {del && <Section title="What is kept, and why"><Kv rows={[['Orders, payments, invoices', '6 years · anonymous ID · tax law'], ['Open disputes', 'Until resolved'], ['Marketing opt-out', 'So we never message them again'], ['Backups', 'Up to 90 days']]} /></Section>}
        {r.trail && <Section title="Audit log">{r.trail.map(([when, what]) => <div key={when + what} className="row" style={{ gap: 10, flexWrap: 'nowrap', alignItems: 'flex-start' }}><span className="xs muted" style={{ minWidth: 104 }}>{when}</span><span className="small">{what}</span></div>)}</Section>}
        <AuditNote>Privacy actions are logged. Support never sees identity documents.</AuditNote>
      </>}
    </Drawer>
  </>;
}

/* ---------- Notifications ---------- */
export function Messages() {
  const { toast } = useAdmin();
  const [kind, setKind] = useState('Service');
  return <>
    <PageHead title="Notifications" sub="Service and safety messages reach everyone affected. Marketing goes only to people who opted in, names OgaFarm, and has an unsubscribe link. Unsubscribes apply within 10 business days." />
    <div className="split">
      <Table head={['Message', 'Audience', 'Channel', 'When', 'Type', 'Status']}
        rows={BROADCASTS.map(b => ({ key: b.title, cells: [<b>{b.title}</b>, b.audience, b.channel, b.when, <span className={`badge b-${b.kind === 'Marketing' ? 'wheat' : b.kind === 'Safety' ? 'danger' : 'info'}`}>{b.kind}</span>, <Status s={b.status} />] }))} />
      <Section title="New message">
        <Field label="Type"><select className="select" value={kind} onChange={e => setKind(e.target.value)}>{['Service', 'Safety', 'Marketing'].map(k => <option key={k}>{k}</option>)}</select></Field>
        <Field label="Audience"><select className="select">{['All farmers', 'All buyers', 'Transporters', 'Suppliers', 'Plans ending in 7 days', 'Buyers of a product batch'].map(a => <option key={a}>{a}</option>)}</select></Field>
        <Field label="Message"><textarea className="textarea" rows={4} placeholder="Keep it short and clear." /></Field>
        {kind === 'Marketing' && <Alert tone="info" icon="mail">Only 2,140 of 9,820 users opted in. The message will include “From OgaFarm” and an unsubscribe link.</Alert>}
        <div className="row"><Btn variant="secondary" onClick={() => toast('Saved as draft')}>Save draft</Btn><Btn icon="megaphone" onClick={() => toast('Message scheduled')}>Schedule</Btn></div>
      </Section>
    </div>
  </>;
}

/* ---------- Audit log ---------- */
export function Audit() {
  const { role, staff } = useAdmin();
  const [q, setQ] = useState('');
  const mine = role !== 'super';
  const rows = AUDIT.filter(a => (!mine || a[1] === staff.name) && a.join(' ').toLowerCase().includes(q.toLowerCase()));
  return <>
    <PageHead title="Audit log" sub={mine ? 'Your own actions. Super admins see everyone’s.' : 'Every staff action: who, what, when and from where. Entries can’t be edited or deleted.'} />
    <div className="toolbar"><Search placeholder="Staff, module or action" value={q} onChange={setQ} /></div>
    <Table head={['When', 'Staff', 'Module', 'Action', 'IP address']} rows={rows.map((a, i) => ({ key: String(i), cells: [a[0], <Who name={a[1]} />, a[2], a[3], <code>{a[4]}</code>] }))} />
    <AuditNote>Kept for 12 months (security logs). This page can’t be turned off.</AuditNote>
  </>;
}

/* ---------- Settings ---------- */
export function Settings() {
  const { toast, confirm } = useAdmin();
  const [tab, setTab] = useState<'Plans and fees' | 'Policies' | 'Staff' | 'Rules'>('Plans and fees');
  return <>
    <PageHead title="Settings" sub="Super admins only. Price and fee changes need 30 days’ notice to existing users and never apply backwards." />
    <Seg items={[['Plans and fees'], ['Policies'], ['Staff'], ['Rules']]} value={tab} onChange={setTab} />
    {tab === 'Plans and fees' && <div className="g2">
      <Section title="Farmer plans (NGN)">
        {PLANS.map(p => <Field key={p.name} label={`${p.name} · ${p.length}`}><div className="input-group"><span>₦</span><input className="input num" defaultValue={p.price.toLocaleString('en-NG')} /></div></Field>)}
        <Field label="Supplier and farm owner plans" hint="Waiting for the client’s prices."><input className="input" placeholder="To be confirmed" /></Field>
        <Btn onClick={() => confirm({ title: 'Save new prices?', ok: 'Save and notify users', body: 'Existing subscribers are told 30 days before the new price applies to their next renewal.', onOk: () => toast('Prices saved. Notice scheduled.') })}>Save prices</Btn>
      </Section>
      <Section title="Payment gateway">
        <Kv rows={[['Provider', 'Flutterwave (holds and releases marketplace money)'], ['Mode', 'Marketplace split'], ['Gateway fee', '1.5% + ₦100, capped at ₦2,000 (sample)'], ['Who pays the fee', 'Buyer (products, delivery), subscriber (plans)'], ['OgaFarm commission', 'None'], ['Settlement currency', 'NGN to sellers · CAD/USD for Chatpliance']]} />
        <Toggle locked label="Marketplace payments live" sub="Stays off until the legal and regulatory check is done (Marketplace policy §4)." onChange={() => toast('Can’t switch on: the legal and regulatory check is not recorded yet')} />
        <Toggle label="Auto-renew for subscriptions" sub="Waiting for the client’s decision." on />
      </Section>
    </div>}
    {tab === 'Policies' && <Table head={['Policy', 'Version', 'Effective', 'Users accepted', '']}
      rows={[['Terms and conditions', '1.0', 'April 2027', '9,820'], ['Privacy and data protection', '1.0', 'April 2027', '9,820'], ['Billing and refunds', '1.0', 'To be set', '171'], ['Marketplace payments', '1.0', 'April 2027', '—'], ['Product safety', '1.0', 'April 2027', '214 sellers'], ['Acceptable use', '1.0', 'To be set', '—'], ['Cookies', '1.0', 'April 2027', '—'], ['Marketing consent', '1.0', 'To be set', '2,140 opted in'], ['Data retention and deletion', '1.0', 'To be set', '—']]
        .map(([n, v, e, u]) => ({ key: n, cells: [<b>{n}</b>, v, e, u, <Btn size="sm" variant="soft" icon="upload" onClick={() => toast('New version uploaded as draft. Users accept it on next sign-in.')}>New version</Btn>] }))} />}
    {tab === 'Staff' && <>
      <Table head={['Staff', 'Role', 'Email', 'Last sign-in']} rows={(Object.keys(STAFF) as Role[]).map(r => ({ key: r, cells: [<Who name={STAFF[r].name} />, STAFF[r].title, STAFF[r].email, r === 'super' ? 'Now' : 'Today'] }))} />
      <div className="row"><Btn icon="plus" onClick={() => toast('Invite sent to their work email. The link lasts 24 hours.')}>Invite staff</Btn></div>
    </>}
    {tab === 'Rules' && <div className="g2">
      <Section title="Orders and payouts"><Kv rows={[['Payment terms', '100% up front'], ['Free cancellation', '30 min after payment, then reviewed'], ['Dispute window', '48 h after delivery or pickup'], ['Payout run', 'Weekdays, 4 pm'], ['Hide a listing after', '3 safety reports']]} /></Section>
      <Section title="Accounts"><Kv rows={[['Minimum age', '18'], ['Verification target', '3–5 business days'], ['Sign-up', 'Email and phone required · sign-in and reset by email only'], ['Admin session timeout', '30 min idle'], ['Wrong tries before lock', '5 passwords (sign in) · 3 codes (handover)'], ['Grace period after a failed renewal', '7 days']]} /></Section>
      <Section title="Contact mailboxes"><Kv rows={[['Main', 'info@farmoga.com'], ['Help and complaints', 'support@farmoga.com'], ['Privacy and deletion', 'privacy@farmoga.com'], ['Billing and refunds', 'billing@farmoga.com'], ['Marketing', 'marketing@farmoga.com'], ['Logistics and partners', 'partnerships@farmoga.com']]} /></Section>
      <Section title="Official social accounts"><Kv rows={[['Facebook', '@theogaFarm · facebook.com/theogaFarm'], ['Instagram', '@ogafaam · instagram.com/ogafaam'], ['TikTok', '@ogafarm0 · tiktok.com/@ogafarm0'], ['Website', 'farmoga.com']]} />
        <p className="xs muted">Shown in the app under Help and FAQ. Scam and impersonation reports go to support@farmoga.com.</p></Section>
      <Section title="Goods advisory links (Phase 1)"><Kv rows={[['Nigerian Trade Information Portal', 'tip.nsw.gov.ng/trading-with-nigeria/export-procedure'], ['Agricultural Quarantine Service (NAQS)', 'naqs.gov.ng/faq'], ['Nigeria Customs Service', 'customs.gov.ng'], ['NAFDAC', 'nafdac.gov.ng/our-services/categories-of-exports'], ['Export Promotion Council (NEPC)', 'nepc.gov.ng/get-started/export-documents-procedures'], ['Canada (CFIA)', 'inspection.canada.ca/en/importing-food-plants-animals · /food-safety-consumers/bring-food-personal-use'], ['United Kingdom (GOV.UK)', 'gov.uk/bringing-food-into-great-britain'], ['United States (FDA)', 'fda.gov/food/food-imports-exports/importing-food-products-united-states']]} />
        <p className="xs muted">Links to official sources only. No automatic check, and the app never says an item is allowed: the logistics provider reviews every shipment. Check the links every quarter.</p>
        <div className="row"><Btn size="sm" variant="soft" icon="edit" onClick={() => toast('Edit a link and save. The app shows the new link on its next open.')}>Edit links</Btn></div></Section>
    </div>}
    <p className="xs muted row" style={{ gap: 6 }}><Icon name="info" size={14} />Operated by Chatpliance Inc., 1025 King Street East, Unit 107, Cambridge, Ontario N3H 3P5, Canada. Amounts in Nigerian naira, e.g. {naira(45000)}.</p>
  </>;
}
