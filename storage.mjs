// Backs up or restores the private "attachments" bucket. Needs Node 20+ (global fetch), no dependencies.
// Usage: node scripts/storage.mjs backup <dir> | node scripts/storage.mjs restore <dir>
// Env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Prints counts only, never file names.
import { mkdir, writeFile, readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const [mode, dir] = process.argv.slice(2);
const base = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = 'attachments';
if (!['backup', 'restore'].includes(mode) || !dir || !base || !key) {
  console.error('Usage: storage.mjs backup|restore <dir> (needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)');
  process.exit(2);
}
const auth = { apikey: key, Authorization: `Bearer ${key}` };
const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
const mimes = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.heic': 'image/heic', '.pdf': 'application/pdf' };

async function list(prefix) {
  const out = [];
  for (let offset = 0; ; offset += 100) {
    const r = await fetch(`${base}/storage/v1/object/list/${bucket}`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix, limit: 100, offset, sortBy: { column: 'name', order: 'asc' } }),
    });
    if (!r.ok) throw new Error(`list failed: ${r.status}`);
    const items = await r.json();
    for (const it of items) {
      const p = prefix ? `${prefix}/${it.name}` : it.name;
      if (it.id === null) out.push(...(await list(p)));
      else if (!p.endsWith('.emptyFolderPlaceholder')) out.push({ path: p, size: it.metadata?.size ?? 0 });
    }
    if (items.length < 100) break;
  }
  return out;
}

async function walk(root, rel = '') {
  const out = [];
  for (const e of await readdir(path.join(root, rel), { withFileTypes: true })) {
    const p = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...(await walk(root, p)));
    else out.push(p);
  }
  return out;
}

let files = 0, bytes = 0;
if (mode === 'backup') {
  for (const f of await list('')) {
    const r = await fetch(`${base}/storage/v1/object/${bucket}/${enc(f.path)}`, { headers: auth });
    if (!r.ok) throw new Error(`download failed: ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer());
    if (f.size && buf.length !== f.size) throw new Error('size mismatch on a downloaded file');
    const dest = path.join(dir, f.path);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, buf);
    files += 1; bytes += buf.length;
  }
} else {
  for (const rel of await walk(dir)) {
    const body = await readFile(path.join(dir, rel));
    const type = mimes[path.extname(rel).toLowerCase()] || 'application/octet-stream';
    const r = await fetch(`${base}/storage/v1/object/${bucket}/${enc(rel)}`, {
      method: 'POST', headers: { ...auth, 'Content-Type': type, 'x-upsert': 'true' }, body,
    });
    if (!r.ok) throw new Error(`upload failed: ${r.status}`);
    files += 1; bytes += (await stat(path.join(dir, rel))).size;
  }
}
console.log(`${files}|${bytes}`);
