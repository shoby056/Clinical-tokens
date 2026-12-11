// ui.js: the buttons and the saved data (R7). Calls logic.js for all rules.

const STORAGE_KEY = "clinic-tokens-v1";
const DOUBLE_CLICK_LOCK_MS = 400;

const bookForm = document.getElementById("book-form");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const cancelInput = document.getElementById("cancel-token");
const cancelButton = document.getElementById("cancel-button");
const callNextButton = document.getElementById("call-next-button");
const messageBox = document.getElementById("message");
const tokenTable = document.getElementById("token-table");
const tokenList = document.getElementById("token-list");
const noTokens = document.getElementById("no-tokens");

const saved = loadSaved();
const savedLimit = saved ? saved.limit : 20;
const clinic = createClinic({ limit: savedLimit, tokens: saved ? saved.tokens : [] });
let lastCallAt = 0;

bookForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const result = clinic.book({ name: nameInput.value, phone: phoneInput.value });
  if (!result.ok) {
    showMessage(result.error, "error");
    return;
  }

  nameInput.value = "";
  phoneInput.value = "";
  showMessage("Token " + result.token + " booked.", "success");
  save();
  render();
});

cancelButton.addEventListener("click", () => {
  const token = Number(cancelInput.value);
  const result = clinic.cancel(token);
  if (!result.ok) {
    showMessage(result.error, "error");
    return;
  }

  cancelInput.value = "";
  showMessage("Token " + token + " cancelled.", "success");
  save();
  render();
});

callNextButton.addEventListener("click", () => {
  if (Date.now() - lastCallAt < DOUBLE_CLICK_LOCK_MS) return;

  const result = clinic.callNext();
  if (!result.ok) {
    showMessage(result.error, "error");
    return;
  }

  lastCallAt = Date.now();
  showMessage("Now calling token " + result.token + ".", "success");
  save();
  render();
});

function showMessage(text, kind) {
  messageBox.textContent = text;
  messageBox.className = kind;
}

function render() {
  const tokens = clinic.getTokens();
  tokenList.textContent = "";

  for (const token of tokens) {
    const row = document.createElement("tr");

    const number = document.createElement("td");
    number.textContent = token.token;
    number.className = "token-number";

    const name = document.createElement("td");
    name.textContent = token.name;

    const phone = document.createElement("td");
    phone.textContent = token.phone;

    const status = document.createElement("td");
    const badge = document.createElement("span");
    badge.textContent = token.status;
    badge.className = "badge status-" + token.status;
    status.appendChild(badge);

    row.append(number, name, phone, status);
    tokenList.appendChild(row);
  }

  const empty = tokens.length === 0;
  noTokens.hidden = !empty;
  tokenTable.hidden = empty;
}

function save() {
  const tokens = clinic.getTokens();
  const nextNumber = tokens.reduce((max, t) => Math.max(max, t.token), 0) + 1;
  const data = { limit: savedLimit, nextNumber, tokens };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    // localStorage may be blocked or full; the page keeps working for this session.
  }
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;

    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || !Array.isArray(data.tokens)) return null;
    if (!isValidLimit(data.limit)) return null;
    if (!data.tokens.every(isValidToken)) return null;
    if (new Set(data.tokens.map((t) => t.token)).size !== data.tokens.length) return null;

    return { limit: data.limit, tokens: data.tokens };
  } catch (error) {
    return null;
  }
}

function isValidLimit(limit) {
  return typeof limit === "number" && limit > 0;
}

function isValidToken(token) {
  return (
    token !== null &&
    typeof token === "object" &&
    Number.isInteger(token.token) &&
    token.token > 0 &&
    typeof token.name === "string" &&
    typeof token.phone === "string" &&
    (token.status === "waiting" || token.status === "called" || token.status === "cancelled")
  );
}

render();
