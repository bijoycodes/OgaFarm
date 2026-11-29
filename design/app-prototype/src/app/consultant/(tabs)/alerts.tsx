/* Consultant · Notifications: messages from farmers, verification, reviews. States: default, empty. */
import { NotesTab } from '@/components/v5';
import { CONSULTANT_NOTES } from '@/data/v5';
export default function Alerts() { return <NotesTab role="consultant" notes={CONSULTANT_NOTES} emptyText="Messages from farmers and review updates will appear here." />; }
