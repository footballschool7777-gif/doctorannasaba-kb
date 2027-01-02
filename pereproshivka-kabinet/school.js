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
  const changed=!ready||JSON.stringify([d.vip,d.consult||null,d.sale||null,d.phase,d.slot,d.log,d.f])!==JSON.stringify([s.vip,s.consult||null,s.sale,s.phase,s.slot,s.log,s.raw]);
  shift=d.now-Date.now();
  s={vip:d.vip,sale:d.sale||null,phase:d.phase,slot:d.slot,log:d.log,read:true,consult:d.consult||null,reminders:[],notes:{},testResult:'',booking:'',support:'',grant:'',raw:d.f,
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
   const o=params.get('open');if(first&&['audio','consult','moretests','gifts','wallet','test','practice','personal','day1','day2','day3','day4','vip','rules','guide'].includes(o))act(o)
  }catch(e){if(!ready&&e.message!=='key')splash('Кабинет не&nbsp;загрузился. Проверьте интернет и&nbsp;попробуйте ещё&nbsp;раз.','<button type="button" class="primary" data-act="retry">Попробовать ещё раз</button>')}
  finally{loading=false}
 }
 async function send(body,then){
  if(sending)return;sending=true;turn++;modal.setAttribute('aria-busy','true');
  try{const d=await call(body);apply(d);paint();greet(body.cmd==='spin');then(d.ok)}
  catch(e){if(e.message!=='key')toast('Не сохранилось. Проверьте интернет и нажмите ещё раз')}
  finally{sending=false;modal.removeAttribute('aria-busy')}
 }
 // --- VIP: the label at the bottom left and the payment. 490 only while the student's own five minutes, started in the full reading, are running.
 let shift=0,hid=false;
 const left=()=>s.sale&&s.sale.deadline&&balance(s)>=500?Math.max(0,s.sale.deadline-Date.now()-shift):0;
 const clockText=ms=>{const n=Math.ceil(ms/1000);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
 const tag=document.createElement('div');tag.id='vipTag';tag.hidden=true;document.body.append(tag);
 tag.innerHTML=button('vip','','vipGo')+button('vipHide',icon('close',16),'vipHide','aria-label="Скрыть"');
 function pay(){
  const cheap=left()>0;
  return `<div class="vipPay" data-cheap="${cheap}"><p><span>Вы платите</span><b>${cheap?490:990}\u00a0₽</b></p>${cheap?`<p><span>С бонусного счёта</span><b>500\u00a0₽</b></p><p><span>Скидка действует ещё</span><b data-vipclock>${clockText(left())}</b></p>`:''}</div>`+
   primary(cheap?'buy490':'buy990',`Перейти к оплате ${cheap?490:990}\u00a0₽`)+note(cheap?'500 бонусных рублей спишутся только после&nbsp;оплаты.':'Бонусные рубли останутся на&nbsp;вашем счёте.')
 }
 function tick(){
  const on=ready&&!!s.sale&&!s.vip&&!hid&&!modal.open&&!spinning&&s.f.view==='room',ms=on||modal.open&&s.sale?left():0;
  if(tag.hidden===on)tag.hidden=!on;document.body.classList.toggle('hasVipTag',on);
  if(on){const text=ms?`<b>ПЕРЕЙТИ НА VIP-ТАРИФ</b><small>490\u00a0₽ · ещё\u00a0${clockText(ms)}</small>`:'<b>ПЕРЕЙТИ НА VIP-ТАРИФ</b>',go=tag.querySelector('.vipGo');if(go.innerHTML!==text)go.innerHTML=text}
  const box=modal.querySelector('.vipPay');if(!box)return;
  const c=box.querySelector('[data-vipclock]');if(c)c.textContent=clockText(ms);
  if((box.dataset.cheap==='true')!==ms>0&&!sending)vip() // the price on the screen is always the price of the order
 }
 async function buy(sum){
  if(sending)return;sending=true;modal.setAttribute('aria-busy','true');
  try{
   const d=await call({cmd:'offerPay',useBonus:sum===490,expected:sum});
   if(d.vip){sending=false;closeModal();return load()}
   if(d.checkout&&d.amount===sum&&d.checkout.startsWith(PARENT+'/sales/shop/dealPay/')){parent.postMessage({pk:'go',url:d.checkout},PARENT);return}
   s.sale={deadline:d.deadline};sending=false;vip();toast('Цена изменилась. Проверьте сумму')
  }catch(e){if(e.message!=='key')toast('Счёт не открылся. Нажмите ещё раз через минуту')}
  finally{sending=false;modal.removeAttribute('aria-busy')}
 }
 // --- personal diagnostics for VIP: «Жду звонка» reaches the care department, the contacts are for those who prefer to write
 const CARE={tel:'+7 (938) 096-73-39',links:[['telegram','Telegram','https://t.me/team_dr_saba'],['max','MAX','https://max.ru/u/f9LHodD0cOKrK085inXFBD9Oj7g4S9MPt2WDEEnZ8Ke2BHpofPPxgshPR2I'],['vk','ВКонтакте','https://vk.me/club211269869'],['mail','Почта','mailto:dr.annasaba@yandex.ru?subject='+encodeURIComponent('VIP «Перепрошивка личности»: запись на разбор')]]};
 const soft=t=>t.replace(/ /g,'\u00a0').replace(/-/g,'\u2011');
 function consult(){
  const sent=!!s.consult;
  show('Персональный разбор-диагностика вашей ситуации',
   lead('Это встреча с&nbsp;психологом, который работает по&nbsp;методу Анны&nbsp;Саба. Она длится 1&nbsp;час. Время выберете вместе с&nbsp;нами по&nbsp;телефону.')+
   `<div class="callCard${sent?' isSent':''}"><p>${sent?'Ваша просьба у нас. Мы позвоним с&nbsp;номера':'Вам позвонит отдел заботы с&nbsp;номера'}</p><a href="tel:${CARE.tel.replace(/[^+\d]/g,'')}">${soft(CARE.tel)}</a><small>Сохраните номер в&nbsp;телефоне, чтобы не&nbsp;пропустить звонок.</small></div>`+
   (sent?`<p class="callDone" role="status">${icon('check',18)}Просьба о&nbsp;звонке отправлена</p>`:primary('callMe','Жду звонка'))+
   `<h3 class="writeUs">Хотите написать нам сами?</h3><div class="contacts">${CARE.links.map(([k,t,u])=>`<a href="${u}" target="_blank" rel="noopener">${k==='mail'?`<span>${icon('message',24)}</span>`:`<img src="assets/contact/${k}.webp" width="40" height="40" alt="">`}<b>${t}</b></a>`).join('')}</div>`,'Диагностика · VIP')
 }
 function actions(a){
  let m;
  if(a==='vipHide'){hid=true;tick();return true}
  if(a==='buy490'||a==='buy990'){buy(+a.slice(3));return true}
  if(a==='retry'){splash('Открываем ваш кабинет…');load();return true}
  if(!ready)return true;
  if(m=/^rotate([1-4])$/.exec(a)){const n=+m[1];send({cmd:'spin',n},ok=>ok?rotate(n,s.log.find(e=>e.id==='spin'+n)):wheels(n));return true}
  if(m=/^take-(\w+)$/.exec(a)){send({cmd:'gift',id:m[1]},()=>item(m[1]));return true}
  if(m=/^pick-([0-4])$/.exec(a)){if(!s.f.answers.length)send({cmd:'topic',topic:+m[1],revision:s.f.revision},showTest);return true}
  if(m=/^choose-([0-5])-([123])$/.exec(a)){const step=+m[1];if(step===s.f.answers.length)send({cmd:'answer',step,question:Funnel.order(s.f.topic)[step],answer:+m[2],revision:s.f.revision},showTest);return true}
  if(a==='prevStep'){send({cmd:'back',revision:s.f.revision},showTest);return true}
  if(a==='consult'&&s.vip){consult();return true}
  if(a==='callMe'){send({cmd:'consult'},ok=>{consult();if(!ok)toast('Просьба не отправилась. Нажмите ещё раз или напишите нам')});return true}
  if(a==='support'){window.open(PARENT+'/cms/system/contact','_top');return true}
  if(a==='grant'){show('Грант на обучение',`<div class="grantAmount">${grantCap}</div>`+lead('Напишите, чему вы хотите научиться. Школа уточнит условия и&nbsp;возможную сумму поддержки.')+primary('support','Написать в школу'),'Обращение в школу');return true}
  return /^(bot|email|room|claim|restart|storyNew|demo|advance|reset|resetYes|upgrade)$|^(scene|hour)-|^(attend|remind|book)\d$/.test(a)
 }
 if(!preview){
  splash('Открываем ваш кабинет…');
  addEventListener('message',e=>{if(e.origin===PARENT&&e.source===parent&&e.data&&typeof e.data.pkKey==='string'&&!key){key=e.data.pkKey;load()}});
  parent.postMessage({pk:'ready'},PARENT);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
  setInterval(()=>{if(!document.hidden&&!modal.open)load()},60000);setInterval(tick,500);
  setTimeout(()=>{if(!key)splash('Откройте кабинет по&nbsp;ссылке из&nbsp;школы Анны&nbsp;Саба.')},12000)
 }
 return {act:actions,pay}
})();
