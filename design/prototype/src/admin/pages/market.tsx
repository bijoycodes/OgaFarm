/* Marketplace: listings and safety reports, reviews, orders, deliveries and buyer codes, groups and rescue. */
import { useState } from 'react';
import { Icon } from '@shared/ui/Icon';
import { GROUPS, ORDERS, RESCUE, REPORTS, REVIEWS, STALE } from '../data';
import { useAdmin } from '../state';
import { Alert, AuditNote, Badge, Btn, Drawer, Field, Kv, naira, PageHead, Search, Section, Seg, Status, Table, Who } from '../ui';
import { useStatuses } from './people';

/* ---------- Listings and reports ---------- */
export function Listings() {
  const { id, go, confirm, toast, role } = useAdmin();
  const [tab, setTab] = useState<'Open' | 'Closed' | 'Stale stock'>('Open');
  const [st, setSt] = useStatuses();
  const s = (r: typeof REPORTS[number]) => st(r.id, r.status);
  const open = (x: string) => ['Reported', 'Hidden', 'Under review'].includes(x);
  const r = REPORTS.find(x => x.id === id);
  const canAct = role !== 'support';
  return <>
    <PageHead title="Listings and reports" sub="Reports from the “Report this product” button. A listing with 3 reports is hidden until it is reviewed. Prohibited items are removed." />
    <Seg items={[['Open', REPORTS.filter(r => open(s(r))).length], ['Closed', REPORTS.filter(r => !open(s(r))).length], ['Stale stock', STALE.length]]} value={tab} onChange={setTab} />
    {tab === 'Stale stock'
      ? <Table head={['Listing', 'Seller', 'Stock last confirmed', '']} rows={STALE.map(x => ({ key: x.listing, cells: [x.listing, x.seller, x.last, <Btn size="sm" variant="soft" onClick={() => toast(`Reminder sent to ${x.seller}`)}>Remind seller</Btn>] }))} />
      : <Table head={['Report', 'Listing', 'Seller', 'Reason', 'Reports', 'When', 'Status']} onRow={k => go('listings', k)} right={[4]}
        rows={REPORTS.filter(x => (tab === 'Open') === open(s(x))).map(x => ({ key: x.id, cells: [x.id, <b>{x.listing}</b>, x.seller, x.reason, String(x.reports), x.when, <Status s={s(x)} />] }))} />}
    <Drawer open={!!r} onClose={() => go('listings')} title={r?.listing ?? ''} sub={r ? `${r.id} · ${r.seller}` : ''} badge={r && <Status s={s(r)} />}
      foot={r && open(s(r)) ? (canAct ? <>
        <Btn variant="secondary" onClick={() => confirm({ title: 'Keep the listing live?', reason: true, ok: 'Keep listing', body: 'The reporters are told the report was reviewed.', onOk: () => { setSt(r.id, 'Kept'); toast('Listing kept. Reporters told.'); } })}>Keep listing</Btn>
        <Btn variant="secondary" onClick={() => { setSt(r.id, 'Hidden'); toast('Hidden while the seller is asked for details'); }}>Hide and ask seller</Btn>
        <Btn variant="danger" icon="trash" onClick={() => confirm({ title: 'Remove this listing?', danger: true, reason: true, ok: 'Remove listing', body: 'The seller sees the reason and can appeal. For unsafe or recalled products, buyers of this item can be told.', onOk: () => { setSt(r.id, 'Removed'); toast('Listing removed. Seller told and can appeal.'); } })}>Remove</Btn>
      </> : <Btn variant="secondary" onClick={() => toast('Passed to moderation with your note')}>Pass to moderation</Btn>) : undefined}>
      {r && <>
        {r.reason === 'Counterfeit or unregistered' && <Alert tone="danger" icon="seal" title="No NAFDAC number on the label">Regulated products must show a registration number before listing (Product safety §2).</Alert>}
        <Section title="What reporters said"><p className="small">{r.detail}</p><Kv rows={[['Reason', r.reason], ['Reports', String(r.reports)], ['Latest', r.when], ['NAFDAC / registration', r.nafdac ?? 'Not needed']]} /></Section>
        <Section title="Listing details"><Kv rows={[['Condition', 'Fresh, mixed sizes'], ['Storage', 'Cool, dry place'], ['Known defects', 'None declared'], ['Expiry', r.nafdac ? 'Aug 2027' : '—'], ['Prohibited-items declaration', 'Ticked on 12 Nov']]} /></Section>
        <Section title="Seller history"><Kv rows={[['Reports in 90 days', r.seller === 'Bayo Agrochem' ? '7' : '1'], ['Listings removed', r.seller === 'Bayo Agrochem' ? '2' : '0'], ['Rating', r.seller === 'Bayo Agrochem' ? '2.9' : '4.8']]} /><Btn variant="ghost" size="sm" onClick={() => go('users', r.seller === 'Bayo Agrochem' ? 'U-1008' : 'U-1001')}>Open seller account</Btn></Section>
        {role === 'support' && <Alert tone="info" icon="eye">Support can read reports and pass them on. Moderators decide.</Alert>}
        <AuditNote>Decisions here are logged and sent to the seller with the reason.</AuditNote>
      </>}
    </Drawer>
  </>;
}

/* ---------- Reviews ---------- */
const REVIEW_REASONS = ['Abusive or threatening', 'False or misleading claim', 'Private information', 'Discriminatory', 'No real order'];
export function Reviews() {
  const { id, go, toast } = useAdmin();
  const [st, setSt] = useStatuses();
  const [reason, setReason] = useState('');
  const [shown, setShown] = useState<Record<string, string>>({});
  const r = REVIEWS.find(x => x.id === id);
  const open = (k: string | null) => { setReason(''); go('reviews', k); };
  const act = (kind: 'Hidden' | 'Redacted') => {
    if (!r) return;
    setSt(r.id, kind);
    if (kind === 'Redacted' && r.redact) setShown(v => ({ ...v, [r.id]: r.text.replace(r.redact!, '[removed by OgaFarm: ' + reason.toLowerCase() + ']') }));
    toast(`Review ${kind.toLowerCase()} · reason “${reason}” · the author is told and it is logged`);
  };
  return <>
    <PageHead title="Reviews" sub="Sellers can ask us to check a review. Staff can only hide a review or redact part of it, never edit or delete it. A reason is always required." />
    <Alert tone="info" icon="scales" title="Honest negative reviews stay">A low rating or a fair complaint about a real order is not a reason to hide anything. Only abusive, false, private, discriminatory content, or a review with no real order, is acted on.</Alert>
    <Table head={['Review', 'From', 'About', 'Stars', 'When', 'Status']} onRow={k => open(k)}
      rows={REVIEWS.map(x => ({ key: x.id, cells: [x.id, x.who, x.about, '★'.repeat(x.stars), x.when, <Status s={st(x.id, x.status)} />] }))} />
    <Drawer open={!!r} onClose={() => open(null)} title={`${r?.stars ?? ''}★ from ${r?.who ?? ''}`} sub={r ? `${r.id} · about ${r.about}` : ''} badge={r && <Status s={st(r.id, r.status)} />}
      foot={r && st(r.id, r.status) === 'Under review' ? <>
        <Btn variant="secondary" onClick={() => { setSt(r.id, 'Published'); toast('Review kept. Both sides told.'); }}>Keep as it is</Btn>
        {r.redact && <Btn variant="secondary" icon="edit" disabled={!reason} onClick={() => act('Redacted')}>Redact part</Btn>}
        <Btn variant="danger" icon="eyeOff" disabled={!reason} onClick={() => act('Hidden')}>Hide review</Btn>
      </> : undefined}>
      {r && <>
        <Section title="Review"><p className="small">“{shown[r.id] ?? r.text}”</p><Kv rows={[['Linked order', r.order], ['Posted', r.when]]} /></Section>
        {r.redact && st(r.id, r.status) === 'Under review' && <Section title="Part to redact"><p className="small" style={{ background: 'var(--danger-bg)', color: 'var(--danger)', padding: '8px 10px', borderRadius: 6 }}>“{r.redact}”</p><p className="xs muted">The rest of the review stays visible, word for word.</p></Section>}
        {r.appeal && <Section title="Seller’s request"><p className="small">{r.appeal}</p></Section>}
        {r.order === 'None found' && <Alert tone="warn" icon="alert">No order between this buyer and seller. Reviews without an order break the review rules.</Alert>}
        {st(r.id, r.status) === 'Under review' && <Field label="Reason (required, sent to the author and logged)"><select className="select" value={reason} onChange={e => setReason(e.target.value)}><option value="">Choose a reason</option>{REVIEW_REASONS.map(x => <option key={x}>{x}</option>)}</select></Field>}
        <AuditNote>Staff can’t edit or delete reviews. Hide and redact are logged with your name, the reason and the time.</AuditNote>
      </>}
    </Drawer>
  </>;
}

/* ---------- Orders ---------- */
export function Orders() {
  const { id, go, toast } = useAdmin();
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'All' | 'Active' | 'Delivery' | 'Problems'>('All');
  const list = ORDERS.filter(o => (o.id + o.buyer + o.seller + o.item).toLowerCase().includes(q.toLowerCase()) && (tab === 'All' || (tab === 'Active' ? !['Collected', 'Delivered', 'Cancelled'].includes(o.status) : tab === 'Delivery' ? o.how === 'Delivery' : o.status === 'Code help' || o.id === 'OGF-10452' || o.id === 'OGF-10288')));
  const o = ORDERS.find(x => x.id === id);
  return <>
    <PageHead title="Orders" sub="Every order is paid 100% up front through the gateway. The seller prepares only after payment is confirmed." />
    <div className="toolbar"><Search placeholder="Order, buyer, seller or item" value={q} onChange={setQ} /><Seg items={[['All'], ['Active'], ['Delivery'], ['Problems']]} value={tab} onChange={setTab} /></div>
    <Table head={['Order', 'Item', 'Buyer', 'Seller', 'How', 'Total paid', 'Status']} onRow={k => go('orders', k)} right={[5]}
      rows={list.map(x => ({ key: x.id, cells: [<b>{x.id}</b>, x.item, x.buyer, x.seller, x.how, naira(x.total + x.delivery + x.fee), <Status s={x.status} />] }))} />
    <Drawer open={!!o} onClose={() => go('orders')} title={o?.id ?? ''} sub={o ? `${o.item} · ${o.when}` : ''} badge={o && <Status s={o.status} />}
      foot={o ? <>
        <Btn variant="secondary" icon="chat" onClick={() => toast('Opens the order conversation (read only)')}>Messages</Btn>
        <Btn variant="secondary" icon="scales" onClick={() => go('disputes', o.id === 'OGF-10452' ? 'DSP-2031' : o.id === 'OGF-10288' ? 'DSP-2024' : o.id === 'OGF-10448' ? 'DSP-2029' : null)}>Disputes</Btn>
        {o.status === 'Code help' && <Btn icon="truck" onClick={() => go('deliveries', o.id)}>Help with the code</Btn>}
      </> : undefined}>
      {o && <>
        <Section title="Payment">
          <Kv rows={[['Product', naira(o.total)], ['Delivery', o.delivery ? naira(o.delivery) : o.how === 'Pickup' ? 'Pickup · free' : 'Free delivery from the farm'], ['Gateway fee (paid by buyer)', naira(o.fee)], ['Total paid', naira(o.total + o.delivery + o.fee)], ['Split', `${o.seller} ${naira(o.total)}${o.transporter ? ` · ${o.transporter} ${naira(o.delivery)}` : ''}`], ['OgaFarm commission', 'None']]} />
        </Section>
        <Section title="People"><Kv rows={[['Buyer', o.buyer], ['Seller', o.seller], ['Transporter', o.transporter ?? '—'], ['How', o.how]]} /></Section>
        <Section title="Handover code">
          <Kv rows={[['Code status', o.status === 'Collected' || o.status === 'Delivered' ? 'Entered, handover confirmed' : o.status === 'Code help' ? `${o.codeTries} wrong tries` : 'Not used yet'], ['Payout', o.status === 'Collected' || o.status === 'Delivered' ? 'Eligible 48 h after the code, if no problem' : 'Waits for the code']]} />
          <p className="xs muted">Staff never see the buyer’s code. Support can only resend it to the buyer.</p>
        </Section>
      </>}
    </Drawer>
  </>;
}

/* ---------- Deliveries and buyer codes ---------- */
export function Deliveries() {
  const { id, go, confirm, toast } = useAdmin();
  const [st, setSt] = useStatuses();
  const dl = ORDERS.filter(o => o.how === 'Delivery' || o.status === 'Ready for pickup');
  const help = [{ id: 'OGF-10448', who: 'Agbor Cold Van at FreshMart Foods, Asaba', what: '3 wrong codes. Buyer’s store manager says the owner has the app.', since: '12 min' }, { id: 'OGF-10402', who: 'GreenGrow counter, Agbor', what: 'Buyer’s son came to collect without the code.', since: '25 min' }];
  const o = help.find(x => x.id === id);
  return <>
    <PageHead title="Deliveries and codes" sub="Nobody can complete a handover without the buyer’s code. When the buyer can’t give it, support helps here. The delivery stays incomplete until the code is entered." />
    <Section title="Needs help now">
      <div className="list">{help.map(h => (
        <button key={h.id} type="button" className="list-row" onClick={() => go('deliveries', h.id)}>
          <span className="avatar" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}><Icon name="lock" /></span>
          <div className="grow"><div className="t">{h.id} · {h.who}</div><div className="xs muted">{h.what}</div></div>
          <div style={{ textAlign: 'right' }}><Status s={st(h.id, 'Code help')} /><div className="xs muted">Waiting {h.since}</div></div>
        </button>
      ))}</div>
    </Section>
    <Section title="Active deliveries">
      <Table head={['Order', 'Route', 'Transporter', 'Status', 'Delivery fee']} right={[4]} onRow={k => go('orders', k)}
        rows={dl.map(x => ({ key: x.id, cells: [x.id, `${x.seller} → ${x.buyer}`, x.transporter ?? (x.how === 'Pickup' ? 'Pickup' : 'Supplier’s van'), <Status s={st(x.id, x.status)} />, x.delivery ? naira(x.delivery) : '—'] }))} />
    </Section>
    <Drawer open={!!o} onClose={() => go('deliveries')} title={o ? `Code help · ${o.id}` : ''} sub={o?.who} badge={o && <Status s={st(o.id, 'Code help')} />}
      foot={o ? <>
        <Btn variant="secondary" icon="phone" onClick={() => toast('Code resent to the buyer’s email and app')}>Resend code to buyer</Btn>
        <Btn variant="secondary" icon="phone" onClick={() => toast('Calling the buyer on +234 812 400 7781')}>Call buyer</Btn>
        <Btn variant="danger" onClick={() => confirm({ title: 'Send the goods back?', danger: true, reason: true, ok: 'Return to seller', body: 'The delivery is not completed. The buyer is told and a case is opened for refund or redelivery.', onOk: () => { setSt(o.id, 'Cancelled'); toast('Return started. Case opened.'); } })}>Return to seller</Btn>
      </> : undefined}>
      {o && <>
        <Alert tone="warn" icon="lock" title="Don’t confirm the delivery for the buyer">Only the buyer’s code completes it. This protects buyers from drivers leaving without handing over the goods.</Alert>
        <Section title="Steps"><ol className="small" style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}><li>Resend the code to the buyer’s email and app.</li><li>Call the buyer. Ask them to open the order in the app.</li><li>If someone collects for them, the buyer must pass on the code.</li><li>If the buyer can’t be reached in 30 minutes, return the goods to the seller.</li></ol></Section>
        <Kv rows={[['Wrong tries', o.id === 'OGF-10448' ? '3 (locked for 10 min)' : '0'], ['Driver location', o.id === 'OGF-10448' ? 'At drop-off, 14 Okpanam Road' : 'Supplier counter'], ['Payout', 'Not eligible until the code is entered']]} />
        <AuditNote>Each resend and call is logged.</AuditNote>
      </>}
    </Drawer>
  </>;
}

/* ---------- Groups and rescue ---------- */
export function Groups() {
  const { go, confirm, toast } = useAdmin();
  const [tab, setTab] = useState<'Groups' | 'Rescue deals'>('Groups');
  const [st, setSt] = useStatuses();
  return <>
    <PageHead title="Groups and rescue" sub="Group orders refund every member in full if they miss the target. Rescue produce is paid up front because it is perishable." />
    <Seg items={[['Groups', GROUPS.length], ['Rescue deals', RESCUE.length]]} value={tab} onChange={setTab} />
    {tab === 'Groups' ? <Table head={['Group', 'Farm', 'Organiser', 'Paid shares', 'Deadline', 'Status', '']}
      rows={GROUPS.map(g => ({ key: g.id, cells: [<div><b>{g.id}</b><div className="xs muted">{g.title}</div></div>, g.farm, g.organiser, <div style={{ minWidth: 120 }}><div className="xs num">{g.paid} of {g.target}</div><div className="bar"><span style={{ width: `${(g.paid / g.target) * 100}%` }} /></div></div>, g.deadline, <Status s={st(g.id, g.status)} />,
        st(g.id, g.status) === 'Filling' ? <Btn size="sm" variant="danger" onClick={() => confirm({ title: `Cancel ${g.id} and refund everyone?`, danger: true, reason: true, ok: 'Cancel and refund', body: 'Every member who paid gets a full refund to the way they paid.', onOk: () => { setSt(g.id, 'Cancelled'); toast('Group cancelled. Full refunds started.'); } })}>Cancel</Btn> : null] }))} />
      : <Table head={['Deal', 'Item', 'Farm', 'Price', 'Sell by', 'Status', '']}
        rows={RESCUE.map(r => ({ key: r.id, cells: [r.id, r.item, r.farm, r.price, r.sellBy, <Status s={st(r.id, r.status)} />,
          st(r.id, r.status) === 'Flagged' ? <Btn size="sm" variant="danger" onClick={() => confirm({ title: 'Take down this rescue deal?', danger: true, reason: true, ok: 'Take down', body: 'Report: “soft” tomatoes were mouldy. Unsafe food can’t be sold as rescue produce.', onOk: () => { setSt(r.id, 'Removed'); toast('Deal taken down. Buyers refunded in full.'); } })}>Review</Btn> : null] }))} />}
    <Alert tone="info" icon="info">Group shares and rescue produce are paid through the gateway like any order. Each member collects with their own pickup code.</Alert>
    <Badge tone="neutral" icon="users">{GROUPS.reduce((n, g) => n + g.paid, 0)} paid shares in open groups</Badge>
    <Btn variant="ghost" size="sm" onClick={() => go('refunds')}>See group refunds</Btn>
  </>;
}
