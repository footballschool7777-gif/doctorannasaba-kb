/* The three full readings (Evgeny, msg 24723) inside the cabinet's frame. The key of the student comes from the school's page, as in ../school.js.
   window.Rentgen is what assets/result.js asks for: until the server says "no VIP", the offer stays hidden. */
(()=>{
 'use strict';
 const API='https://baza.serenkov.com/pereproshivka-bally/',PARENT='https://doctor-saba.com',framed=window.parent!==window;
 let key='';
 const got=new Promise((ok,no)=>{
   if(!framed)return no(Error('opened outside the cabinet'));
   addEventListener('message',e=>{if(e.origin===PARENT&&e.source===parent&&e.data&&typeof e.data.pkKey==='string'){key=e.data.pkKey;ok()}});
   setTimeout(()=>no(Error('no key')),12000);
   parent.postMessage({pk:'ready'},PARENT)
 });
 got.catch(()=>0);
function drawReading(state){
 const f=state?.f, cs=document.querySelectorAll('.spheres .sph p');
 if(!f||!Number.isInteger(f.topic)||!Array.isArray(f.answers)||f.answers.length!==6||f.answers.some(n=>![1,2,3].includes(n))||cs.length!==6)return;
 const first=[0,1,1,5,4][f.topic];if(first===undefined)return;
 const sum=f.answers.reduce((s,x)=>s+x,0),level=sum<=10?1:sum<=14?2:3;
 if(!document.body.classList.contains('r'+level))return;
 const idx=[first,...[0,1,2,3,4,5].filter(n=>n!==first)];
 const list=Array.from({length:6},(_,n)=>f.answers[idx.indexOf(n)]);
 const messages=[
 ['Вы откладываете расходы на себя, пока не решены остальные вопросы. Если у других расходов всегда есть срок, а у личных желаний его нет, своей очереди можно ждать очень долго.','На небольшие покупки вам хватает. Ограничение становится особенно заметным, когда речь идёт о крупной цели. Поэтому ощущение достатка у вас может меняться в зависимости от того, на какой срок вы смотрите вперёд.','Вы представляете, откуда можно взять нужную сумму. Когда человек видит связь между своими решениями и результатом, даже крупная покупка может вызывать меньше неопределённости.'],
 ['Вам бывает одиноко, и при этом перемены пугают. Человек может стремиться к теплу и одновременно дорожить предсказуемостью привычных отношений.','Вам хотелось бы больше близости и взаимного внимания. Для ощущения близости важно, насколько хорошо другой человек понимает, что с вами происходит и почему это для вас существенно.','В личной жизни вам сейчас спокойно. Когда отношения дают ощущение надёжности, человеку обычно легче переносить отдельные разногласия.'],
 ['Обычные дела часто требуют от вас усилий. Если человек привыкает выполнять их даже при усталости, по количеству сделанного окружающим трудно заметить, какой ценой ему это даётся.','Вы справляетесь с делами, но долго остаётесь в напряжении. С окончанием работы мысли о ней могут сохраняться, поэтому отдых по времени начинается раньше, чем человек успевает расслабиться.','Привычные дела обычно даются вам легко. Этот ответ говорит о том, как вы ощущаете нынешнюю нагрузку. При её изменении самочувствие тоже может меняться.'],
 ['Вы отмечаете, что порой уже утром трудно собраться. При нехватке сил даже интересное занятие может восприниматься как дополнительная нагрузка.','Сил хватает на обязательные дела. К вечеру на любимые занятия их уже мало. Поэтому по тому, как редко вы ими занимаетесь, трудно судить о вашем интересе к ним.','У вас обычно остаются силы на то, что нравится. При таком соотношении дел и отдыха человеку легче сохранять привычные интересы.'],
 ['Нынешнее занятие вам не близко. Понять, что именно в нём не подходит, бывает легче, чем представить, чем его заменить. Для первого у человека уже есть опыт.','Вы сами выбрали дело, которое теперь радует меньше. Первоначальный выбор мог быть верным. Со временем меняются и условия работы, и то, что человеку интересно в самом процессе.','Вы понимаете, зачем занимаетесь своим делом, и вам интересно его продолжать. Личный смысл помогает сохранять интерес, даже если результат становится заметен не сразу.'],
 ['Вы подолгу обдумываете новые идеи. Пока дело не начато, человек оценивает и возможную пользу, и цену ошибки. Чем важнее ему результат, тем больше уверенности порой хочется получить заранее.','Вы начинаете с воодушевлением, а затем возвращаетесь к привычному. В начале интерес поддерживает сама новизна. Когда она проходит, прежний распорядок снова начинает влиять на выбор.','Вы умеете разделить замысел на части и довести его до результата. Когда человек видит промежуточные изменения, ему проще заметить, как собственные усилия влияют на результат.']
 ];
 if(f.topic===1)messages[1]=['Вам хочется близости, но трудно открыться. Доверие к конкретному человеку складывается постепенно, поэтому желание отношений может появиться гораздо раньше готовности говорить о личном.','Вы начинаете общение, но часто не чувствуете взаимности. Первоначальный интерес к знакомству и готовность поддерживать связь со временем могут сильно различаться.','При знакомстве вы можете проявить интерес и спокойно узнавать другого человека. В такой обстановке легче замечать и его отношение к вам, и собственные чувства рядом с ним.'];
 if(f.topic===2)messages[1]=['Вам бывает проще промолчать из опасения, что разговор ухудшит отношения. Так можно сохранить спокойствие сегодня. Но партнёр может и не узнать, что для вас осталось важным.','Вы поднимаете важную тему, но разговоры повторяются. Иногда оба партнёра уже умеют объяснить свои позиции. Трудность возникает позже, когда от объяснений зависит общее решение.','Вы с партнёром можете услышать друг друга и договориться. Уверенность, что твоё мнение будет учтено, помогает говорить о несогласии до того, как накопится обида.'];
 cs.forEach((p,i)=>p.textContent=messages[i][list[i]-1]);
 let [m,r,h,e,w,x]=list;
 const variants=[
 [w===3&&e<3,'Почему любимое дело приходится откладывать','Вам интересно ваше занятие, но на собственные желания часто остаётся мало сил. Удовольствие от самого дела и готовность приступить к нему зависят от разных условий.','Если большая часть сил уже потрачена на обязательные дела, даже приятное занятие требует усилия в тот момент, когда больше всего хочется отдохнуть. Это объясняет, как можно сохранять интерес и редко к нему возвращаться.'],
 [x===3&&w===1,'Как можно добиваться целей и сомневаться в выборе дела','Вы умеете доводить задуманное до результата. При этом само занятие не кажется вам своим. Способность выполнить принятое решение мало говорит о том, почему оно было принято.','У человека может быть много опыта в достижении поставленных целей и гораздо меньше возможностей решать, какие из них для него важны. Тогда новый успех подтверждает его способности, но не обязательно приносит удовлетворение.'],
 [x<3&&w===3,'Почему интерес к делу не всегда помогает начать новое','Вы понимаете смысл своего занятия, однако с новыми замыслами бывает сложнее. У знакомого дела есть опыт, на который можно опереться. У новой идеи поначалу есть только ожидаемый результат.','Человек может с удовольствием выполнять то, в чём хорошо разбирается, и опасаться той части работы, где ещё трудно оценить свои силы. Сомнения при переходе к новому могут сохраняться даже при устойчивом интересе.'],
 [m===1&&e<3,'Что общего у времени и денег, которые остаются на себя','В ответах и о деньгах, и о силах заметна похожая последовательность. Сначала учитываются обязательные дела и расходы. Личные интересы зависят от того, сколько останется.','У обязательства обычно есть срок и заметные последствия, если его не выполнить. У личного желания может не быть ни того, ни другого. Если срочность каждый раз определяет выбор, важные для самого человека вещи легко откладываются на неопределённое время.'],
 [e<3&&x<3,'Как связаны усталость и трудности с новыми делами','Вам не всегда хватает сил на желанное, а новые идеи бывает трудно воплотить. Начиная что-то новое, человек тратит силы и на само дело, и на непривычные решения.','Когда сил мало, знакомый порядок действий легче повторить. Из-за этого трудность с переменами может возникать даже тогда, когда человек вполне ясно понимает, чего хочет.'],
 [w===2&&x===2,'Почему возвращается привычный распорядок','Вы сами выбрали занятие, но радости в нём стало меньше. Похожее изменение вы замечаете, когда за первоначальным воодушевлением возвращается привычный распорядок.','В обоих случаях новизна со временем проходит. Дальнейший интерес зависит от того, есть ли в самом занятии что-то ценное для человека, когда первые заметные успехи уже позади.']
 ];
 const found=variants.find(z=>z[0]);
 if(found){const sec=document.querySelector('.outlook');sec.querySelector('h2').textContent=found[1];sec.querySelectorAll('p').forEach((p,i)=>p.textContent=found[i+2])}
}

 // Use the same authenticated state as the cabinet. No topic or answer leaves the frame.
 let fresh=0;
 const extraOffer=document.getElementById('vip-details');
 const suppress=()=>{if(extraOffer)extraOffer.hidden=true};
 async function reading(){
  const mine=++fresh;
  try{
   await got;
   const response=await fetch(API,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),body:JSON.stringify({key,cmd:'state'})});
   if(!response.ok||mine!==fresh)return;
   const state=await response.json();if(mine!==fresh)return;
   drawReading(state);
   if(extraOffer)extraOffer.hidden=!(state.vip===false&&!state.sale&&typeof state.phase==='number'&&(state.phase<4||state.phase===4&&state.slot==='before'));
  }catch(e){if(mine===fresh)suppress()}
 }
 reading();
 document.addEventListener('visibilitychange',()=>{if(document.hidden){fresh++;suppress()}else reading()});
 addEventListener('pageshow',e=>{if(e.persisted)reading()});
 if(extraOffer)setInterval(()=>{if(!document.hidden&&!extraOffer.hidden)reading()},20000);
 const request=async(cmd,data)=>{
   await got;
   const res=await fetch(API,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(20000),body:JSON.stringify({key,cmd,...data})});
   if(!res.ok)throw Error('status '+res.status);
   const s=await res.json();
   if(!s||typeof s.vip!=='boolean'||!Number.isSafeInteger(s.now))throw Error('status unavailable');
   suppress();if(s.vip)return {vip:true,now:s.now};
   if(!Number.isFinite(s.balance)||s.balance<0||s.deadline!==null&&(!Number.isSafeInteger(s.deadline)||s.deadline>s.now+300000))throw Error('invalid offer');
   const result={vip:false,now:s.now,balance:s.balance,deadline:s.deadline};
   if(cmd==='offerPay'&&s.checkout){
     const u=new URL(s.checkout);
     if(u.origin!==PARENT||u.username||u.password||s.amount!==data.expected||s.bonus!==(data.useBonus?500:0))throw Error('invalid order');
     parent.postMessage({pk:'go',url:u.href},PARENT); // the payment page must not open inside the frame
     await new Promise(r=>setTimeout(r,15000));
   }
   return result
 };
 got.then(()=>fetch(API,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({key,cmd:'read'})})).catch(()=>0); // no reminder is needed any more
 window.Rentgen={read:()=>request('offer'),start:()=>request('offerStart'),pay:(useBonus,expected)=>request('offerPay',{useBonus,expected})};
 // Back to the cabinet: inside the frame it is the page next door, outside it is the school's address.
 const cabinet=()=>document.querySelectorAll('a[href="https://doctor-saba.com/teach/control/stream"]').forEach(a=>{a.href=framed?'../?gc=1&r=2':PARENT+'/pereproshivka-kabinet';a.removeAttribute('target')});
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',cabinet):cabinet()
})();
