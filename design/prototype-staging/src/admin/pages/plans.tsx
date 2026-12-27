/* Settings › Plans and fees: per account type, admin decides if a plan is needed, which plans are sold, their prices
   and the free trial. Saving never changes a period already paid; new prices start at the next renewal after notice. */
import { useState } from 'react';
import { PLAN_SETUP, type PlanSetup } from '../data';
import { useAdmin } from '../state';
import { Alert, AuditNote, Btn, Check, Field, naira, Section, Seg } from '../ui';

const TYPES = Object.keys(PLAN_SETUP);
const copy = (s: PlanSetup): PlanSetup => JSON.parse(JSON.stringify(s));

/** Switch whose value lives in the form (so it follows the account type picked). */
function Switch({ label, sub, on, onChange }: { label: string; sub: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={`switch-card ${on ? 'is-on' : ''}`} onClick={() => onChange(!on)}>
      <span className="sw-dot" aria-hidden="true" />
      <span className="sw-text"><b>{label}</b><span className="xs muted">{sub}</span></span>
      <span className="sw-track" aria-hidden="true"><span className="sw-thumb" /></span>
    </button>
  );
}

export function PlanSettings() {
  const { confirm, toast } = useAdmin();
  const [type, setType] = useState(TYPES[0]);
  const [f, setF] = useState(() => copy(PLAN_SETUP[TYPES[0]]));
  const [from, setFrom] = useState('2027-02-01');
  const saved = PLAN_SETUP[type];
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);
  const pick = (t: string) => { setType(t); setF(copy(PLAN_SETUP[t])); };
  const plan = (name: string, v: Partial<PlanSetup['plans'][number]>) => setF({ ...f, plans: f.plans.map(p => p.name === name ? { ...p, ...v } : p) });
  const sold = f.plans.filter(p => p.on);
  const trialPlans = sold.filter(p => f.trialOn.includes(p.name));
  const problem = !f.paid ? '' : !sold.length ? 'Turn on at least one plan.' : sold.some(p => !p.price) ? 'Enter a price for every plan that is on.' : f.trial && (!f.days || !trialPlans.length) ? 'Choose the trial length and at least one plan for it.' : '';
  const changes = f.plans.flatMap(p => { const o = saved.plans.find(x => x.name === p.name)!; return o.price !== p.price ? [`${p.name} ${naira(o.price)} → ${naira(p.price)}`] : []; });

  const save = () => confirm({
    title: `Save plans for ${type.toLowerCase()}s?`, ok: 'Save and notify users',
    body: `${changes.length ? `${changes.join(', ')}. ` : ''}New subscribers see the change from ${new Date(`${from}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}. Current subscribers get at least 30 days’ notice by app and email, and pay the new price from their next renewal. Periods already paid do not change.`,
    onOk: () => { PLAN_SETUP[type] = copy(f); setF(copy(f)); toast(`Plans for ${type.toLowerCase()}s saved. Notices scheduled.`); }
  });

  return <>
    <Section title="Plans and prices by account type">
      <p className="small muted">Each account type has its own prices. Changes show in the app without a new app release.</p>
      <div><Seg items={TYPES.map(t => [t] as [string])} value={type} onChange={pick} /></div>
      <Switch label={`${type}s need a paid plan`} sub={f.paid ? 'They choose a plan before their page goes live.' : 'Free. Turning this on needs at least 30 days’ notice.'} on={f.paid} onChange={paid => setF({ ...f, paid })} />
      {f.paid && <div className="g3">{f.plans.map(p => (
        <div key={p.name} className="card card-tight stack">
          <Check label={`${p.name} · ${p.length}`} on={p.on} onChange={on => plan(p.name, { on })} />
          <Field label="Price (NGN)" hint={p.on ? p.length === '1 month' ? 'Charged every month' : `About ${naira(Math.round(p.price / parseInt(p.length, 10)))} a month` : 'Not sold to new users'}>
            <div className="input-group"><span>₦</span><input className="input num" inputMode="numeric" disabled={!p.on} value={p.price ? p.price.toLocaleString('en-NG') : ''} onChange={e => plan(p.name, { price: Number(e.target.value.replace(/\D/g, '')) })} /></div>
          </Field>
        </div>))}</div>}
    </Section>
    <div className="g2">
      {f.paid && <Section title={`Free trial for ${type.toLowerCase()}s`}>
        <Switch label="Offer a free trial" sub="Once per account. A card is added at the start." on={f.trial} onChange={trial => setF({ ...f, trial })} />
        {f.trial && <>
          <Field label="Free days" hint="1 to 365. Trials already started keep their end date."><input className="input num" type="number" min={1} max={365} value={f.days || ''} onChange={e => setF({ ...f, days: Math.min(365, Math.max(0, Math.floor(Number(e.target.value)))) })} /></Field>
          <div className="stack"><b className="small">Plans with the trial</b>
            {sold.map(p => <Check key={p.name} label={p.name} on={f.trialOn.includes(p.name)} onChange={on => setF({ ...f, trialOn: on ? [...f.trialOn, p.name] : f.trialOn.filter(n => n !== p.name) })} />)}</div>
          <p className="xs muted">The first payment is taken automatically when the trial ends. Users are reminded 7 days and 1 day before, and pay nothing if they cancel.</p>
        </>}
      </Section>}
      <Section title="When changes start">
        <Field label="New prices start on" hint="For new subscribers. Current subscribers change at their next renewal, after at least 30 days’ notice."><input className="input" type="date" value={from} onChange={e => setFrom(e.target.value)} /></Field>
        <Alert tone="info" icon="calendar" title="Introductory prices">Planned for the first 18 months after commercial launch. You are reminded to review them before that ends. Nothing changes by itself.</Alert>
        {problem && <Alert tone="danger" icon="alert">{problem}</Alert>}
        <div className="row"><Btn disabled={!dirty || !!problem || !from} onClick={save}>Save plans</Btn>{dirty && <Btn variant="ghost" onClick={() => setF(copy(saved))}>Undo changes</Btn>}</div>
        <AuditNote>Every change is saved in the audit log with the old and new price.</AuditNote>
      </Section>
    </div>
  </>;
}
