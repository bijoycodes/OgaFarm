/* Overview: what needs attention today, by role. */
import { Icon } from '@shared/ui/Icon';
import { DISPUTES, ORDERS, PAYMENTS, REPORTS, VERIFY } from '../data';
import { canOpen } from '../nav';
import { useAdmin } from '../state';
import { Alert, Bars, Btn, naira, PageHead, Section, Stat, Status } from '../ui';

export function Overview() {
  const { staff, role, go } = useAdmin();
  const can = (p: string) => canOpen(role, p);
  const hour = new Date().getHours();
  return <>
    <PageHead title={`${hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}, ${staff.name.split(' ')[0]}`} sub={`${staff.title} · here is what needs attention today.`} />
    <div className="g4">
      {can('verification') && <Stat icon="shield" tone="gold" label="Waiting for verification" value="5" sub="Oldest waiting 4 days" onClick={() => go('verification')} />}
      {can('listings') && <Stat icon="flag" tone="red" label="Open safety reports" value="4" sub="1 unsafe food, 1 counterfeit" onClick={() => go('listings')} />}
      {can('disputes') && <Stat icon="scales" tone="gold" label="Open disputes" value="3" sub={`${naira(38200)} held`} onClick={() => go('disputes')} />}
      {can('deliveries') && <Stat icon="truck" tone="red" label="Delivery code help" value="2" sub="Driver waiting at drop-off" onClick={() => go('deliveries')} />}
      {can('refunds') && <Stat icon="undo" label="Refunds to approve" value="2" sub={`${naira(4325)} in total`} onClick={() => go('refunds')} />}
      {can('payouts') && <Stat icon="wallet" label="Payouts in today’s run" value={naira(441000)} sub="2 eligible · 3 on hold" onClick={() => go('payouts')} />}
      {can('payments') && <Stat icon="card" tone="red" label="Payment mismatches" value="1" sub="Subscription not activated" onClick={() => go('payments')} />}
      {can('privacy') && <Stat icon="fingerprint" label="Privacy requests" value="4" sub="1 reply due in 5 days" onClick={() => go('privacy')} />}
      {can('reviews') && <Stat icon="star" label="Reviews to check" value="2" sub="Both asked by the seller" onClick={() => go('reviews')} />}
      {can('directory') && <Stat icon="briefcase" tone="red" label="Flagged job post" value="1" sub="Asks applicants for a fee" onClick={() => go('directory')} />}
      {role === 'super' && <Stat icon="users" label="Active paid sellers" value="171" sub="148 farmers · 23 suppliers" onClick={() => go('users')} />}
      {(role === 'super' || role === 'finance') && <Stat icon="receipt" label="Orders today" value="36" sub={`${naira(1184400)} paid through the gateway`} onClick={() => go('orders')} />}
    </div>

    <div className="split">
      <div className="stack-lg">
        {can('verification') && <Section title="Verification queue" action={<Btn variant="ghost" size="sm" onClick={() => go('verification')}>Open queue</Btn>}>
          <div className="list">{VERIFY.filter(v => v.status !== 'Approved').slice(0, 4).map(v => (
            <button key={v.id} type="button" className="list-row" onClick={() => go('verification', v.id)}>
              <div className="grow"><div className="t">{v.who}</div><div className="xs muted">{v.kind} · {v.place}</div></div>
              <div style={{ textAlign: 'right' }}><Status s={v.status} /><div className="xs muted">Waiting {v.waited}</div></div>
            </button>
          ))}</div>
        </Section>}
        {can('listings') && <Section title="Newest safety reports" action={<Btn variant="ghost" size="sm" onClick={() => go('listings')}>All reports</Btn>}>
          <div className="list">{REPORTS.filter(r => ['Reported', 'Hidden', 'Under review'].includes(r.status)).slice(0, 3).map(r => (
            <button key={r.id} type="button" className="list-row" onClick={() => go('listings', r.id)}>
              <div className="grow"><div className="t">{r.listing}</div><div className="xs muted">{r.seller} · {r.reason}</div></div><Status s={r.status} />
            </button>
          ))}</div>
        </Section>}
        {can('disputes') && <Section title="Disputes" action={<Btn variant="ghost" size="sm" onClick={() => go('disputes')}>All disputes</Btn>}>
          <div className="list">{DISPUTES.filter(d => d.status !== 'Resolved').map(d => (
            <button key={d.id} type="button" className="list-row" onClick={() => go('disputes', d.id)}>
              <div className="grow"><div className="t">{d.id} · {d.issue}</div><div className="xs muted">{d.buyer} vs {d.against}</div></div><div style={{ textAlign: 'right' }}><Status s={d.status} /><div className="xs muted num">{naira(d.hold)} held</div></div>
            </button>
          ))}</div>
        </Section>}
        {(role === 'super' || role === 'finance') && <Section title="Paid through the gateway, last 7 days">
          <Bars data={[['Wed', 612], ['Thu', 840], ['Fri', 1190], ['Sat', 1420], ['Sun', 380], ['Mon', 905], ['Tue', 1184]]} gold={[6]} />
          <p className="xs muted">Thousands of naira. OgaFarm never holds this money: the gateway splits it to sellers and transporters. Subscriptions are counted separately.</p>
        </Section>}
      </div>
      <div className="stack-lg">
        <Section title="Alerts">
          {can('payments') && <Alert tone="danger" icon="card" title="Payment mismatch">OGF-SUB-88190: the gateway says ₦54,000 (old price). The plan is ₦45,000 + ₦775 fee. Plan not activated.</Alert>}
          {can('deliveries') && <Alert tone="danger" icon="truck" title="Driver can’t get the code">OGF-10448 · Agbor Cold Van at FreshMart, 3 wrong codes. The delivery stays incomplete.</Alert>}
          {can('listings') && <Alert tone="warn" icon="flag" title="Product hidden automatically">Weed killer, 1 litre (Bayo Agrochem) passed 3 reports and was hidden until reviewed.</Alert>}
          <Alert tone="info" icon="clock" title="3 listings with stale stock">Not confirmed for more than 7 days. Sellers were reminded.</Alert>
        </Section>
        {(role === 'super' || role === 'support' || role === 'finance') && <Section title="Live orders">
          <div className="list">{ORDERS.slice(0, 4).map(o => (
            <button key={o.id} type="button" className="list-row" onClick={() => go('orders', o.id)}>
              <div className="grow"><div className="t">{o.id}</div><div className="xs muted">{o.item}</div></div><Status s={o.status} />
            </button>
          ))}</div>
        </Section>}
        {can('payments') && <Section title="Gateway">
          <div className="row" style={{ gap: 8 }}><Icon name="check" /><span className="small"><b>Connected</b> · marketplace split on</span></div>
          <p className="xs muted">Last payment {PAYMENTS[0].when.toLowerCase()} · provider to be confirmed (Paystack or Flutterwave).</p>
        </Section>}
      </div>
    </div>
  </>;
}
