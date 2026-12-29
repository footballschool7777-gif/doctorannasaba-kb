'use strict';
// School mode: the cabinet inside GetCourse. The balance, the test and the wheel live on the server; the browser only shows them.
const School=(()=>{
 const API='https://baza.serenkov.com/pereproshivka-bally/',PARENT='https://doctor-saba.com',SEEN='anna-saba:seen-awards';
 let key='',loading=false,sending=false,turn=0,ready=false;
 const splash=(text,btn='')=>{app.innerHTML=`<main class="wrap schoolSplash"><p>${text}</p>${btn}</main>`};
 async function call(body){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);
  try{
   const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,...body}),signal:c.signal});
   if(r.status===401){parent.postMessage({pk:'bad-key'},PARENT);throw Error('key')}
   if(!r.ok)throw Error('http '+r.status);
   return await r.json()
  }finally{clearTimeout(t)}
 }
 function apply(d){
  noDate=!d.run;run=Course.schedule(d.run||{});
  const changed=!ready||JSON.stringify([d.vip,d.phase,d.slot,d.log,d.f])!==JSON.stringify([s.vip,s.phase,s.slot,s.log,s.raw]);
  s={vip:d.vip,phase:d.phase,slot:d.slot,log:d.log,read:true,reminders:[],notes:{},testResult:'',booking:'',support:'',grant:'',raw:d.f,
   f:{...d.f,sample:false,view:'room',sent:true,read:true,opened:false}};
  return changed
 }
 // Awards that came while the student was away (homework is accepted on the lesson page).
 function greet(quiet=false){
  let seen=null;try{seen=JSON.parse(localStorage.getItem(SEEN))}catch{}
  const fresh=Array.isArray(seen)?s.log.filter(e=>e.delta>0&&!seen.includes(e.id)):[];
  try{localStorage.setItem(SEEN,JSON.stringify(s.log.map(e=>e.id)))}catch{}
  if(fresh.length&&!quiet)toast('+'+pointsText(fresh.reduce((n,e)=>n+e.delta,0))+(fresh.length===1?' · '+fresh[0].label.replace('день ','день\u00a0'):' с\u00a0прошлого визита'))
 }
 async function load(){
  if(loading||sending||spinning||!key)return;loading=true;const mine=turn;
  try{
   const d=await call({cmd:'state'});if(mine!==turn||spinning)return; // an answer was sent meanwhile, its reply is newer
   const first=!ready,changed=apply(d);ready=true;if(first)parent.postMessage({pk:'ok'},PARENT);
   if(changed)paint();
   greet();
   const o=params.get('open');if(first&&['gifts','wallet','test','practice','personal','day1','day2','day3','day4','vip','rules','guide'].includes(o))act(o)
  }catch(e){if(!ready&&e.message!=='key')splash('Кабинет не&nbsp;загрузился. Проверьте интернет и&nbsp;попробуйте ещё&nbsp;раз.','<button type="button" class="primary" data-act="retry">Попробовать ещё раз</button>')}
  finally{loading=false}
 }
 async function send(body,then){
  if(sending)return;sending=true;turn++;modal.setAttribute('aria-busy','true');
  try{const d=await call(body);apply(d);paint();greet(body.cmd==='spin');then(d.ok)}
  catch(e){if(e.message!=='key')toast('Не сохранилось. Проверьте интернет и нажмите ещё раз')}
  finally{sending=false;modal.removeAttribute('aria-busy')}
 }
 function actions(a){
  let m;
  if(a==='retry'){splash('Открываем ваш кабинет…');load();return true}
  if(!ready)return true;
  if(m=/^rotate([1-4])$/.exec(a)){const n=+m[1];send({cmd:'spin',n},ok=>ok?rotate(n,s.log.find(e=>e.id==='spin'+n)):wheels(n));return true}
  if(m=/^take-(\w+)$/.exec(a)){send({cmd:'gift',id:m[1]},()=>item(m[1]));return true}
  if(m=/^pick-([0-4])$/.exec(a)){if(!s.f.answers.length)send({cmd:'topic',topic:+m[1],revision:s.f.revision},showTest);return true}
  if(m=/^choose-([0-5])-([123])$/.exec(a)){const step=+m[1];if(step===s.f.answers.length)send({cmd:'answer',step,question:Funnel.order(s.f.topic)[step],answer:+m[2],revision:s.f.revision},showTest);return true}
  if(a==='prevStep'){send({cmd:'back',revision:s.f.revision},showTest);return true}
  if(a==='support'){window.open(PARENT+'/cms/system/contact','_top');return true}
  if(a==='grant'){show('Грант на обучение',`<div class="grantAmount">${grantCap}</div>`+lead('Напишите, чему вы хотите научиться. Школа уточнит условия и&nbsp;возможную сумму поддержки.')+primary('support','Написать в школу'),'Обращение в школу');return true}
  return /^(bot|email|room|claim|restart|storyNew|demo|advance|reset|resetYes|upgrade)$|^(scene|hour)-|^(attend|remind|book)\d$/.test(a)
 }
 if(!preview){
  splash('Открываем ваш кабинет…');
  addEventListener('message',e=>{if(e.origin===PARENT&&e.source===parent&&e.data&&typeof e.data.pkKey==='string'&&!key){key=e.data.pkKey;load()}});
  parent.postMessage({pk:'ready'},PARENT);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
  setInterval(()=>{if(!document.hidden&&!modal.open)load()},60000);
  setTimeout(()=>{if(!key)splash('Откройте кабинет по&nbsp;ссылке из&nbsp;школы Анны&nbsp;Саба.')},12000)
 }
 return {act:actions}
})();
