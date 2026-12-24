// Encantaria Royale — Salvamento em localStorage["er3"]
"use strict";
// =====================================================================
// SALVAMENTO
// =====================================================================
let S;
function fresh(){const col={};for(const c of CARDS)col[c.n]={lv:1,cp:0};
 return{tro:0,gold:100,mui:0,wins:0,deck:[...STARTER],col,slots:[null,null,null,null,null],paje:1,pajeDay:"",fast:true,seen:{}}}
function load(){try{S=JSON.parse(localStorage.getItem("er3"))}catch(e){}if(!S||typeof S!="object"||!S.col)S=fresh();sanitize()}
// corrige saves antigos ou corrompidos: números inválidos, níveis fora do limite, deck e baús quebrados
function sanitize(){const F=fresh(),num=(v,d,min=0)=>Number.isFinite(+v)&&+v>=min?+v:d;
 for(const k of["tro","gold","mui","wins"])S[k]=Math.floor(num(S[k],F[k]));S.paje=Math.min(10,Math.max(1,Math.floor(num(S.paje,1,1))));
 if(typeof S.col!="object"||!S.col)S.col={};
 for(const c of CARDS){const o=S.col[c.n];S.col[c.n]={lv:Math.min(RAR[c.r].max,Math.max(1,Math.floor(num(o&&o.lv,1,1)))),cp:Math.floor(num(o&&o.cp,0))}}
 const ok=n=>CARDS.some(c=>c.n==n);let d=Array.isArray(S.deck)?[...new Set(S.deck.filter(ok))]:[];
 for(const n of[...STARTER,...CARDS.map(c=>c.n)]){if(d.length>=8)break;if(!d.includes(n))d.push(n)}S.deck=d.slice(0,8);
 const sl=Array.isArray(S.slots)?S.slots:[];S.slots=[0,1,2,3,4].map(i=>{const x=sl[i];return x&&typeof x=="object"&&CHESTS[x.k]?{...x,t:num(x.t,Date.now())}:null});
 if(typeof S.seen!="object"||!S.seen)S.seen={}}
function save(){try{localStorage.setItem("er3",JSON.stringify(S))}catch(e){}}
load();
const arenaOf=t=>{let i=0;ARENAS.forEach((a,k)=>{if(t>=a.min)i=k});return i};
let unlocked=c=>c.a<=arenaOf(S.tro)+1;
const lvMult=(c,lv)=>Math.pow(1+RAR[c.r].g,lv-1);
const $=id=>document.getElementById(id);
function toast(t,ms=1800){const e=$("toast");e.innerHTML=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display="none",ms)}
