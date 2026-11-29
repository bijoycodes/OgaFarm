/* Supplier · Reply with a quote: to an enquiry about a catalogue item, or to a matching buying request.
   Confirms quantity, final price, stock (confirmed, partial, expected later, unavailable), delivery terms and quality notes (F06 R4, F09 R4).
   States: enquiry, request, sent. */
import { QuoteReply, type ReplyReq } from '@/components/supplier';
import { useNav, useProto, useScreenState } from '@/proto/Proto';

const ENQUIRY: ReplyReq = {
  id: 'ENQ-2207', kind: 'Enquiry', item: 'NPK 15-15-15 fertiliser', qty: 20, unit: 'bags', per: 'bag', price: 38500, cat: 'Fertiliser',
  who: 'Emeka Okafor', whoSub: 'Farmer · Okafor Family Farm, Issele-Uku', hidden: false,
  rows: [['Wanted', '20 × 50 kg bags'], ['Deliver to', 'Issele-Uku, Delta'], ['Needed by', 'Fri 5 Dec'], ['Asked', '25 min ago']],
  note: 'For my maize plot. Can you deliver to the farm?'
};
const REQUEST: ReplyReq = {
  id: 'RFQ-3133', kind: 'Buying request', item: 'Broiler starter feed', qty: 80, unit: 'bags', per: 'bag', price: 16500, cat: 'Feed and livestock supplies',
  who: 'Poultry farm · Agbor', whoSub: 'Verified business buyer', hidden: true, urgent: true,
  rows: [['Wanted', '80 × 25 kg bags'], ['How often', 'Weekly, for 3 months'], ['Deliver to', 'Agbor · 6 km from you'], ['Speed', 'Within 72 hours'], ['Quotes close', 'Tomorrow, 6 pm']]
};

export default function Respond() {
  const [state, setState] = useScreenState('/supplier/respond', 'Reply with a quote', ['enquiry', 'request', 'sent']);
  const nav = useNav();
  const { states, setScreenState } = useProto();
  // remembers which kind was answered, so the "sent" state shows the right summary
  const kind = states['supplier:respond-kind'] ?? 'enquiry';
  const req = (state === 'sent' ? kind : state) === 'request' ? REQUEST : ENQUIRY;
  return (
    <QuoteReply key={req.id} req={req} sent={state === 'sent'}
      onSend={() => { setScreenState('supplier:respond-kind', state === 'request' ? 'request' : 'enquiry'); setState('sent'); }}
      onDone={() => nav.replace('/supplier/quotes')} doneLabel="Back to quotes" />
  );
}
