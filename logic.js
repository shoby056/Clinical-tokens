// logic.js: the rules only. No page code, no localStorage, no DOM.

function createClinic({ limit, tokens } = {}) {
  const dailyLimit = typeof limit === "number" && limit > 0 ? limit : 20;
  const list = [];
  if (Array.isArray(tokens)) {
    for (const t of tokens) {
      if (!isSavedToken(t)) continue;
      const alreadyUsed = list.some((saved) => saved.token === t.token);
      if (!alreadyUsed) {
        list.push(copyToken(t));
      }
    }
  }
  let nextNumber = list.reduce((max, t) => Math.max(max, t.token), 0) + 1;

  function trimText(value) {
    return String(value == null ? "" : value).trim();
  }

  function isActive(token) {
    return token.status === "waiting" || token.status === "called";
  }

  function hasWaitingPhone(phone) {
    return list.some((t) => t.phone === phone && t.status === "waiting");
  }

  function lowestWaiting() {
    let lowest = null;
    for (const t of list) {
      if (t.status === "waiting" && (lowest === null || t.token < lowest.token)) {
        lowest = t;
      }
    }
    return lowest;
  }

  function book({ name, phone } = {}) {
    const cleanName = trimText(name);
    const cleanPhone = trimText(phone);

    if (cleanName === "") {
      return { ok: false, error: "Please enter a name." };
    }
    if (cleanPhone === "") {
      return { ok: false, error: "Please enter a phone number." };
    }
    if (hasWaitingPhone(cleanPhone)) {
      return { ok: false, error: "This phone already has a waiting token." };
    }
    if (list.filter(isActive).length >= dailyLimit) {
      return { ok: false, error: "Today's limit of 20 is full." };
    }

    const token = nextNumber;
    nextNumber += 1;
    list.push({ token, name: cleanName, phone: cleanPhone, status: "waiting" });
    return { ok: true, token };
  }

  function cancel(token) {
    const found = list.find((t) => t.token === token);
    if (!found) {
      return { ok: false, error: "That token was not found." };
    }
    if (found.status !== "waiting") {
      return { ok: false, error: "Only a waiting token can be cancelled." };
    }
    found.status = "cancelled";
    return { ok: true };
  }

  function callNext() {
    const next = lowestWaiting();
    if (!next) {
      return { ok: false, error: "Nobody is waiting." };
    }
    next.status = "called";
    return { ok: true, token: next.token };
  }

  function getTokens() {
    return list
      .map((t) => ({ token: t.token, name: t.name, phone: t.phone, status: t.status }))
      .sort((a, b) => a.token - b.token);
  }

  return { book, cancel, callNext, getTokens };
}

function isSavedToken(t) {
  return (
    t !== null &&
    typeof t === "object" &&
    Number.isInteger(t.token) &&
    t.token > 0 &&
    typeof t.name === "string" &&
    typeof t.phone === "string" &&
    (t.status === "waiting" || t.status === "called" || t.status === "cancelled")
  );
}

function copyToken(t) {
  return { token: t.token, name: t.name, phone: t.phone, status: t.status };
}
