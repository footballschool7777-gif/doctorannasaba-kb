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
 const request=async(cmd,data)=>{
   await got;
   const res=await fetch(API,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(20000),body:JSON.stringify({key,cmd,...data})});
   if(!res.ok)throw Error('status '+res.status);
   const s=await res.json();
   if(!s||typeof s.vip!=='boolean'||!Number.isSafeInteger(s.now))throw Error('status unavailable');
   if(s.vip)return {vip:true,now:s.now};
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
