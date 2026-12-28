const paths={
 check:'M5 12l4 4L19 6',
 close:'M6 6l12 12M6 18L18 6',
 lock:'M6 10h12a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7a2 2 0 012-2zm1 0V7a5 5 0 0110 0v3M12 14v3',
 star:'M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z',
 stars:'M9 5q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8zM18 2v6m-3-3h6m-2 10v4m-2-2h4',
 bell:'M10 21q2 2 4 0M5.5 9a6.5 6.5 0 0113 0c0 3 0 5 2 7a1 1 0 01-1 1.5h-15a1 1 0 01-1-1.5c2-2 2-4 2-7',
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
 gift:'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C-2 9 8-4 12 9c14 0 4-13 0 0',
 help:'M22 12a10 10 0 11-20 0 10 10 0 1120 0zm-13-3a3 3 0 016 0c0 3-3 2-3 5m0 3v.2',
 crown:'M3 7l5 4 4-8 4 8 5-4-2 11H5L3 7zm3 14h12',
 clock:'M22 12a10 10 0 11-20 0 10 10 0 1120 0zM12 6v6l4 2',
 live:'M6 5a10 10 0 000 14m12 0a10 10 0 000-14M9 8a6 6 0 000 8m6 0a6 6 0 000-8m-1 4a2 2 0 11-4 0 2 2 0 114 0z',
 play:'M7 4.8a1 1 0 011.5-.85l11 7.2a1 1 0 010 1.7l-11 7.2a1 1 0 01-1.5-.8Z',
 wheel:'M22 12a10 10 0 11-20 0 10 10 0 1120 0zM12 2v20M2 12h20M5 5l14 14m0-14L5 19',
 calendar:'M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2zM3 10h18M8 3v4m8-4v4M8 15h1m4 0h3',
 edit:'M12 5H5a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2v-6M17 3a2.8 2.8 0 114 4L11 17l-5 1 1-5z',
 headphones:'M3 15v-3a9 9 0 0118 0v3M3 14a2 2 0 012-2h2v9H5a2 2 0 01-2-2zM21 14a2 2 0 00-2-2h-2v9h2a2 2 0 002-2z',
 message:'M12 3a9 9 0 00-8 13l-1 5 5-1a9 9 0 104-17zM8 10h8m-8 4h5',
 cap:'M2 9l10-5 10 5-10 5zM6 11v6q6 4 12 0v-6M22 9v7',
 target:'M21 10a9 9 0 11-7-7M17 11a5 5 0 11-6-4m1 5l7-7m-2-1v3h3l2-2h-3V2z',
 home:'M3 10l9-8 9 8v9a2 2 0 01-2 2H5a2 2 0 01-2-2zM10 21v-8h4v8',
 down:'M6 9l6 6 6-6',
 person:'M16 7a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 7 0 0116 0',
 demo:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 11-5 0 2.5 2.5 0 115 0zm7 10a2.5 2.5 0 11-5 0 2.5 2.5 0 115 0z',
 wallet:'M20 8H5a2 2 0 110-4h13v4M3 6v13a2 2 0 002 2h15V8m0 4h-5a2 2 0 000 5h5',
 video:'M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2zm5 4v6l5-3z'
};
function icon(k,size=20){
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${k==='play'||k==='star'?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${k==='check'?2.65:1.75}" aria-hidden="true"><path d="${paths[k]}"/></svg>`
}
const logo=`<svg width="37" height="37" viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor">${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30} 20 20)" d="M20 0Q20.3 14 24 20L20 21L16 20Q19.7 14 20 0"/>`).join('')}</g></svg><strong>Анна Саба</strong>`;
const coin=`<span class="coin" aria-hidden="true">${icon('star',13)}</span>`;
