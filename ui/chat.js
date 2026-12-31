// credit: veyzzdev
const log = document.getElementById("log");
const input = document.getElementById("input");
const MAX_LINES = 60;
const VISIBLE_MS = 15_000;
let idleTimer;

function wake() {
  log.classList.remove("idle");
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => log.classList.add("idle"), VISIBLE_MS);
}

function element(className, text, tag = "span") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function addLine({ tag, name, id, text }) {
  const head = element("head", "", "div");
  if (name) head.append(element("name", name), ` [${id}]`);
  head.append(` ${new Date().toTimeString().slice(0, 5)}`);

  const body = element("body", "", "div");
  body.append(head, element("text", text, "div"));

  const line = element(`line ${tag.toLowerCase()}`, "", "div");
  line.append(element("tag", tag), body);
  log.append(line);
  if (log.children.length > MAX_LINES) log.firstChild.remove();
  log.scrollTop = log.scrollHeight;
  wake();
}

function close(text) {
  document.body.classList.remove("open");
  input.value = "";
  input.blur();
  log.scrollTop = log.scrollHeight;
  wake();
  callEvent("chat:close", JSON.stringify(text));
}

window.addEventListener("chat:line", (event) => addLine(event.detail));
window.addEventListener("chat:open", () => {
  document.body.classList.add("open");
  input.focus();
});
window.addEventListener("keydown", (event) => {
  if (event.repeat && event.key === "Enter") return;
  if (event.key === "Enter") close(input.value.trim());
  else if (event.key === "Escape") close("");
});

callEvent("chat:ready", null);
