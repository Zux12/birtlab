# BIRT Lab Talk Series 2027 — Development tracker

**Baseline:** 2 January 2027 (MYT). **Phase 1:** repository/source inspection complete; infrastructure access validation partially complete. This is a requirements and implementation tracker, not an announcement of a live programme. Explicit user decisions supersede earlier proposals; other discussed defaults are working requirements, subject to feasibility and final review.

## Programme
- New 2027 programme, 100% online, free, open to everyone worldwide, English, 12 monthly sessions, Malaysian and international speakers, multidisciplinary research and innovation.
- 90-minute sequence: opening/introduction 5 min; main presentation 30 min; main speaker Q&A 15 min; sponsor 1 15 min; sponsor 2 15 min; feedback/certificate instructions 5 min; closing/next talk 5 min. Each sponsor slot includes 30-second corporate/product video; proposed split: video 0.5 min, presentation 12 min, short Q&A 2.5 min.
- Microsoft Teams invitations with meeting link also available on the website; allow joining without registration (no certificate) and registration before, on the day or throughout the live talk.
- Human/manual final approval of speakers and sponsors, event publication and financial commitments; AI supports administration.

## Sponsorship (working proposal)
- Maximum two sponsors/session, 24 slots/year. Single session RM2,000; three-session quarterly RM5,000; 12-session annual RM18,000 (not yet market-tested or individually ratified). Equal 15-minute slots, 30-second video included, event poster/webpage/logo/link, opening/closing recognition, promotional email and anonymised post-event report; recording subject to consent. Quarterly/annual profile, Research Digest recognition and priority session selection; annual recognition for annual partner.
- Application, manual approval, approved videos/slides, available slot selection, no competing sponsors in same session by default, invoice, verified full payment before confirmation, confirmations, digital materials, appreciation certificate, optional manual discount. No participant contact data without explicit consent. No payment activation during development.

## Speaker workflow
- Invited or self-nominated, applications year-round, preferred month; full name/title, institution, country, email, photograph, bio, title, abstract, recording/publication consent and conflict disclosure; optional ORCID/Scopus/Scholar/LinkedIn/CV. AI preliminary assessment and public credential checks, flag unverified claims, human decisions/override; no automatic rejection. Proposed scores: relevance 25%, expertise 25%, contributions 20%, value 20%, audience interest 10%.
- Voluntary without honorarium (working default); one main speaker per session; invitation and acceptance letters, presentation materials/technical rehearsal, promotional assets after approval, speaker changes requested through site, public approved profiles and archive, private candidate directory, public nominations, anonymised feedback and appreciation certificate.

## Registration and attendance
- No participant account required; name as printed, email, country, organisation (allow general public/not applicable), designation/category (allow general public), optional interests; no phone required. Email verification on first registration, duplicate prevention and returning email, cancellation and participation history, privacy/recording consent, optional announcements opt-in.
- Do NOT publicly display registration counts, attendance counts or personal details; country reach may be shown only in privacy-preserving aggregate. Admin sees counts and records. Sponsors receive anonymised event-level summaries only.
- Working eligibility: registered, 60/90 min verified attendance, digital check-in and feedback. Match Teams reports to verified registration, reconcile repeated join intervals without double-counting; flag unmatched/anonymous records for manual review. Admin can correct with audit trail; no certificate for unverified attendance. Late registration allowed, but does not override eligibility.
- Confirm registration and send Teams details, reminders at 7 days/24 hours/1 hour and live start when appropriate; skip past reminders for late registrants. Feedback after event, certificate on eligibility, approved recording/materials and opt-in announcements.

## Certificates
- Participation, speaker appreciation, sponsor appreciation, moderator/committee recognition (admin initiated). Working proposal: annual recognition after all 12 eligible sessions.
- A4 landscape PDF, official BIRT Lab branding, small Powered by Ignite mark, category accent, authorised signature, recipient, session title/date, speaker, unique certificate reference and QR verification. No sponsor logos or actual attendance duration on participant certificate. Reference format BIRT-2027-[session]-[category]-[serial]; verification via non-guessable token, limited public fields and status; no email or attendance data.
- One per person/session, automatic eligibility-based issuance within 24h after data available, PDF email attachment, retrieval via verified email, shareable verification links, corrections/reissue/revocation and long-term minimal verification record retention. Signatory and final artwork pending.

## Website and event lifecycle
- Dedicated microsite at birtlab.com/talkseries.html and main-site shortcut, professional light scientific theme, actual brand assets, sticky nav, subtle animation with reduced-motion support, countdown, local timezone/explicit MYT, calendar downloads, sharing, notice banner, optional dismissible AI-intro popup and AI FAQ/chatbot. No invented speakers, dates, sponsors, registrations or statistics.
- Pages/sections: Home, upcoming talks, annual calendar, speaker directory/application, sponsorship/package/application, past talks with consented recording/materials and summaries, certificate retrieval/verification, FAQ/contact, admin. Public sponsor pricing and confirmed partners, country map without registration counts, live state, direct Teams access when authorised; return link to main site and small Powered by Ignite across pages.
- Lifecycle: draft, approved/scheduled, published/registration open, starting/live, completed/feedback, certificates available, archived; support postpone/cancel. Registration and registration-linked join controls remain closed until authorised for launch.

## Administration
- Exactly one admin, one password field; no username, multi-user roles or MFA. Temporary testing password is excluded from this repository; configure only in protected server-side secret storage, hash at rest, require a stronger production password before opening public functions. Secure scoped session/logout/expiry, rate limiting, CSRF protection as applicable, verified recovery only if implemented. No browser-side password or unauthenticated administrative routes.
- Modules: events, speakers, sponsors, participants, attendance, certificates, finance (invoice/payment/expense), emails, content, AI control, reports, settings/audit. Single event creation form; drafts/approval queue/scheduled publication; edit and cancellation; Teams link; sponsor slots; media; reminders; signatory/template. Excel and PDF exports; daily recovery/backup if supported; mobile responsive; weekly management summaries, private KPI/financial dashboard, manual override, destructive action confirmation.
- AI control: per-function toggles, emergency pause, execution history, last/next run, failure/alerts, audit. One administrator retains final decisions.

## AI and communications
- Three levels: rules-based transactional automation; AI-generated content/assessment/analysis; scheduled proactive monitoring/recommendations. Research potential speakers/sponsors, readiness scoring and missing info, admin assistant/public FAQ, poster/biography/banner/social captions, event/feedback/sponsor reports, research summaries and monthly management reports. AI outputs are draft until required approval; no automated invitations, publications or financial commitments without authorisation. AI-generated claims require evidence; no private participant records directly in public AI outputs.
- Readiness check timeline: 60/45/30/14/7/1 days before; event day; post-event processing; reports within three days; approved summary/recording within seven days (working targets). AI-managed, human-governed notice only describes capabilities that are actually active.
- Reuse existing BIRT Lab Resend integration. Proposed sender BIRT Lab Talk Series <insights@birtlab.com> (domain verification pending); individual delivery, no exposed recipients, idempotency/retries/delivery log, templates/custom announcement, test function restricted to designated recipients. No sending at this phase.
- Participant emails as above. Speaker: acknowledgement, invitation/acceptance, guidelines, materials reminder at 14 days, rehearsal, 24h reminder, appreciation and feedback. Sponsor: acknowledgement, approval/invoice, verified payment/confirmation, 14-day materials and final reminder, appreciation, performance/renewal. Admin: new applications, overdue payments/readiness, critical failures, weekly and post-event/monthly reports, no email per registration.
- Integrate approved upcoming talks into existing Research Digest two-column layout without disturbing its schedule/history/opt-in; separate optional Talk Series subscriptions and unsubscribe. Generate approved A4 poster, web/email banners, square social asset and post-event appreciation.

## Production infrastructure and data
- One production environment only, with direct functional testing on production code and dedicated data. No separate test deployment/database or dual mode. Public registration, email sending and payments stay closed/disabled during development; tightly restricted designated-recipient email testing only after approval, removable labelled test records, revocable test certificates. No real participant emails or financial transactions during Phase 1.
- Reuse existing MTERMS MongoDB infrastructure only after verifying cluster identity and access. Proposed isolated database namespace `birtlab_talkseries`; do not write to other applications' collections. Collections: events, speakers, speaker_applications, participants, registrations, attendance, sponsors, sponsorships, payments, invoices, expenses, certificates, feedback, subscribers, email_logs, media, ai_tasks, audit_logs, settings, admin_sessions. Separate media storage/references; schema reusable in future years.
- Secure backend-only DB credentials, least-privilege access, validation, TLS, indexes for deduplication, rate limiting, scoped sessions, retention/deletion rights, minimal certificate verification data, appropriate consent, no marketing without opt-in. Confirm backup and restore capability before any schema change; never expose secrets or connection strings in source.
- Recommended mount under isolated BIRT Talk Series API namespace on existing backend, with distinct admin auth and job namespace; preserve all existing MTERMS/BIRT/Oil & Gas/JALAN functions. Use existing frontend conventions, no changes to existing public pages until implementation/verification.

## Phase 1 evidence and open gates (read-only inspection)
| Area | Status | Evidence / action |
|---|---|---|
| BIRT website repository | Verified | Zux12/birtlab, main; CNAME birtlab.com; static HTML/assets, no Node backend in this repo. Existing homepage, conference, exhibition, sponsorship, abstracts, research watch, expert/membership and Pharmacology pages must be preserved. |
| Shared backend source | Verified | Zux12/Mterms2026, main; Procfile starts server/app.js, Node 20/Express 4/Mongoose 8/MongoDB driver 6; already mounts BIRT PharmaQuest, experts, membership and newsletter APIs; BIRT origins already on CORS allowlist. Source has existing PDFKit, QRCode, bcryptjs, connect-mongo, GridFS and OpenAI dependencies. |
| Live backend | Verified limited | Existing production BIRT newsletter health endpoint responded configured:true, sendingEnabled:false; this is a health signal, not proof of delivery or all scheduler settings. No email API mutations attempted. |
| MongoDB | Blocked | Backend source connects via an environment-provided URI. Atlas connector available, but no named MTERMS cluster found; inspected plausible shared-services candidate using metadata only, which showed Oil & Gas Connect rather than MTERMS. Obtain authenticated Heroku/MTERMS configuration or confirmed Atlas target (do not copy secret values); verify correct database and permission to create isolated namespace, backup/recovery and capacity. |
| Hosting | Partial | Existing Heroku endpoint responds; Heroku dashboard session expired; no deployment, config or plan access verified. Connected Railway account did not show a BIRT/MTERMS project. |
| Resend | Partial | Existing MTERMS newsletter subscription/scheduler and PharmaQuest sender implementation; live health signals key configured, but domain verification, account quota and actual deliverability not inspected. Do not enable sending. |
| Research Digest | Verified source | BIRT repo has current/latest issue and archive, scheduled weekly build (Sunday 18:00 MYT), manual preview workflow, no push trigger on these two workflows. Existing generator explicitly separates delivery; preserve current workflows and archive. |
| Brand assets | Partial | BIRT repo uses text brand and assets/img/birtlab-banner-cropped.jpg; conference logo at assets/icirm2027/logo.webp is conference-specific; MTERMS public directory contains Ignite logo artwork. Confirm correct standalone BIRT logo and light-background Ignite version rather than misusing conference branding. |
| Teams | Partial | Microsoft documents attendee reports and CSV export by organiser/co-organiser; Graph post-meeting reports can use work/school delegated or application OnlineMeetingArtifact.Read.All; app-only requires tenant admin application access policy. No tenant access/organiser licence, permissions, recording policies or meeting IDs verified. CSV upload + manual reconciliation is a practical baseline even if Graph unavailable. |
| AI | Partial | Backend source contains OpenAI dependency and AI routes; runtime credentials, budget, model availability, media export and scheduled task capacity not verified. |
| Safety | Maintained | Phase 1 is documentation-only, no changes to existing website source, database data, deployment settings, communications or payment settings. |

Microsoft references: https://support.microsoft.com/en-us/teams/meetings/manage-meeting-attendance-reports-in-microsoft-teams and https://learn.microsoft.com/en-us/graph/api/meetingattendancereport-list .

## Implementation tracker
- [x] 1a Consolidated requirements and inspected repositories, source, branding inventory, existing workflows and live newsletter health.
- [ ] 1b Confirm MTERMS Atlas cluster/Heroku access, backup capability, sender configuration, Teams organiser and consent/permissions, AI capacity and official branding/signatory.
- [ ] 2 Create isolated database schema/indexes, least-privilege backend access and secure API; contract/test route isolation, auth, registration/mail/payment gates.
- [ ] 3 Public responsive microsite/navigation, calendar, homepage shortcut and private-only stats.
- [ ] 4 Single-password admin dashboard and protected session; no source secrets.
- [ ] 5 Event management and lifecycle.
- [ ] 6 Speaker applications and manual approvals.
- [ ] 7 Sponsor slots, invoices, payment status and financial tracking; payments disabled pending approval.
- [ ] 8 Registration, verified email and check-in/feedback.
- [ ] 9 Teams link and CSV attendance import, reconcile identities/intervals; Graph only after authorisation.
- [ ] 10 PDF certificates, QR verification, retrieval, corrections and revocation.
- [ ] 11 Resend templates, outbox/idempotency and designated-recipient controls; no activation without approval.
- [ ] 12 AI tasks, review queue, reports, readiness, overrides, pause and audit.
- [ ] 13 Approved marketing assets and Research Digest integration.
- [ ] 14 Reporting/export, backups/recovery and monitoring.
- [ ] 15 End-to-end guarded production functional tests; existing module regression tests, access checks, email/registration/payment gates, cleanup and certificate revocation.
- [ ] 16 Explicit administrator launch approval, strong password, real registration/communications authorised and monitoring ready.

**Next action:** clear 1b before any database or hosting mutation. Design and source implementation may proceed only with fail-closed production guards, without exposing new public registration or sending mail. This tracker intentionally omits all passwords, keys, connection strings, private participant data and sensitive infrastructure identifiers.

## Phase 1B / Phase 2 source preparation — 2 January 2027
- Rechecked the Atlas inventory; exact deployed MTERMS database/cluster remains unverified. Heroku dashboard still requires login. Do not select a database based on name alone.
- Added an inert, isolated foundation in the MTERMS backend source branch `birt-talkseries-foundation`: https://github.com/Zux12/Mterms2026/tree/birt-talkseries-foundation/server/birt/talkseries . Source branch only; no additional environment, no merge, no deploy, no app route mount.
- Implemented fixed database namespace and allowlisted collections, explicit enablement and verified-client check, default-off registration/email/payment/automation, agreed 90-minute agenda, registration timing, public event field allowlist without participant counts, attendance interval reconciliation, and eligibility rules.
- Executed seven local unit tests with synthetic data and an injected fake client; all passed. No local or remote database or application environment was created.
- Still pending: authenticated Heroku access, verified Atlas target, backup/recovery, scoped credentials, exact schema/index migration, admin authentication, API mount and end-to-end production verification. Phase 2 is started at source-preparation level only, not complete. No messages, payments, registration or live database writes performed.

## Phase 1B / Phase 2 — production database provisioned (2 January 2027 MYT)
- Heroku authentication restored and actual MTERMS database target matched against Atlas metadata. Existing MTERMS database and its collection inventory verified read-only; credentials and host omitted. Existing Atlas cluster is Flex. MongoDB documents automatic daily snapshots with eight retained; individual snapshot/restore execution not tested. Reference: https://www.mongodb.com/docs/atlas/backup/cloud-backup/flex-cluster-backup/ .
- With explicit administrator approval, created all 20 empty collections in the separate production database `birtlab_talkseries`; listCollections and dbStats independently verified 20 collections, zero documents, zero data size and 20 default _id indexes. No changes to existing MTERMS records. No second deployment or service.
- Prepared schema-plan.js and two passing schema contract tests in the existing backend foundation source branch. 7 prior foundation tests plus 2 new schema-plan tests passed locally with synthetic data; no separate database. Planned unique indexes and validators are not applied. Review/apply separately with approved scoped access.
- Existing Heroku deployment uses basic web dyno, automatic deployment from main, and has confirmed recent build failures in unrelated JALAN private traffic postbuild download (HTTP 401). Running application remains up. Do not merge or deploy Talk Series source until the existing build credential/download is repaired through its authorised workflow. Do not bypass the existing private traffic integrity controls. No hosting settings changed.
- Existing BIRT Resend and OpenAI configuration keys confirmed present; domain verification, quota and actual sending/model calls not tested. Teams organiser settings/signatory still pending. No mail, public registration, payments, test records or certificate issuance activated.
- Next: approve database validators/unique indexes and scoped production application access; resolve shared deployment blocker, then implement protected admin and event APIs.

## Phase 2–5 source progress — 2 January 2027 MYT
- Added native-driver schema migration with explicit approval/closed-gates requirement, exact new namespace and empty inventory checks, strict validation/unique/TTL index application and post-migration verification. Connector cannot express required uniqueness/TTL/collection validators, so no weakened substitute index was applied. No live schema migration executed. MongoDB docs confirm collMod/createIndexes support; actual permissions and live result pending.
- Added disabled/unmounted administrator and draft-event API source: server-only scrypt password hash, hashed expiring bearer sessions, durable global login throttle, BIRT origin restriction, no-store, draft list/create/edit and approve/reopen, timezone/90-minute validation, registration false. No public release, email, payment, publication, or existing app route changes. Full audit functionality and frontend still pending. The shared login throttle can temporarily block the single admin under repeated attempts.
- 15/15 local synthetic unit tests passed (6 additional tests plus previous 9); source files independently verified in Mterms2026 branch birt-talkseries-foundation. No separate deployment/database and no real record writes. See ADMIN-MIGRATION.md in that source directory.
- Next: apply reviewed native-driver migration under scoped access, verify actual schema, repair Heroku JALAN private asset download credential issue (HTTP 401) without bypass, then safely configure password hash and mount protected routes. Source only; main and running service unchanged.
