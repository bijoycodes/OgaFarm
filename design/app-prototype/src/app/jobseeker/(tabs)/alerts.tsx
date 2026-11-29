/* Job seeker · Notifications: contact requests, matching jobs, application updates. States: default, empty. */
import { NotesTab } from '@/components/v5';
import { WORKER_NOTES } from '@/data/v5';
export default function Alerts() { return <NotesTab role="jobseeker" notes={WORKER_NOTES} emptyText="New matching jobs and replies from employers will appear here." />; }
