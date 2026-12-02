import test from 'node:test';
import assert from 'node:assert/strict';
import {validateRequest,makeEvent,CrmAdapter,eventTypes} from '../server/contracts.mjs';
const valid={name:'Test Visitor',phone:'+91 99999 99999',service:'gel-polish',date:'2026-12-20',time:'Afternoon',consent:true,remarks:'Rose manicure'};
test('request validates future preference and strips unexpected fields',()=>{const result=validateRequest({...valid,admin:true},'2026-12-02');assert.equal(result.remarks,'Rose manicure');assert.equal(result.admin,undefined)});
test('request rejects invalid identity, dates, service, consent and oversized notes',()=>{for(const change of [{phone:'no'},{name:''},{date:'2026-02-30'},{date:'2026-01-01'},{service:'unknown'},{consent:false},{remarks:'a'.repeat(1501)}])assert.throws(()=>validateRequest({...valid,...change},'2026-12-02'))});
test('event contracts reject unrecognized events and invalid idempotency keys',()=>{assert.throws(()=>makeEvent('made.up','x'));assert.throws(()=>makeEvent('booking.requested','x',{},'!'));for(const type of eventTypes)assert.equal(makeEvent(type,'request_123').type,type)});
test('CRM cannot claim delivery while unconfigured',async()=>assert.deepEqual(await new CrmAdapter().dispatch(makeEvent('booking.requested','request_123')),{delivered:false,reason:'not_configured'}));
test('CRM uses injected server transport',async()=>{let calls=0;const adapter=new CrmAdapter({transport:async event=>{calls++;return {delivered:true,id:event.event_id}}});const event=makeEvent('academy.enquiry','enquiry_123');assert.equal((await adapter.dispatch(event)).id,event.event_id);assert.equal(calls,1)});
