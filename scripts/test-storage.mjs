// Reopen a real isolated SQLite file. No production credentials or network calls.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { openStore } from '../backend/preview-store.mjs';
import { requestData } from '../backend/src/services/bagongRequests.mjs';

const dir = mkdtempSync(join(tmpdir(), 'bagong-test-'));
let db = openStore(dir);
try {
  const request = requestData({confirmed:true,id:randomUUID(),lang:'zh',service:'towels',qty:2,place:'lobby',note:''},'guest');
  const {number} = db.create('guest',request);
  assert.equal(db.create('guest',request).number,number);
  assert.equal(db.create('other',request),null);
  assert.equal(db.count(),1);
  assert.equal(db.list('other').length,0);
  const {chat} = db.chat('guest',{action:'join'});
  assert.equal(db.chat('guest',{action:'join'}).chat.id,chat.id);
  assert.equal(db.chat('guest',{action:'accept',id:chat.id}),null);
  assert.equal(db.chat('guest',{action:'send',body:'hello'}),null);
  assert.equal(db.chat(null,{id:chat.id,action:'accept'}).chats[0].state,'active');
  assert.equal(db.chat('guest',{action:'send',body:'passport'}),null);
  assert.equal(db.chat('guest',{action:'send',body:'Hello'}).chat.messages.length,1);
  assert.equal(db.chat('other',{action:'list',id:chat.id}).chat,null);
  assert.equal(db.chat(null,{action:'send',id:chat.id,body:'Welcome'}).chats.length,1);
  db.close();
  db = openStore(dir);
  assert.equal(db.list('guest')[0].number,number);
  assert.equal(db.chat('guest',{action:'list'}).chat.messages[1].body,'Welcome');
  assert.equal(db.chat('guest',{action:'end'}).chat,null);
  assert.equal(db.chat(null,{action:'list'}).chats.length,0);
  assert(db.patch({action:'accept',number}));
  assert(!db.patch({action:'accept',number}));
  assert(db.patch({number,status:'RESOLVED',resolution:'Ready in the lobby.'}));
  assert.equal(db.list('guest')[0].reply,'Ready in the lobby.');
  assert(db.patch({number,status:'CLOSED'}));
  console.log('PASS: SQLite reopen, ticket persistence, owner isolation, two-way handoff and closure');
} finally {
  db.close();
  rmSync(dir,{recursive:true,force:true});
}
