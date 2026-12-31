# devcore_rpchat

![In-game preview](preview.jpg)

*Staged example with invented players.*

Roleplay chat with its own look for ArcaneMP / HogwartsMP. Tested on ArcaneMP 1.20.3.

- Every line has a tag, the player's name, their ID and the time
- Normal chat is heard only by players nearby; whispers reach less far, shouts further
- Private messages and quick replies
- Lines from the server and other resources show in the same style
- Spam protection

Press Enter to write, Escape to cancel. The chat fades out after 15 quiet seconds.

| Command | What it does |
| --- | --- |
| `/w`, `/s` | Whisper, shout |
| `/me`, `/do` | Roleplay actions |
| `/roll [max]` | Roll a number, 1-100 by default |
| `/ooc` | Out-of-character chat to everyone |
| `/pm <player> <message>`, `/r` | Private message, reply |
| `/chathelp` | List of commands |

## Install

1. Open your server's `resources` folder and run `git clone https://github.com/veyzzdevv/devcore_rpchat`. If you download the ZIP instead, rename the folder to `devcore_rpchat`.
2. Adjust `server/config.js` if you want.
3. Restart the server.

No database and no Foundations needed.

## Credit

veyzzdev (DevCore). MIT license.

Unofficial fan project, not affiliated with ArcaneMP or Warner Bros.
