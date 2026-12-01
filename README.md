<div align="center">

# @nyzzpedia/baileys

**WhatsApp Web multi-device client for Node.js**

A lightweight Baileys-based library that connects to WhatsApp Web using a raw WebSocket, without a browser, Puppeteer, or Chromium.

![Node](https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Module](https://img.shields.io/badge/module-CommonJS%20%2B%20ESM-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)

[Installation](#installation) · [Quick start](#quick-start) · [Authentication](#authentication) · [Messages](#messages) · [Groups](#groups) · [Events](#events)

</div>

---

## Installation

**Requirements:** Node.js 20 or newer.

Install from GitHub:

```bash
npm install github:nyzzpedia/baileys
```

Or install from a local folder:

```bash
npm install /path/to/baileys-main
```

If the package is published to npm, install it with:

```bash
npm install @nyzzpedia/baileys
```

### CommonJS

```js
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
} = require('@nyzzpedia/baileys');
```

### ESM

```js
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
} from '@nyzzpedia/baileys';
```

## Quick start

Create `index.js`:

```js
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
} = require('@nyzzpedia/baileys');
const { Boom } = require('@hapi/boom');

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: true,
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      console.log('Connected to WhatsApp');
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error instanceof Boom
        ? lastDisconnect.error.output.statusCode
        : undefined;

      if (code !== DisconnectReason.loggedOut) {
        start();
      } else {
        console.log('Logged out. Pair the device again.');
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const text = msg.message.conversation
        || msg.message.extendedTextMessage?.text
        || '';

      if (text.toLowerCase() === 'ping') {
        await sock.sendMessage(
          msg.key.remoteJid,
          { text: 'pong' },
          { quoted: msg },
        );
      }
    }
  });
}

start();
```

Run:

```bash
node index.js
```

Scan the QR code shown in the terminal using WhatsApp's **Linked devices** menu.

## Authentication

### QR code

Set `printQRInTerminal: true` when creating the socket. Terminal QR rendering requires the optional `qrcode-terminal` package.

### Pairing code

Pair using an 8-character code:

```js
const sock = makeWASocket({
  auth: state,
  printQRInTerminal: false,
});

sock.ev.on('connection.update', async ({ qr }) => {
  if (qr && !sock.authState.creds.registered) {
    const code = await sock.requestPairingCode('628xxxxxxxxxx');
    console.log('Pairing code:', code);
  }
});
```

Use the phone number with country code, digits only, without `+` or spaces. On your phone, open **WhatsApp → Linked devices → Link a device → Link with phone number instead**.

You may provide a custom code as the second argument. It must contain exactly 8 characters:

```js
await sock.requestPairingCode('628xxxxxxxxxx', 'NYZZ2026');
```

Request the code after the socket receives its first `qr` update.

### Session files

The `session/` directory contains account credentials and Signal keys. Keep it private:

- Do not upload it to a public repository.
- Do not share it with anyone.
- Back it up securely if you need to preserve the login.

## Messages

Send text:

```js
await sock.sendMessage(jid, { text: 'Hello' });
```

Reply to a message:

```js
await sock.sendMessage(jid, { text: 'Reply' }, { quoted: msg });
```

Send media:

```js
await sock.sendMessage(jid, {
  image: { url: './image.jpg' },
  caption: 'Image caption',
});

await sock.sendMessage(jid, {
  video: { url: './video.mp4' },
  caption: 'Video caption',
});

await sock.sendMessage(jid, {
  audio: { url: './audio.ogg' },
  mimetype: 'audio/ogg; codecs=opus',
  ptt: true,
});

await sock.sendMessage(jid, {
  document: { url: './document.pdf' },
  mimetype: 'application/pdf',
  fileName: 'document.pdf',
});
```

Other supported message types include location, contacts, polls, reactions, edits, deletes, and forwarding.

## Groups

```js
const metadata = await sock.groupMetadata(groupJid);

await sock.groupUpdateSubject(groupJid, 'New group name');

await sock.groupUpdateDescription(
  groupJid,
  'Group description',
);

await sock.groupParticipantsUpdate(
  groupJid,
  [participantJid],
  'promote',
);
```

Participant actions include `add`, `remove`, `promote`, and `demote`.

## Channels

```js
const channel = await sock.newsletterCreate(
  'Channel name',
  'Channel description',
);

await sock.newsletterFollow(channel.id);
await sock.newsletterMute(channel.id);
```

Channel methods also include updating channel details, reacting to posts, retrieving messages, and managing channel ownership.

## Events

Listen for incoming messages:

```js
sock.ev.on('messages.upsert', ({ messages }) => {
  for (const msg of messages) {
    console.log(msg.key.remoteJid);
  }
});
```

Common events:

| Event | Description |
|---|---|
| `connection.update` | Connection state and QR updates |
| `creds.update` | Authentication credentials changed |
| `messages.upsert` | New or synchronized messages |
| `messages.update` | Message updates |
| `groups.update` | Group metadata updates |
| `presence.update` | Presence information |

Always save updated credentials using `sock.ev.on('creds.update', saveCreds)`.

## Optional packages

Install only the packages needed by your project:

| Package | Purpose |
|---|---|
| `qrcode-terminal` | Display QR codes in terminal |
| `sharp` or `jimp` | Image processing |
| `fluent-ffmpeg` and `ffmpeg` | Audio/video processing |
| `link-preview-js` | Link previews |

## Troubleshooting

### Cannot find module

Install the package in the same project directory where you run your bot:

```bash
npm install github:nyzzpedia/baileys
```

### Node.js version error

Use Node.js 20 or newer.

### Pairing code fails

- Use the full country code and digits only.
- Request the code after the first `qr` update.
- Use a fresh session folder if the previous pairing attempt failed.

### Connection closes repeatedly

Check the error code and network connection. Avoid rapid reconnect loops.

## Credits and license

This project is a maintained fork based on the open-source WhatsApp Web community, including the original Baileys by Adhiraj Singh and the WhiskeySockets/Baileys contributors. Additional tools and message builders are maintained by Nyzzpedia.

See `NOTICE` for attribution information and `LICENSE` for the license terms.
