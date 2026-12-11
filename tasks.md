# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [x] Task 1 (R1): In logic.js, add createClinic({ limit, tokens }) and book(). Trim
  name and phone, refuse empty ones with clear messages, start numbering at 1 and
  go up by 1. Check: T1 and T2 pass; booking with an empty name or phone is refused
  and the list does not change.

- [x] Task 2 (R2): In book(), refuse a phone that already has a waiting token, but
  allow it again after that token is called or cancelled. Check: T3 passes; booking
  the same phone twice gives "This phone already has a waiting token."

- [x] Task 3 (R3): In book(), count waiting + called tokens against the limit and
  refuse when full with "Today's limit of 20 is full." Cancelled tokens do not count.
  Check: T4 passes; with the normal limit, the 21st active patient is refused.

- [x] Task 4 (R4, R8): Add cancel(token). Only a waiting token can be cancelled; unknown
  and non-waiting tokens give their own message. nextNumber never goes down, so a
  number is never reused. Check: T5 and T6 pass; cancel token 3, then a new booking
  gets the next higher number, never 3 again, and no token number appears twice.

- [x] Task 5 (R5, R6): Add callNext(). It marks the lowest waiting token as called.
  Check: T7 and T8 pass; with nobody waiting it returns
  { ok: false, error: "Nobody is waiting." } and nothing changes.

- [x] Task 6 (R1, R2, R6, R8): Add getTokens() returning a sorted copy with
  { token, name, phone, status }, and make sure every refusal returns
  { ok: false, error: "..." } and changes nothing. Make createClinic ignore repeated
  saved token numbers, so the list is always unique (R8). Check: T1 to T8 all pass,
  the returned list is sorted by token number, and no token number appears twice.

- [x] Task 7 (R7): Build index.html and ui.js: the form, Cancel, Call next, the token
  list and the message area. Save after every change with localStorage key
  "clinic-tokens-v1", and load saved tokens into createClinic({ tokens }) on start.
  Check: book, cancel and call next, then refresh; the same list and the same next
  number come back. Corrupt the saved value by hand and reload: the page starts
  fresh without an error. Saved data with a repeated token number also starts fresh.

- [x] Task 8 (R1 to R8): Final check. Check: open tests.html, all 8 tests pass; run
  the manual checks in plan.md; test-tool.js, tests.html and tests T1 to T8 are
  unchanged.
