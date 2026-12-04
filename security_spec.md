# Security Specification — Lokeixon Restaurante & Bar

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified document path is denied (`allow read, write: if false`).
2. **Admin RBAC & Email Verification**: Administrative mutations (`settings`, `categories`, `products`, `media`, `testimonials`, `admins`, and reading/updating `reservations` & `contactMessages`) require either an existing `/admins/{uid}` document OR the bootstrapped owner email (`HojipJunior@gmail.com`) with `email_verified == true`.
3. **PII Isolation**: `reservations`, `contactMessages`, and `admins` contain personally identifiable information (names, phones, emails). Public/guest users can ONLY `create` reservations and contact messages with `status` strictly locked to initial state (`'pending'` / `'unread'`) and `createdAt == request.time`. They CANNOT `get`, `list`, `update`, or `delete` them.
4. **Strict Keys & Size Bounds**: Every `create` and `update` enforces `hasAll` / `hasOnly`, type validation, positive numeric price bounds, bounded ingredient arrays (`size() <= 20`), and document ID regex `^[a-zA-Z0-9_\-]+$`.
5. **Immutable Audit Fields**: `createdAt` is immutable on update (`incoming().createdAt == existing().createdAt`).

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated write to `/products/p1` -> `PERMISSION_DENIED`
2. Authenticated non-admin write to `/settings/main` -> `PERMISSION_DENIED`
3. Spoofed admin email with `email_verified: false` writing to `/categories/c1` -> `PERMISSION_DENIED`
4. Shadow field injection (`isAdmin: true` or `extraField: 1`) in `/reservations/r1` -> `PERMISSION_DENIED`
5. Status shortcutting on `/reservations/r1` create (`status: "confirmed"`) -> `PERMISSION_DENIED`
6. Fake client timestamp on `/reservations/r1` create (`createdAt != request.time`) -> `PERMISSION_DENIED`
7. Unauthenticated `get` or `list` on `/reservations` (PII scraping) -> `PERMISSION_DENIED`
8. Unauthenticated `get` or `list` on `/contactMessages` (PII scraping) -> `PERMISSION_DENIED`
9. Self-escalation: non-admin creating `/admins/{uid}` -> `PERMISSION_DENIED`
10. Resource poisoning: 10,000-char string in `/contactMessages/m1` `name` or invalid document ID `bad/../../id` -> `PERMISSION_DENIED`
11. Negative price injection (`price: -50`) in `/products/p1` -> `PERMISSION_DENIED`
12. Mutating `createdAt` during an update on `/products/p1` -> `PERMISSION_DENIED`
