# Security Specification

## 1. Data Invariants
- A note, flashcard deck, quiz attempt, chat message, user analytics, or streak document must belong to an authenticated user (`userId == request.auth.uid`).
- Unauthenticated users cannot read or write user-owned documents.
- User ID parameters in document bodies must strictly match the authenticated user's `request.auth.uid`.
- Document field length limits must be enforced to prevent Denial-of-Wallet payload exhaustion attacks.

## 2. Dirty Dozen Payloads (Rejection Matrix)
1. **Unauthenticated Write**: Creating a note without auth token -> MUST REJECT (PERMISSION_DENIED).
2. **Identity Spoofing**: User A attempts to write a note with `userId = 'userB_uid'` -> MUST REJECT (PERMISSION_DENIED).
3. **Invalid ID String**: Target document path with invalid characters e.g. `<script>` or 2KB string -> MUST REJECT.
4. **Oversized Field**: Creating a note with a 200,000 character title -> MUST REJECT.
5. **Unauthorized Note Read**: User A tries to read User B's notes -> MUST REJECT.
6. **Unauthorized Analytics Tampering**: User A updates User B's analytics -> MUST REJECT.
7. **Streak Spoofing**: User sets `count` to non-number or modifies another user's streak -> MUST REJECT.
8. **Chat Injection**: Writing chat message with `sender` set to invalid string -> MUST REJECT.
9. **Flashcard Deck Hijack**: User A modifying User B's deck -> MUST REJECT.
10. **Quiz Attempt Forgery**: Writing a quiz attempt for another user -> MUST REJECT.
11. **Shadow Field Injection**: Adding unapproved arbitrary keys like `isAdmin: true` -> MUST REJECT.
12. **Blanket Query Scraping**: Attempting a list query on notes without specifying `userId == request.auth.uid` -> MUST REJECT.
