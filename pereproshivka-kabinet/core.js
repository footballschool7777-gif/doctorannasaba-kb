/* Единая модель для макета и проверок. phase 0 — до старта, 1..4 — день программы, 5 — после. */
(function(host){
'use strict';
const days=['Спусковой крючок','Бесконечный поток','Новая реальность','Магнит для денег, любви и возможностей'];
const prizes=[500,400,1500,500];
const goods=[
 {id:'plan',cost:1500,name:'Планер на неделю',info:'Семь коротких записей, чтобы заметить, что даёт вам силы.',img:'book'},
 {id:'focus',cost:3500,name:'Карта целей',info:'Рабочий лист для выбора цели и трёх шагов к ней.',img:'target'},
 {id:'talk',cost:5000,name:'Спокойный разговор',info:'Карточки с фразами для непростого разговора.',img:'message'}
];
const earned=(s,id)=>s.log.some(x=>x.id===id);
const attended=(s,n)=>earned(s,'air'+n), done=(s,n)=>earned(s,'work'+n);
const pair=(s,n)=>attended(s,n)&&done(s,n);
const access=(s,n)=>n>=1&&n<=4&&Number.isInteger(n)&&(n<4||s.vip);
const ready=(s,n)=>access(s,n)&&(s.phase>n||(s.phase===n&&s.slot!=='before'));
const liveNow=(s,n)=>s.phase===n&&(!s.slot||s.slot==='live')&&access(s,n);
const canSpin=(s,n)=>ready(s,n)&&pair(s,n)&&!earned(s,'spin'+n);
const steps=s=>[1,2,3].reduce((t,n)=>t+Number(attended(s,n))+Number(done(s,n)),0);
const unlocked=s=>steps(s)===6;
const balance=s=>s.log.reduce((t,e)=>t+e.delta,0);
const testReward=1000;
const dayAwards=n=>({air:n*1000,work:n*1000,spin:prizes[n-1]});
function dayScore(s,n){
 const values=dayAwards(n);
 const total=values.air+values.work+values.spin;
 const ended=s.phase>n||(s.phase===n&&s.slot==='after');
 const available=attended(s,n)||!ended;
 const left=(attended(s,n)||ended?0:values.air)+(done(s,n)?0:values.work)+(earned(s,'spin'+n)||!available?0:values.spin);
 const paid=Object.keys(values).reduce((sum,k)=>sum+(s.log.find(e=>e.id===k+n)?.delta||0),0);
 return {total,paid,left}
}
const max=s=>1000+testReward+[1,2,3,4].filter(n=>access(s,n)).reduce((acc,n)=>acc+dayScore(s,n).total,0);

function record(s,id){
 if(earned(s,id))return false;
 let delta=0,label='';
 if(id==='reg'){delta=1000;label='Регистрация'}
 else if(id==='test'){delta=testReward;label='Тест «Рентген личности»'}
 else if(id==='vip500'){delta=-500;label='Оплата VIP бонусными рублями'} // the server records it once the school shows the order as paid
 else if(id==='vipback'){if(!earned(s,'vip500'))return false;delta=500;label='Возврат бонусных рублей за VIP'}
 else if(id.startsWith('gift:')){
  const g=goods.find(x=>'gift:'+x.id===id);
  if(!g||!unlocked(s)||balance(s)<g.cost)return false;
  delta=-g.cost;label=g.name
 }else{
  const match=/^(air|work|spin)([1-4])$/.exec(id);
  if(!match)return false;
  const [,type,key]=match,n=Number(key);
  if(!ready(s,n))return false;
  if(type==='air'&&!liveNow(s,n))return false;
  if(type==='spin'&&!canSpin(s,n))return false;
  delta=dayAwards(n)[type];
  label=({air:'Прямой эфир',work:'Домашнее задание',spin:'Колесо фортуны'})[type]+' · день '+n
 }
 s.log.push({id,label,delta});return true
}
function start(vip=false){const s={vip,phase:0,log:[],read:false,reminders:[],notes:{},testResult:'',booking:'',support:'',grant:''};record(s,'reg');return s}
function example(scene){
 if(scene==='calendar'||scene==='intro')return start();
 const phase={first:0,day1:1,day2:2,task:2,wheel:2,missed:3,day3:3,store:3,day4:4,finish:5}[scene]??2;
 const s=start(phase>=4);
 if(!phase)return s;
 record(s,'test');s.testResult='«Я знаю, чего хочу, но каждый раз начинаю сначала»';
 for(let i=1;i<phase;i++){
  s.phase=i;
  record(s,'air'+i);
  if(scene==='missed'&&i===1)continue;
  record(s,'work'+i);record(s,'spin'+i)
 }
 s.phase=phase;
 if(['task','wheel','store'].includes(scene))record(s,'air'+phase);
 if(['wheel','store'].includes(scene))record(s,'work'+phase);
 if(scene==='store')record(s,'spin'+phase);
 return s
}
function need(s){
 let list=[];
 for(let n=1;n<=(s.vip?4:3)&&n<=s.phase;n++){
  if(!ready(s,n))continue;
  if(!attended(s,n)) list.push({what:'air',n});
  if(!done(s,n)) list.push({what:'work',n})
 }
 return list
}
function next(s){
 const n=s.phase;
 if(liveNow(s,n)&&!attended(s,n))return ['air',n];
 if(ready(s,n)&&!done(s,n))return ['work',n];
 for(let i=1;i<=4;i++)if(canSpin(s,i))return ['spin',i];
 const p=need(s).find(t=>t.what==='work');
 if(p)return ['work',p.n];
 if(!earned(s,'test'))return ['test',0];
 if(n===0)return ['preview',1];
 if(s.slot==='before'&&access(s,n))return ['preview',n];
 if(need(s).some(t=>t.n<4))return ['missing',0];
 if(unlocked(s))return ['shop',0];
 return ['preview',Math.min(n+1,4)]
}
/* Для интеграции с календарём потока. Метки серверного времени в миллисекундах UTC.
   В режиме демонстрации календарём управляет переключатель сценария. */
function period(now,starts,end){
 if(starts.length!==4||!starts.every((v,i)=>Number.isFinite(v)&&v<(starts[i+1]??end)))throw Error('Проверьте расписание');
 return now>=end?5:starts.filter(t=>now>=t).length;
}
// Один поток, четыре последовательных дня. Все расчёты и подписи в часовом поясе Москвы.
const sessionTimes=['18:00']; // one hour for everybody (Evgeny, 29.12.2026, msg 24783); an old choice of 10, 15 or 19 falls back to it
const defaultRun={start:'2027-01-13',session_time:'18:00',ticket:'free'};
const DAY=86400000,HOUR=3600000;
function validDate(iso){
 return typeof iso==='string'&&/^20\d\d-\d\d-\d\d$/.test(iso)&&Number.isFinite(Date.parse(iso))&&new Date(iso).toISOString().slice(0,10)===iso
}
function schedule(value={}){
 const start=validDate(value.start)?value.start:defaultRun.start;
 const time=sessionTimes.includes(value.session_time)?value.session_time:defaultRun.session_time;
 const ticket=value.ticket==='vip'?'vip':'free';
 const midnight=Date.parse(start+'T00:00:00+03:00');
 const first=midnight+parseInt(time,10)*HOUR;
 return {start,session_time:time,ticket,midnight,slots:[0,1,2,3].map(d=>first+d*DAY)}
}
function calendar(now,run=schedule()){
 const phase=period(now,run.slots.map((_,i)=>run.midnight+i*DAY),run.midnight+4*DAY);
 const start=run.slots[phase-1];
 const slot=!start?'idle':now<start?'before':now<start+2*HOUR?'live':'after';
 return {phase,slot}
}
const longDay=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long'});
const shortDay=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'short'});
function sessionLabel(run,n,short=false){
 return (short?shortDay:longDay).format(run.slots[n-1])+' · '+run.session_time+' мск'
}

host.Course={testReward,dayAwards,dayScore,schedule,validDate,sessionTimes,sessionLabel,calendar,liveNow,days,prizes,goods,earned,attended,done,pair,access,ready,canSpin,steps,unlocked,balance,max,record,start,example,need,next,period}
})(typeof window==='object'?window:module.exports);

