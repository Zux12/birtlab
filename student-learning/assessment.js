'use strict';
(() => {
  const activityId=document.documentElement.dataset.activity || 'dsl6';
  const isAntibiotic=activityId==='antibiotic-challenge';
  const activityTitle=isAntibiotic?'Antibiotic Challenge':'DSL Activity 6';
  const API='https://mterm2026-559f9bf571b5.herokuapp.com/api/birt/pharmaquest'+(isAntibiotic?'/antibiotic-challenge':'');
  const KEY='birt-pharmaquest-'+activityId+'-v1';
  const $=id=>document.getElementById(id), rounds=['Target','Therapeutic effect','Safety'];
  let session=null, sheet=null, dirty={}, position=0, offset=0, busy=false, confirming=false, submitRequested=false, readonly=false;
  let flushTimer, nextPoll=0, lastScreen='';
  function node(tag,text,cls) {
    const n=document.createElement(tag); if(text!==undefined)n.textContent=text; if(cls)n.className=cls; return n;
  }
  function screen(id) {
    for(const k of ['welcome','quiz','confirm','result']) $(k).hidden=k!==id;
    lastScreen=id;
  }
  function notice(text='') {$('notice').textContent=text;}
  function saveDevice() {
    try {localStorage.setItem(KEY,JSON.stringify({session,dirty,position,offset,active:sheet?.state==='active'?sheet:null}));}
    catch {notice('This browser cannot save your progress locally. Keep this page open.');}
  }
  function clearDevice() {localStorage.removeItem(KEY);session=null;sheet=null;dirty={};position=0;confirming=false;submitRequested=false;}
  async function api(path, method='GET', body, auth=session?.auth) {
    const headers={Accept:'application/json'};
    if(auth)headers.Authorization='Bearer '+auth;
    if(body)headers['Content-Type']='application/json';
    const response=await fetch(API+path,{method,headers,body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(12000)});
    let data;try{data=await response.json();}catch{throw Error('The assessment service is unavailable. Please try again.');}
    if(!response.ok && !(response.status===409 && data.state==='active')){
      const err=Error(data.message||'Unable to contact the assessment service.');err.status=response.status;throw err;
    }
    return {data,conflict:response.status===409};
  }
  function current() {
    const answers=sheet.answers.slice(), flags=sheet.flags.slice();
    Object.entries(dirty).forEach(([key,value])=>{const id=Number(key.slice(1)); (key[0]==='a'?answers:flags)[id]=value;});
    return {answers,flags};
  }
  function clock() {
    const left=Math.max(0,Math.ceil((Date.parse(sheet.deadline)-Date.now()-offset)/1000));
    $('clock').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
    $('clock').parentElement.classList.toggle('urgent',left<=60);return left;
  }
  function countSummary() {
    const {answers,flags}=current(), answered=answers.filter(v=>v!==null).length;
    return {answered,flags:flags.filter(Boolean).length,total:answers.length};
  }
  function showConfirm() {
    const details=countSummary();screen('confirm');
    $('confirm-count').textContent=details.answered+' of '+details.total+' answered · '+(details.total-details.answered)+' unanswered · '+details.flags+' flagged.';
    $('confirm-clock').textContent=$('clock').textContent;
  }
  function drawQuiz() {
    if (confirming) {showConfirm();return;}
    screen('quiz');
    const q=sheet.questions[position], {answers,flags}=current();
    $('answered').textContent=countSummary().answered+' / '+answers.length+' answered';
    $('round').textContent=rounds[q.round]+' · Question '+(position+1)+' of '+answers.length+(q.level?' · '+q.level:'');
    $('drug').textContent=q.drug;$('prompt').textContent=q.prompt;
    $('options').replaceChildren(...q.options.map(option=>{
      const b=node('button',option.text,'choice');b.type='button';b.setAttribute('aria-pressed',String(answers[q.id]===option.id));
      b.onclick=()=>{change('a'+q.id,option.id);$('options').children[q.options.indexOf(option)].focus();};return b;
    }));
    $('prev').disabled=position===0;$('next').textContent=position===sheet.questions.length-1?'Review answers':'Next';
    $('flag').setAttribute('aria-pressed',String(flags[q.id]));$('flag').textContent=flags[q.id]?'Remove flag':'Flag for review';
    $('map').replaceChildren(...sheet.questions.map((item,i)=>{
      const b=node('button',String(i+1));b.classList.toggle('done',answers[item.id]!==null);b.classList.toggle('flagged',flags[item.id]);
      b.setAttribute('aria-label','Question '+(i+1)+(answers[item.id]!==null?', answered':', unanswered')+(flags[item.id]?', flagged':''));
      b.setAttribute('aria-current',String(i===position));b.onclick=()=>move(i);return b;
    }));
    clock();
  }
  function change(key,value) {
    if(!clock() || submitRequested)return;
    dirty[key]=value;saveDevice();drawQuiz();$('sync').textContent='Saving…';schedule(100);
  }
  function move(index) {position=index;saveDevice();drawQuiz();$('drug').focus();}
  function schedule(delay) {clearTimeout(flushTimer);flushTimer=setTimeout(sync,delay);}
  function accept(data) {
    const same=sheet?.state==='active' && data.state==='active' && lastScreen==='quiz' && JSON.stringify(current())===JSON.stringify({answers:data.answers,flags:data.flags});
    sheet=data;offset=Date.parse(data.serverTime)-Date.now();$('retry').hidden=true;
    if(data.state==='submitted'){
      dirty={};confirming=false;submitRequested=false;saveDevice();renderResult(data,false);return;
    }
    saveDevice();if(!same)drawQuiz();
  }
  async function sync() {
    if(busy || !session || sheet?.state!=='active')return;
    busy=true;
    const patch={...dirty}, sending=submitRequested, hasPatch=Object.keys(patch).length>0;
    try {
      const expired=!clock();
      let response;
      if(!expired && (sending || hasPatch)){
        response=await api('/attempt','PUT',{...current(),revision:sheet.revision,submit:sending});
        if(!response.conflict)for(const [k,v] of Object.entries(patch))if(dirty[k]===v)delete dirty[k];
      }else response=await api('/attempt');
      notice();accept(response.data);
      $('sync').textContent=Object.keys(dirty).length?'Saving…':'Answers saved';
      if(sheet.state==='active' && (Object.keys(dirty).length || submitRequested))schedule(150);
    }catch{
      $('sync').textContent='Waiting to reconnect';$('retry').hidden=false;
      notice(!clock()?'Time has ended. Reconnect to view your final result. The server grades answers saved before the deadline.':'Connection interrupted. Keep this page open. Changes will sync when you reconnect before the deadline.');
      schedule(4000);
    }finally{busy=false;nextPoll=Date.now()+10000;}
  }
  function beginConfirm() {confirming=true;showConfirm();$('confirm-head').focus();}
  $('prev').onclick=()=>move(position-1);
  $('next').onclick=()=>position<sheet.questions.length-1?move(position+1):beginConfirm();
  $('flag').onclick=()=>{const id=sheet.questions[position].id;change('f'+id,!current().flags[id]);};
  $('finish').onclick=beginConfirm;
  $('back').onclick=()=>{if(!submitRequested){confirming=false;drawQuiz();}};
  $('submit').onclick=()=>{
    submitRequested=true;$('submit').disabled=true;$('back').disabled=true;notice('Submitting your answers…');schedule(0);
  };
  $('retry').onclick=()=>sheet?.state==='active'?sync():initialise();
  window.addEventListener('online',()=>{if(sheet?.state==='active')schedule(0);});
  setInterval(()=>{
    if(!sheet || sheet.state!=='active')return;
    const remaining=clock();$('confirm-clock').textContent=$('clock').textContent;
    if(!remaining){
      $('options').querySelectorAll('button').forEach(b=>b.disabled=true);
      if(!busy && Date.now()>=nextPoll){nextPoll=Date.now()+3000;sync();}
    }else if(!busy && Date.now()>=nextPoll){nextPoll=Date.now()+10000;sync();}
  },500);
  function renderResult(data,readOnly) {
    notice();screen('result');
    const {score,total,percent,passed,byRound}=data.result;
    const roundSizes=rounds.map((_,i)=>data.questions.filter(q=>q.round===i).length);
    const hasReflections=!readOnly && Boolean(data.reflectionPrompts?.length) && Boolean($('reflection-panel'));
    $('result-head').textContent=readOnly?'Your submitted answers':'Your results';
    $('outcome').textContent=score+' / '+total+' · '+percent+'% · '+(passed?'PASS':'FAIL');
    $('result-note').textContent=(data.reason==='timeout'?'Time expired. Your saved answers were submitted automatically. ':'Your submitted answers are final. ')+'Pass mark: 50% ('+Math.ceil(total/2)+'/'+total+').';
    $('breakdown').replaceChildren(...byRound.map((n,i)=>node('span',rounds[i]+' '+n+'/'+roundSizes[i])));
    $('reviews').replaceChildren(...data.questions.map((q,i)=>{
      const block=node('article',undefined,'answer-row'), valid=q.selected!==null && q.selected===q.answer;
      block.append(node('h3',(i+1)+'. '+q.drug+' · '+rounds[q.round]),node('p',q.prompt),node('p',q.selected===null?'Unanswered':'Your answer: '+q.selected),
        node('p',valid?'Correct':'Correct answer: '+q.answer,valid?'correct':'incorrect'),node('p',q.explanation));return block;
    }));
    $('review').open=readOnly;
    if($('reflection-panel'))$('reflection-panel').hidden=!hasReflections;
    if(hasReflections){
      $('ref-fields').replaceChildren(...data.reflectionPrompts.map((p,i)=>{
        const l=node('label',p),t=node('textarea');t.maxLength=2000;t.value=data.reflections[i];l.append(t);return l;
      }));
    }
    $('download-report').onclick=()=>{
      const seconds=Math.max(0,Math.floor((Date.parse(data.submittedAt)-Date.parse(data.startedAt))/1000));
      const elapsed=Number.isFinite(seconds)?['Elapsed: '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')]:[];
      const identity=data.student?['Student: '+data.student.name,'Student ID: '+data.student.id,'Email: '+data.student.email]:[];
      const lines=['PHARMAQUEST · '+activityTitle.toUpperCase(),...identity,...elapsed,score+'/'+total+' ('+percent+'%) · '+(passed?'PASS':'FAIL'),'Pass mark: 50%','',
        ...byRound.map((v,i)=>rounds[i]+': '+v+'/'+roundSizes[i]),'',
        ...data.questions.flatMap((q,i)=>[(i+1)+'. '+q.drug+' — '+rounds[q.round]+(q.level?' · '+q.level:''),q.prompt,'Your answer: '+(q.selected??'Unanswered'),'Correct answer: '+q.answer,q.explanation,''])];
      if(hasReflections) for(const label of $('ref-fields').children){const val=label.querySelector('textarea').value.trim();if(val)lines.push(label.firstChild.textContent+': '+val);}
      const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
      const link=node('a');link.href=url;link.download=isAntibiotic?'PharmaQuest_Antibiotic_Report.txt':'PharmaQuest_DSL6_Report.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
    $('end-session').hidden=readOnly;$('retry').hidden=true;
  }
  $('end-session').onclick=()=>{if(confirm('Finish this browser session? Your submitted answers remain available through your results email.')){clearDevice();location.reload();}};
  if($('ref-form'))$('ref-form').onsubmit=async e=>{
    e.preventDefault();const b=e.currentTarget.querySelector('button');b.disabled=true;
    try{const values=[...$('ref-fields').querySelectorAll('textarea')].map(x=>x.value);
      const {data}=await api('/reflections','PUT',{reflections:values,revision:sheet.revision});sheet.revision=data.revision;
      $('ref-status').textContent='Reflections saved. Your score is final.';
    }catch(error){$('ref-status').textContent=error.message;}finally{b.disabled=false;}
  };
  $('registration').onsubmit=async e=>{
    e.preventDefault();const f=e.currentTarget, fields=Object.fromEntries(new FormData(f));
    if(fields.email.trim().toLowerCase()!==fields.confirmEmail.trim().toLowerCase()){f.elements.confirmEmail.setCustomValidity('Enter the same email address in both fields.');f.elements.confirmEmail.reportValidity();return;}
    $('start').disabled=true;notice('Starting your assessment…');
    try {
      const hex=arr=>Array.from(arr,b=>b.toString(16).padStart(2,'0')).join('');
      const id=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('birt-'+activityId+':'+fields.studentId.trim().normalize('NFKC').toUpperCase()))));
      const secret=session?.id===id?session.auth.split('.')[1]:hex(crypto.getRandomValues(new Uint8Array(32)));
      session={id,auth:id+'.'+secret};saveDevice();
      const {data}=await api('/start','POST',{...fields,secret},null);
      notice();accept(data);$('drug').focus();
    }catch(err){if(err.status===409||err.status===400)clearDevice();notice(err.message || 'Unable to start. Check your connection and try again.');}
    finally{$('start').disabled=false;}
  };
  $('registration').elements.confirmEmail.oninput=()=>$('registration').elements.confirmEmail.setCustomValidity('');
  $('registration').elements.email.oninput=()=>$('registration').elements.confirmEmail.setCustomValidity('');
  async function initialise() {
    $('retry').hidden=true;
    const proof=new URLSearchParams(location.hash.slice(1)).get('review');
    if(proof){readonly=true;screen('');notice('Opening your submitted answers…');
      try{const {data}=await api('/review','GET',null,proof);renderResult(data,true);}catch(e){notice(e.message);$('retry').hidden=false;}return;
    }
    try{const stored=JSON.parse(localStorage.getItem(KEY)||'null');
      if(stored?.session){session=stored.session;dirty=stored.dirty||{};position=stored.position||0;offset=stored.offset||0;
        if(stored.active){sheet=stored.active;drawQuiz();}else{screen('');notice('Opening your attempt…');}
        const {data}=await api('/attempt');notice();accept(data);if(data.state==='active' && Object.keys(dirty).length)schedule(0);return;
      }
    }catch(e){
      if(e.status===401){clearDevice();}else if(session){notice('Reconnect to retrieve or resume your attempt.');$('retry').hidden=false;return;}
    }
    if(!readonly){
      screen('welcome');$('start').disabled=true;
      try{const {data}=await api('/health');if(data.activity!==activityId)throw Error('Activity unavailable');notice();$('start').disabled=false;$('retry').hidden=true;}
      catch{notice('PharmaQuest is temporarily unavailable. Reconnect before starting your timed attempt.');$('retry').hidden=false;}
    }
  }
  initialise();
})();
