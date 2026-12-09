// Pont WhatsApp - session sauvegardee dans ./auth
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';

const PHONE = process.env.WA_PHONE; // ex: 41791234567 (sans +)
const AUTH_DIR = './auth';
const logger = pino({ level: 'warn' });

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger,
    printQRInTerminal: false,
    browser: ['Serv00 Bridge', 'Chrome', '120.0']
  });

  sock.ev.on('creds.update', saveCreds);

  if (!state.creds.registered && PHONE) {
    await new Promise(r => setTimeout(r, 3000));
    const code = await sock.requestPairingCode(PHONE);
    console.log('\n=== CODE D APPAIRAGE WHATSAPP: ' + code + ' ===');
    console.log('Sur ton tel : WhatsApp > Appareils connectes > Connecter un appareil > Lier avec un numero de telephone\n');
  }

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'open') {
      console.log('[' + new Date().toISOString() + '] Connecte a WhatsApp. Session sauvee dans ./auth');
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      const loggedOut = code === DisconnectReason.loggedOut;
      console.log('[' + new Date().toISOString() + '] Deconnecte (code ' + code + '). Relance dans 5 s...');
      if (!loggedOut) setTimeout(start, 5000);
      else console.log('Session revoquee. Supprime le dossier auth et relance.');
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const m of messages) {
      if (!m.message || m.key.fromMe) continue;
      const from = m.key.remoteJid;
      const text =
        m.message.conversation ||
        m.message.extendedTextMessage?.text ||
        '';
      if (text) {
        console.log('[' + new Date().toISOString() + '] ' + from + ': ' + text);
        fs.appendFileSync('messages.log', JSON.stringify({ t: Date.now(), from, text }) + '\n');
      }
    }
  });
}

start().catch(e => { console.error(e); process.exit(1); });
