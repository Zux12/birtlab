'use strict';
// Private production dashboard; public actions remain disabled server-side.
const API='https://mterm2026-559f9bf571b5.herokuapp.com/api/birt/talkseries/admin';
const $=id=>document.getElementById(id);
let token=null, expiry=0, edit=null, busy=false;
const msg=(text,error=false)=>{const box=$('message');box.textContent=text;box.className=error?'status bad':'status';box.hidden=!text;};
const authView=on=>{$('login-panel').hidden=on;$('dashboard').hidden=!on;$('logout').hidden=!on;};
function lock(on){busy=on;document.querySelectorAll('button').forEach(b=>b.disabled=on);}
function resetEventForm(){HTMLFormElement.prototype.reset.call($('event'));}
function clearSession(){token=null;expiry=0;authView(false);$('password').value='';$('sessions').replaceChildren();$('count').textContent='';clearForm();}
async function request(path,method='GET',body,auth=true){
 if(auth&&(!token||Date.now()>=expiry)){clearSession();throw Error('Session expired. Please sign in again.');}
 const headers={Accept:'application/json'};if(auth)headers.Authorization='Bearer '+token;if(body!==undefined)headers['Content-Type']='application/json';
 let response;try{response=await fetch(API+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});}
 catch{throw Error('Talk Series service is not available. Please try again later.');}
 if(response.status===204)return null;
 let data;try{data=await response.json();}catch{throw Error('Talk Series service is not available.');}
 if(!response.ok){if(response.status===401&&auth)clearSession();throw Error(typeof data.error==='string'?data.error:'Request failed.');}return data;
}
const formatMYT=value=>new Intl.DateTimeFormat('en-MY',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'}).format(new Date(value));
function localInput(value){if(!value)return '';const d=new Date(value);return Number.isFinite(+d)?new Date(+d+8*3600000).toISOString().slice(0,16):'';}
function clearForm(){edit=null;resetEventForm();$('session-number').disabled=false;$('edit-title').textContent='New session';}
function speakerInput(){return {name:$('speaker-name').value,affiliation:$('speaker-affiliation').value,designation:$('speaker-designation').value,bio:$('speaker-bio').value};}
function sponsorsInput(){return [1,2].map(slot=>({slot,organization:$('sponsor-'+slot+'-organization').value,speakerName:$('sponsor-'+slot+'-speaker').value,talkTitle:$('sponsor-'+slot+'-title').value,videoType:$('sponsor-'+slot+'-video').value}));}
function fillDetails(row){
 const speaker=row.mainSpeaker||{};for(const [field,id] of [['name','speaker-name'],['affiliation','speaker-affiliation'],['designation','speaker-designation'],['bio','speaker-bio']])$(id).value=speaker[field]||'';
 $('teams-url').value=row.teamsJoinUrl||'';
 for(const slot of [1,2]){const s=(row.sponsorSlots||[]).find(x=>x.slot===slot)||{};$('sponsor-'+slot+'-organization').value=s.organization||'';$('sponsor-'+slot+'-speaker').value=s.speakerName||'';$('sponsor-'+slot+'-title').value=s.talkTitle||'';$('sponsor-'+slot+'-video').value=s.videoType||'none';}
}
function selectDraft(row){edit={year:row.year,number:row.sessionNumber};$('session-number').value=row.sessionNumber;$('session-number').disabled=true;$('title').value=row.title;$('description').value=row.description||'';$('start').value=localInput(row.startsAt);$('registration-time').value=localInput(row.registrationOpensAt);fillDetails(row);$('edit-title').textContent='Edit session '+row.sessionNumber;$('title').focus();}
function makeButton(text,fn){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=text;b.addEventListener('click',fn);return b;}
function render(rows){if(!Array.isArray(rows))throw Error('Invalid session response.');const parent=$('sessions');parent.replaceChildren();$('count').textContent=rows.length+' / 12';
 if(!rows.length){const p=document.createElement('p');p.textContent='No sessions have been created.';parent.append(p);return;}
 for(const r of rows){const item=document.createElement('article');item.className='session';const heading=document.createElement('div');heading.className='heading';const title=document.createElement('h3');title.textContent='Session '+r.sessionNumber+' — '+r.title;const status=document.createElement('span');status.className='chip';status.textContent=r.status;heading.append(title,status);const p=document.createElement('p');p.textContent=formatMYT(r.startsAt)+' · Microsoft Teams · 90 min';const actions=document.createElement('div');actions.className='actions';if(r.status==='draft'){actions.append(makeButton('Edit',()=>selectDraft(r)),makeButton('Approve',()=>transition(r,'approve')));}else if(r.status==='approved'){actions.append(makeButton('Reopen draft',()=>transition(r,'reopen')));}const detail=document.createElement('p');detail.className='summary';const occupied=(r.sponsorSlots||[]).filter(s=>s.organization).length;detail.textContent=(r.mainSpeaker?.name||'Speaker not assigned')+' · '+occupied+'/2 sponsor slots · '+(r.teamsJoinUrl?'Teams link saved':'Teams link pending');item.append(heading,p,detail);if(r.registrationOpensAt){const opening=document.createElement('p');opening.className='summary';opening.textContent='Planned registration: '+formatMYT(r.registrationOpensAt)+' (closed)';item.append(opening);}item.append(actions);parent.append(item);}
}
async function load(){render(await request('/events?year='+encodeURIComponent($('year').value)));}
async function run(fn){if(busy)return;lock(true);msg('');try{await fn();}catch(e){msg(e.message||'Request failed.',true);}finally{lock(false);}}
async function transition(row,action){if(!confirm(action==='approve'?'Approve this draft? It will remain private.':'Reopen this approved session for editing?'))return;await run(async()=>{await request('/events/'+row.year+'/'+row.sessionNumber+'/'+action,'POST');clearForm();await load();msg('Session '+(action==='approve'?'approved.':'reopened.'));});}
$('login').addEventListener('submit',e=>{e.preventDefault();run(async()=>{const password=$('password').value;$('password').value='';try{const data=await request('/login','POST',{password},false);if(!/^[a-f0-9]{64}$/.test(data.token)||!Number.isFinite(Date.parse(data.expiresAt))||Date.parse(data.expiresAt)<=Date.now())throw Error('Invalid sign-in response.');token=data.token;expiry=Date.parse(data.expiresAt);authView(true);await load();}catch(e){clearSession();throw e;}});});
$('logout').addEventListener('click',()=>run(async()=>{try{await request('/logout','POST');msg('Signed out.');}catch(e){msg('Signed out locally; server session could not be revoked.',true);}finally{clearSession();}}));
$('refresh').addEventListener('click',()=>run(load));$('new').addEventListener('click',clearForm);$('reset').addEventListener('click',clearForm);
$('event').addEventListener('submit',e=>{e.preventDefault();run(async()=>{const input={year:Number($('year').value),sessionNumber:Number($('session-number').value),title:$('title').value,description:$('description').value,startsAt:$('start').value+':00+08:00',mainSpeaker:speakerInput(),teamsJoinUrl:$('teams-url').value,sponsorSlots:sponsorsInput()};if($('registration-time').value)input.registrationOpensAt=$('registration-time').value+':00+08:00';const updating=!!edit;await request(updating?'/events/'+edit.year+'/'+edit.number:'/events',updating?'PUT':'POST',input);clearForm();await load();msg('Draft saved. Registration remains closed.');});});
window.addEventListener('pagehide',()=>{token=null;expiry=0;});
window.addEventListener('pageshow',e=>{if(e.persisted){clearSession();msg('Sign in again to continue.');}});
