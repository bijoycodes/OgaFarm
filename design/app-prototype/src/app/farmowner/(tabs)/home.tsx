/* Farm owner · Hiring tab: job posts, applicants, private matches. Needs a plan and a verified farm (BR-JOB-02).
   States: default, new, empty. */
import { MyJobs } from '@/components/hiring';
export default function Home() { return <MyJobs base="/farmowner" tab />; }
