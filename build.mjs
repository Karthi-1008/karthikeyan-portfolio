import fs from 'node:fs';
import path from 'node:path';

const OUT = 'dist';
const COPY_ITEMS = ['index.html', 'style.css', 'app.js', 'assets', 'data'];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const item of COPY_ITEMS) {
  fs.cpSync(item, path.join(OUT, item), { recursive: true });
}

const profile = JSON.parse(fs.readFileSync('profile.json', 'utf8'));
profile.contact = profile.contact || {};

// Optional local-only fallback (gitignored) for local builds
let local = {};
if (fs.existsSync('profile.local.json')) {
  try {
    local = JSON.parse(fs.readFileSync('profile.local.json', 'utf8'));
  } catch (err) {
    console.warn('Could not parse profile.local.json:', err.message);
  }
}

const email = (process.env.CONTACT_EMAIL ?? local.email ?? '').trim();
const phone = (process.env.CONTACT_PHONE ?? local.phone ?? '').trim();
const whatsapp = (process.env.CONTACT_WHATSAPP ?? local.whatsapp ?? '').trim();

if (email) profile.contact.email = email;
if (phone) profile.contact.phone = phone;
if (whatsapp) profile.contact.whatsapp = whatsapp;

fs.writeFileSync(path.join(OUT, 'profile.json'), JSON.stringify(profile, null, 2) + '\n', 'utf8');
console.log(
  `Built ${OUT}/ (email:${Boolean(profile.contact.email)}, phone:${Boolean(profile.contact.phone)}, whatsapp:${Boolean(profile.contact.whatsapp)})`
);
