'use strict';
Object.assign(paths,{
 mail:'M3 4.5h18a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1ZM3 6l9 7 9-7',
 trend:'M4 20h16M4 16l5-6 4 3 7-9m-6 0h6v6',
 heart:'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13z',
 couple:'M14 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm8 0a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM17 7l-3 7-7 3 3-7Z',
 restart:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 download:'M4 17v3h16v-3M12 3v12m-5-5 5 5 5-5',
 chat:'M3 4h18v13H9l-5 4v-4H3zM7 9h10M7 12h6'
});
const flow=Funnel;
function initStory(){
 if(s.f)return;
 const intro=scene==='intro',e=earned(s,'test');
 s.f={sample:!intro,initial:intro?null:0,view:intro?'bot':'room',topic:intro?null:0,answers:e?[2,2,2,2,2,2]:[],sent:!intro,read:false,opened:false};
}
function activateStory(){
 if(scene==='intro'&&s.f.sample&&!s.f.answers.length){
  s.f={view:'bot',topic:null,answers:[],sent:false,read:false,opened:false};
 }
 if(scene==='first'&&s.f.topic===null){
  s.f={sample:true,initial:0,view:'room',topic:0,answers:[],sent:true,read:false,opened:false}
 }
 s.f.view=s.f.topic===null||scene==='intro'?'bot':'room';
 const v=new URL(location.href).searchParams.get('view');
 if(['bot','room','mail'].includes(v)&&s.f.topic!==null)s.f.view=v
}
function outcome(){return flow.assessment(s.f.topic,s.f.answers)}
const pointsText=value=>value.toLocaleString('ru-RU').replace(/\s/g,' ')+' баллов';
// short: in a card the full phrase does not fit, so «Тут вы можете заработать N баллов» becomes «+N баллов».
function rewardLine(paid,left,short=false){
 const done=left===0,plain=short&&!done&&!paid,summary=done?'Вы заработали ':paid?'Вы можете заработать ещё ':plain?'':'Тут вы можете заработать ';
 return `<span class="rewardLine${done?' isPaid':''}">${done?icon('check',16):coin}<span>${summary}<b>${plain?'+':''}${pointsText(done?paid:left)}</b></span></span>`
}
function personalMaterial(){
 const k=s.f.initial;
 return Number.isInteger(k)&&flow.topics[k]?flow.readings[flow.topics[k].id]:null
}
function personalEntry(){
 const article=personalMaterial();
 if(!article)return '';
 return button('personal',`<span class="thumb topicArt topic-${s.f.initial}" aria-hidden="true"></span><span class="cardText"><span class="quizKind" style="text-wrap:balance">${article.name.replace(' с ',' с\u00a0').replace(' и ',' и\u00a0')}</span><strong>${article.title}</strong></span>${go('Открыть')}`,'card material','id="personal-topic" aria-haspopup="dialog"')
}
function showPersonal(){
 const article=personalMaterial();
 if(!article)return;
 const t=flow.topics[s.f.initial];
 return show(article.title,`<p class="lead">${article.lead}</p><p class="lead">${article.detail}</p><div class="giftExercise"><h3>Попробуйте сегодня</h3><p>${article.action}</p><blockquote>${article.quote}</blockquote></div>`+button('close','Закрыть','secondary'),`<span class="topicTag">${icon(t.icon,19)} ${t.label}</span>`,'topicDialog')
}

function rentgenEntry(lead=false){
 const n=s.f.answers.length;
 const paid=earned(s,'test');
 const score=n===6&&!paid?'<span class="rewardLine">Начисление ожидается</span>':rewardLine(paid?Course.testReward:0,paid?0:Course.testReward,true);
 const state=n===6?`<span class="go">${icon('gift',18)}Мой бонус</span>`:`<span class="go">${icon('play',15)}${n?'Продолжить · '+(n+1)+' из 6':'Пройти тест'}</span>`;
 return button('test',`<span class="thumb quizMask" aria-hidden="true"></span><span class="cardText"><span class="quizKind">Тест</span><strong>«Рентген личности: <span>как люди считывают вас и пользуются вашими слабостями»</span></strong></span><span class="cardFoot">${state}${score}</span>`,'card quiz'+(lead?' isMain':'')+(paid?' isDone':''),'id="rentgen"')
}
function goTo(view,focus=false){
 if(s.f.topic===null)view='bot';
 if(view==='mail')s.f.read=true;
 s.f.view=view;
 try{
  const u=new URL(location.href);u.searchParams.delete('open');u.hash='';
  u.searchParams.set('view',view);history.replaceState(null,'',u)
 }catch{}
 closeModal();paint();
 window.scrollTo(0,0);
 if(focus&&view==='room')$('#rentgen')?.scrollIntoView({block:'center'});
 if(view!=='room')$('.flowBody')?.focus({preventScroll:true})
}
function storyNav(){
 const have=s.f.sent;
 const tab=(v,action,i,t)=>button(action,icon(i,18)+t+(v==='mail'&&have&&!s.f.read?'<span class="newMail" aria-label="Новое письмо"></span>':''),'stageTab',s.f.view===v?'aria-current="page"':(!have&&v!=='bot')?'disabled':'');
 return `<header class="storyTop"><div class="stageWidth"><div class="brand">${logo}</div>
 <nav aria-label="Экраны участника">${tab('bot','bot','chat','Бот')}${tab('mail','email','mail','Письмо')}${tab('room','room','home','Кабинет')}</nav>
 ${button('restart',icon('restart',19)+'<span>Сначала</span>','restart','aria-label="Пройти демо сначала" title="Пройти демо сначала"')}</div></header>`
}
const flowButton=(act,id,title,attr='')=>button(act,`<span class="optic">${typeof id==='number'?'АБВ'[id]:icon(id,21)}</span><span>${title}</span>`,'flowAnswer',attr);
const topicButtons=()=>`<div class="flowOpts topicButtons">${flow.topics.map((v,i)=>flowButton('pick-'+i,v.icon,glue(v.label))).join('')}</div>`;
function questionBody(inBot=false){
 const f=s.f,t=flow.topics[f.topic],n=f.answers.length,id=flow.order(f.topic)[n],q=flow.question(f.topic,id);
 const meter=`<div class="testTrack"><b>Вопрос ${n+1} из 6</b><span>${q[0]}</span></div><div class="trackSegments" aria-hidden="true">${numbers.concat(5,6).map(i=>'<i class="'+(i<=n?'passed':i===n+1?'here':'')+'"></i>').join('')}</div>`;
 const ans=`<div class="flowOpts quizButtons">${q.slice(2).map((text,i)=>flowButton('choose-'+n+'-'+(i+1),i,text)).join('')}</div>`;
 return `<div class="flowQuestion">${meter}<h3>${q[1]}</h3></div>${ans}
  <div class="testTools">${n?button('prevStep','Назад','link'):button('reselect','Изменить сферу','link')}<span>${coin} +1 000 ₽ за тест</span></div>`
}
function msgBox(content){return `<div class="botBlock">${content}</div>`}
function subjectLead(){
 const f=s.f;
 if(f.topic===null)return msgBox(`<h2>${flow.welcome}</h2><p>${flow.after}</p>`)+topicButtons();
 const t=flow.topics[f.topic],r=outcome();
 const reply=`<div class="echo">${t.label}</div>`;
 const notice=button('email',icon('mail',20)+'<span>Письмо с доступом <b>отправлено</b></span><strong>Открыть</strong>','mailNotice');
 if(!r)return reply+notice+msgBox(`<div class="botLabel">Тест «Рентген личности»</div><h2>Где мой затык?</h2>${!f.answers.length?'<p>6 вопросов. После последнего ответа в кабинете откроются расшифровка и ваш бонус.</p>':''}`)+questionBody(true);
 return reply+msgBox(`<div class="botLabel">Тест пройден · ${r.sum} из 18</div><h2>${r.profile.title}</h2><p>${r.profile.text}</p>`)+
 `<div class="readyGift"><span class="giftThumb"></span><div><small>Ваш персональный бонус</small><h3>«${t.resource}»</h3></div></div>`+
 primary('claim','Открыть бонус в кабинете')+`<div class="scoreText">${coin} Начислено 1 000 бонусных рублей</div>`
}
function storyMail(){
 const f=s.f,t=flow.topics[f.initial??f.topic];
 return `<article class="organ"><div class="emailFrom"><span class="face"></span><div><strong>Школа Анны Саба</strong><small>Письмо для Марии · демо</small></div></div>
 <h1>Ваш билет на практикум «Перепрошивка личности»</h1>
 <p>Мария, добро пожаловать! В личном кабинете уже есть расписание, материалы практикума и 1 000 бонусных рублей за регистрацию.</p>
 <div class="ticket">${wave()}<div><div class="ticketMini">${icon('calendar',18)} Первый эфир</div><h2>${date(1)}</h2><p>1-й день · ${days[0]}</p></div><div class="seat"><small>Участник</small><strong>Мария</strong></div></div>
 <div class="mailSlot">${icon('clock',17)} Все эфиры вашего потока в ${run.session_time} мск</div>
 ${primary('room','Перейти в личный кабинет')}
 <p>В боте вы выбрали «${t.label}». Пройдите тест «Рентген личности» в боте или в кабинете. За шесть ответов вы получите ещё 1 000 бонусных рублей и практику по выбранной теме.</p>
 <p>Если вы уже прошли тест, откройте «Мой бонус» в кабинете. Повторно отвечать не нужно.</p>
 <p class="fromAnna">До встречи на первом эфире!<br><b>Анна Саба</b></p>
 ${button('support','Помощь со входом','link')}</article>`
}
function funnelScreen(){
 const isBot=s.f.view==='bot';
 return storyNav()+`<main class="flowFrame ${isBot?'chatScreen':'mailScreen'}">
 <div class="flowBody" tabindex="-1">
 ${isBot?`<div class="botHeading"><span class="face"></span><div><strong>Анна Саба</strong><small>Бот практикума · демо</small></div></div><div class="conversation" aria-live="polite">${subjectLead()}</div>`:storyMail()}
 </div>
 <aside class="speakerHero" aria-label="Анна Саба"><div><p>Трансформационный онлайн-практикум</p><h2>Перепрошивка<br><em>личности</em></h2></div></aside>
 </main><div class="isDemo">Демо · Письмо и баллы доступны только в этом макете</div>`
}
function showTest(){
 const f=s.f;
 if(f.topic===null)return preview?goTo('bot'):show('Что сейчас важнее?',topicButtons(),'Тест «Рентген личности»','flowLesson');
 if(outcome())return showResult();
 const t=flow.topics[f.topic];
 return show('Рентген личности',`<div class="quizFocus">${icon(t.icon,19)}<span>${t.label}</span></div>`+questionBody()+'<p class="continueInfo">'+(preview?'Ваши ответы сохраняются. Продолжить можно здесь или в боте.':'Ваши ответы сохраняются. Продолжить можно с&nbsp;любого устройства.')+'</p>','Тест · «Где мой затык?»','flowLesson')
}
function showResult(){
 const r=outcome();if(!r)return showTest();
 const {topic:t,profile:p,task:w}=r;
 s.f.opened=true;save();
 const file=['ПЕРЕПРОШИВКА ЛИЧНОСТИ · Анна Саба','Рентген личности',t.label,p.title,p.text,'Ваш ответ','«'+r.reply+'»','Как это могут считывать другие',r.signal,t.resource,w[0],w[1],'Пример',t.example,t.prompt,'Мой ответ ___________________________________','На первый эфир возьмите один пример ситуации, в которой вы хотите попробовать другой способ действия.'].join('\n\n');
 return show(t.resource,`<div class="practiceTop">${icon(t.icon,19)} ${t.label}</div>
 <div class="signals"><small>Как это могут считывать другие</small><p>${r.signal}</p></div>
 <div class="giftExercise"><small>Практика для вас</small><h3>${w[0]}</h3><p>${w[1]}</p><blockquote>${t.example}</blockquote><b>${t.prompt}</b></div>
 <a class="primary" href="data:text/plain;charset=utf-8,${encodeURIComponent('\ufeff'+file)}" download="Практика-${r.code}.txt">${icon('download',20)}Скачать практику</a>
 <div class="readout"><small>Расшифровка · ${r.sum} из 18</small><h3>${p.title}</h3><p>${p.text}</p><p><strong>Ваш ответ по выбранной теме</strong><br>«${r.reply}»</p>
 <details><summary>Как читать результат</summary><p>В тесте этот сценарий называется «${p.name}». За каждый ответ начисляется от 1 до 3 баллов. Ваш диапазон — ${p.range}. Это повод для самонаблюдения. Сумма не определяет причину трудностей и не влияет на размер бонуса.</p></details></div>`+
 note('За тест уже начислено 1 000 бонусных рублей. Практика доступна бесплатно, даже когда витрина подарков ещё закрыта.')+
 secondary('day1','К первому дню')+back('close','Закрыть'),'Мой бонус · Рентген личности','flowLesson resultPanel')
}
function refreshQuiz(){
 if(s.f.view==='room'){
  paint();showTest()
 }else goTo('bot')
}
function handleStory(a){
 const f=s.f;
 if(a==='personal'){showPersonal();return true}
 if(a==='bot'){
  if(s.f.sample&&!s.f.answers.length){s.f={view:'bot',topic:null,answers:[],sent:false,read:false,opened:false}}
  goTo('bot');return true
 }
 if(a==='room'){goTo('room');return true}
 if(a==='claim'){if(!outcome())return true;goTo('room',true);showResult();return true}
 if(a==='restart'){
  show('Начать демо заново?',lead('В этом примере сбросятся ответы, бонусы и прогресс. Другие сценарии сохранятся.')+primary('storyNew','Начать заново')+secondary('close','Отмена'));
  return true
 }
 if(a==='storyNew'){s=start();applyRun();initStory();s.f={view:'bot',topic:null,answers:[],sent:false,read:false,opened:false};goTo('bot');return true}
 if(a==='reselect'&&!f.answers.length){
  show('Что сейчас важнее?',topicButtons()+note('Письмо с доступом уже отправлено. При смене сферы баллы и письмо сохранятся.'),'Выбор сферы','flowLesson');return true
 }
 const pick=a.match(/^pick-([0-4])$/);
 if(pick&&!f.answers.length&&(!f.sent||modal.open)){
  f.topic=Number(pick[1]);f.sample=false;if(!f.sent){f.initial=f.topic;f.sent=true;f.read=false}
  if(f.view!=='room')closeModal();
  refreshQuiz();return true
 }
 if(a==='prevStep'&&f.answers.length>0&&f.answers.length<6){
  f.answers.pop();refreshQuiz();return true
 }
 const ans=a.match(/^choose-([0-5])-([123])$/);
 if(ans&&f.topic!==null&&Number(ans[1])===f.answers.length&&!earned(s,'test')){
  f.sample=false;f.answers.push(Number(ans[2]));
  const r=outcome();
  if(r){s.testResult=r.profile.name;record(s,'test');s.read=false}
  refreshQuiz();return true
 }
 return false
}

