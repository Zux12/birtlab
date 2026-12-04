'use strict';
let learningPage=1, learningVersion=0, detailVersion=0;
const roundNames=['Target','Therapeutic effect','Safety'];
const element=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
const myt=d=>d?new Date(d).toLocaleString('en-MY',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'})+' MYT':'';
function learningPath(){return '/pharmaquest'+($('learningActivity')?.value==='antibiotic-challenge'?'/antibiotic-challenge':'');}
function clearLearning(){
  learningVersion++;detailVersion++;learningPage=1;
  for(const id of ['learningRows','learningDetail','learningStatus','learningStats','learningRounds','learningMisses','learningPage'])$(id).replaceChildren();
  $('learningDetail').hidden=true;
}
async function loadLearning(){
  const version=++learningVersion, activeToken=token;
  $('learningStatus').textContent='Loading results…';
  try{
    const data=await request(learningPath()+'?page='+learningPage);
    if(version!==learningVersion || activeToken!==token)return;
    const stats=data.stats, average=v=>typeof v==='number'?v.toFixed(1):'—';
    $('learningStats').replaceChildren(...[['Started',data.started],['Submitted',stats?.submitted||0],['Pass rate',stats?.submitted?(100*stats.passed/stats.submitted).toFixed(1)+'%':'—'],['Average score',stats?average(stats.average)+' / '+data.total:'—']].map(([k,v])=>{
      const item=element('div','');item.className='stat';item.append(element('strong',v),element('small',k));return item;
    }));
    $('learningRounds').replaceChildren(...roundNames.map((name,i)=>element('p',name+' · '+average(stats?.['rounds'+i])+' / '+data.roundSizes[i])));
    $('learningMisses').replaceChildren(...data.misses.map(m=>element('li',m.drug+' · '+m.round+(m.prompt?' · '+m.prompt:'')+' — '+m.count+' missed')));
    if(!data.misses.length)$('learningMisses').append(element('li','No missed questions recorded.'));
    $('learningRows').replaceChildren(...data.items.map(a=>{
      const tr=document.createElement('tr');cell(tr,a.name,a.email);cell(tr,a.studentId);cell(tr,a.state==='active'?'In progress':'Submitted',myt(a.submittedAt||a.startedAt));
      cell(tr,a.result?a.result.score+'/'+data.total+' · '+(a.result.passed?'PASS':'FAIL'):'—');cell(tr,a.mail?.state||'—');
      const td=document.createElement('td'),button=element('button','View');button.className='secondary';button.onclick=()=>openLearning(a._id);td.append(button);tr.append(td);return tr;
    }));
    if(!data.items.length){const tr=document.createElement('tr'),td=element('td','No student attempts yet.');td.colSpan=6;tr.append(td);$('learningRows').append(tr);}
    const pages=Math.max(1,Math.ceil(data.started/data.size));$('learningPage').textContent='Page '+data.page+' of '+pages;
    $('learningPrev').disabled=data.page<=1;$('learningNext').disabled=data.page>=pages;$('learningStatus').textContent='';
  }catch(e){if(version===learningVersion)$('learningStatus').textContent=e.message;}
}
async function openLearning(id) {
  const version=++detailVersion,activeToken=token,panel=$('learningDetail');panel.hidden=false;panel.replaceChildren(element('p','Loading attempt…'));
  try {
    const a=await request(learningPath()+'/'+encodeURIComponent(id));
    if(version!==detailVersion || token!==activeToken)return;
    panel.replaceChildren(element('h3',a.name),element('p',a.studentId+' · '+a.email),element('p','Started '+myt(a.startedAt)));
    if(a.state==='submitted'){
      panel.append(element('p',a.result.score+'/'+a.result.total+' · '+a.result.percent+'% · '+(a.result.passed?'PASS':'FAIL')+' · Submitted '+myt(a.submittedAt)+' ('+a.reason+')'),
        element('p','Email status: '+a.mail+(a.mailError?' · '+a.mailError:'')));
      const dl=element('details','');dl.append(element('summary','Submitted answers'));const list=document.createElement('ol');
      a.questions.forEach(q=>{const li=element('li',q.drug+' · '+roundNames[q.round]);li.append(element('small',q.prompt),element('p','Student answer: '+(q.selected??'Unanswered')),element('small','Correct answer: '+q.answer));list.append(li);});dl.append(list);panel.append(dl);
      if(a.reflectionPrompts.length)panel.append(element('h4','Optional reflections'));
      a.reflectionPrompts.forEach((p,i)=>panel.append(element('p',p+' — '+(a.reflections[i]||'No response'))));
    } else panel.append(element('p','Assessment in progress.'));
    panel.scrollIntoView({block:'start'});
  }catch(e){if(detailVersion===version)panel.replaceChildren(element('p',e.message));}
}
$('learningTab').onclick=()=>switchAdminTab('learning');
$('learningRefresh').onclick=loadLearning;
$('learningPrev').onclick=()=>{if(learningPage>1){learningPage--;loadLearning();}};
$('learningNext').onclick=()=>{learningPage++;loadLearning();};

if($('learningActivity'))$('learningActivity').onchange=()=>{clearLearning();loadLearning();};
