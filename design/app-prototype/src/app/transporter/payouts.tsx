/* Transporter · Payouts: status per order (paid → delivered → 48 h hold → eligible → paid out), net after fees, disputes on hold, settlement terms. */
import { Payouts } from '@/components/policy';
export default function Screen() { return <Payouts who="transporter" />; }
