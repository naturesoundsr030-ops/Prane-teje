# Firestore Security Specification (Pranë Teje)

## 1. Data Invariants
1. **Identity Integrity**: No client may create a `Booking`, `Conversation`, or `ChatMessage` on behalf of another `uid`. Verified email (`email_verified == true`) is mandatory for all writes.
2. **PII Isolation**: Bookings (containing `clientName`, `contact`, `note`) and Conversations/Messages may ONLY be read (`get` / `list`) by the owning client (`clientUid == request.auth.uid`) or the verified clinician admin (`isAdmin()`).
3. **Price & Format Consistency**: `priceLek` must strictly match the chosen `format` (`Në zyrë` = 3000, `Online` = 2000, `Me chat` = 1000).
4. **Role Protection**: Non-admin users cannot set `fromAdmin: true`, cannot confirm someone else's booking, and cannot modify `/admins/{userId}`.
5. **Immutable Audit Fields & Server Timestamps**: `createdAt` and `clientUid` cannot be changed after creation; `createdAt`/`updatedAt` must equal `request.time`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Create**: Creating `/bookings/b1` with `request.auth == null`.
2. **Unverified Email Create**: Creating `/bookings/b1` with `email_verified: false`.
3. **Spoofed Owner UID**: Creating `/bookings/b2` with `clientUid: "other-user-uid"`.
4. **Ghost Field Injection**: Creating `/bookings/b3` with extra field `isApproved: true`.
5. **Price Tampering**: Creating `/bookings/b4` with `format: "Në zyrë"` and `priceLek: 1000`.
6. **Admin Impersonation in Chat**: Non-admin creating `/conversations/{uid}/messages/m1` with `fromAdmin: true`.
7. **Email Spoofing Admin**: Calling `isAdmin()` with `email: "naturesoundsr030@gmail.com"` and `email_verified: false`.
8. **Blanket List Scraping**: Client calling `list` on `/bookings` without filtering `clientUid == request.auth.uid`.
9. **Cross-Tenant Thread Access**: User A reading or writing `/conversations/{userB}/messages/m1`.
10. **Terminal State Bypass**: Non-admin updating a `confirmed` booking back to `pending` or modifying `priceLek`.
11. **ID Poisoning**: Creating `/bookings/` with a 500-char ID or invalid characters (`../admin`).
12. **Client-Forged Timestamp**: Creating a booking or message with `createdAt` set to a past date instead of `request.time`.
