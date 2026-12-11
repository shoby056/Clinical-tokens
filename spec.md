# spec.md: WHAT we are building

## Goal
A one-day clinic waiting-room page for the front desk. Patients book a token with
their name and phone, the desk cancels tokens and calls the next patient, so the
queue is fair and patients stop crowding the desk and arguing about their turn.

## Features
- Book a token (name, phone)
- Cancel a token
- Call the next patient
- Show all tokens with their status: waiting, called or cancelled
- Keep the data after a page refresh

## Rules
(Use the same numbers as client-brief.md.)
- R1: A booking needs a name and a phone number; both must not be empty.
  Tokens start at 1 and go up by 1 with every booking.
- R2: One phone number cannot have two waiting tokens. After being called or
  cancelled, the patient can book again.
- R3: The daily limit is 20 patients. Only waiting and called tokens count;
  cancelled tokens do not count. When full, refuse with
  "Today's limit of 20 is full."
- R4: Only a waiting token can be cancelled. A cancelled token number is never
  used again, so the next booking gets the next higher number and gaps are
  allowed.
- R5: "Call next" picks the lowest waiting token and marks it called.
- R6: If something is refused, or nobody is waiting, nothing changes and the page
  shows a clear message. When nobody is waiting, callNext returns
  { ok: false, error: "Nobody is waiting." }
- R7: The data is still there after refreshing the page. There is no manual
  clear-all button and no automatic new-day reset; records last for the current day.
- R8: Token numbers are unique and are never reused, even after a token is
  cancelled. The next number only goes up, so gaps are allowed but no number
  appears twice.

## Edge cases
- Empty name (or only spaces): refuse with "Please enter a name."
- Empty phone (or only spaces): refuse with "Please enter a phone number."
- Phone already has a waiting token: refuse with
  "This phone already has a waiting token."
- 20 waiting + called tokens already: refuse with "Today's limit of 20 is full."
- Phone that was called or cancelled books again: allowed, gets a new higher number.
- Cancel a token number that does not exist: refuse with
  "That token was not found."
- Cancel a token that is called or already cancelled: refuse with
  "Only a waiting token can be cancelled."
- Call next with nobody waiting: refuse with "Nobody is waiting."
- Cancelling frees a limit slot, but the cancelled number is never handed out again.
- Every refusal leaves the existing tokens and the numbering unchanged.
- First visit or empty saved data: start fresh, the first token is 1.
- Saved data is missing, corrupted or the wrong shape: ignore it and start fresh
  instead of crashing.
- Saved data contains the same token number twice: ignore it and start fresh
  (R8).
- localStorage is blocked or full: the page keeps working for the session, but
  saving may fail; the page must not crash.
- Two tabs open at once are not synced; the last save wins.
- Double-clicking Book, Cancel or Call next must not create two bookings or
  change a token twice; the rules refuse the second action.
- When the token list is empty, show "No tokens yet." instead of a blank area.
- An old error message must clear when the next action succeeds.
- Name and phone are trimmed of leading and trailing spaces before checking and saving.
- Open question: phone numbers are compared as typed; no digits-only rule and no
  format normalisation. Max length for name and phone is not decided yet.

## Not included
(What are we NOT building?)
- Login, SMS, automatic new day (this version is for one day only).
- Multiple days or history, and a manual Clear All button.
- Editing a booking, searching, sorting, printing or exporting.
- Real-time sync between two open tabs.

## Change log
- Version 1: first version
- Version 2: added R8 (token numbers are unique and never reused).
