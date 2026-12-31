// credit: veyzzdev
let view;
let waiting = [];

function show(line) {
  if (waiting) waiting.push(line);
  else Web.emit(view, "chat:line", line);
}

function start() {
  const scale = Web.getScreenSize().height / 1080;
  view = Web.createView("fw://resources/devcore_rpchat/ui/index.html", {
    x: Math.round(16 * scale),
    y: Math.round(16 * scale),
    width: Math.round(620 * scale),
    height: Math.round(480 * scale),
  });

  Web.on(view, "chat:ready", () => {
    const lines = waiting ?? [];
    waiting = null;
    lines.forEach(show);
  });
  Web.on(view, "chat:close", (text) => {
    Web.focusView(view, false);
    if (text) Chat.send(text);
  });

  Chat.setUIVisible(false);
  Key.bind("enter", () => {
    Web.focusView(view);
    Web.emit(view, "chat:open");
  });
}

Events.on("devcore_rpchat:line", show);
Events.on("chatMessage", ({ author, text }) => show({ tag: author || "INFO", text }));

Events.on("resourceStop", (name) => {
  if (name === "devcore_rpchat" && view !== undefined) Chat.setUIVisible(true);
});

if (typeof Web === "undefined") Events.once("worldReady", start);
else start();
