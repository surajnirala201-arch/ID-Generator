const MAX_COUNT = 100;
const CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";

let type = "uuid";
let lastSortable = "";

const nameInput = document.getElementById("name");
const countInput = document.getElementById("count");
const errorEl = document.getElementById("error");
const listEl = document.getElementById("list");
const resultsEl = document.getElementById("results");
const resultsCountEl = document.getElementById("results-count");
const typeButtons = document.querySelectorAll(".type");
let currentIds = [];

function randomBytes(n) {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return bytes;
}

function makeUUID() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = randomBytes(16);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function makeRandom(length = 12) {
  return [...randomBytes(length)].map(x => CHARS[x % CHARS.length]).join("");
}

// Time-based first, so IDs sort in the order they were created
function makeSortable() {
  const time = Date.now().toString(36).padStart(9, "0");
  let id = time + makeRandom(6);
  while (id <= lastSortable) {
    id = time + makeRandom(6);
    if (id <= lastSortable) id = (parseInt(time, 36) + 1).toString(36).padStart(9, "0") + makeRandom(6);
  }
  lastSortable = id;
  return id;
}

function makeId() {
  if (type === "random") return makeRandom();
  if (type === "sortable") return makeSortable();
  return makeUUID();
}

function cleanPrefix(text) {
  // "Supriya Singh" -> "supriya-singh"
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function generate() {
  const count = parseInt(countInput.value, 10);
  if (!Number.isInteger(count) || count < 1 || count > MAX_COUNT) {
    errorEl.textContent = `Enter a number from 1 to ${MAX_COUNT}.`;
    return;
  }
  errorEl.textContent = "";

  const prefix = cleanPrefix(nameInput.value);
  currentIds = Array.from({ length: count }, () => (prefix ? prefix + "-" : "") + makeId());
  render();
}

function render() {
  listEl.innerHTML = "";
  currentIds.forEach(id => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.className = "id-text";
    span.textContent = id;
    const btn = document.createElement("button");
    btn.className = "copy";
    btn.textContent = "Copy";
    btn.addEventListener("click", () => copyText(id, btn, "Copy"));
    li.append(span, btn);
    listEl.appendChild(li);
  });
  resultsCountEl.textContent = `${currentIds.length} ID${currentIds.length === 1 ? "" : "s"} generated`;
  resultsEl.hidden = false;
}

async function copyText(text, button, originalLabel) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback for browsers/pages without clipboard permission
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  button.textContent = "Copied!";
  button.classList.add("done");
  setTimeout(() => {
    button.textContent = originalLabel;
    button.classList.remove("done");
  }, 1200);
}

typeButtons.forEach(btn =>
  btn.addEventListener("click", () => {
    type = btn.dataset.type;
    typeButtons.forEach(b => b.classList.toggle("active", b === btn));
  })
);

document.getElementById("generate").addEventListener("click", generate);
document.getElementById("copy-all").addEventListener("click", e =>
  copyText(currentIds.join("\n"), e.currentTarget, "Copy all")
);
[nameInput, countInput].forEach(el =>
  el.addEventListener("keydown", e => { if (e.key === "Enter") generate(); })
);
