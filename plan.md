# plan.md: HOW we will build it

## Files
(What does each file do?)
- index.html: the page. Booking form (name, phone), Cancel (token number), Call next,
  the token list and one message area. Loads logic.js first, then ui.js, with normal
  script tags.
- logic.js: the rules only (R1 to R6). No page code, no localStorage, no DOM.
  Defines createClinic and returns book, cancel, callNext and getTokens.
- ui.js: the buttons and the saved data (R7). Reads the form, calls logic.js, shows
  messages, draws the token list, and saves/loads with localStorage. Also loads
  saved tokens into createClinic({ tokens }) on start.
- tests.html, tests.js, test-tool.js: the given tests T1 to T8. We do not change them.

## Data
(What do we save, and what does it look like?)
- One localStorage key: "clinic-tokens-v1".
- It holds a JSON object like this:

      {
        "limit": 20,
        "nextNumber": 4,
        "tokens": [
          { "token": 1, "name": "Ali", "phone": "0300-1", "status": "called" },
          { "token": 2, "name": "Sara", "phone": "0300-2", "status": "cancelled" },
          { "token": 3, "name": "Omar", "phone": "0300-3", "status": "waiting" }
        ]
      }

- token: the token number, 1, 2, 3 ... whole numbers only. Every token number is
  unique and is never reused (R8).
- name, phone: the text the patient gave, after trimming spaces.
- status: "waiting", "called" or "cancelled".
- nextNumber: the number the next booking will get. It only goes up, so a
  cancelled number is never reused and no number appears twice (R4, R8).
- limit: the daily limit, normally 20. Saved so it can be reused, and so the tests
  can pass a smaller limit.
- tokens is sorted by token number when saved and when returned by getTokens.
- On start: if the key is missing, or the JSON is corrupt or the wrong shape,
  ignore it and start with limit 20, nextNumber 1 and an empty list. Saved data
  with a repeated token number is the wrong shape, so it starts fresh (R8).

## Functions
(Which function follows which rule?)
- createClinic({ limit, tokens }): builds the clinic. Both inputs are optional.
  limit defaults to 20; tokens is the saved list. Finds nextNumber as one more than
  the highest saved token number, so numbering continues after a refresh (R7) and
  no number is reused (R8). If the saved list repeats a token number, it keeps the
  first one and ignores the rest, so getTokens only ever has unique numbers (R8).
- book({ name, phone }) -> R1 checks name and phone are not empty after trimming.
  R1 gives the token number nextNumber and then adds 1 to it. Because nextNumber
  only goes up, a token number is never handed out twice (R8). R2 refuses when the
  phone already has a waiting token. R3 refuses when waiting + called tokens are
  already at the limit. R6 returns the clear message and changes nothing on refusal.
- cancel(token) -> R4 finds the token; refuses if it does not exist or is not
  waiting; otherwise sets status to "cancelled". The number is not reused because
  nextNumber is never lowered (R4, R8). R6 for refusals.
- callNext() -> R5 finds the lowest-numbered waiting token and sets it to "called",
  or R6 refuses with "Nobody is waiting."
- getTokens() -> returns a sorted copy of the list as
  { token, name, phone, status }, with unique token numbers (R8). The caller cannot
  change the real data through it.
- Small helpers inside logic.js: trimText, isActive (waiting or called, for R3),
  hasWaitingPhone (R2), lowestWaiting (R5).
- ui.js only calls these four functions and shows their result; it never applies
  the rules itself.

## How we will test
- Open tests.html and run T1 to T8. All 8 must pass, and we never edit them.
- T1/T2: first booking is token 1, second is token 2.
- T3: the same phone cannot hold two waiting tokens.
- T4: with limit 3, the fourth booking is refused.
- T5/T6: cancel token 2, then the next booking gets token 4, not 2.
- T7: with token 1 cancelled, call next returns token 2.
- T8: call next with nobody waiting is refused.
- R8: token numbers never repeat and are never reused; saved data with a repeated
  token number is ignored and the page starts fresh.
- Manual checks in the browser (after each task, stop and let the user check):
  - Empty name and empty phone show the two messages from spec.md.
  - The 21st active patient is refused with "Today's limit of 20 is full."
  - Cancelling frees a slot but the cancelled number never comes back.
  - Call next skips cancelled and called tokens.
  - Refresh the page: the list and the numbering continue unchanged (R7).
  - Break the saved JSON by hand, then reload: the page starts fresh, no error.
  - Give two saved tokens the same number, then reload: the page starts fresh,
    and no number ever appears twice (R8).
  - Double-click Book and Call next: only one change happens.
