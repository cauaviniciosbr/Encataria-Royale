// Encantaria Royale — Dados: arenas, raridades, evolução e as 24 cartas
"use strict";
// =====================================================================
// DADOS
// =====================================================================
const ARENAS=[
 {n:"Clareira da Mata Atlântica",min:0,g1:"#6db84e",g2:"#62a945",path:"#c9a66b",river:"#4fb8e0",deco:"#2f7a2a",fx:null,fxN:"",lose:10,gold:10},
 {n:"Sertão do Sol Escaldante",min:800,g1:"#d9a05a",g2:"#cc924c",path:"#e8c48a",river:"#a07a4a",deco:"#4d8a3a",fx:"dust",fxN:"Ventania",lose:20,gold:12},
 {n:"Gruta Encantada da Cuca",min:2200,g1:"#5a4874",g2:"#4f3f66",path:"#7a6a8a",river:"#3fd08a",deco:"#2aa07a",fx:"potion",fxN:"Poção da Cuca",lose:25,gold:14},
 {n:"Pantanal Alagado",min:4600,g1:"#6a9a86",g2:"#5e8c79",path:"#a8a07a",river:"#5a9fb4",deco:"#3d7a4a",fx:"rain",fxN:"Chuva",lose:30,gold:16},
 {n:"Igarapé Ancestral",min:7000,g1:"#2c4e44",g2:"#25443b",path:"#4a5a48",river:"#1a2a3a",deco:"#173a2a",fx:"fog",fxN:"Névoa",lose:30,gold:16}
];
const RAR={Comum:{col:"#a9a9a9",dk:"#555",max:10,g:.04,conv:1},Rara:{col:"#ff9b2e",dk:"#a04a00",max:8,g:.04,conv:5},"Épica":{col:"#c24fff",dk:"#5a1a8a",max:6,g:.04,conv:20},"Lendária":{col:"#5af0ff",dk:"#1a6a8a",max:4,g:.06,conv:50}};
const UPG={Comum:[[8,50],[16,100],[24,200],[40,300],[64,450],[92,550],[132,650],[172,700],[248,800]],
 Rara:[[3,200],[5,400],[8,700],[14,1000],[21,1400],[34,1900],[39,2100]],
 "Épica":[[2,600],[3,1800],[4,3100],[5,4300],[7,5700]],
 "Lendária":[[3,3500],[5,10000],[9,17500]]};
// b: forma do desenho · t: u unidade, s feitiço, b construção · tg: g terra, a ar+terra, B só construções
const CARDS=[
 {n:"Corpo-Seco",r:"Comum",c:3,a:1,t:"u",b:"human",col:"#8a7a62",acc:"#4a3a2a",pr:"rags",hp:900,dmg:95,hs:1.5,rg:.8,sp:"slow",tg:"B",ct:1,sz:13,d:"Tanque que só ataca construções."},
 {n:"Enxame de Anhangás",r:"Comum",c:3,a:1,t:"u",b:"spirit",col:"#d0402e",acc:"#ffd000",pr:"eyes",hp:90,dmg:45,hs:1,rg:.6,sp:"vfast",tg:"g",ct:5,sz:6,air:1,d:"Cinco espíritos voadores rápidos."},
 {n:"Pisadeira",r:"Comum",c:2,a:1,t:"s",b:"spell",col:"#8a5cd0",ic:"foot",rad:2.3,dmg:190,fx:"stun",dur:1,d:"Pisa numa área: dano e atordoa por 1 s."},
 {n:"Mandacaru",r:"Comum",c:2,a:1,t:"b",b:"cactus",col:"#3f9a4f",acc:"#ffd84a",hp:520,dmg:48,hs:1,rg:5,life:30,tg:"g",d:"Construção que atira espinhos em terrestres."},
 {n:"Matinta Pereira",r:"Comum",c:3,a:1,t:"u",b:"bird",col:"#2a2a32",acc:"#ffcf3a",hp:320,dmg:75,hs:1.2,rg:4.5,sp:"fast",tg:"a",ct:1,sz:9,air:1,proj:"#ffcf3a",d:"Ave voadora que assobia e ataca à distância."},
 {n:"Surucucu",r:"Comum",c:2,a:1,t:"u",b:"snake",col:"#b8862a",acc:"#4a2a10",hp:300,dmg:90,hs:1.1,rg:.7,sp:"fast",tg:"g",ct:1,sz:8,d:"Serpente rápida de golpe forte."},
 {n:"Assombração",r:"Comum",c:3,a:2,t:"u",b:"spirit",col:"#dfe8f2",acc:"#223",pr:"sheet",hp:420,dmg:62,hs:1,rg:.7,sp:"med",tg:"g",ct:2,sz:9,air:1,d:"Duas assombrações voadoras."},
 {n:"Lobisomem",r:"Comum",c:4,a:2,t:"u",b:"beast",col:"#5a4a3c",acc:"#ffcc33",pr:"ears",hp:780,dmg:135,hs:1.3,rg:.8,sp:"fast",tg:"g",ct:1,sz:12,d:"Fera rápida e resistente."},
 {n:"Caldeirão da Cuca",r:"Comum",c:3,a:3,t:"s",b:"spell",col:"#3fd08a",ic:"pot",rad:2.6,dmg:270,fx:"slow",dur:3,d:"Poção em área: dano e lentidão."},
 {n:"Iara",r:"Rara",c:4,a:1,t:"u",b:"human",col:"#4fb0c9",acc:"#1f7a3a",pr:"longhair",hp:440,dmg:115,hs:1.2,rg:5,sp:"med",tg:"a",ct:1,sz:10,proj:"#8fe0ff",d:"Atira jatos d'água em ar e terra."},
 {n:"Cobra-Norato",r:"Rara",c:5,a:1,t:"u",b:"snake",col:"#2f6a3a",acc:"#c8e05a",pr:"big",hp:1350,dmg:155,hs:1.4,rg:1,sp:"slow",tg:"g",ct:1,sz:15,aoe:1.5,d:"Serpente gigante com dano em área."},
 {n:"Benzedeira",r:"Rara",c:3,a:3,t:"u",b:"human",col:"#efe6cc",acc:"#7a3a8a",pr:"scarf",hp:400,dmg:0,hs:1,rg:3,sp:"med",tg:"g",ct:1,sz:9,heal:65,d:"Cura aliados próximos."},
 {n:"Encruzilhada",r:"Rara",c:4,a:3,t:"b",b:"cross",col:"#6a3a2a",acc:"#ff6a2a",hp:680,life:35,spawn:"Assombração",every:7,d:"Gera Assombrações a cada 7 s."},
 {n:"Curupira",r:"Rara",c:4,a:3,t:"u",b:"human",col:"#7a5a3a",acc:"#ff5a1a",pr:"firehair",hp:620,dmg:100,hs:1,rg:.8,sp:"vfast",tg:"g",ct:1,sz:10,d:"Protetor da mata, muito rápido."},
 {n:"Saci-Pererê",r:"Rara",c:3,a:3,t:"u",b:"human",col:"#5a3a26",acc:"#e02a2a",pr:"cap",hp:360,dmg:82,hs:.8,rg:.7,sp:"vfast",tg:"g",ct:1,sz:9,d:"Ataques rápidos e muita velocidade."},
 {n:"Ipupiara",r:"Rara",c:5,a:4,t:"u",b:"beast",col:"#2a7a86",acc:"#a8f0e0",pr:"fins",hp:1050,dmg:125,hs:1.5,rg:3.5,sp:"slow",tg:"g",ct:1,sz:14,aoe:1.4,proj:"#a8f0e0",d:"Monstro das águas com dano em área."},
 {n:"Cuca",r:"Épica",c:5,a:3,t:"u",b:"human",col:"#4aa04a",acc:"#ffd84a",pr:"croc",hp:820,dmg:165,hs:1.6,rg:4.5,sp:"slow",tg:"a",ct:1,sz:13,aoe:1.7,proj:"#3fd08a",arc:1,d:"Arremessa poções com dano em área."},
 {n:"Vitória-Régia",r:"Épica",c:4,a:4,t:"s",b:"spell",col:"#ff8fc0",ic:"lily",rad:3,dmg:0,fx:"heal",heal:360,d:"Cura todos os aliados na área."},
 {n:"Mãe-d'Água",r:"Épica",c:6,a:4,t:"s",b:"spell",col:"#2f8fff",ic:"wave",rad:3.2,dmg:430,fx:"push",d:"Onda pesada que empurra inimigos."},
 {n:"Boto-cor-de-rosa",r:"Épica",c:4,a:4,t:"u",b:"human",col:"#ff9ac4",acc:"#fff",pr:"hat",hp:680,dmg:125,hs:1.1,rg:.8,sp:"fast",tg:"g",ct:1,sz:11,d:"Encantador ágil de golpes fortes."},
 {n:"Boitatá",r:"Épica",c:5,a:4,t:"u",b:"snake",col:"#ff7a1a",acc:"#ffe04a",pr:"fire",hp:720,dmg:115,hs:1.4,rg:3.5,sp:"fast",tg:"a",ct:1,sz:12,air:1,aoe:1.5,proj:"#ffb02a",d:"Serpente de fogo voadora."},
 {n:"Mapinguari",r:"Lendária",c:7,a:5,t:"u",b:"beast",col:"#6a4a2a",acc:"#e0e0a0",pr:"cyclops",hp:2700,dmg:230,hs:1.8,rg:1,sp:"slow",tg:"B",ct:1,sz:18,d:"Gigante que só ataca construções."},
 {n:"Mula-sem-Cabeça",r:"Lendária",c:5,a:5,t:"u",b:"beast",col:"#2a1a12",acc:"#ff6a1a",pr:"headfire",hp:1050,dmg:210,hs:1.2,rg:.8,sp:"vfast",tg:"g",ct:1,sz:13,burn:1,d:"Galope em chamas; queima e deixa lento."},
 {n:"Bumba-meu-boi",r:"Lendária",c:6,a:5,t:"u",b:"beast",col:"#d0302c",acc:"#ffd000",pr:"ribbons",hp:1750,dmg:155,hs:1.3,rg:1,sp:"med",tg:"g",ct:1,sz:16,aoe:1.6,d:"Boi festivo com dano em área."}
];
const SPD={slow:30,med:40,fast:52,vfast:66};
const STARTER=["Corpo-Seco","Iara","Enxame de Anhangás","Pisadeira","Mandacaru","Cobra-Norato","Matinta Pereira","Surucucu"];
const CHESTS={
 palha:{n:"Baú de Palha",h:3,col:"#e8c85a",dk:"#8a6a1a",gold:40,c:[["Comum",2,1]]},
 barro:{n:"Baú de Barro Marajoara",h:5,col:"#c86a3a",dk:"#6a2a10",gold:80,c:[["Comum",3,1],["Rara",1,.3]]},
 arca:{n:"Arca Bandeirante",h:8,col:"#8a5a2a",dk:"#3a2210",gold:150,c:[["Comum",3,1],["Rara",1,.5],["Épica",1,.1],["Lendária",1,.05]]},
 reliquia:{n:"Baú Relíquia",h:12,col:"#5af0ff",dk:"#1a5a8a",gold:400,c:[["Comum",5,1],["Rara",2,1],["Épica",1,.5],["Lendária",1,.1]]}
};
const DRAW=[[["palha",1]],[["palha",1]],[["palha",.6],["barro",.4]],[["palha",.6],["barro",.4]],[["barro",.5],["arca",.5]]];
const PAJE_GOLD=[0,300,600,1200,2200,3500,5000,7000,9000,10500];
const PAJE_MUI=[10,12,15,18,22,26,31,36,42,50];
const C=n=>CARDS.find(c=>c.n==n);
const TILE=20; // 1 "quadrado" do campo = 20 px lógicos
