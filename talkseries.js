'use strict';
const API='https://mterm2026-559f9bf571b5.herokuapp.com/api/birt/talkseries/calendar?year=2027';
const URL_PAGE='https://birtlab.com/talkseries.html';
const $=id=>document.getElementById(id);
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const format=new Intl.DateTimeFormat('en-MY',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'});
const monthFormat=new Intl.DateTimeFormat('en',{timeZone:'Asia/Kuala_Lumpur',month:'numeric'});
const yearFormat=new Intl.DateTimeFormat('en',{timeZone:'Asia/Kuala_Lumpur',year:'numeric'});
let nextEvent=null,clock=null;
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
const parseDate=v=>typeof v==='string'?new Date(v):new Date(NaN);
function valid(v){const a=parseDate(v?.startsAt),b=parseDate(v?.endsAt);return v&&v.year===2027&&Number.isInteger(v.sessionNumber)&&v.sessionNumber>=1&&v.sessionNumber<=12&&typeof v.title==='string'&&v.title.trim()&&['published','live','completed','archived'].includes(v.status)&&Number.isFinite(+a)&&Number.isFinite(+b)&&+b>+a&&yearFormat.format(a)==='2027';}
function renderCalendar(events){
 const grid=$('calendar');grid.replaceChildren();
 for(let i=0;i<12;i++){
  const card=el('article',undefined,'month');card.append(el('h3',months[i]));
  const rows=events.filter(e=>Number(monthFormat.format(parseDate(e.startsAt)))===i+1);
  if(!rows.length){card.append(el('p','Date to be announced'));}else for(const row of rows){
   card.append(el('span',row.status==='live'?'Live':(['completed','archived'].includes(row.status)?'Past talk':'Announced'),'chip'),el('p',row.title,'event-link'),el('p',format.format(parseDate(row.startsAt))+' MYT'));
   if(['published','live'].includes(row.status)&&+parseDate(row.endsAt)>Date.now()){const b=el('button','Add to calendar','btn secondary');b.type='button';b.addEventListener('click',()=>downloadCalendar(row));card.append(b);}
  }
  grid.append(card);
 }
}
function emptyCard(title,description){const card=el('article',undefined,'panel');card.append(el('h3',title),el('p',description));return card;}
function renderPeople(events){
 const speakers=$('speaker-list'),sponsors=$('sponsor-list'),past=$('archive-list');speakers.replaceChildren();sponsors.replaceChildren();past.replaceChildren();
 for(const e of events){
  if(e.speaker&&typeof e.speaker.name==='string'&&e.speaker.name.trim()){const card=emptyCard(e.speaker.name,[e.speaker.designation,e.speaker.affiliation].filter(x=>typeof x==='string'&&x.trim()).join(' · ')||'Main speaker');card.append(el('p',e.title,'sub'));speakers.append(card);}
  for(const s of Array.isArray(e.sponsors)?e.sponsors.filter(s=>s&&typeof s.organization==='string'&&s.organization.trim()):[]){const card=emptyCard(s.organization,typeof s.talkTitle==='string'&&s.talkTitle?s.talkTitle:'Sponsor presentation');card.append(el('p',e.title,'sub'));sponsors.append(card);}
  if(['completed','archived'].includes(e.status)){const card=emptyCard(e.title,format.format(parseDate(e.startsAt))+' MYT');past.append(card);}
 }
 if(!speakers.childElementCount)speakers.append(emptyCard('Speaker announcements coming soon','Confirmed speaker profiles will be added as sessions are published.'));
 if(!sponsors.childElementCount)sponsors.append(emptyCard('Partner announcements coming soon','Confirmed sponsors will be shown here when approved for publication.'));
 if(!past.childElementCount)past.append(emptyCard('No past sessions available yet','This is a new programme for 2027.'));
}
function countdown(){
 if(!nextEvent)return;
 const now=Date.now(),start=+parseDate(nextEvent.startsAt),end=+parseDate(nextEvent.endsAt);
 if(now>=end){$('countdown').textContent='Session ended';$('count-detail').textContent='Check the calendar for future sessions.';clearInterval(clock);return;}
 if(now>=start){$('countdown').textContent='Session in progress';$('count-detail').textContent='Scheduled end: '+format.format(new Date(end))+' MYT';return;}
 const mins=Math.ceil((start-now)/60000),days=Math.floor(mins/1440),hours=Math.floor(mins%1440/60),minutes=mins%60;
 $('countdown').textContent=days+'d '+hours+'h '+minutes+'m';$('count-detail').textContent='Until the scheduled start.';
}
function renderUpcoming(events){
 nextEvent=events.find(e=>['published','live'].includes(e.status)&&+parseDate(e.endsAt)>Date.now())||null;
 if(!nextEvent)return;
 $('next-title').textContent=nextEvent.title;
 $('next-detail').textContent=format.format(parseDate(nextEvent.startsAt))+' MYT · Microsoft Teams · 90 minutes'+(nextEvent.speaker?.name?' · '+nextEvent.speaker.name:'');
 $('add-calendar').hidden=false;
 countdown();clock=setInterval(countdown,30000);
}
function icsText(s){return String(s).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
const icsDate=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
function downloadCalendar(e){
 if(!valid(e))return;
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BIRT Lab//Talk Series 2027//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:birtlab-2027-'+e.sessionNumber+'@birtlab.com','DTSTAMP:'+icsDate(new Date()),'DTSTART:'+icsDate(parseDate(e.startsAt)),'DTEND:'+icsDate(parseDate(e.endsAt)),'SUMMARY:'+icsText(e.title),'DESCRIPTION:'+icsText('BIRT Lab Talk Series 2027. Microsoft Teams. Registration and joining information: '+URL_PAGE),'URL:'+URL_PAGE,'END:VEVENT','END:VCALENDAR'];
 const link=document.createElement('a');const url=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));link.href=url;link.download='birtlab-talk-2027-'+e.sessionNumber+'.ics';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
$('add-calendar').addEventListener('click',()=>{if(nextEvent)downloadCalendar(nextEvent);});
$('share').addEventListener('click',async()=>{const status=$('share-status');status.hidden=false;try{if(navigator.share){await navigator.share({title:'BIRT Lab Talk Series 2027',url:URL_PAGE});status.textContent='Share dialog completed.';}else if(navigator.clipboard){await navigator.clipboard.writeText(URL_PAGE);status.textContent='Page link copied.';}else status.textContent=URL_PAGE;}catch{status.textContent=URL_PAGE;}});
renderCalendar([]);
(async()=>{
 try{
  const response=await fetch(API,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error('unavailable');const data=await response.json();if(data.year!==2027||data.registrationOpen!==false||!Array.isArray(data.events))throw Error('invalid schedule');
  const events=data.events.filter(valid).sort((a,b)=>+parseDate(a.startsAt)-+parseDate(b.startsAt)).slice(0,12);
  renderCalendar(events);renderPeople(events);renderUpcoming(events);$('calendar-status').textContent=events.length?'Published session information · MYT':'No sessions have been published yet. Monthly dates will be announced.';
 }catch{$('calendar-status').textContent='Live schedule is temporarily unavailable. Please check again later.';}
})();
