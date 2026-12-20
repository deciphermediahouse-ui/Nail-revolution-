// Provider-independent server contracts. Not deployed as an endpoint.
import { randomUUID } from 'node:crypto';
export const eventTypes = new Set(['booking.requested','appointment.confirmed','appointment.rescheduled','appointment.cancelled','appointment.reminder','appointment.completed','feedback.requested','academy.enquiry','marketing.opt_in']);
export function validateRequest(input, today=new Date().toISOString().slice(0,10)) {
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('invalid_request');
  const text=(key,max)=>{if(typeof input[key]!=='string')throw new Error('invalid_'+key);const value=input[key].trim();if(!value||value.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value))throw new Error('invalid_'+key);return value};
  const name=text('name',80),phone=text('phone',18),date=text('date',10),service=text('service',40),time=text('time',20);
  if(!/^\+?[0-9 ()-]+$/.test(phone)||phone.replace(/\D/g,'').length<10||phone.replace(/\D/g,'').length>13)throw new Error('invalid_phone');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date||date<today)throw new Error('invalid_date');
  if(!['gel-polish','nail-extensions','custom-nail-art','nail-care','lashes','consultation'].includes(service))throw new Error('invalid_service');
  if(!['Morning','Afternoon','Evening','Flexible'].includes(time))throw new Error('invalid_time');
  if(input.consent!==true)throw new Error('consent_required');
  if(input.remarks!==undefined&&typeof input.remarks!=='string')throw new Error('invalid_remarks');
  const remarks=(input.remarks||'').trim();if(remarks.length>1500)throw new Error('invalid_remarks');
  return {name,phone,date,service,time,remarks,consent:true};
}
export function makeEvent(type,entityId,details={},idempotencyKey=randomUUID()){
 if(!eventTypes.has(type))throw new Error('unsupported_event');
 if(typeof entityId!=='string'||!entityId||entityId.length>100)throw new Error('invalid_entity');
 if(typeof idempotencyKey!=='string'||!/^[a-zA-Z0-9_-]{8,100}$/.test(idempotencyKey))throw new Error('invalid_idempotency_key');
 return {version:1,event_id:randomUUID(),type,entity_id:entityId,idempotency_key:idempotencyKey,occurred_at:new Date().toISOString(),details};
}
// Supply a provider-specific transport only after Big Funnel's authentication,
// exact API schema, webhook signatures and retry/idempotency contract are verified.
export class CrmAdapter {
 constructor({transport}={}){this.transport=transport}
 async dispatch(event){if(!this.transport)return {delivered:false,reason:'not_configured'};if(!eventTypes.has(event.type))throw new Error('unsupported_event');return this.transport(event)}
}
