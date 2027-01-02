'use strict';
const {calendar,liveNow,days,prizes,goods,earned,attended,done,pair,access,ready,canSpin,steps,unlocked,balance,max,record,start,example,need,next}=Course;
const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal');
const sc={intro:'Вход через бот',first:'Первый вход',day1:'День 1',day2:'День 2',task:'После эфира',wheel:'Открыто колесо',day3:'День 3',missed:'Пропущено задание',store:'Витрина открыта',day4:'День 4 · VIP',finish:'Финал VIP',calendar:'По календарю'};
const summaries=[
 "<p class=\"dl-h\">Убираем угнетающие чувства:</p><ul class=\"dl\"><li>тревога</li><li>страх</li><li>обида</li><li>вина</li><li>стыд</li></ul><p class=\"day-note\">Результат:</p><ul class=\"dl dl-r\"><li>Найден затык, который годами держал вас на месте</li><li>Прошлое больше вас не беспокоит</li></ul>",
 "<p class=\"dl-h\">Возвращаем энергию себе:</p><ul class=\"dl\"><li>находим, куда сливался ресурс</li><li>перекрываем утечки</li><li>восстанавливаем силы</li><li>ставим предохранители от откатов</li></ul><p class=\"day-note\">Результат:</p><ul class=\"dl dl-r\"><li>Вы полны энергии</li><li>Сил хватает на всё</li><li>Вы больше не откатываетесь в старые реакции</li></ul>",
 "<p class=\"dl-h\">Переходим в новое состояние:</p><ul class=\"dl\"><li>проверяем цель на истинность</li><li>выстраиваем прямой путь к реализации вашего желания</li><li>убираем сопротивление и саботаж</li></ul><p class=\"day-note\">Результат:</p><ul class=\"dl dl-r\"><li>У вас на руках пошаговый план по достижению своей цели</li><li>От идеи до реализации минимум времени: подумал(а) → сделал(а)</li></ul>",
 "<p class=\"dl-h\">Переходим в состояние, где:</p><ul class=\"dl\"><li>всё в жизни даётся легко и без усилий</li><li>возможности сами находят вас</li><li>чудеса случаются с вами каждый день</li></ul><p class=\"day-note\">Если вы когда-нибудь встречали людей, про которых думали: «Вот бы мне так везло», то на этом эфире вы сможете перейти в это состояние.</p>"
];
const tasks=[
'Вспомните одну повторяющуюся ситуацию. Что произошло перед вашей реакцией? Как бы вы хотели поступить в следующий раз?',
'Назовите одно занятие, которое забирает у вас силы. Чем вы замените хотя бы 15 минут этого занятия завтра?',
'Опишите одно новое действие, которое вы попробуете завтра. По какому признаку вы поймёте, что у вас получилось?',
'Выберите одну возможность, которую давно откладывали. Какой первый шаг вы сделаете в ближайшие 24 часа?'
];
const tips=[['Пауза перед ответом','Назовите про себя эмоцию. Спросите себя, чего вы хотите от этого разговора. Выберите первую фразу, с которой вы начнёте.'],['Карта энергии','Вечером разделите лист пополам. Слева запишите три дела, которые отняли силы, справа — три дела, которые их вернули. Какому из них можно дать больше времени завтра?'],['Письмо из будущего','Представьте обычный день через месяц. Напишите себе три строки о том, что изменилось и что вы сделали для этого сегодня.'],['Круг возможностей','Запишите, чего вы хотите, кто может вам помочь и о чём вы готовы попросить. Сформулируйте одну короткую просьбу.']];
const params=new URLSearchParams(location.search);
const inSchool=params.get('gc')==='1',preview=!inSchool||params.get('demo')==='1';
const lessons=["351515161", "351515162", "351515163", "351515164"];
const lessonUrl=n=>'https://doctor-saba.com/pl/teach/control/lesson/view?id='+lessons[n-1];
let scene=Object.hasOwn(sc,params.get('scene'))?params.get('scene'):'first';
let s,focusBefore,toastTimer,spinning=false;
// В макете контактные данные между сайтами не передаются. Расписание хранится отдельно от истории примеров.
const runsKey='anna-saba:schedule:1';
let savedRun=null;
try{savedRun=JSON.parse(localStorage.getItem(runsKey))}catch{}
const chooseTime=Course.sessionTimes.includes(params.get('session_time'));
const inputRun=chooseTime?{session_time:params.get('session_time'),start:params.get('start')||savedRun?.start,ticket:params.get('ticket')||savedRun?.ticket}:savedRun;
let run=Course.schedule(inputRun||{});
function saveRun(){
 const {start,session_time,ticket}=run;
 try{localStorage.setItem(runsKey,JSON.stringify({start,session_time,ticket}))}catch{}
}
if(chooseTime)saveRun();
const actualRun=!!inputRun&&Course.validDate(inputRun.start);
const launch=()=>['intro','first','calendar'].includes(scene);
const storageKey=()=> 'anna-funnel-2:'+(actualRun?run.start+'/'+run.ticket+'/':'')+(scene==='intro'?'first':scene);
function timed(){return preview&&(scene==='calendar'||(actualRun&&launch()&&!s.manual))}
function applyRun(){
 if(launch()&&run.ticket==='vip')s.vip=true;
 if(timed())Object.assign(s,calendar(Date.now(),run))
}
function loadScene(){try{s=JSON.parse(localStorage.getItem(storageKey()))||example(scene)}catch{s=example(scene)} applyRun()}
function choosePreview(time){
 if(!Course.sessionTimes.includes(time))return;
 run=Course.schedule({...run,session_time:time});saveRun();applyRun();
 const u=new URL(location.href);u.searchParams.set('session_time',time);
 try{history.replaceState(null,'',u)}catch{}
 paint();demo()
}

function save(){if(preview)try{localStorage.setItem(storageKey(),JSON.stringify(s))}catch{}}
if(!preview)scene='first';
loadScene();
initStory();
activateStory();
const money=x=>x.toLocaleString('ru-RU').replace(/\s/g,'\u00a0')+'\u00a0₽';
const esc=str=>String(str).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const button=(a,t,c='primary',ex='')=>`<button type="button" class="${c}" data-act="${a}" ${ex}>${t}</button>`;
let noDate=false; // school mode: the start date is not set yet
const date=(n,short=false)=>noDate?(short?'Дата скоро':'дата скоро появится'):Course.sessionLabel(run,n,short);
const mode=()=>s.phase===0?'До старта':s.phase===5?'Итоги':('День '+s.phase+' из 4');
const numbers=[1,2,3,4];
const pill=(i,txt,c='')=>`<span class="pill ${c}">${i?icon(i,16):''}${txt}</span>`;
const add=x=>`<span class="award">${coin}+${money(x)}</span>`;
const perk=i=>`<span class="perk perk${i}" aria-hidden="true"></span>`;
const art=n=>`<span class="art pic${n}" aria-hidden="true"></span>`;
const secondary=(a,text)=>button(a,text,'secondary');
const back=(a,text='Вернуться к дню')=>button(a,text,'link back');
const note=t=>`<div class="notice">${t}</div>`;
function sceneMenu(){return button('demo',icon('demo',17)+'Демо','demo')}
function wave(){
 return `<svg class="wave" viewBox="0 0 1200 315" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="t"><stop offset="0" stop-color="#6e52ed" stop-opacity="0"/><stop offset=".46" stop-color="#bc83ff"/><stop offset=".74" stop-color="#e6cfff"/><stop offset="1" stop-color="#b288ff" stop-opacity="0"/></linearGradient></defs>${Array.from({length:39},(_,i)=>`<path d="M330 ${132+i*2.7} C 557 ${445-i*4.5}, 690 ${10+i*3.1}, 890 ${167-i*.06} S 1150 ${80+i*3.4},1240 200" stroke="url(#t)" stroke-opacity="${.1+.19*(i%4)/4}" stroke-width="${i%6?0.68:1.55}" fill="none"/>`).join('')}</svg>`
}
function cta(){
 const [what,n]=next(s);
 const choices={
  air:['live'+n,'Смотреть эфир','play',n*1000,'Сейчас в эфире','«'+days[n-1]+'»'],
  work:['work'+n,'Выполнить задание','edit',n*1000,'Домашнее задание','День '+n+' · '+days[n-1]],
  spin:['spin'+n,'Крутить колесо','wheel',0,'Награда за день '+n,'Колесо фортуны открыто'],
  test:['test','Пройти тест','stars',1000,s.phase===0?'Начните с теста':'Ваш бонус','«Рентген личности»'],
  preview:['day'+n,'Открыть программу','calendar',0,'Следующий эфир',date(n)],
  shop:['gifts','Выбрать подарок','gift',0,'Витрина открыта','Выберите подарок за баллы'],
  missing:['gifts','Проверить прогресс','gift',0,'До открытия витрины','Проверьте отметки об эфирах']
 };
 return choices[what]
}
const previewLines=[
 "Ищем причины повторяющихся сценариев и убираем их",
 "Находим истинное желание и раскачиваем энергию",
 "Переходим в новое состояние и соединяемся с собой",
 "Идём в проявленность без страха и сомнений"
];
function stageProgress(){
 const choices=s.vip?numbers:[1,2,3],total=choices.length*2;
 const completed=choices.reduce((k,n)=>k+Number(attended(s,n))+Number(done(s,n)),0);
 const percent=Math.round(completed*100/total);
 return `<div class="journey"><div class="progressHead"><button type="button" class="progressHelp" data-act="progress" aria-label="Ваш прогресс ${percent}%. Показать выполненные действия">Ваш прогресс <b>${percent}%</b>${icon('help',16)}</button><strong>${mode()}</strong></div>
 <div class="meter" role="progressbar" aria-label="Прогресс по эфирам и домашним заданиям" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${completed}" aria-valuetext="Выполнено ${completed} из ${total} действий"><i style="width:${percent}%"></i></div></div>`
}
// The one thing to press now: today's day while it is not finished, otherwise the test, otherwise the open gift showcase.
function mainAct(){
 const n=s.phase;
 if(n>=1&&n<=4&&access(s,n)&&(!pair(s,n)||canSpin(s,n)))return 'day'+n;
 if(!earned(s,'test'))return 'test';
 return unlocked(s)?'gifts':''
}
const go=text=>`<span class="go goNext">${text}${icon('down',18)}</span>`;
const arrow=`<span class="arrow">${icon('down',18)}</span>`;
const vipFlag=(closed=false)=>`<span class="vipFlag">${icon(closed?'lock':'crown',14)}VIP</span>`;
// On a phone the main card lies below the first screen, so the banner carries the same button.
const narrow=matchMedia('(max-width:899px)');
narrow.addEventListener('change',()=>{if($('.course'))paint()});
function firstStep(){
 const main=narrow.matches&&mainAct();if(!main)return '';
 const [label,text]=main==='test'?[s.phase===0?'Начните с&nbsp;теста':'Ваш бонус',icon('play',15)+'Пройти тест']:main==='gifts'?['Витрина открыта','Выбрать подарок']:['Сегодня','Открыть программу'];
 return button(main,`<strong>${label}</strong><span class="go">${text}</span>`,'firstStep isMain')
}
function hero(){
 return `<section class="course" aria-label="Программа и прогресс">
  ${wave()}${stageProgress()}
  <div class="mast"><p class="courseType">${s.vip?`<span class="vipTicket">${icon('crown',16)}Ваш билет: VIP</span>`:''}Трансформационный онлайн-практикум</p><h1>ПЕРЕПРОШИВКА ЛИЧНОСТИ</h1>
   ${button('wallet',coin+'<span><small>Ваши баллы</small><strong>'+money(balance(s))+'</strong></span>','cash','aria-label="Ваши баллы · '+money(balance(s))+' · История"')}
  </div>${firstStep()}
  <div class="chapters">${numbers.map(n=>{
   const today=s.phase===n,complete=pair(s,n),locked=!access(s,n);
   const tag=complete?'<span class="completeMark" role="img" aria-label="Пройдено">'+icon('check',15)+'</span>':today?'<span class="thisDay">Сегодня</span>':'';
   return button('day'+n,`<span class="topic-art">${art(n)}</span>
    <span class="unitTop"><b>${n}-й день</b>${n===4?vipFlag():''}${tag}</span>
    <span class="unitText"><strong>${days[n-1]}</strong><small>${previewLines[n-1]}</small></span>`,'unit'+(today?' isToday':'')+(locked?' vipOnly':''),today?'aria-current="step"':'')
  }).join('')}</div>
 </section>`
}
const grantCap='До 200 000 ₽';
function quickInfo(id){
 if(id==='rules')return `<small>Ваши баллы <b>${money(balance(s))}</b></small>`;
 if(id==='grant')return `<small><b>${grantCap}</b></small>`;
 return ''
}
function shortcuts(){
 return `<nav class="shortcuts" aria-label="Полезные ссылки">${[
  ['guide','book','Как проходить практикум'],
  ['rules','wallet','Как зарабатывать и тратить баллы'],
  ['support','headphones','Связаться со&nbsp;службой заботы'],
  ['grant','cap','Получить денежный грант на обучение']
 ].map(([a,i,title])=>button(a,`<span class="shortIcon">${icon(i,20)}</span><span class="shortText">${quickInfo(a)}<strong>${title}</strong></span>`,'short '+a+'Short')).join('')}</nav>`
}
function dayState(n){
 if(!ready(s,n))return [];
 if(canSpin(s,n))return ['gift','Бонус доступен','attention'];
 if(pair(s,n))return ['check','День пройден','finished'];
 if(!attended(s,n)&&liveNow(s,n))return ['calendar','Сегодня','attention'];
 if(!done(s,n))return ['edit','Осталось задание','attention'];
 return ['help','Проверить посещение','attention']
}
function dayStep(n,main){
 const [ico,message,tone]=dayState(n),{paid,left}=Course.dayScore(s,n);
 const lead=main==='day'+n,today=s.phase===n,complete=pair(s,n),closed=!access(s,n);
 const node=complete?icon('check',17):closed?icon('lock',15):n;
 const status=message&&message!=='Сегодня'?`<span class="taskState ${tone}">${icon(ico,15)}${message}</span>`:'';
 return button('day'+n,`<span class="node" aria-hidden="true">${node}</span>
  <span class="stepBody"><span class="thumb tile${n+2}" aria-hidden="true"></span>
   <span class="stepText"><span class="stepNum">${n}-й день${n===4?vipFlag():''}${today&&!complete?'<span class="thisDay">Сегодня</span>':''}</span>
    <strong class="dayName">${days[n-1]}</strong>${status}</span>
   <span class="stepMeta">${pill('calendar',date(n,true),'datePill')}${rewardLine(paid,left,true)}</span>
   ${lead?go('Открыть программу'):arrow}</span>`,
  'step'+(lead?' isMain':'')+(complete?' isDone':'')+(closed?' isClosed':'')+(today?' onDay':''))
}
function extraCard(id,slot,title,sub){
 return button(id,`<span class="extraTop"><span class="thumb tile${slot}" aria-hidden="true"></span>${s.vip?'':vipFlag(true)}</span>
  <span class="extraText"><strong>${title}</strong>${sub?'<small>'+sub+'</small>':''}</span>${arrow}`,'extra')
}
function giftFinale(main){
 const open=unlocked(s);
 return button('gifts',`<span class="thumb tile7" aria-hidden="true"></span>
  <span class="giftText"><strong>Витрина подарков</strong><small>${open?'Обменяйте баллы на подарок':'Активировать витрину можно, если вы посетите 3 эфира и выполните 3 домашних задания'}</small></span>
  <span class="giftCount" id="gift-store"><span>${icon(open?'check':'lock',16)}${steps(s)} из 6</span><progress max="6" value="${steps(s)}"></progress></span>
  ${open?go('Выбрать подарок'):arrow}`,'finale'+(open?' isOpen':'')+(main==='gifts'?' isMain':''))
}
function cabinetList(){
 const main=mainAct(),material=personalRow();
 return `<section id="materials" aria-label="Материалы и дни практикума">
  <div class="opening pair">${rentgenEntry(main==='test')}${guideEntry()}</div>
  ${material?`<div class="rows practiceRow">${material}</div>`:''}
  <div class="route"><div class="path">${numbers.map(n=>dayStep(n,main)).join('')}</div>
   <div class="extras">${extraCard('consult',1,'Персональный разбор-диагностика вашей ситуации',s.vip?(s.booking||'Выбрать время встречи'):'')}${extraCard('audio',2,'6 аудиопрактик на&nbsp;все случаи жизни','')}</div></div>
  ${giftFinale(main)}</section>`
}
function pageFoot(){
 return `<footer class="wrap pageFoot"><div class="footLinks">${button('support',icon('headphones',18)+'Связаться со службой заботы','link')}${button('rules',icon('wallet',18)+'Как зарабатывать и тратить баллы','link')}</div>${preview?`<div class="footDemo">${button('bot','Бот','link')}${button('email','Письмо','link')}${sceneMenu()}</div>`:''}</footer>`
}
function paint(){
 initStory();save();
 document.body.dataset.place=s.f.view;
 if(s.f.view!=='room'){app.innerHTML=funnelScreen();return}
 app.innerHTML=`<main class="wrap">${hero()}${shortcuts()}${cabinetList()}</main>${pageFoot()}`;
 save()
}


function syncCalendar(){
 if(!timed()||spinning)return;
 const time=calendar(Date.now(),run);
 if(time.phase===s.phase&&time.slot===s.slot)return;
 Object.assign(s,time);s.read=false;paint();
 if(modal.open)closeModal();
 toast('Расписание обновлено · '+mode())
}
setInterval(syncCalendar,15000);
document.addEventListener('visibilitychange',syncCalendar);
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3700)}
// no lonely last word in a window title: the last two short words stay together
const glue=text=>text.replace(/^(\S+ .*?)(\S{2,}) (\S{2,})$/,(all,head,a,b)=>a.length+b.length<22?head+a+'&nbsp;'+b:all);
function show(title,html,tag='',cl=''){
 if(!modal.open)focusBefore=document.activeElement;
 modal.innerHTML=`<div class="dialog-body ${cl}">${button('close',icon('close'),'cross','aria-label="Закрыть"')}${tag?'<div class="tag">'+tag+'</div>':''}<h2 id="modalTitle" tabindex="-1">${glue(title)}</h2>${html}</div>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;$('#modalTitle').focus({preventScroll:true})
}
function closeModal(){if(modal.open)modal.close();if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});else if(focusBefore?.dataset.act)app.querySelector('[data-act="'+focusBefore.dataset.act+'"]')?.focus({preventScroll:true})}
function row(act,ic,t,sub='',side='',cl=''){
 return button(act,`<span class="rowIco">${icon(ic,20)}</span><span class="grow"><strong>${t}</strong>${sub?'<small>'+sub+'</small>':''}</span>${side}`,'row '+cl)
}
const tick=icon('check',18),lock=icon('lock',17);
const got=`<span class="got">${tick}</span>`;
const lead=t=>`<p class="lead">${t}</p>`;
const primary=(a,t)=>button(a,t);
const block=(title,body)=>`<div class="box"><h3>${title}</h3>${body}</div>`;
const msg=(title,txt,act,btn)=>show(title,lead(txt)+primary(act,btn));
function ledgerEvent(id){
 if(!record(s,id))return false;
 const el=s.log.at(-1);paint();return el
}

if(preview)paint();
function openDay(n){
 const ok=access(s,n),open=ready(s,n),att=attended(s,n),hw=done(s,n),cur=liveNow(s,n),won=earned(s,'spin'+n),w=canSpin(s,n);
 const {paid,left}=Course.dayScore(s,n),awards=Course.dayAwards(n);
 let html=`<div class="bigCover">${art(n)}</div>${lead(previewLines[n-1])}
  <section class="dayRewards">${rewardLine(paid,left)}
  <div class="awardParts">${[['Эфир',awards.air,att],['Задание',awards.work,hw],['Колесо фортуны',awards.spin,won]].map(([name,value,scored])=>`<span class="${scored?'collected':''}"><small>${name}</small><b>${scored?icon('check',14):''}${pointsText(value).split(' баллов')[0]}</b></span>`).join('')}</div></section>`;
 if(!ok)html+=note('4-й эфир будет доступен только участникам VIP-тарифа.')+primary('vip','Перейти на VIP-тариф');
 else if(!open)html+=!preview?note(noDate?'Дата первого эфира скоро появится в&nbsp;кабинете.':'Эфир пройдёт в&nbsp;18:00 по&nbsp;мск, а&nbsp;задание откроется после&nbsp;эфира.'):note('Эфир и задание откроются '+date(n)+'.')+secondary('remind'+n,icon('bell')+(s.reminders.includes(n)?'Напоминание включено · отменить':'Напомнить об эфире'));
 if(open&&!att&&!cur)html+=note('Посещение не отмечено. Если вы были в эфире, напишите в службу заботы.')+back('support','Проверить посещение');
 html+='<div class="rows day-options">'+row('live'+n,cur?'live':'video',cur?'Прямой эфир':'Запись эфира',!ok?'Только с VIP':!open?'Ещё не начался':cur?(att?'Посещение засчитано':'Идёт сейчас'):s.vip?'Доступна с VIP':'Записи входят в VIP',cur?(att?got:add(n*1000)):s.vip&&open?icon('play'):lock,cur?'accentRow':'')
 +row('work'+n,'edit','Домашнее задание',hw?'Засчитано':open?'Можно выполнить сейчас':'Откроется после эфира',hw?got:open?add(n*1000):lock)
 +row('bonus'+n,'gift','Бонусы эфира',open?tips[n-1][0]:'Откроются в день эфира',open?'':lock)
 +row('spin'+n,'wheel','Колесо фортуны',won?'Начислено '+money(prizes[n-1]):w?'Доступно одно вращение':'Эфир и задание за день '+n,won?got:w?icon('stars'):lock)+'</div>';
 html+=`<details class="daySummary"><summary>Подробнее о дне</summary>${summaries[n-1]}</details>`;
 show(days[n-1],html,'День '+n+(n===4?' · VIP':'')+' · '+date(n))
}
function live(n){
 if(!access(s,n))return act('vip');
 if(!ready(s,n))return openDay(n);
 const current=liveNow(s,n);
 if(!current&&!s.vip)return act('vip');
 show(current?'Прямой эфир':'Запись эфира',`<p class="lead">${days[n-1]}</p><video class="film" playsinline controls preload="auto" poster="assets/poster.jpg" src="assets/intro.mp4"></video>`+
 note('Демо плеера · «Почему четыре, а не пять?» — фрагмент с Анной вместо полного эфира.'+(current?' В рабочем кабинете посещение подтвердит платформа.':' Просмотр записи не даёт баллы за присутствие.'))+
 (attended(s,n)?note('Посещение зачтено · +'+money(n*1000)):current?primary('attend'+n,'Демо · подтвердить посещение'):'')+back('day'+n),'День '+n+' · '+date(n))
}
function homework(n){
 if(!ready(s,n))return openDay(n);
 const hw=done(s,n);
 show('Домашнее задание',lead(tasks[n-1])+(hw?block('Ответ засчитан',`<p>${esc(s.notes[n]||'В этом примере задание выполнено ранее.')}</p>`)+(canSpin(s,n)?primary('spin'+n,'Крутить колесо'):''):
 `<form id="answer" data-n="${n}"><label>Ваш ответ<textarea name="text" placeholder="Запишите одну мысль или действие…" required maxlength="1500" rows="4">${esc(s.notes[n]||'')}</textarea></label><small>Демо. Используйте вымышленный пример. Черновик сохраняется только в этом браузере.</small><button class="primary">Сдать задание · +${money(n*1000)}</button></form>`)+back('day'+n),'День '+n+' · '+days[n-1])
}
function afterPair(n,delta){
 const w=canSpin(s,n),miss=!attended(s,n);
 show(w?'Колесо открыто':miss?'Задание выполнено':'Посещение засчитано',
 `<div class="win">${w?perk(1):got}<strong>+${money(delta)}</strong><small>На балансе ${money(balance(s))}</small></div>`+
 (unlocked(s)&&n<=3?note('Все шесть шагов выполнены. Витрина подарков открыта!'):'')+
 lead(w?'Вы посетили эфир и выполнили задание за день '+n+'. Вращение можно использовать сейчас или позже.':miss?'Для колеса нужна отметка о посещении эфира за этот день.':'Выполните домашнее задание за день '+n+', чтобы открыть колесо.')+
 (w?primary('spin'+n,'Крутить колесо'):miss?primary(liveNow(s,n)?'live'+n:'support',liveNow(s,n)?'Перейти к эфиру':'Проверить посещение'):primary('work'+n,'Выполнить задание'))+
 (unlocked(s)?secondary('gifts','Витрина подарков'):'')+back('day'+n),'День '+n)
}
function wheels(n){
 const won=earned(s,'spin'+n),w=canSpin(s,n),ok=access(s,n);
 const picks=numbers.map(j=>button('spin'+j,'День '+j,'choice'+(n===j?' selected':''),'aria-pressed="'+(j===n)+'"')).join('');
 const rows=`<div class="rows">${row('live'+n,'live','Посетить эфир',attended(s,n)?'Засчитано':ready(s,n)&&!liveNow(s,n)?'Нет отметки о посещении':date(n),attended(s,n)?got:lock)}${row('work'+n,'edit','Выполнить задание',done(s,n)?'Засчитано':'За этот же день',done(s,n)?got:lock)}</div>`;
 show('Колесо фортуны',`<div class="choices">${picks}</div>`+
 (won?`<div class="win">${perk(1)}<strong>+${money(prizes[n-1])}</strong><small>Награда за день ${n} уже начислена</small></div>`+primary('wallet','История баллов'):
 !ok?lead('Колесо фортуны 4-го дня доступно участникам VIP-тарифа после эфира и&nbsp;домашнего задания.')+primary('vip','Перейти на VIP-тариф'):
 w?`<div class="spinner"><div class="disc">${Array.from({length:8},(_,j)=>`<i style="transform:rotate(${45*j}deg)">${icon('star',21)}</i>`).join('')}</div></div>`+lead('Оба условия выполнены. За день '+n+' доступно одно вращение с гарантированным бонусом.')+primary('rotate'+n,'Крутить колесо'):
 `<div class="win">${perk(1)}</div>`+lead('Выполните оба условия за день '+n+'. Для каждого дня своё колесо.')+rows+(ready(s,n)&&!liveNow(s,n)&&!attended(s,n)?back('support','Проверить посещение'):'')
 )+back('day'+n,'К дню '+n),'День '+n)
}
function rotate(n,given){
 if(spinning||!$('.disc')||(!given&&!canSpin(s,n)))return;
 const event=given||ledgerEvent('spin'+n);if(!event)return;
 spinning=true;const el=$('.disc');el.classList.add('rolling');$('.dialog-body').setAttribute('inert','');
 setTimeout(()=>{
  spinning=false;
  show('Ваша награда',`<div class="win">${perk(2)}<strong>+${money(event.delta)}</strong><small>Баланс · ${money(balance(s))}</small></div>`+lead(unlocked(s)?'Теперь можно выбрать подарок на витрине.':'До открытия витрины выполнено '+steps(s)+' из 6 действий.')+
  primary('gifts',unlocked(s)?'Выбрать подарок':'Что осталось сделать')+secondary('close','К практикуму'),'Колесо фортуны · день '+n)
 },matchMedia('(prefers-reduced-motion: reduce)').matches?120:2150)
}
function gifts(){
 const open=unlocked(s);
 if(!open){
  const checks=[1,2,3].map(n=>`<div class="checkpoint">${button('day'+n,'День '+n,'dayLink')}${button('live'+n,(attended(s,n)?got:icon('clock',16))+'Эфир','subcheck')}${button('work'+n,(done(s,n)?got:icon('clock',16))+'Задание','subcheck')}</div>`).join('');
  const missing=need(s).find(t=>t.n<4&&t.what==='air'&&!liveNow(s,t.n));
  const a=need(s).find(t=>t.n<4&&(t.what==='work'||liveNow(s,t.n)));
  const upcoming=s.slot==='before'?s.phase:s.phase+1;
  const link=a?(a.what==='work'?'work':'live')+a.n:'day'+Math.min(upcoming,3);
  const title=a?(a.what==='work'?'Выполнить задание':'Смотреть эфир')+' · день '+a.n:missing?'Проверить посещение':'К программе дня '+upcoming;
  return show('Витрина подарков',`<div class="progress-box">${perk(2)}<strong>${steps(s)} из 6</strong><progress max="6" value="${steps(s)}"></progress></div>`+
  lead('Посетите первые три эфира и&nbsp;выполните три домашних&nbsp;задания.')+checks+
  (missing?note('За день '+missing.n+' нет отметки об эфире. Если это ошибка, обратитесь в службу заботы.'):'')+primary(!a&&missing?'support':link,title)+(missing&&a?back('support','Проверить посещение'):'')+back('rules','Как зарабатывать и тратить баллы'),'Пока закрыта')
 }
 show('Витрина подарков',lead('Выполнены все 6 действий. Подарки можно получить за бонусные рубли.')+
 `<div class="rows">${goods.map(g=>row('item-'+g.id,g.img,g.name,earned(s,'gift:'+g.id)?'Уже у вас · открыть':g.info,earned(s,'gift:'+g.id)?got:money(g.cost))).join('')}</div>`+(preview?note('Демо-каталог. Списания происходят только на балансе макета.'):'')+back('wallet','Смотреть историю баллов'),'На балансе '+money(balance(s)))
}
function item(id){
 const g=goods.find(t=>t.id===id);if(!g||!unlocked(s))return gifts();
 const owned=earned(s,'gift:'+id);
 const content={
 plan:'На каждый день недели запишите три строки.\\n\\n1. Что сегодня дало мне силы?\\n2. Что отвлекло меня от важного?\\n3. Что я могу изменить завтра?\\n\\nВ воскресенье обведите одну привычку, которую стоит сохранить.',
 focus:'Моя цель на месяц\\n\\nКакой результат я замечу?\\nЧто зависит от меня?\\nКто может поддержать меня?\\n\\nТри шага\\nСегодня я…\\nДо конца недели я…\\nВ конце месяца я проверю…',
 talk:'Начало разговора\\n«У тебя есть десять минут обсудить то, что произошло?»\\n\\nПроверка понимания\\n«Правильно ли я понимаю, что тебе сейчас важно…»\\n\\nПауза\\n«Мне нужно подумать. Давай вернёмся к этому вечером».'
 }[id].replaceAll('\\n','\n');
 show(g.name,(owned?block('Материал сохранён',`<p class="paper">${content}</p>`)+`<a class="primary" download="${g.id}.txt" href="data:text/plain;charset=utf-8,${encodeURIComponent(g.name+'\n\n'+content)}">Скачать материал</a>`:lead(g.info)+note('После обмена останется '+money(balance(s)-g.cost)+'. Материал сохранится на витрине.')+primary('take-'+id,'Обменять за '+money(g.cost)))+back('gifts','Назад к подаркам'),owned?'Мой подарок':'Обмен баллов')
}
function wallet(){
 show('Ваши баллы',`<div class="balance">${coin} ${money(balance(s))}</div>`+lead('Бонусные рубли для обмена на подарки. Вывод деньгами не предусмотрен.')+primary('gifts',unlocked(s)?'Перейти к подаркам':'До витрины · '+steps(s)+' из 6')+back('rules','Как зарабатывать и тратить баллы')+
 `<h3 class="subTitle">История операций</h3>${s.log.slice().reverse().map(e=>`<div class="line"><span>${e.label}</span><b class="${e.delta>0?'plus':''}">${e.delta>0?'+':''}${money(e.delta)}</b></div>`).join('')}`)
}
function rules(){
 show('Как работают баллы',lead('За регистрацию и прохождение теста начисляется по 1 000 ₽. За каждое действие бонус приходит один раз.')+
 `<table><thead><tr><th>День</th><th>Эфир</th><th>Задание</th><th>Колесо фортуны</th></tr></thead><tbody>${numbers.map(i=>`<tr><th>${i}${i===4?' VIP':''}</th><td>${money(i*1000)}</td><td>${money(i*1000)}</td><td>${money(prizes[i-1])}</td></tr>`).join('')}</tbody></table>`+
 block('До 16 400 ₽ за три дня','С VIP можно собрать до&nbsp;24&nbsp;900&nbsp;₽. В обе суммы входят регистрация, тест и все вращения.')+
 lead('Для одного вращения нужны посещение прямого эфира и задание за тот же день. Запись не заменяет посещение. Бонус за вращение фиксирован.')+
 lead('Потратьте баллы на витрине после первых трёх эфиров и трёх заданий. Это внутренние бонусы практикума.')+primary('wallet','Ваш баланс · '+money(balance(s)))+back('support','Баллы не пришли?'),'Правила практикума')
}

function test(){return showTest()} 
// The offer for a free ticket: the words of the ticket on the site (pereproshivka/main.js), nothing of it is shown to VIP.
const practices=[['Деньги х2','на пробитие финансового потолка и&nbsp;выход на&nbsp;новый уровень дохода'],['Здоровый сон',''],['Избавление от&nbsp;лишнего веса',''],['Улучшение отношений в&nbsp;паре',''],['Построение счастливых отношений','чтобы мужчина заботился, дарил подарки и&nbsp;носил на&nbsp;руках'],['Дела в&nbsp;гору','на&nbsp;реализацию задуманного без саботажа, лени и&nbsp;откатов']];
function vipOffer(){
 const part=(slot,tag,title,old,text,more='')=>`<section class="offerPart"><div class="offerHead"><span class="thumb tile${slot}" aria-hidden="true"></span><div><small>${tag}</small><h3>${title}</h3></div></div>${text?'<p>'+text+'</p>':''}${more}${old?`<div class="offerOld"><s>${old}</s><b>Входит в&nbsp;VIP</b></div>`:''}</section>`;
 show('Билет «Всё и сразу»',`<div class="offerPrice"><b>990\u00a0₽</b><s>33\u00a0000\u00a0₽</s></div>`+
  part(6,'4-й закрытый эфир · '+date(4),days[3],'','Переходим в&nbsp;состояние, где всё в&nbsp;жизни даётся легко и&nbsp;без усилий, возможности сами находят вас, чудеса случаются с&nbsp;вами каждый&nbsp;день.')+
  part(1,'1&nbsp;час, в&nbsp;удобное время','Персональный разбор-диагностика вашей ситуации','15\u00a0000\u00a0₽','От&nbsp;практикующих психологов по&nbsp;методу Анны&nbsp;Саба: деньги, отношения, реализация, предназначение, здоровье.')+
  part(2,'Слушайте в&nbsp;удобное время','6&nbsp;аудиопрактик на&nbsp;все случаи жизни','18\u00a0000\u00a0₽','','<ul class="offerList">'+practices.map(([n,t])=>`<li><b>«${n}»</b>${t?' '+t:''}</li>`).join('')+'</ul>')+
  `<p class="offerAlso">${tick}Записи и&nbsp;презентации всех 4&nbsp;эфиров</p><div class="offerPay">${s.sale?School.pay():primary('support','Написать в школу о VIP')+note('Накопленные баллы после перехода на&nbsp;VIP сохранятся.')}</div>`,'VIP-билет','offer')
}
function vip(){
 if(!s.vip&&!preview)return vipOffer();
 show('Билет «Всё и сразу»',lead('Всё, что входит в свободный билет, и материалы для самостоятельной практики.')+
 `<div class="rows">${row(s.vip?'day4':'vipInfo','crown','Четвёртый эфир',days[3])}${row('vipInfo','video','Записи и презентации','Для всех четырёх эфиров')}${row('consult','person','Персональная диагностика','«Жизнь без ограничений» · 1 час')}${row('audio','headphones','6 аудиопрактик','Для занятий в удобное время')}</div>`+
 (s.vip?primary('day4','Открыть день 4'):preview?primary('upgrade','Демо · выбрать VIP за 990 ₽')+note('Это пример перехода на VIP. Деньги не списываются, накопленные баллы сохраняются.'):s.sale?School.pay():primary('support','Написать в школу о VIP')+note('Накопленные баллы после перехода на&nbsp;VIP сохранятся.')),s.vip?'Ваш билет · VIP':'VIP · 990 ₽')
}
const audios=[['Деньги х2','Помогает пробить финансовый потолок и&nbsp;выйти на&nbsp;новый уровень дохода'],['Здоровый сон','Помогает легко засыпать, глубоко спать и&nbsp;просыпаться отдохнувшей'],['Избавление от&nbsp;лишнего веса','Помогает есть столько, сколько нужно телу, и&nbsp;не&nbsp;переедать'],['Улучшение отношений в&nbsp;паре','Помогает построить отношения, в&nbsp;которых вы&nbsp;отдыхаете, а&nbsp;не&nbsp;воюете'],['Построение счастливых отношений','Помогает стать женщиной, о&nbsp;которой мужчина заботится, дарит подарки и&nbsp;носит на&nbsp;руках'],['Дела в&nbsp;гору','Помогает реализовать задуманное без саботажа, лени и&nbsp;откатов']];
function lockedPractices(){
 show('Откройте 6 аудиопрактик',lead('На VIP-тарифе вы&nbsp;слушаете практики Анны&nbsp;Саба в&nbsp;удобное время.')+
  primary('vip','Перейти на VIP-тариф')+'<div class="rows audioRows" style="margin-top:16px">'+audios.map(([name,text])=>row('vip','headphones',name,text,lock)).join('')+'</div>'+
  secondary('close','Вернуться в кабинет'),'Библиотека · VIP')
}
function extras(action){
 if(action==='audio'){
  if(s.vip){window.open('https://doctor-saba.com/teach/control/lesson/view/id/351562585','_top');return}
  return lockedPractices()
 }
 if(action==='consult')return show('Персональный разбор',lead('«Жизнь без ограничений» · 1 час с практикующим психологом. Выберите тему, которую хотите обсудить на встрече.')+
 (s.vip&&!preview?primary('support','Договориться о времени'):s.vip?block('Выберите время по Москве',`<div class="answers">${['11:00','15:00','18:00'].map((h,i)=>secondary('book'+i,(s.booking==='13 января, '+h?tick:'')+'13 января, '+h)).join('')}</div>`)+note((s.booking?'Выбрано '+s.booking+'. ':'')+'Демо расписания. Реальная запись не создаётся.'):primary('vip','Перейти на VIP-тариф')),'Диагностика · VIP');
 if(action==='grant'||action==='support'){
  const grant=action==='grant',title=grant?'Грант на обучение':'Служба заботы';
  return show(title,(grant?'<div class="grantAmount">'+grantCap+'</div>':'')+lead(grant?'Опишите, чему вы хотите научиться. Команда школы уточнит условия и возможную сумму поддержки.':'Укажите день практикума и опишите вопрос. Сюда можно обратиться, если не начислены баллы или не засчитан эфир.')+
  `<form id="request" data-kind="${action}"><label>${grant?'Ваша цель обучения':'Ваш вопрос'}<textarea rows="4" name="text" required maxlength="1200" placeholder="${grant?'Хочу освоить…':'Например, я была на втором эфире…'}">${esc(s[action])}</textarea></label><small>Макет сохраняет черновик только в этом браузере. Отправка отключена. Не указывайте личные данные.</small><button class="primary">Сохранить черновик</button></form>`,'Обращение в школу')
 }
}
function guide(){
 show('Как проходить практикум',note('Прогресс учитывает посещённые эфиры и выполненные задания вашего билета. Тест и вращения приносят баллы отдельно.')+lead('Выберите день в баннере или в списке ниже. Внутри вы найдёте эфир, задание, бонусы и колесо фортуны.')+
 `<div class="rows">${row('test','stars','Сначала — тест','За шесть ответов вы получите персональный бонус и 1 000 ₽.',earned(s,'test')?got:'')}${row('day'+Math.max(1,Math.min(s.phase,s.vip?4:3)),'live','Подключитесь к эфиру','Школа отметит ваше присутствие. Записи доступны с VIP.')}${row('day'+Math.max(1,Math.min(s.phase,s.vip?4:3)),'edit','Выполните домашнее задание','Задание, бонус и колесо находятся внутри дня.')}${row('gifts','gift','Заберите подарок','Для витрины нужны три эфира и три задания.')}${row('vip','crown','Четвёртый день по желанию','Только для участников VIP.')}</div>`+primary('close','Понятно')+back('support','Задать вопрос'),'С чего начать')
}
function email(){goTo('mail')}
function demo(){
 const phase=s.phase;
 show('Просмотр кабинета',lead('Перейдите на следующий день со своим балансом или выберите готовый пример ниже.')+
 (scene==='calendar'?note('Первый эфир · '+date(1)+'. Эфиры длятся два часа. Дни меняются автоматически.'):phase<5?primary('advance',phase===0?'Начать день 1':phase===4?'Завершить практикум':'Перейти на день '+(phase+1)+(phase===3&&!s.vip?' без VIP':'')):'')+
 row('bot','message','Бот практикума','Тест и выбор сферы')+row('email','mail','Письмо после выбора сферы','Посмотреть персональный билет')+
 `<h3 class="subTitle">Время эфиров · мск</h3><div class="slotDemo">${Course.sessionTimes.map(t=>button('hour-'+t,t,'choice'+(run.session_time===t?' selected':''),'aria-pressed="'+(run.session_time===t)+'"')).join('')}</div>`+
 `<h3 class="subTitle">Сценарии</h3><div class="scenes">${Object.entries(sc).map(([v,title])=>button('scene-'+v,title,'choice'+(scene===v?' selected':''))).join('')}</div>`+
 note('У каждого примера своя история в этом браузере. Даты и время условные. Чтобы увидеть исходный экран, сбросьте текущий пример.')+
 secondary('reset','Сбросить текущий пример'),'Демо · '+mode())
}
function switchDemo(key){
 scene=key;loadScene();initStory();activateStory();
 const u=new URL(location.href);u.searchParams.set('scene',key);u.searchParams.delete('open');u.searchParams.delete('view');u.hash='';
 try{history.replaceState(null,'',u)}catch{}
 closeModal();paint();window.scrollTo(0,0)
}
function help(){
 show('Чем помочь?',`<div class="rows">${row('guide','book','Как проходить практикум','Путь от регистрации до подарков')}${row('rules','wallet','Как зарабатывать и тратить баллы','Суммы за каждый день и правила витрины')}${row('support','message','Связаться со службой заботы','Задать вопрос о доступе или начислениях')}${row('grant','cap','Грант на обучение',grantCap)}${row('demo','demo','Режим демонстрации','Переключить день или посмотреть письмо')}</div>`)
}
function news(){
 s.read=true;paint();const [a,t,,,l,d]=cta();
 show('Уведомления',`<div class="rows">${row(a,'bell',l+' · '+d,t)}${s.reminders.map(n=>row('day'+n,'calendar',days[n-1],date(n))).join('')}${row('wallet','wallet','Ваш баланс · '+money(balance(s)),'Посмотреть все начисления и обмены')}${row('email','message','Регистрация подтверждена','Прочитать приветственное письмо')}</div>`)
}
function progressDetail(){
 const count=s.vip?4:3;
 const finished=steps(s)+(s.vip?Number(attended(s,4))+Number(done(s,4)):0);
 const total=count*2;
 const lines=numbers.slice(0,count).map(n=>`<div class="checkpoint">${button('day'+n,n+'-й день','dayLink')}${button('day'+n,(attended(s,n)?got:icon('clock',16))+'Эфир','subcheck')}${button('day'+n,(done(s,n)?got:icon('clock',16))+'Задание','subcheck')}</div>`).join('');
 show('Ваш прогресс · '+Math.round(100*finished/total)+'%',lead('Выполнено '+finished+' из '+total+' действий. За каждый день учитываются посещение эфира и домашнее задание.')+`<progress value="${finished}" max="${total}"></progress>`+lines+note('Тест и колесо дают дополнительные баллы. Для доступа к подаркам достаточно трёх первых эфиров и трёх заданий.')+primary('gifts','Витрина подарков'),s.vip?'VIP-билет · 4 дня':'Свободный билет · 3 дня')
}
function profile(){
 show('Мария',`<div class="rows">${row('vip','crown',s.vip?'VIP · «Всё и сразу»':'Свободный билет',s.vip?'4 эфира и записи':'3 эфира и домашние задания')}${row('wallet','wallet',money(balance(s)),'История начислений')}${row('materials','book','Мои материалы','Диагностика, аудиопрактики и программа')}${row('support','message','Служба заботы')}${row('demo','demo','Сценарии демо','Первый вход, дни, награды и VIP')}</div>`,'Профиль участника')
}
function act(a){
 if(spinning)return;
 if(!preview&&School.act(a))return;
 const task=!preview&&/^(live|work)([1-4])$/.exec(a);
 if(task&&ready(s,Number(task[2]))){window.open(lessonUrl(Number(task[2])),'_top');return}
 syncCalendar();
 const m=a.match(/^([a-z]+)(\d)$/);let n=m?Number(m[2]):null;
 if(a.startsWith('hour-'))return choosePreview(a.slice(5));
 if(handleStory(a))return;
 if(a.startsWith('scene-'))return switchDemo(a.slice(6));
 if(a.startsWith('item-'))return item(a.slice(5));
 if(a.startsWith('take-')){const id=a.slice(5);ledgerEvent('gift:'+id);return item(id)}
 switch(m?m[1]:a){
 case 'day':return openDay(n);
 case 'progress':return progressDetail();
 case 'live':return live(n);
 case 'attend':{const e=ledgerEvent('air'+n);return e?afterPair(n,e.delta):openDay(n)}
 case 'work':return homework(n);
 case 'spin':return wheels(n);
 case 'rotate':return rotate(n);
 case 'bonus':return ready(s,n)?show(tips[n-1][0],lead(tips[n-1][1])+back('day'+n),'Бонус эфира · день '+n):openDay(n);
 case 'remind':s.reminders=s.reminders.includes(n)?s.reminders.filter(t=>t!==n):s.reminders.concat(n);s.read=false;paint();return openDay(n);
 case 'test':return test();
 case 'consult':case 'audio':case 'support':case 'grant':return extras(a);
 case 'book':s.booking='13 января, '+['11:00','15:00','18:00'][n];paint();return extras('consult');
 case 'moretests':window.open('https://doctor-saba.com/teach/control/lesson/view/id/351562591','_top');return;
 case 'sound':return extras('audio');
 case 'upgrade':s.vip=true;paint();return vip();
 case 'vipInfo':return msg('Эфиры и записи','В день эфира вы увидите кнопку входа в комнату. После завершения дня запись доступна в карточке этого дня участникам VIP.','vip','К билету');
 case 'advance':if(scene==='calendar')return;s.manual=true;delete s.slot;s.phase=Math.min(5,s.phase+1);s.read=false;closeModal();paint();window.scrollTo(0,0);return;
 case 'reset':return show('Сбросить этот пример?',lead('Удалятся только изменения в сценарии «'+sc[scene]+'» на этом устройстве.')+primary('resetYes','Сбросить')+secondary('demo','Отмена'));
 case 'resetYes':s=example(scene);applyRun();closeModal();paint();window.scrollTo(0,0);return;
 case 'home':closeModal();window.scrollTo({top:0,behavior:'instant'});return;
 case 'materials':closeModal();return $('#materials').scrollIntoView({block:'start'});
 default:return ({guide,gifts,help,news,rules,profile,email,vip,wallet,demo,close:closeModal})[a]?.()
 }
}
document.addEventListener('click',e=>{
 if(e.target===modal&&!spinning){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeModal()}
 const btn=e.target.closest('button[data-act]');if(btn)act(btn.dataset.act)
});
modal.addEventListener('cancel',e=>{e.preventDefault();if(!spinning)closeModal()});
modal.addEventListener('close',()=>{if(!modal.open)modal.innerHTML=''});
modal.addEventListener('input',e=>{const el=e.target;if(el.name!=='text')return;el.setCustomValidity('');if(el.form.id==='answer'){s.notes[el.form.dataset.n]=el.value;save()}});
modal.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,t=f.elements.text,txt=t.value.trim();
 if(!txt){t.setCustomValidity('Добавьте содержательный ответ.');t.reportValidity();return}
 if(f.id==='answer'){
  const n=Number(f.dataset.n);s.notes[n]=txt;const change=ledgerEvent('work'+n);if(change)afterPair(n,change.delta);else openDay(n)
 }else{
  s[f.dataset.kind]=txt;paint();msg('Черновик сохранён','Он доступен в этом браузере. В демо сообщение не отправляется.','close','Понятно')
 }
});
if(preview&&['bot','email','gifts','demo','wallet','test','personal','day1','day2','day3','day4','spin2','work2','vip','help','rules','guide'].includes(params.get('open')))act(params.get('open'));

