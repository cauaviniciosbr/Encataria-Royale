// Encantaria Royale — Salvamento em localStorage["er3"]
"use strict";
// =====================================================================
// SALVAMENTO
// =====================================================================
let S;
function fresh(){const col={};for(const c of CARDS)col[c.n]={lv:1,cp:0};
 return{tro:0,gold:100,mui:0,wins:0,deck:[...STARTER],col,slots:[null,null,null,null,null],paje:1,pajeDay:"",fast:true,seen:{}}}
function load(){try{S=JSON.parse(localStorage.getItem("er3"))}catch(e){}if(!S||!S.col)S=fresh();for(const c of CARDS)if(!S.col[c.n])S.col[c.n]={lv:1,cp:0}}
function save(){try{localStorage.setItem("er3",JSON.stringify(S))}catch(e){}}
load();
const arenaOf=t=>{let i=0;ARENAS.forEach((a,k)=>{if(t>=a.min)i=k});return i};
let unlocked=c=>c.a<=arenaOf(S.tro)+1;
const lvMult=(c,lv)=>Math.pow(1+RAR[c.r].g,lv-1);
const $=id=>document.getElementById(id);
function toast(t,ms=1800){const e=$("toast");e.innerHTML=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display="none",ms)}
