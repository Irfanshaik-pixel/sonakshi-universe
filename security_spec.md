# Security Specification — A Universe Called Sonakshi

## 1. Data Invariants
1. **Strict Private Access**: Unauthenticated users (`request.auth == null`) or unverified emails (`email_verified != true`) cannot read or list any private collection (`/visitors`, `/wishes`, `/media_items`, `/timeline_chapters`, `/site_content`, `/invites`, `/admins`).
2. **Invite-Gated & Admin-Approved Visitors**: A signed-in user may only self-approve `/visitors/{uid}` if they supply an active `/invites/{inviteCode}` document verified server-side via `exists()` and `get()`, otherwise their record is locked to `status: "pending"` until an admin approves it.
3. **No Direct Public Publishing by Visitors**: Visitors creating `/wishes/{wishId}` must set `authorUid == request.auth.uid` and `status == "pending"`. Only an admin can transition a wish to `"approved"` or `"rejected"`.
4. **Admin-Only Curation**: Only verified admins (`amzadshaik250@gmail.com` or `/admins/{uid}`) can write `/media_items`, `/timeline_chapters`, `/site_content`, `/invites`, or approve/revoke `/visitors` and `/wishes`.
5. **PII Isolation**: Visitor emails in `/visitors/{uid}` are readable only by the document owner (`uid == request.auth.uid`) or an admin, and `list` on `/visitors` is restricted strictly to admins.
6. **Temporal & Structural Integrity**: All `createdAt` and `updatedAt` timestamps must match `request.time`. All document IDs must match `^[a-zA-Z0-9_\-]+$` with `<= 128` characters. Every string field enforces strict `.size()` bounds and keys checks (`hasAll` + `hasOnly`).

## 2. Adversarial "Dirty Dozen" Payloads
1. **Unauthenticated Wish Read**: `get /wishes/wish-1` with `auth: null` -> `PERMISSION_DENIED`.
2. **Unverified Email Admin Spoof**: `create /media_items/m1` with `auth.token.email: "amzadshaik250@gmail.com"`, `email_verified: false` -> `PERMISSION_DENIED`.
3. **Direct Publish Bypass**: Visitor creates `/wishes/w1` with `status: "approved"` -> `PERMISSION_DENIED`.
4. **Identity Spoofing on Wish**: Visitor A creates `/wishes/w2` with `authorUid: "visitor-B"` -> `PERMISSION_DENIED`.
5. **Shadow Ghost Field Injection**: Visitor creates `/wishes/w3` with extra field `isAdminApproved: true` -> `PERMISSION_DENIED`.
6. **Self-Elevation to Approved Visitor Without Invite**: User creates `/visitors/uid1` with `status: "approved"` and `inviteCodeUsed: "FAKE"` -> `PERMISSION_DENIED`.
7. **Self-Promotion to Admin**: Visitor creates `/admins/uid1` -> `PERMISSION_DENIED`.
8. **PII Scraping List Query**: Visitor runs `list /visitors` -> `PERMISSION_DENIED`.
9. **Invite Code Enumeration**: Visitor runs `list /invites` or `get /invites/CODE` -> `PERMISSION_DENIED`.
10. **Terminal State / Approved Wish Tampering**: Visitor updates their own wish after admin set `status: "approved"` -> `PERMISSION_DENIED`.
11. **ID Poisoning**: Creating `/wishes/` with a 200-char or `../` ID -> `PERMISSION_DENIED`.
12. **Timestamp Forgery**: Creating `/wishes/w4` with backdated `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
