// credit: veyzzdev
const config = require("./config.js");

const text = {
  slow: "You are writing too fast.",
  rolls: (roll, max) => `rolls ${roll} (1-${max})`,
  pmUsage: "Usage: /pm <player> <message>",
  notFound: "No single player matches that name.",
  noReply: "There is nobody to reply to.",
  help: "/w whisper, /s shout, /me, /do, /roll [max], /ooc, /pm <player> <message>, /r reply",
};
const { range } = config;

const lastLine = new Map();
const lastPartner = new Map();

function send(player, tag, text, from) {
  player.emit("devcore_rpchat:line", JSON.stringify({ tag, text, name: from?.nickname, id: from?.id }));
}

function info(player, message) {
  send(player, "INFO", message);
}

function sendNear(sender, metres, tag, text) {
  const from = sender.position;
  const area = sender.location()?.areaId;
  for (const player of PlayerManager.getAll()) {
    if (player.id !== sender.id) {
      if (player.virtualWorld !== sender.virtualWorld || player.location()?.areaId !== area) continue;
      const to = player.position;
      if (Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) > metres * 100) continue;
    }
    send(player, tag, text, sender);
  }
}

function splitRecipient(line) {
  const lower = line.toLowerCase();
  const players = PlayerManager.getAll();
  let matches = players.filter((p) => lower.startsWith(`${p.nickname.toLowerCase()} `));
  const longest = Math.max(0, ...matches.map((p) => p.nickname.length));
  matches = matches.filter((p) => p.nickname.length === longest);
  if (matches.length > 0) return { matches, body: line.slice(longest).trim() };

  const [word] = lower.split(" ");
  matches = players.filter((p) => p.nickname.toLowerCase().startsWith(word));
  return { matches, body: line.slice(word.length).trim() };
}

function sendPrivate(sender, target, body) {
  send(target, "PM from", body, sender);
  send(sender, "PM to", body, target);
  lastPartner.set(target.id, sender.id);
  lastPartner.set(sender.id, target.id);
}

const commands = {
  w: (p, line) => line && sendNear(p, range.whisper, "WHISPER", line),
  s: (p, line) => line && sendNear(p, range.shout, "SHOUT", line),
  me: (p, line) => line && sendNear(p, range.talk, "ME", line),
  do: (p, line) => line && sendNear(p, range.talk, "DO", line),
  ooc: (p, line) => line && PlayerManager.getAll().forEach((player) => send(player, "OOC", line, p)),
  roll(p, line) {
    const asked = Number.parseInt(line, 10);
    const max = asked >= 2 && asked <= 1000 ? asked : 100;
    sendNear(p, range.talk, "ROLL", text.rolls(1 + Math.floor(Math.random() * max), max));
  },
  pm(p, line) {
    const { matches, body } = splitRecipient(line);
    if (!line || !body) return info(p, text.pmUsage);
    if (matches.length !== 1) return info(p, text.notFound);
    sendPrivate(p, matches[0], body);
  },
  r(p, line) {
    const target = PlayerManager.getAll().find((other) => other.id === lastPartner.get(p.id));
    if (!target) return info(p, text.noReply);
    if (line) sendPrivate(p, target, line);
  },
  chathelp: (p) => info(p, text.help),
};

function clean(line) {
  return line.replace(/[\p{Cc}\s]+/gu, " ").trim().slice(0, config.maxLength);
}

function tooFast(player) {
  const now = Date.now();
  if (now - (lastLine.get(player.id) ?? 0) < config.cooldownMs) {
    info(player, text.slow);
    return true;
  }
  lastLine.set(player.id, now);
  return false;
}

Events.on("chatMessage", (player, message) => {
  const line = clean(message);
  if (!line || tooFast(player)) return;
  sendNear(player, range.talk, "SAY", line);
});

Events.on("chatCommand", (player, message, command, args) => {
  const name = command.toLowerCase();
  if (!Object.hasOwn(commands, name) || tooFast(player)) return;
  commands[name](player, clean(args.join(" ")));
});

Events.on("playerDisconnected", (player) => {
  lastLine.delete(player.id);
  lastPartner.delete(player.id);
});
