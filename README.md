# wa-bridge

Pont WhatsApp minimal (Baileys) qui garde sa session dans `./auth` et affiche un code d'appairage.

## Sur le serveur

```sh
cd ~/domains && git clone https://github.com/Lockyxam/wa-bridge.git
cd wa-bridge
npm install --omit=dev
WA_PHONE=41791234567 nohup node index.js > bridge.log 2>&1 &
tail -f bridge.log
```

Le log affiche un code a 8 caracteres. Sur le telephone : WhatsApp > Appareils connectes > Connecter un appareil > Lier avec un numero de telephone, puis on tape le code.

Si la session est revoquee, supprimer le dossier `auth` et relancer.
