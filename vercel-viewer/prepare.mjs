import { randomBytes, createCipheriv, scryptSync } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const path = process.argv[2], dir = process.argv[3] || 'aa-recap-2026';
if (!path || process.stdin.isTTY) throw Error('Informe o HTML final e forneça a senha pela entrada padrão.');
const password = readFileSync(0, 'utf8').replace(/[\r\n]+$/, '');
if (password.length < 12) throw Error('Use uma senha com pelo menos 12 caracteres.');
const html = readFileSync(path);
const json = html.toString('utf8').match(/<script type="application\/json" id="album-data">([\s\S]*?)<\/script>/);
const album = json && JSON.parse(json[1]);
if (!album?.standalone || !album?.data?.memories?.length) throw Error('Exporte um álbum final pelo editor.');
const salt = randomBytes(16), wrapIV = randomBytes(12), contentIV = randomBytes(12);
const key = scryptSync(password, salt, 32, {N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024});
const dataKey = randomBytes(32);
const wrap = createCipheriv('aes-256-gcm', key, wrapIV);
const wrapped = Buffer.concat([wrap.update(dataKey), wrap.final()]);
const cipher = createCipheriv('aes-256-gcm', dataKey, contentIV);
const payload = Buffer.concat([cipher.update(html), cipher.final()]);
const file = Buffer.concat([Buffer.from('AAR1'), salt, wrapIV, wrap.getAuthTag(), wrapped,
  contentIV, Buffer.alloc(4), cipher.getAuthTag(), payload]);
const template = fileURLToPath(new URL('.', import.meta.url));
for (const folder of ['private', 'public', 'api']) mkdirSync(join(dir, folder), {recursive:true});
for (const file of ['api/album.js','public/robots.txt','package.json','vercel.json']) {
  copyFileSync(join(template,file),join(dir,file));
}
writeFileSync(join(dir,'private','album.bin'), file, {mode:0o600});
console.log('Álbum protegido. Memórias:', album.data.memories.length);
