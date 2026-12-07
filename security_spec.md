# Security Specification & Payload-First TDD

## 1. Data Invariants
1. `site_content/{contentId}`:
   - Public visitors may only `get` `main` (the published site), never `draft` and never `list`.
   - Only verified administrators (`isAdmin()`) may read `draft` and write `main` or `draft`.
   - All top-level keys (`general`, `hero`, `escola`, `formacoes`, `projetos`, `espetaculo`, `bastidores`, `manifesto`, `instagram`, `ctaFinal`, `footer`, `sectionOrder`, `sectionBlocks`, `customSections`, `styles`, `updatedBy`, `createdAt`, `updatedAt`) are strictly checked via `hasAll` and `hasOnly`.
   - `sectionOrder` max 30 items, `customSections` max 20 items, `styles` max 200 entries, `sectionBlocks` max 30 entries.
2. `site_versions/{versionId}`:
   - Admin-only `get`, `list`, `create`, `delete`. Immutable once created (`allow update: if false;`).
   - `createdBy == request.auth.uid`, `createdAt == request.time`, `kind in ['draft', 'published', 'restore']`.
3. `admin_logs/{logId}`:
   - Admin-only `get`, `list`, `create`. Immutable audit trail (`allow update, delete: if false;`).
   - `actorUid == request.auth.uid`, `createdAt == request.time`.
4. `form_submissions/{submissionId}`:
   - Public visitors may `create` bounded submissions (`name`, `email`, `phone`, `message`, `formTitle`, `createdAt == request.time`).
   - Contains PII, so `get`, `list`, `delete` are strictly restricted to `isAdmin()`, and `update` is forbidden.
5. `admins/{adminUid}`:
   - Admin-only management + owner `get`. Strict immutable `uid` and `addedBy`.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `get` on `/site_content/draft` trying to leak unpublished drafts.
2. Unauthenticated or non-admin `update` on `/site_content/main`.
3. Spoofed email claim with `email_verified == false`.
4. Shadow field injection inside `/site_content/main` or `/site_content/draft`.
5. Oversized `styles` map (>200 entries) or `customSections` (>20 items).
6. Forged `createdAt` or `updatedAt` timestamp not equal to `request.time`.
7. Non-admin `create` or `list` on `/site_versions` or `/admin_logs`.
8. Admin attempting to mutate or delete an existing `/admin_logs` audit entry.
9. Unauthenticated `get` or `list` on `/form_submissions` attempting to scrape visitor PII.
10. Public `create` on `/form_submissions` with oversized `message` (>1500 chars) or shadow field.
11. Self-promotion write on `/admins/{attackerUid}` by non-admin.
12. Invalid document ID poisoning (`../` or >128 chars) on any collection.
