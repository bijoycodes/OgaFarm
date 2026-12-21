# OgaFarm — Deployment, Migrations, Backups and Recovery

Planned procedure for Phase 2 and 3, as the client's PDF asks (v59 §A9: deployment topology, migration strategy, recovery procedure). Step-by-step commands are added when the apps exist; the local setup guide comes with roadmap story I0-05. Topology: [architecture overview §5](../architecture/overview.md#5-deployment-topology).

**Still to decide:** cloud provider and region, backup provider, CI service, error-tracking tool, and who owns each account (customer-controlled, PDF §12).

---

## 1. Release pipeline

```mermaid
flowchart LR
  PR[Pull request] --> CI[CI: lint · types · tests · build · OpenAPI drift]
  CI --> M[Merge to main]
  M --> ST[Auto-deploy to staging]
  ST --> UAT[Demo / UAT on staging]
  UAT --> TAG[Release tag]
  TAG --> PROD[Deploy to production]
```

| Step | Rule |
|---|---|
| Pull request | Every change; `harness/scripts/verify.sh` must pass |
| Staging | Deploys from `main` automatically. Seed data only, Flutterwave test mode |
| Production | Deploys only from a release tag, after the increment's acceptance tests pass on staging |
| Mobile | EAS builds from the same tag; store releases from the client's developer accounts (Q8) |
| Rollback | Redeploy the previous tag. Migrations are backward-compatible (§2), so the old code still runs |

## 2. Database migrations

1. Laravel migrations only; never change a production schema by hand.
2. **Expand, then contract.** Add new columns or tables first (nullable or with defaults) and deploy code that writes both. Remove old columns in a later release, after the code no longer reads them.
3. No migration may lock a large table for long: big backfills run as queued jobs in batches.
4. Every migration runs in CI against a fresh database and against a copy of the staging data.
5. Before a production migration: take a fresh backup (§3) and note the release tag.
6. `database-schema.md` is updated in the same pull request as the migration.

## 3. Backups (BR-RET, PRD §7)

| What | How | Kept |
|---|---|---|
| MySQL | Nightly full encrypted dump + binary logs for point-in-time recovery | Rolling 90 days |
| Object storage (media) | Versioning on, daily copy | Rolling 90 days |
| KYC bucket | Versioning on; purged files stay purged (no restore of deleted ID files) | Rolling 90 days |
| Where | A **different provider or region** from production, encrypted with `BACKUP_ENCRYPTION_KEY` | |

Data deleted under a deletion request and later restored from a backup is deleted again by re-running `accounts:process-deletions` after any restore.

## 4. Restore procedure (AT10)

1. Declare the incident; stop the scheduler and queue workers so no job runs on bad data.
2. Pick the restore point (latest dump plus binary logs up to just before the problem).
3. Restore into a **new** database instance; never overwrite the damaged one.
4. Run checks: row counts on key tables, the latest `payments` and `gateway_events`, a sample of orders.
5. Point the API at the restored database; start workers, then the scheduler.
6. Replay Flutterwave webhooks received after the restore point (the gateway's event list); duplicates are ignored by the unique event ID.
7. Re-run `accounts:process-deletions` and `kyc:purge-documents`.
8. Run reconciliation for the affected days; `admin.finance` reviews mismatches.
9. Write up what happened and what changes.

**Test:** the `backups:verify` job restores the latest backup into a scratch database every week. Before launch, the full procedure is run on staging and recorded as AT10 evidence.

## 5. Monitoring and alerts

| Signal | Alert when |
|---|---|
| API errors | 5xx rate above normal, error tracking spikes |
| Queue | Jobs waiting longer than 5 minutes, failed jobs |
| Scheduler | A scheduled job misses its run |
| Webhooks | Signature failures, events not processed within 5 minutes |
| Reconciliation | Any mismatch |
| Backups | Nightly backup missing or `backups:verify` fails |
| Uptime | Public web or API down (target 99.5% a month) |

## 6. Before production launch

- [ ] Hosting, backup provider and account owners decided and recorded in this file
- [ ] Flutterwave live account: splits, delayed settlement, tokenisation and refunds confirmed (PRD §8)
- [ ] Legal check of marketplace payments done (Q18); `MARKETPLACE_PAYMENTS_ENABLED=true` only after it
- [ ] Cloudflare: proxy on, WAF and bot rules, origin firewall, Turnstile keys
- [ ] SMTP: SPF, DKIM and DMARC records for farmoga.com
- [ ] Backup and restore tested (AT10)
- [ ] All in-scope acceptance tests pass on staging ([acceptance-tests.md](../acceptance/acceptance-tests.md))
- [ ] Credentials handed to the client (PDF Phase 3 gate)
