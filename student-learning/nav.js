'use strict';
{
  const toggle=document.querySelector('.mobile-menu-toggle'), mobile=document.getElementById('mobileNav');
  const groups=[...document.querySelectorAll('.nav-group')];
  toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(mobile.classList.toggle('open'))));
  for (const group of groups) group.addEventListener('toggle',()=>{if(group.open) for(const other of groups) if(other!==group && other.open) other.open=false;});
  document.addEventListener('click',e=>{for(const g of groups) if(!g.contains(e.target)) g.open=false;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const g=groups.find(x=>x.open);if(g){g.open=false;g.querySelector('summary').focus();}else if(mobile.classList.contains('open')){toggle.click();toggle.focus();}}});
}
