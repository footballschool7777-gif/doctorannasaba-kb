(()=>{
 'use strict';
 const q=x=>document.querySelector(x);
 const each=(x,fn)=>document.querySelectorAll(x).forEach(fn);
 const show=(x,b)=>each(x,e=>{if(e.hidden===!!b)e.hidden=!b});
 const api=window.Rentgen, pitch=q('#vip'), modal=q('#vip-order');
 if(!pitch||!api||!modal)return;
 const buy=q('[data-buy]'), apply=q('#apply'), send=q('[data-submit]'), total=q('#total');
 const note=q('#paid-note'), panel=q('[data-message]'), err=q('[data-error]');
 let model=null,quoted=null,seq=0,lock=false,ended=false,starting=false,started=false,interval,verifier;
 let now=()=>Date.now();
 const rub=n=>n.toLocaleString('ru-RU')+'\u00a0₽';
 const basis=33000;
 const formatPercent=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
 const reduction=n=>'(−'+formatPercent.format((basis-n)*100/basis)+'%)';
 const remaining=()=>model?.deadline===null?0:Math.max(0,model.deadline-now());
 const ready=()=>model?.balance>=500&&remaining()>0;
 const price=()=>ready()&&apply.checked?490:990;
 const visible=()=>{
   const rect=pitch.getBoundingClientRect();
   return !pitch.hidden&&document.visibilityState==='visible'&&rect.top<innerHeight-Math.min(112,innerHeight*.27)&&rect.bottom>0;
 };
 const scrollTarget=()=>{
   if(['#vip','#bonuses','#diagnostika','#total','#vip-order'].includes(location.hash)) {
     const dest=ended?q('#cabinet'):location.hash==='#vip-order'?total:q(location.hash);
     dest?.scrollIntoView({behavior:'instant',block:'start'});
   }
 };
 function end(s){
   if(ended)return;
   ended=true;seq++;
   clearInterval(interval);clearInterval(verifier);
   if(modal.open)modal.close();
   pitch.remove();modal.remove();document.body.classList.remove('offer-shown');
   if(api.demo&&s?.settled){
     const {debit,amount}=s.settled;
     note.textContent='Тестовая оплата прошла. VIP открыт. К оплате — '+rub(amount)+'. '+(debit?'Списано 500 бонусных рублей. ':'Бонусы остались на счёте. ')+'Остаток — '+rub(s.balance)+'.';
     note.hidden=false;
     note.scrollIntoView({block:'center',behavior:'instant'});
   }else if(!started)scrollTarget();
 }
 let stamp='';
 function draw(force=false){
   if(!model||ended)return;
   const left=remaining(), active=ready(), sum=price(), seconds=Math.ceil(left/1000);
   const stale=modal.open&&quoted!==sum;
   const key=[seconds,sum,model.balance,model.deadline,lock,modal.open,stale].join(',');
   if(!force&&stamp===key)return;
   stamp=key;
   show('[data-eligible]',active);
   show('[data-expired]',model.deadline!==null&&left===0);
   show('[data-low]',model.balance<500&&(!model.deadline||left>0));
   show('[data-saving]',sum===490);
   show('[data-changed]',stale);
   show('[data-submit]',!stale);
   const label=rub(sum),off=reduction(sum);
   each('[data-price]',el=>{if(el.textContent!==label)el.textContent=label});
   each('[data-percent]',el=>{if(el.textContent!==off)el.textContent=off});
   each('[data-clock]',el=>{el.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')});
   q('.meter span').style.transform='scaleX('+Math.min(1,left/300000)+')';
   buy.disabled=lock||model.balance>=500&&model.deadline===null;
   send.disabled=stale||lock;
   apply.disabled=lock||!active;
 }
 function accept(value){
   if(ended)return;
   if(!value||value.vip!==false)return end(value);
   model=value;
   const offset=value.now-Date.now();
   now=api.demo?()=>Date.now():()=>Date.now()+offset;
   pitch.hidden=false;
   document.body.classList.add('offer-shown');
   draw(true);
   if(!started){started=true;scrollTarget()}
 }
 async function enter(){
   if(ended||!model||starting||lock||model.deadline!==null||model.balance<500||!visible())return;
   const ticket=++seq;
   starting=true;
   try{
     const v=await api.start();
     if(ticket===seq)accept(v);
   }catch{if(ticket===seq)end()}
   finally{starting=false}
 }
 async function refresh(){
   if(ended||lock||starting)return;
   const ticket=++seq;
   try{
     const v=await api.read();
     if(ticket!==seq)return;
     accept(v);await enter();
   }catch{if(ticket===seq)end()}
 }
 apply.addEventListener('change',()=>draw(true));
 each('[data-close]',b=>b.addEventListener('click',()=>modal.close()));
 modal.addEventListener('click',e=>{if(e.target===modal&&!lock)modal.close()});
 modal.addEventListener('cancel',e=>{if(lock)e.preventDefault()});
 modal.addEventListener('close',()=>{quoted=null;draw(true)});
 if(api.demo){
   show('[data-demo]',true);
   q('[data-label]').textContent='Подтвердить тестовую оплату';
 }
 buy.addEventListener('click',async()=>{
   if(lock||ended)return;
   lock=true;seq++;
   const selected=Number(buy.querySelector('[data-price]').textContent.replace(/\D/g,''));
   panel.hidden=err.hidden=true;
   draw(true);
   try{
     accept(await api.read());
     if(ended)return;
     if(price()!==selected){
       panel.hidden=false;panel.textContent='Цена изменилась. Проверьте итоговую сумму перед оплатой.';return;
     }
     quoted=selected;modal.showModal();
   }catch{end()}
   finally{lock=false;draw(true)}
 });
 modal.querySelector('form').addEventListener('submit',async e=>{
   e.preventDefault();
   if(lock||ended||!modal.open||!quoted||price()!==quoted){draw(true);return}
   seq++;lock=true;err.hidden=true;draw(true);
   try{
     const s=await api.pay(quoted===490,quoted);
     if(ended)return;
     accept(s);
     if(ended||quoted!==price())return;
     if(s.checkout&&!api.demo){location.assign(s.checkout);return}
     throw Error('unavailable');
   }catch{
     err.textContent='Не удалось подтвердить заказ. Проверьте его статус в личном кабинете.';
     err.hidden=false;send.disabled=true;
     const failed=await api.read().catch(()=>null);
     accept(failed);
   }finally{lock=false;draw(true)}
 });
 addEventListener('scroll',enter,{passive:true});
 addEventListener('resize',enter,{passive:true});
 addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 addEventListener('pagehide',()=>{pitch.hidden=true;if(modal.open)modal.close()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 api.watch?.(refresh);
 interval=setInterval(()=>{draw();if(!model?.deadline)enter()},250);
 if(!api.demo)verifier=setInterval(()=>{if(!document.hidden)refresh()},20000);
 refresh();
})();
