'use strict';
// Private production dashboard; public actions remain disabled server-side.
const API='https://mterm2026-559f9bf571b5.herokuapp.com/api/birt/talkseries/admin';
const $=id=>document.getElementById(id);
let token=null, expiry=0, edit=null, busy=false;
const msg=(text,error=false)=>{const box=$('message');box.textContent=text;box.className=error?'status bad':'status';box.hidden=!text;};
const authView=on=>{$('login-panel').hidden=on;$('dashboard').hidden=!on;$('logout').hidden=!on;};
function lock(on){busy=on;document.querySelectorAll('button').forEach(b=>b.disabled=on);}
function resetEventForm(){HTMLFormElement.prototype.reset.call($('event'));}
function clearSession(){token=null;expiry=0;authView(false);$('password').value='';$('sessions').replaceChildren();$('count').textContent='';clearForm();clearSpeakerView();clearSponsorView();clearParticipantView();}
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
function clearForm(){edit=null;setSpeakerReadOnly(false);setSponsorReadOnly(false);resetEventForm();$('session-number').disabled=false;$('edit-title').textContent='New session';}
function speakerInput(){return {name:$('speaker-name').value,affiliation:$('speaker-affiliation').value,designation:$('speaker-designation').value,bio:$('speaker-bio').value};}
function sponsorsInput(){return [1,2].map(slot=>({slot,organization:$('sponsor-'+slot+'-organization').value,speakerName:$('sponsor-'+slot+'-speaker').value,talkTitle:$('sponsor-'+slot+'-title').value,videoType:$('sponsor-'+slot+'-video').value}));}
function fillDetails(row){
 const speaker=row.mainSpeaker||{};for(const [field,id] of [['name','speaker-name'],['affiliation','speaker-affiliation'],['designation','speaker-designation'],['bio','speaker-bio']])$(id).value=speaker[field]||'';
 $('teams-url').value=row.teamsJoinUrl||'';
 for(const slot of [1,2]){const s=(row.sponsorSlots||[]).find(x=>x.slot===slot)||{};$('sponsor-'+slot+'-organization').value=s.organization||'';$('sponsor-'+slot+'-speaker').value=s.speakerName||'';$('sponsor-'+slot+'-title').value=s.talkTitle||'';$('sponsor-'+slot+'-video').value=s.videoType||'none';}
}
function selectDraft(row){edit={year:row.year,number:row.sessionNumber,linkedSponsors:!!Object.keys(row.sponsorLinks||{}).length};$('session-number').value=row.sessionNumber;$('session-number').disabled=true;$('title').value=row.title;$('description').value=row.description||'';$('start').value=localInput(row.startsAt);$('registration-time').value=localInput(row.registrationOpensAt);fillDetails(row);setSpeakerReadOnly(!!row.speakerApplicationId);setSponsorReadOnly(edit.linkedSponsors);$('edit-title').textContent='Edit session '+row.sessionNumber;$('title').focus();}
function makeButton(text,fn){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=text;b.addEventListener('click',fn);return b;}
function render(rows){if(!Array.isArray(rows))throw Error('Invalid session response.');const parent=$('sessions');parent.replaceChildren();$('count').textContent=rows.length+' / 12';
 if(!rows.length){const p=document.createElement('p');p.textContent='No sessions have been created.';parent.append(p);return;}
 for(const r of rows){const item=document.createElement('article');item.className='session';const heading=document.createElement('div');heading.className='heading';const title=document.createElement('h3');title.textContent='Session '+r.sessionNumber+' — '+r.title;const status=document.createElement('span');status.className='chip';status.textContent=r.status;heading.append(title,status);const p=document.createElement('p');p.textContent=formatMYT(r.startsAt)+' · Microsoft Teams · 90 min';const actions=document.createElement('div');actions.className='actions';if(r.status==='draft'){actions.append(makeButton('Edit',()=>selectDraft(r)),makeButton('Approve',()=>transition(r,'approve')));}else if(r.status==='approved'){actions.append(makeButton('Reopen draft',()=>transition(r,'reopen')));}const detail=document.createElement('p');detail.className='summary';const occupied=(r.sponsorSlots||[]).filter(s=>s.organization).length;detail.textContent=(r.mainSpeaker?.name||'Speaker not assigned')+' · '+occupied+'/2 sponsor slots · '+(r.teamsJoinUrl?'Teams link saved':'Teams link pending');item.append(heading,p,detail);if(r.registrationOpensAt){const opening=document.createElement('p');opening.className='summary';opening.textContent='Planned registration: '+formatMYT(r.registrationOpensAt)+' (closed)';item.append(opening);}item.append(actions);parent.append(item);}
}
async function load(){render(await request('/events?year='+encodeURIComponent($('year').value)));}
async function run(fn){if(busy)return;lock(true);msg('');try{await fn();}catch(e){msg(e.message||'Request failed.',true);}finally{lock(false);}}
async function transition(row,action){if(!confirm(action==='approve'?'Approve this draft? It will remain private.':'Reopen this approved session for editing?'))return;await run(async()=>{await request('/events/'+row.year+'/'+row.sessionNumber+'/'+action,'POST');clearForm();await load();msg('Session '+(action==='approve'?'approved.':'reopened.'));});}
$('login').addEventListener('submit',e=>{e.preventDefault();run(async()=>{const password=$('password').value;$('password').value='';try{const data=await request('/login','POST',{password},false);if(!/^[a-f0-9]{64}$/.test(data.token)||!Number.isFinite(Date.parse(data.expiresAt))||Date.parse(data.expiresAt)<=Date.now())throw Error('Invalid sign-in response.');token=data.token;expiry=Date.parse(data.expiresAt);authView(true);showModule('events');await load();}catch(e){clearSession();throw e;}});});
$('logout').addEventListener('click',()=>run(async()=>{try{await request('/logout','POST');msg('Signed out.');}catch(e){msg('Signed out locally; server session could not be revoked.',true);}finally{clearSession();}}));
$('refresh').addEventListener('click',()=>run(load));$('new').addEventListener('click',clearForm);$('reset').addEventListener('click',clearForm);
$('event').addEventListener('submit',e=>{e.preventDefault();run(async()=>{const input={year:Number($('year').value),sessionNumber:Number($('session-number').value),title:$('title').value,description:$('description').value,startsAt:$('start').value+':00+08:00',mainSpeaker:speakerInput(),teamsJoinUrl:$('teams-url').value,sponsorSlots:sponsorsInput()};if($('registration-time').value)input.registrationOpensAt=$('registration-time').value+':00+08:00';if(edit?.linkedSponsors)delete input.sponsorSlots;const updating=!!edit;await request(updating?'/events/'+edit.year+'/'+edit.number:'/events',updating?'PUT':'POST',input);clearForm();await load();msg('Draft saved. Registration remains closed.');});});
let directoryRows=[],applicationRows=[];
function setSpeakerReadOnly(on){for(const id of ['speaker-name','speaker-affiliation','speaker-designation','speaker-bio'])$(id).readOnly=on;}
function showModule(name){for(const key of ['events','speakers','sponsors','participants']){const view={events:'events-view',speakers:'speaker-view',sponsors:'sponsor-view',participants:'participant-view'}[key];$(view).hidden=name!==key;const b=$('view-'+key);b.className=name===key?'':'secondary';b.setAttribute('aria-pressed',String(name===key));}}
function setSponsorReadOnly(on){for(const n of [1,2]){for(const k of ['organization','speaker','title'])$('sponsor-'+n+'-'+k).readOnly=on;$('sponsor-'+n+'-video').disabled=on;}}
function clearSpeakerView(){directoryRows=[];applicationRows=[];for(const id of ['directory-list','application-list','speaker-linked'])$(id).replaceChildren();for(const id of ['directory-form','application-form'])HTMLFormElement.prototype.reset.call($(id));$('app-speaker').replaceChildren(new Option('Select speaker',''));showModule('events');}
function paragraph(text){const p=document.createElement('p');p.textContent=text;p.style.overflowWrap='anywhere';return p;}
function entry(title,lines){const item=document.createElement('article');item.className='session';const h=document.createElement('h3');h.textContent=title;item.append(h,...lines.map(paragraph));return item;}
function formData(id){return Object.fromEntries(new FormData($(id)).entries());}
function actionButton(text,fn){return makeButton(text,()=>run(fn));}
async function refreshSpeakers(){
 const [directory,applications,events]=await Promise.all([request('/speakers'),request('/speaker-applications'),request('/events?year=2027')]);
 if(![directory,applications,events].every(Array.isArray))throw Error('Invalid speaker management response.');
 directoryRows=directory;applicationRows=applications;
 const select=$('app-speaker'),selected=select.value;select.replaceChildren(new Option('Select speaker',''),...directory.map(s=>new Option(s.name+' — '+s.institution,s._id)));if(directory.some(s=>s._id===selected))select.value=selected;
 const list=$('directory-list');list.replaceChildren();
 if(!directory.length)list.append(paragraph('No speakers recorded.'));
 for(const s of directory){const item=entry(s.name,[s.designation+' · '+s.institution,s.country,s.email,s.bio].filter(Boolean));const profiles=Object.entries({Photo:s.photoUrl,CV:s.cvUrl,ORCID:s.orcidUrl,Scopus:s.scopusUrl,'Google Scholar':s.scholarUrl,LinkedIn:s.linkedinUrl}).filter(([,v])=>v);if(profiles.length){const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Profile links (private)';details.append(summary,...profiles.map(([k,v])=>paragraph(k+': '+v)));item.append(details);}list.append(item);}
 const apps=$('application-list');apps.replaceChildren();
 if(!applications.length)apps.append(paragraph('No applications recorded.'));
 const drafts=events.filter(e=>e.status==='draft'&&!e.speakerApplicationId);
 for(const a of applications){
  const item=entry(a.title,[a.speakerName+' · '+a.source.replace('_',' '),a.status+' · '+a.invitationState.replaceAll('_',' '),'Preferred month: '+(a.preferredMonth||'Flexible'),'Recording: '+a.recordingConsent+' · publication: '+a.publicationConsent]);
  const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Abstract, disclosure and notes';details.append(summary,paragraph(a.abstract),paragraph('Conflict: '+a.conflictDisclosure));if(a.reviewNote)details.append(paragraph('Review: '+a.reviewNote));if(a.invitationNote)details.append(paragraph('Invitation: '+a.invitationNote));item.append(details);
  const actions=document.createElement('div');actions.className='actions';
  const base='/speaker-applications/'+encodeURIComponent(a._id);
  if(a.status==='pending')for(const [decision,label] of [['approved','Approve'],['rejected','Reject']])actions.append(actionButton(label,async()=>{const note=prompt(label+' application? Enter a review note (optional).','');if(note===null)return;await request(base+'/review','POST',{decision,note});await refreshSpeakers();msg('Manual review recorded. Nothing published.');}));
  if(a.invitationState==='draft_prepared')for(const [response,label] of [['accepted','Record acceptance'],['declined','Record decline']])actions.append(actionButton(label,async()=>{const note=prompt('Record an actual manually received response. No invitation will be sent. Optional note:','');if(note===null)return;await request(base+'/invitation','POST',{response,note});await refreshSpeakers();msg('Manual response recorded.');}));
  if(a.status==='approved'&&(a.source!=='invited'||a.invitationState==='accepted')&&drafts.length){const sel=document.createElement('select');sel.setAttribute('aria-label','Draft session for '+a.title);sel.append(...drafts.map(e=>new Option('Session '+e.sessionNumber+' — '+e.title,e.sessionNumber)));actions.append(sel,actionButton('Assign speaker',async()=>{if(!confirm('Assign this speaker to the selected private draft? Existing unlinked speaker text will be replaced.'))return;await request(base+'/assign','POST',{sessionNumber:Number(sel.value)});clearForm();await refreshSpeakers();msg('Speaker assigned to private draft. Talk title and schedule unchanged.');}));}
  item.append(actions);apps.append(item);
 }
 const linked=$('speaker-linked');linked.replaceChildren();const rows=events.filter(e=>e.speakerApplicationId);
 if(!rows.length)linked.append(paragraph('No linked sessions.'));
 for(const row of rows){const item=entry('Session '+row.sessionNumber+' — '+row.title,[row.mainSpeaker?.name||'Speaker',row.status]);if(row.status==='draft')item.append(actionButton('Remove assignment',async()=>{if(!confirm('Remove the linked speaker from this private draft?'))return;await request('/speaker-detach','POST',{sessionNumber:row.sessionNumber});clearForm();await refreshSpeakers();msg('Speaker assignment removed.');}));linked.append(item);}
}
$('view-events').addEventListener('click',()=>run(async()=>{showModule('events');await load();}));
$('view-speakers').addEventListener('click',()=>run(async()=>{showModule('speakers');await refreshSpeakers();}));
$('speaker-refresh').addEventListener('click',()=>run(refreshSpeakers));
$('directory-form').addEventListener('submit',e=>{e.preventDefault();run(async()=>{await request('/speakers','POST',formData('directory-form'));HTMLFormElement.prototype.reset.call($('directory-form'));await refreshSpeakers();msg('Speaker added privately.');});});
$('application-form').addEventListener('submit',e=>{e.preventDefault();run(async()=>{await request('/speaker-applications','POST',formData('application-form'));HTMLFormElement.prototype.reset.call($('application-form'));await refreshSpeakers();msg('Application recorded privately. No invitation sent.');});});
const benefitLabels={poster:'Poster recognition',website:'Website recognition',recognition:'Session recognition',materials:'Approved materials',report:'Post-event report',certificate:'Appreciation certificate',digest:'Research Digest recognition',partnerRecognition:'Annual partner recognition'};
const money=sen=>new Intl.NumberFormat('en-MY',{style:'currency',currency:'MYR'}).format(sen/100);
function clearSponsorView(){for(const id of ['organization-list','sponsorship-list','sponsor-reservations','sponsor-invoice-list'])$(id).replaceChildren();for(const id of ['organization-form','sponsorship-form'])HTMLFormElement.prototype.reset.call($(id));$('spon-org').replaceChildren(new Option('Select company',''));}
async function refreshSponsors(){
 const [orgs,apps,events,invoices]=await Promise.all([request('/sponsors'),request('/sponsorships'),request('/events?year=2027'),request('/sponsor-invoices')]);
 if(![orgs,apps,events,invoices].every(Array.isArray))throw Error('Invalid sponsorship response');
 const choice=$('spon-org'),old=choice.value;choice.replaceChildren(new Option('Select company',''),...orgs.map(x=>new Option(x.organization,x._id)));if(orgs.some(x=>x._id===old))choice.value=old;
 const list=$('organization-list');list.replaceChildren();if(!orgs.length)list.append(paragraph('No sponsor companies recorded.'));
 for(const x of orgs)list.append(entry(x.organization,[x.country+' · '+x.category,x.contactName+' · '+x.email,x.description,x.website,x.logoUrl].filter(Boolean)));
 const appList=$('sponsorship-list');appList.replaceChildren();if(!apps.length)appList.append(paragraph('No sponsorship applications recorded.'));
 for(const a of apps){
  const item=entry(a.organization,[a.packageType+' · '+a.status,'Planned sessions: '+a.sessionNumbers.join(', '),a.presenter+' — '+a.talkTitle,a.videoType==='none'?'No video':a.videoType+' video · 30-second allowance',a.quoteSen==null?'Fee not agreed':money(a.quoteSen)+' · manually recorded fee']);
  const detail=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Media and review notes';detail.append(summary,...[a.videoUrl&&'Video: '+a.videoUrl,a.slidesUrl&&'Slides: '+a.slidesUrl,a.notes,a.reviewNote].filter(Boolean).map(paragraph));item.append(detail);
  const base='/sponsorships/'+encodeURIComponent(a._id),actions=document.createElement('div');actions.className='actions';
  if(a.status==='pending')actions.append(actionButton('Set agreed fee',async()=>{const value=prompt('Enter the manually agreed total in RM before approval.',a.quoteSen==null?'':String(a.quoteSen/100));if(value===null)return;if(!/^\d+(?:\.\d{1,2})?$/.test(value.trim()))throw Error('Enter a valid RM amount.');await request(base+'/quote','POST',{quoteSen:Math.round(Number(value)*100)});await refreshSponsors();msg('Agreed fee recorded privately.');}));
  if(a.status==='pending')for(const [decision,label] of [['approved','Approve'],['rejected','Reject']])actions.append(actionButton(label,async()=>{const note=prompt(label+' privately? Optional note:','');if(note===null)return;const videoReviewed=decision==='approved'&&!!a.videoUrl&&confirm('Have you manually reviewed the video and verified it fits the 30-second allowance?');const slidesReviewed=decision==='approved'&&!!a.slidesUrl&&confirm('Have you manually reviewed the slides?');await request(base+'/review','POST',{decision,note,videoReviewed,slidesReviewed});await refreshSponsors();msg('Manual decision recorded. Nothing published.');}));
  if(a.status==='approved'){
   const available=events.filter(e=>e.status==='draft'&&a.sessionNumbers.includes(e.sessionNumber)&&!Object.values(e.sponsorLinks||{}).some(l=>l.sponsorId===a.sponsorId)).flatMap(e=>[1,2].filter(n=>!e.sponsorLinks?.[String(n)]&&!(e.sponsorSlots||[]).some(s=>s.slot===n&&s.organization)).map(n=>({e,n})));
   if(available.length){const sel=document.createElement('select');sel.setAttribute('aria-label','Available slot for '+a.organization);sel.append(...available.map(({e,n})=>new Option('Session '+e.sessionNumber+' · Sponsor '+n,e.sessionNumber+':'+n)));actions.append(sel,actionButton('Reserve slot',async()=>{const [sessionNumber,slot]=sel.value.split(':').map(Number);if(!confirm('Reserve this private slot? This is not payment confirmation.'))return;const competitionChecked=confirm('Confirm that the other sponsor, if any, is not a competitor.');if(!competitionChecked)return;await request(base+'/assign','POST',{sessionNumber,slot,competitionChecked});clearForm();await refreshSponsors();msg('Private slot reserved. No publication or payment confirmation.');}));}
   if(a.quoteSen!=null&&!invoices.some(i=>i.sponsorshipId===a._id))actions.append(actionButton('Create draft invoice',async()=>{if(!confirm('Create an internal draft invoice for '+money(a.quoteSen)+'? It will not be issued or sent.'))return;await request(base+'/invoice','POST');await refreshSponsors();msg('Internal draft invoice created.');}));
   const check=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent='Benefit tracking (manual)';check.append(legend);const inputs={};for(const [key,label] of Object.entries(benefitLabels)){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.style.width='auto';c.checked=!!a.benefits?.[key];inputs[key]=c;l.append(c,document.createTextNode(' '+label));check.append(l);}check.append(actionButton('Save benefits',async()=>{await request(base+'/benefits','POST',{benefits:Object.fromEntries(Object.entries(inputs).map(([k,c])=>[k,c.checked]))});await refreshSponsors();msg('Benefit checklist updated.');}));item.append(check);
  }
  item.append(actions);appList.append(item);
 }
 const reserved=$('sponsor-reservations');reserved.replaceChildren();for(const e of events)for(const [key,l] of Object.entries(e.sponsorLinks||{})){const slot=Number(key),s=(e.sponsorSlots||[]).find(x=>x.slot===slot);const item=entry('Session '+e.sessionNumber+' · Sponsor '+slot,[s?.organization||'Sponsor',e.status+' · private reservation']);if(e.status==='draft')item.append(actionButton('Remove reservation',async()=>{if(!confirm('Remove this private slot reservation?'))return;await request('/sponsor-detach','POST',{sessionNumber:e.sessionNumber,slot});clearForm();await refreshSponsors();msg('Reservation removed.');}));reserved.append(item);}if(!reserved.children.length)reserved.append(paragraph('No linked reservations.'));
 const inv=$('sponsor-invoice-list');inv.replaceChildren();if(!invoices.length)inv.append(paragraph('No draft invoices.'));for(const i of invoices)inv.append(entry(i.organization,[i.reference,money(i.amountSen)+' · '+i.status]));
}
$('view-sponsors').addEventListener('click',()=>run(async()=>{showModule('sponsors');await refreshSponsors();}));
$('sponsor-refresh').addEventListener('click',()=>run(refreshSponsors));
$('organization-form').addEventListener('submit',e=>{e.preventDefault();run(async()=>{await request('/sponsors','POST',formData('organization-form'));HTMLFormElement.prototype.reset.call($('organization-form'));await refreshSponsors();msg('Company recorded privately.');});});
$('sponsorship-form').addEventListener('submit',e=>{e.preventDefault();run(async()=>{const {sessions,fee,...fields}=formData('sponsorship-form');const sessionNumbers=sessions.split(',').map(x=>Number(x.trim()));const quoteSen=fee===''?null:Math.round(Number(fee)*100);await request('/sponsorships','POST',{...fields,sessionNumbers,quoteSen});HTMLFormElement.prototype.reset.call($('sponsorship-form'));await refreshSponsors();msg('Sponsorship application recorded privately.');});});
let peoplePage=1,registrationPage=1,peopleSearch='',registrationFilters={q:'',session:'',status:''};
function clearParticipantView(){
 for(const id of ['registration-stats','registration-session-stats','people-list','registration-list'])$(id).replaceChildren();
 for(const id of ['registration-form','people-search','registration-search'])HTMLFormElement.prototype.reset.call($(id));
 $('reg-session').replaceChildren(new Option('Select approved session',''));$('registration-filter').replaceChildren(new Option('All sessions',''));
 for(const id of ['people','registration']){$(id+'-page').textContent='';$(id+'-prev').hidden=true;$(id+'-next').hidden=true;}
 peoplePage=registrationPage=1;peopleSearch='';registrationFilters={q:'',session:'',status:''};
}
function queryString(data){return '?'+new URLSearchParams(data).toString();}
function pageControls(id,data){$(id+'-page').textContent=data.total+' matching · page '+data.page+' of '+Math.max(1,Math.ceil(data.total/data.pageSize));$(id+'-prev').hidden=data.page<=1;$(id+'-next').hidden=data.page*data.pageSize>=data.total;}
function populatePerson(p){for(const field of ['fullName','email','country','organization','designation','interests'])$('reg-'+field).value=(field==='email'?p.emailNormalized:p[field])||'';$('reg-privacy').checked=false;$('reg-announcements').checked=false;$('reg-recording').value='pending';$('reg-session').focus();}
async function loadPeople(){
 const data=await request('/participants'+queryString({q:peopleSearch,page:peoplePage}));if(!Array.isArray(data.rows))throw Error('Invalid directory response');
 const list=$('people-list');list.replaceChildren();if(!data.rows.length)list.append(paragraph('No matching participants.'));
 for(const p of data.rows){const item=entry(p.fullName,[p.emailNormalized,p.country+' · '+p.organization+' · '+p.designation,p.emailVerified?'Email verified':'Email unverified']);item.append(makeButton('Use details',()=>populatePerson(p)));list.append(item);}pageControls('people',data);
}
async function loadRegistrations(){
 const data=await request('/registrations'+queryString({...registrationFilters,page:registrationPage}));if(!Array.isArray(data.rows))throw Error('Invalid registrations response');
 const list=$('registration-list');list.replaceChildren();if(!data.rows.length)list.append(paragraph('No matching registrations.'));
 for(const r of data.rows){const p=r.participant,item=entry('Session '+r.sessionNumber+' · '+p.fullName,[r.eventTitle,p.emailNormalized+' · '+p.country,r.status+' · '+(p.emailVerified?'email verified':'email unverified'), 'Recorded: '+formatMYT(r.registeredAt),'Recording consent: '+r.recordingConsent+' · announcements requested: '+(r.announcementsOptIn?'yes':'no')]);if(r.status==='active')item.append(actionButton('Cancel registration',async()=>{if(!confirm('Cancel this registration? No notification will be sent.'))return;await request('/registrations/'+encodeURIComponent(r._id)+'/cancel','POST');await refreshParticipants();msg('Registration cancelled. No email sent.');}));list.append(item);}pageControls('registration',data);
}
async function refreshParticipants(){
 const [events,stats]=await Promise.all([request('/events?year=2027'),request('/registration-stats')]);
 if(!Array.isArray(events)||!Array.isArray(stats.sessions))throw Error('Invalid registration statistics');
 const reg=$('reg-session'),sel=reg.value;const eligible=events.filter(e=>['approved','published','live'].includes(e.status)&&Date.parse(e.endsAt)>Date.now());reg.replaceChildren(new Option('Select approved session',''),...eligible.map(e=>new Option('Session '+e.sessionNumber+' — '+e.title,e.sessionNumber)));if(eligible.some(e=>String(e.sessionNumber)===sel))reg.value=sel;
 const filter=$('registration-filter');filter.replaceChildren(new Option('All sessions',''),...events.map(e=>new Option('Session '+e.sessionNumber+' — '+e.title,e.sessionNumber)));filter.value=registrationFilters.session;
 $('registration-stats').replaceChildren(paragraph(stats.participants+' unique participants · '+stats.active+' active registrations · '+stats.cancelled+' cancelled registrations'));
 $('registration-session-stats').replaceChildren(...stats.sessions.map(e=>paragraph('Session '+e.sessionNumber+' — '+e.title+': '+e.active+' active, '+e.cancelled+' cancelled')));
 await Promise.all([loadPeople(),loadRegistrations()]);
}
$('view-participants').addEventListener('click',()=>run(async()=>{showModule('participants');await refreshParticipants();}));
$('participant-refresh').addEventListener('click',()=>run(refreshParticipants));
$('people-search').addEventListener('submit',e=>{e.preventDefault();run(async()=>{peopleSearch=$('people-q').value;peoplePage=1;await loadPeople();});});
$('registration-search').addEventListener('submit',e=>{e.preventDefault();run(async()=>{registrationFilters={q:$('registration-q').value,session:$('registration-filter').value,status:$('registration-status').value};registrationPage=1;await loadRegistrations();});});
for(const [id,delta] of [['prev',-1],['next',1]]){$('people-'+id).addEventListener('click',()=>run(async()=>{peoplePage=Math.max(1,peoplePage+delta);await loadPeople();}));$('registration-'+id).addEventListener('click',()=>run(async()=>{registrationPage=Math.max(1,registrationPage+delta);await loadRegistrations();}));}
$('registration-form').addEventListener('submit',e=>{e.preventDefault();run(async()=>{const data=formData('registration-form');data.sessionNumber=Number(data.sessionNumber);data.privacyConsent=$('reg-privacy').checked;data.announcementsOptIn=$('reg-announcements').checked;await request('/registrations','POST',data);HTMLFormElement.prototype.reset.call($('registration-form'));peoplePage=registrationPage=1;await refreshParticipants();msg('Registration recorded privately. Email verification and notifications remain disabled.');});});
$('registration-export').addEventListener('click',()=>run(async()=>{if(!confirm('Download matching private participant data for authorized administration?'))return;const data=await request('/registration-export'+queryString(registrationFilters));if(typeof data.csv!=='string')throw Error('Invalid CSV response');const url=URL.createObjectURL(new Blob([data.csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='birtlab-talkseries-2027-registrations.csv';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);msg(data.count+' matching registration records prepared for download.');}));
window.addEventListener('pagehide',()=>{token=null;expiry=0;});
window.addEventListener('pageshow',e=>{if(e.persisted){clearSession();msg('Sign in again to continue.');}});



