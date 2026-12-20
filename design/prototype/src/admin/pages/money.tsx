/* Money: disputes, refunds (admin-approved, full or partial, back to the original method), payouts
   (eligible 48 h after the buyer's code), gateway payments and reconciliation, subscriptions. OgaFarm never holds
   marketplace money: the gateway's split feature pays sellers and transporters directly. */
import { useState } from 'react';
import { DISPUTES, PAYMENTS, PAYOUT_CHANGES, PAYOUTS, PLAN_SETUP, PLANS, REFUNDS, SUBS } from '../data';
import { useAdmin } from '../state';
import { Alert, AuditNote, Btn, Drawer, Field, Kv, naira, PageHead, Section, Seg, Stat, Status, Table, Who } from '../ui';
import { useStatuses } from './people';

/* ---------- Disputes ---------- */
export function Disputes() {
  const { id, go, confirm, toast, role } = useAdmin();
  const [st, setSt] = useStatuses();
  const [amount, setAmount] = useState('');
  const d = DISPUTES.find(x => x.id === id);
  const open = (x: typeof DISPUTES[number]) => st(x.id, x.status) !== 'Resolved';
  return <>
    <PageHead title="Disputes" sub="Buyers can report a problem within 48 hours of delivery or pickup. Only the amount in question is held from the payout, and only until a decision." />
    <Table head={['Case', 'Order', 'Issue', 'Buyer', 'Against', 'Held', 'Status']} onRow={k => go('disputes', k)} right={[5]}
      rows={DISPUTES.map(x => ({ key: x.id, cells: [<b>{x.id}</b>, x.order, x.issue, x.buyer, x.against, naira(open(x) ? x.hold : 0), <Status s={st(x.id, x.status)} />] }))} />
    <Drawer open={!!d} onClose={() => go('disputes')} title={d?.id ?? ''} sub={d ? `${d.issue} · order ${d.order}` : ''} badge={d && <Status s={st(d.id, d.status)} />}
      foot={d && open(d) ? <>
        <Btn variant="secondary" onClick={() => confirm({ title: 'Close with no refund?', reason: true, ok: 'Close case', body: 'The held amount is released to the seller and transporter.', onOk: () => { setSt(d.id, 'Resolved'); toast('Case closed. Payout released.'); } })}>No refund</Btn>
        <Btn onClick={() => confirm({ title: `Propose a refund of ${naira(Number(amount) || d.amount)}?`, ok: role === 'finance' || role === 'super' ? 'Approve refund' : 'Send to finance', body: 'Refunds go back the way the buyer paid. Approved refunds start within 5 business days.', onOk: () => { setSt(d.id, 'Resolved'); toast(role === 'support' ? 'Refund sent to finance for approval' : 'Refund approved and started'); } })}>Refund buyer</Btn>
      </> : undefined}>
      {d && <>
        <Kv rows={[['Buyer', d.buyer], ['Against', d.against], ['Opened', d.opened], ['Claimed', naira(d.amount)], ['Held from payout', naira(open(d) ? d.hold : 0)]]} />
        <Section title="Evidence"><Kv rows={[['Buyer photos', '3'], ['Pickup proof', d.order === 'OGF-10452' ? '60 kg · scale photo' : 'Photo'], ['Drop-off proof', d.order === 'OGF-10452' ? '52 kg · photo' : '—'], ['Buyer’s code', 'Entered at drop-off']]} /></Section>
        <Section title="Messages">{d.messages.map(([who, text]) => <div key={who} className="note"><b className="xs">{who}</b><div>{text}</div></div>)}</Section>
        {open(d) && <Field label="Refund amount (₦)" hint={`Full order ${naira(d.amount)} claimed. Partial refunds are allowed.`}><input className="input num" inputMode="numeric" value={amount} onChange={e => setAmount(e.target.value.replace(/\D/g, ''))} placeholder={String(d.amount)} /></Field>}
        <AuditNote>Decision, amount and reason are logged and sent to everyone in the case.</AuditNote>
      </>}
    </Drawer>
  </>;
}

/* ---------- Refunds ---------- */
export function Refunds() {
  const { id, go, confirm, toast, role } = useAdmin();
  const [tab, setTab] = useState<'To approve' | 'In progress' | 'Done'>('To approve');
  const [st, setSt] = useStatuses();
  const s = (r: typeof REFUNDS[number]) => st(r.id, r.status);
  const inTab = (x: string) => tab === 'To approve' ? x === 'Requested' : tab === 'In progress' ? x === 'Refund started' : x === 'Refunded' || x === 'Declined';
  const r = REFUNDS.find(x => x.id === id);
  const canApprove = role === 'finance' || role === 'super';
  return <>
    <PageHead title="Refunds" sub="Admins approve every refund, full or partial. Money goes back the way the buyer paid. Acknowledge in 2 business days, decide in 10, start within 5 of approval." />
    <Seg items={[['To approve', REFUNDS.filter(r => s(r) === 'Requested').length], ['In progress', REFUNDS.filter(r => s(r) === 'Refund started').length], ['Done', REFUNDS.filter(r => ['Refunded', 'Declined'].includes(s(r))).length]]} value={tab} onChange={setTab} />
    <Table head={['Refund', 'For', 'Who', 'Type', 'Amount', 'Asked', 'Status']} onRow={k => go('refunds', k)} right={[4]}
      rows={REFUNDS.filter(x => inTab(s(x))).map(x => ({ key: x.id, cells: [<b>{x.id}</b>, x.what, x.who, x.kind, naira(x.amount), x.asked, <Status s={s(x)} />] }))} />
    <Drawer open={!!r} onClose={() => go('refunds')} title={r ? `${r.kind} refund · ${naira(r.amount)}` : ''} sub={r ? `${r.id} · ${r.what}` : ''} badge={r && <Status s={s(r)} />}
      foot={r && s(r) === 'Requested' ? (canApprove ? <>
        <Btn variant="secondary" onClick={() => confirm({ title: 'Decline this refund?', reason: true, ok: 'Decline', onOk: () => { setSt(r.id, 'Declined'); toast('Declined. The buyer is told why.'); } })}>Decline</Btn>
        <Btn icon="check" onClick={() => confirm({ title: `Approve ${naira(r.amount)} to ${r.to}?`, ok: 'Approve refund', body: 'It is sent through the gateway to the original payment method. The buyer can track it in the app.', onOk: () => { setSt(r.id, 'Refund started'); toast('Refund approved and started'); } })}>Approve refund</Btn>
      </> : <p className="small muted">Finance approves refunds. You can add a note for them.</p>) : undefined}>
      {r && <>
        <Kv rows={[['Who', r.who], ['Reason', r.reason], ['Refund', `${naira(r.amount)} of ${naira(r.of)}`], ['Back to', r.to], ['Asked', r.asked], ['Approved by', r.by ?? '—']]} />
        {r.id === 'RF-1098' && <Alert tone="info" icon="users">The group missed its target, so every member gets a full refund automatically.</Alert>}
        <Section title="Tracking"><Kv rows={[['Acknowledged', 'Within 2 business days'], ['Decision', s(r) === 'Requested' ? 'Due within 10 business days' : 'Done'], ['Started', s(r) === 'Refund started' || s(r) === 'Refunded' ? 'Sent to the gateway' : '—'], ['Received', s(r) === 'Refunded' ? 'Confirmed by the gateway' : 'Bank time, usually 3–5 business days']]} /></Section>
        <AuditNote>Approvals need finance or super admin and are logged with the amount and reason.</AuditNote>
      </>}
    </Drawer>
  </>;
}

/* ---------- Payouts ---------- */
export function Payouts() {
  const { id, go, confirm, toast } = useAdmin();
  const [tab, setTab] = useState<'All' | 'Eligible' | 'On hold' | 'Paid out' | 'Account changes'>('All');
  const [st, setSt] = useStatuses();
  const s = (p: typeof PAYOUTS[number]) => st(p.id, p.status);
  const list = PAYOUTS.filter(p => tab === 'All' || s(p) === tab);
  const p = PAYOUTS.find(x => x.id === id);
  const ch = PAYOUT_CHANGES.find(x => x.id === id);
  const changes = tab === 'Account changes' || !!ch;
  return <>
    <PageHead title="Payouts" sub="Paid → delivered with the buyer’s code → 48 h hold → eligible → paid out. Sellers pay no gateway fee and no commission, so they receive the full order value." actions={<Btn variant="secondary" icon="download" onClick={() => toast('Settlement report downloaded')}>Settlement report</Btn>} />
    <div className="g4">
      <Stat icon="clock" tone="gold" label="In 48 h hold" value={naira(263000)} sub="2 payouts" />
      <Stat icon="check" label="Eligible today" value={naira(196000)} sub="4 pm run" />
      <Stat icon="prohibit" tone="red" label="On hold" value={naira(119400)} sub="2 disputes · 1 fraud check" />
      <Stat icon="wallet" label="Paid out (Nov)" value={naira(4810500)} sub="312 payouts" />
    </div>
    <Seg items={[['All'], ['Eligible'], ['On hold'], ['Paid out'], ['Account changes', PAYOUT_CHANGES.length]]} value={changes ? 'Account changes' : tab} onChange={v => { setTab(v); if (ch) go('payouts'); }} />
    {changes ? <>
      <Alert tone="info" icon="shield" title="How a payout account change is protected">Password and an email code, a gateway name lookup that must match the verified name, a 48-hour payout pause, an alert by email and app with “This wasn’t me”, and at most one change every 30 days. The first payout to a new account is reviewed when the change came soon after sign-up or while a payout or dispute was open.</Alert>
      <Table head={['Change', 'Who', 'From', 'To', 'Name check', 'Pause', 'Status']} onRow={k => go('payouts', k)}
        rows={PAYOUT_CHANGES.map(x => ({ key: x.id, cells: [<b>{x.id}</b>, <Who name={x.who} sub={x.type} />, x.from, x.to, <span className={`badge b-${x.match ? 'ok' : 'danger'}`}>{x.match ? 'Matches' : 'Mismatch'}</span>, x.hoursLeft ? `${x.hoursLeft} h left` : x.pauseEnds, <Status s={st(x.id, x.status)} />] }))} />
    </> : <Table head={['Payout', 'Payee', 'Type', 'Order', 'Amount', 'When', 'Status']} onRow={k => go('payouts', k)} right={[4]}
      rows={list.map(x => ({ key: x.id, cells: [<b>{x.id}</b>, <Who name={x.payee} sub={x.account} />, x.type, x.order, naira(x.amount), x.when, <Status s={s(x)} />] }))} />}
    <Drawer open={!!ch} onClose={() => go('payouts')} title={ch ? `Payout account change · ${ch.who}` : ''} sub={ch ? `${ch.id} · ${ch.at}` : ''} badge={ch && <Status s={st(ch.id, ch.status)} />}
      foot={ch && st(ch.id, ch.status) === 'Review first payout' ? <>
        <Btn variant="danger" onClick={() => confirm({ title: 'Hold the first payout?', danger: true, reason: true, ok: 'Hold payout', body: 'The payee is told why and asked to confirm their identity. Hold only as long as needed.', onOk: () => { setSt(ch.id, 'On hold'); toast('First payout held. The payee is told why.'); } })}>Hold</Btn>
        <Btn icon="check" onClick={() => confirm({ title: 'Approve the first payout to this account?', reason: true, ok: 'Approve', body: 'Only when the name matches and nothing looks wrong. Logged with your name.', onOk: () => { setSt(ch.id, 'Approved'); toast('Approved. It goes in the next payout run.'); } })}>Approve</Btn>
      </> : ch && st(ch.id, ch.status) === 'Frozen by user' ? <Btn variant="secondary" icon="chat" onClick={() => toast('Opens support case SUP-3310')}>Open case SUP-3310</Btn> : undefined}>
      {ch && <>
        {ch.hoursLeft > 0 && <div className="card card-tight stack" style={{ gap: 8 }}>
          <div className="row-between"><b>{ch.hoursLeft} hours of the 48-hour pause left</b><span className="xs muted">until {ch.pauseEnds}</span></div>
          <div className="bar"><span style={{ width: `${((48 - ch.hoursLeft) / 48) * 100}%` }} /></div>
          <span className="xs muted">The payee can still tap “This wasn’t me” to freeze it.</span>
        </div>}
        {ch.review && st(ch.id, ch.status) === 'Review first payout' && <Alert tone="warn" icon="flag" title="First payout needs review">{ch.review}.</Alert>}
        {st(ch.id, ch.status) === 'Frozen by user' && <Alert tone="danger" icon="lock" title="Frozen by the user">The payee said they didn’t make this change. The new account and all payouts are frozen until support confirms their identity.</Alert>}
        {!ch.match && <Alert tone="danger" icon="alert" title="Name doesn’t match">The gateway’s name for the new account doesn’t match the verified name. The change was refused automatically.</Alert>}
        <Kv rows={[['Old account', ch.from], ['New account', ch.to], ['Name check', ch.nameMatch], ['Changed', ch.at], ['Pause ends', ch.pauseEnds]]} />
        <Section title="Audit log">{ch.trail.map(([when, what]) => <div key={when + what} className="row" style={{ gap: 10, flexWrap: 'nowrap', alignItems: 'flex-start' }}><span className="xs muted" style={{ minWidth: 104 }}>{when}</span><span className="small">{what}</span></div>)}</Section>
        <AuditNote>Staff can’t change a payout account for a user. Approvals and holds are logged.</AuditNote>
      </>}
    </Drawer>
    <Drawer open={!!p} onClose={() => go('payouts')} title={p ? `${naira(p.amount)} to ${p.payee}` : ''} sub={p ? `${p.id} · ${p.order}` : ''} badge={p && <Status s={s(p)} />}
      foot={p ? <>
        {s(p) === 'On hold' && <Btn onClick={() => confirm({ title: 'Release this payout?', reason: true, ok: 'Release', body: 'Only release when the dispute or check is closed.', onOk: () => { setSt(p.id, 'Eligible'); toast('Released into the next run'); } })}>Release</Btn>}
        {(s(p) === 'Eligible' || s(p) === '48 h hold') && <Btn variant="danger" onClick={() => confirm({ title: 'Hold this payout?', danger: true, reason: true, ok: 'Hold payout', body: 'Hold only the amount and time needed for a dispute, fraud check or legal review.', onOk: () => { setSt(p.id, 'On hold'); toast('Payout held. The payee is told why.'); } })}>Hold</Btn>}
      </> : undefined}>
      {p && <>
        {p.note && <Alert tone="warn" icon="prohibit">{p.note}</Alert>}
        <Kv rows={[['Order value', naira(p.amount)], ['Gateway fee', 'Paid by the buyer'], ['OgaFarm commission', 'None'], ['Payee receives', naira(p.amount)], ['Account', p.account], ['Currency', 'NGN'], ['When', p.when]]} />
        <Section title="Steps"><Kv rows={[['Paid by buyer', 'Confirmed by the gateway'], ['Handover', s(p) === 'Paid out' || p.status !== 'On hold' ? 'Buyer’s code entered' : 'Buyer’s code entered · then reported'], ['48 h window', s(p) === '48 h hold' ? 'Running' : 'Passed'], ['Settlement', s(p) === 'Paid out' ? 'Paid by the gateway' : 'Waiting']]} /></Section>
        <AuditNote>Holds and releases are logged and limited to the amount in question.</AuditNote>
      </>}
    </Drawer>
  </>;
}

/* ---------- Payments ---------- */
export function Payments() {
  const { id, go, confirm, toast } = useAdmin();
  const [tab, setTab] = useState<'All' | 'Mismatch' | 'Failed'>('All');
  const [st, setSt] = useStatuses();
  const list = PAYMENTS.filter(p => tab === 'All' || st(p.id, p.status) === tab);
  const p = PAYMENTS.find(x => x.id === id);
  return <>
    <PageHead title="Payments" sub="Every payment as the gateway reports it, matched to the order or subscription. A plan or order starts only after the gateway confirms payment." />
    <Alert tone="info" icon="bank" title="Money flow">Marketplace payments go through the gateway’s split feature straight to sellers and transporters. Subscription revenue belongs to Chatpliance Inc. and is accounted for separately.</Alert>
    <Seg items={[['All', PAYMENTS.length], ['Mismatch', PAYMENTS.filter(p => st(p.id, p.status) === 'Mismatch').length], ['Failed', PAYMENTS.filter(p => p.status === 'Failed').length]]} value={tab} onChange={setTab} />
    <Table head={['Payment', 'Reference', 'Who', 'For', 'Amount', 'When', 'Status']} onRow={k => go('payments', k)} right={[4]}
      rows={list.map(x => ({ key: x.id, cells: [<b>{x.id}</b>, x.ref, x.who, x.what, naira(x.amount), x.when, <Status s={st(x.id, x.status)} />] }))} />
    <Drawer open={!!p} onClose={() => go('payments')} title={p ? naira(p.amount) : ''} sub={p ? `${p.id} · ${p.ref}` : ''} badge={p && <Status s={st(p.id, p.status)} />}
      foot={p && st(p.id, p.status) === 'Mismatch' ? <>
        <Btn variant="secondary" onClick={() => toast('Refund of ₦8,225 created for finance approval')}>Refund the difference</Btn>
        <Btn onClick={() => confirm({ title: 'Mark as matched and activate the plan?', reason: true, ok: 'Match and activate', body: 'The customer paid ₦54,000, more than the ₦45,775 due. Activate the plan and refund ₦8,225.', onOk: () => { setSt(p.id, 'Matched'); toast('Plan activated. ₦8,225 refund created.'); } })}>Match and activate</Btn>
      </> : undefined}>
      {p && <>
        {st(p.id, p.status) === 'Mismatch' && <Alert tone="danger" icon="alert" title="Amount doesn’t match">The gateway reports the old 6-month price. The plan stays inactive until this is resolved.</Alert>}
        <Kv rows={[['Who', p.who], ['For', p.what], ['Amount', naira(p.amount)], ['Gateway fee', naira(p.fee)], ['Split', p.split], ['When', p.when]]} />
        <AuditNote>Payment screenshots never count as proof of payment. Only the gateway’s confirmation does.</AuditNote>
      </>}
    </Drawer>
  </>;
}

/* ---------- Subscriptions ---------- */
export function Subscriptions() {
  const { go, toast } = useAdmin();
  const [tab, setTab] = useState<'All' | 'Free trial' | 'Expiring' | 'Grace period' | 'Expired'>('All');
  return <>
    <PageHead title="Subscriptions" sub="Plans for farmers, suppliers and farm owners, in naira. Reminders go 7 days and 1 day before the end. Users can cancel future renewals and keep access to the end date." actions={<Btn variant="secondary" icon="gear" onClick={() => go('settings')}>Edit plans</Btn>} />
    <div className="g3">{PLANS.map(p => ({ ...p, price: PLAN_SETUP.Farmer.plans.find(x => x.name === p.name)!.price })).map(p => <div key={p.name} className="card card-tight stat-card"><span className="l">{p.name} · {p.length}</span><span className="v">{naira(p.price)}</span><span className="xs muted">{p.active} active · farmer price · gateway fee paid by the subscriber</span></div>)}</div>
    <Seg items={[['All'], ['Free trial'], ['Expiring'], ['Grace period'], ['Expired']]} value={tab} onChange={setTab} />
    <Table head={['Subscriber', 'Type', 'Plan', 'Paid until', 'Renewal', 'Status', '']}
      rows={SUBS.filter(s => tab === 'All' || s.status === tab).map(s => ({ key: s.who, cells: [<Who name={s.who} />, s.type, s.plan, s.until, s.renew, <Status s={s.status} />,
        s.status === 'Grace period' ? <Btn size="sm" variant="soft" onClick={() => toast('Renewal retry scheduled within the user’s authorisation')}>Retry</Btn> : s.status === 'Expiring' ? <Btn size="sm" variant="soft" onClick={() => toast('Reminder sent again')}>Remind</Btn> : null] }))} />
    <Section title="Renewal rules"><Kv rows={[['Free trial', 'Set per account type. First payment is taken automatically when it ends, unless cancelled'], ['Price change', 'At least 30 days’ notice. Applies from the next renewal, never to a period already paid'], ['Reminders', '7 days and 1 day before the end date or first payment'], ['Failed renewal', '7-day grace period, then listings are hidden'], ['Cancel renewal', 'Any time in the app; access stays to the end date'], ['Refund on cancel', 'None for time already paid, except wrong, duplicate or unauthorised charges']]} /></Section>
  </>;
}
