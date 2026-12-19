// Standalone reviewer build. The integrated platform uses PostgreSQL instead.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanNote, transition, publicTicket } from './src/services/bagongRequests.mjs';

export function openStore(dir = fileURLToPath(new URL('../.local/', import.meta.url))) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(dir, 'bagong.sqlite'));
  db.exec(`
    PRAGMA busy_timeout = 3000;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS tickets (
      number TEXT PRIMARY KEY, owner TEXT NOT NULL, payload TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS tickets_by_owner ON tickets(owner);
    CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY, owner TEXT UNIQUE NOT NULL,
      state TEXT NOT NULL CHECK(state IN ('waiting','active'))
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY, chat TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
      sender TEXT NOT NULL, body TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS messages_by_chat ON messages(chat,id);
  `);
  const get = number => typeof number === 'string' && db.prepare('SELECT * FROM tickets WHERE number=?').get(number);
  const parse = row => JSON.parse(row.payload);
  const chatFor = owner => db.prepare('SELECT id,state FROM chats WHERE owner=?').get(owner);
  const messages = db.prepare('SELECT sender,body FROM messages WHERE chat=? ORDER BY id');
  const view = row => row ? { ...row, messages: messages.all(row.id) } : null;
  const desk = () => db.prepare('SELECT id,state FROM chats ORDER BY rowid DESC').all().map(view);
  function transact(fn) {
    db.exec('BEGIN IMMEDIATE');
    try { const result = fn(); db.exec('COMMIT'); return result; }
    catch (error) { db.exec('ROLLBACK'); throw error; }
  }
  return {
    close: () => db.close(),
    count: () => db.prepare('SELECT count(*) n FROM tickets').get().n,
    list: owner => db.prepare('SELECT payload FROM tickets WHERE owner=? ORDER BY rowid DESC LIMIT 20')
      .all(owner).map(row => publicTicket(parse(row))),
    all: () => db.prepare('SELECT payload FROM tickets ORDER BY rowid DESC').all().map(row => {
      const item = parse(row);
      return { ...publicTicket(item), description: item.description };
    }),
    create: (owner, body) => transact(() => {
      const existing = get(body.caseNumber);
      if (existing) return existing.owner === owner && parse(existing).description === body.description
        ? publicTicket(parse(existing)) : null;
      const item = { ...body, updatedAt: new Date() };
      db.prepare('INSERT INTO tickets VALUES (?,?,?)').run(body.caseNumber, owner, JSON.stringify(item));
      return publicTicket(item);
    }),
    patch: input => transact(() => {
      const row = get(input.number);
      if (!row) return false;
      const item = parse(row);
      const change = transition(item, input, 'preview');
      if (!change) return false;
      const updated = { ...item, ...change, updatedAt: new Date() };
      db.prepare('UPDATE tickets SET payload=? WHERE number=?').run(JSON.stringify(updated), input.number);
      return true;
    }),
    // Only the local staff endpoint can select a conversation by ID.
    chat: (owner, input) => transact(() => {
      const staff = owner === null;
      const action = input.action;
      if (!staff && action === 'join') {
        db.prepare("INSERT OR IGNORE INTO chats VALUES (?,?,'waiting')").run(randomUUID(),owner);
      } else if (action !== 'list') {
        const row = staff ? (typeof input.id === 'string' && db.prepare('SELECT id,state FROM chats WHERE id=?').get(input.id)) : chatFor(owner);
        if (!row) return null;
        if (staff && action === 'accept' && row.state === 'waiting') {
          db.prepare("UPDATE chats SET state='active' WHERE id=?").run(row.id);
        } else if (action === 'send' && row.state === 'active') {
          const text = cleanNote(input.body);
          if (!text || /[护護]照|[证證]件|身[份分][证證]|passport/iu.test(text.replace(/[\s._-]/g,''))) return null;
          db.prepare('INSERT INTO messages(chat,sender,body) VALUES (?,?,?)').run(row.id, staff ? 'agent' : 'guest', text);
        } else if (action === 'end') {
          db.prepare('DELETE FROM chats WHERE id=?').run(row.id);
        } else return null;
      }
      return staff ? { chats: desk() } : { chat: view(chatFor(owner)) };
    })
  };
}
