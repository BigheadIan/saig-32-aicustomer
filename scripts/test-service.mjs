import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {services, ownerId, issueToken, requestData, transition, publicTicket} from '../backend/src/services/bagongRequests.mjs';
const id=randomUUID(),owner=ownerId(issueToken());
const input={id,confirmed:true,lang:'en',place:'lobby',service:'towels',qty:2,note:'Two towels please'};
const create=patch=>requestData({...input,...patch},owner);
const ticket=create({});
assert.equal(ticket.status,'WAITING');
assert.equal(ticket.slots.qty,2);
assert.equal(create({}).caseNumber,ticket.caseNumber);
assert.notEqual(requestData(input,ownerId(issueToken())).caseNumber,ticket.caseNumber);
assert.notEqual(create({id:randomUUID()}).caseNumber,ticket.caseNumber);
for(const service of Object.keys(services))assert.equal(create({service}).caseType,'hotel_'+service);
for(const patch of [{service:'constructor'},{service:'__proto__'},{service:{}},{id:'bad'},{confirmed:false},{confirmed:'true'},
  {place:'room'},{lang:'other'},{qty:10},{qty:0},{qty:1.5},{note:null},{service:'message',note:'   '},
  ...['Room 501','房号 ３１１','护照','test@example.invalid','123 456 789','<b>hi</b>','https://example.org','a'.repeat(241)].map(note=>({note}))]){
  assert.equal(create(patch),null);
}
const accept={action:'accept'},resolve={status:'RESOLVED',resolution:'Ready for pickup.'},close={status:'CLOSED'};
assert.equal(transition(ticket,resolve,'staff'),null);
const active={...ticket,...transition(ticket,accept,'staff')};
assert.equal(active.status,'IN_PROGRESS');
assert.equal(transition(active,accept,'other'),null);
assert.equal(transition(active,resolve,'other'),null);
assert.equal(transition(active,{...resolve,resolution:'Room 505'},'staff'),null);
assert.equal(transition(active,close,'staff'),null);
assert.equal(publicTicket({...active,resolution:'internal'}).reply,'');
const done={...active,...transition(active,resolve,'staff')};
assert.equal(publicTicket(done).reply,'Ready for pickup.');
assert(!('description' in publicTicket(done)) && !('assigneeId' in publicTicket(done)));
assert.equal(transition(done,close,'staff').status,'CLOSED');
assert.equal(transition(done,close,'other'),null);
console.log('PASS: all nine services, confirmation, input checks, ownership, replay keys, staff transitions, public fields');
