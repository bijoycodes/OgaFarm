/* Farm owner · Notifications: applicants, private matches, plan. States: default, empty. */
import { NotesTab } from '@/components/v5';
import { OWNER_NOTES } from '@/data/v5';
export default function Alerts() { return <NotesTab role="farmowner" notes={OWNER_NOTES} emptyText="New applicants and worker matches will appear here." />; }
