# HelpHub AI Security Specification

## Data Invariants
1. Users can only edit their own profiles.
2. Requests can only be created by authenticated users.
3. Only the author of a request or an admin can mark it as solved.
4. Messages in a chat thread are restricted to the participants of that chat.
5. Trust scores and badges are system-controlled (ideally via backend or strict rules, but for this demo restricted to being non-modifiable by users except through specific system actions).
6. Notifications are private to the recipient.

## Identity & Access Control Matrix
- **Users Collection**: Read (all signed-in), Write (Owner only).
- **Requests Collection**: Read (all), Create (signed-in), Update (Owner for specific fields).
- **Chats/Messages**: Read/Write (Participants only).
- **Notifications**: Read (Recipient only), Write (System/Related participant triggers).

## The "Dirty Dozen" Payloads (Deny Cases)
1. User A tries to change User B's name.
2. Unauthenticated user tries to post a request.
3. User tries to set their own `trustScore` to 100 on creation.
4. User tries to set a `requestId` to a 2KB junk string.
5. User A tries to read User B's private notifications.
6. User tries to delete someone else's request.
7. User tries to inject a `role: "admin"` into their own document.
8. User tries to update `createdAt` timestamp.
9. User tries to create a message in a chat they aren't part of.
10. User tries to update a "Solved" request's content.
11. User tries to bypass `isValidId` with special characters in document IDs.
12. User tries to post a request with a 1MB description string.
