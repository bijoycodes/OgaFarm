/* Farmer · Send a quote to a buyer's request (F09 R4): stock status, quantity, price, earliest date, conditions,
   and a confirmation that stock was checked. Same form suppliers use. States: default, sent. */
import { QuoteReply, type ReplyReq } from '@/components/supplier';
import { useNav, useScreenState } from '@/proto/Proto';

const REQ: ReplyReq = {
  id: 'RFQ-3127', kind: 'Buying request', item: 'Ugu (pumpkin leaves)', qty: 80, unit: 'bunches', per: 'bunch', price: 600,
  who: 'Hotel · Agbor', whoSub: 'Verified business buyer', hidden: true, urgent: true,
  rows: [['Wanted', '80 bunches, fresh, tied'], ['How often', 'Twice a week'], ['Deliver to', 'Agbor · 41 km from your farm'], ['Speed', 'Same day'], ['Quotes close', 'Tomorrow, 10 am']],
  note: 'Leaves must be fresh and clean. Delivery before 8 am.'
};

export default function DemandRespond() {
  const [state, setState] = useScreenState('/farmer/demand-respond', 'Send a quote', ['default', 'sent']);
  const nav = useNav();
  return <QuoteReply req={REQ} sent={state === 'sent'} onSend={() => setState('sent')} onDone={() => nav.replace('/farmer/demand', 'default')} doneLabel="Back to buyer demand" />;
}
