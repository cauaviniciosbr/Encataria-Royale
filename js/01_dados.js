// Dados do jogo: arenas, raridades, evolução, baús e as 24 cartas
"use strict";
const TILE = 20; // 1 "quadrado" do campo = 20 px lógicos
// min: troféus para entrar · fx: clima · gold/lose: ouro por vitória e troféus perdidos por derrota
// prettier-ignore
const ARENAS=[
 {n:"Clareira da Mata Atlântica",min:0,g1:"#6db84e",fxN:"",gold:10,lose:10},
 {n:"Sertão do Sol Escaldante",min:800,g1:"#d9a05a",fx:"dust",fxN:"Ventania",gold:12,lose:20},
 {n:"Gruta Encantada da Cuca",min:2200,g1:"#5a4874",fx:"potion",fxN:"Poção da Cuca",gold:14,lose:25},
 {n:"Pantanal Alagado",min:4600,g1:"#6a9a86",fx:"rain",fxN:"Chuva",gold:16,lose:30},
 {n:"Igarapé Ancestral",min:7000,g1:"#2c4e44",fx:"fog",fxN:"Névoa",gold:16,lose:30}
];
// max: nível máximo · g: ganho de vida e dano por nível · conv: Muiraquitãs por cópia que sobra
// prettier-ignore
const RAR={Comum:{col:"#a9a9a9",max:10,g:.04,conv:1},Rara:{col:"#ff9b2e",max:8,g:.04,conv:5},"Épica":{col:"#c24fff",max:6,g:.04,conv:20},"Lendária":{col:"#5af0ff",max:4,g:.06,conv:50}};
// [cópias, ouro] para cada nível seguinte
// prettier-ignore
const UPG={Comum:[[8,50],[16,100],[24,200],[40,300],[64,450],[92,550],[132,650],[172,700],[248,800]],
 Rara:[[3,200],[5,400],[8,700],[14,1000],[21,1400],[34,1900],[39,2100]],
 "Épica":[[2,600],[3,1800],[4,3100],[5,4300],[7,5700]],
 "Lendária":[[3,3500],[5,10000],[9,17500]]};

// Os valores já incluem o equilíbrio medido em simulação (ferramentas/balanco): todas as cartas entre 44% e 55% de vitória.
// c: Axé · a: arena que libera · t: u tropa, s feitiço, b construção · hs: segundos por ataque · rg: alcance em quadrados
// tg: g terra, a ar e terra, B só construções · ct: quantidade · sz: tamanho · aoe/rad: raio · heal: cura · d: descrição
// A mecânica especial de cada personagem fica em 11_lendas.js.
// prettier-ignore
const CARDS=[
 {n:"Corpo-Seco",r:"Comum",c:3,a:1,t:"u",hp:900,dmg:95,hs:1.5,rg:.8,sp:"slow",tg:"B",ct:1,sz:13,col:"#8a7a62",d:"Tanque que só ataca construções."},
 {n:"Enxame de Anhangás",r:"Comum",c:3,a:1,t:"u",hp:78,dmg:40,hs:1,rg:.6,sp:"vfast",tg:"g",ct:4,sz:6,air:1,col:"#d0402e",d:"Quatro espíritos voadores rápidos."},
 {n:"Pisadeira",r:"Comum",c:2,a:1,t:"s",dmg:235,rad:2.3,fx:"stun",dur:1,col:"#8a5cd0",d:"Pisa numa área: dano e atordoa por 1 s."},
 {n:"Mandacaru",r:"Comum",c:2,a:1,t:"b",hp:570,dmg:48,hs:1,rg:5,tg:"a",life:30,col:"#3f9a4f",d:"Construção que atira espinhos em terrestres."},
 {n:"Matinta Pereira",r:"Comum",c:3,a:1,t:"u",hp:280,dmg:68,hs:1.2,rg:4.5,sp:"fast",tg:"a",ct:1,sz:9,air:1,col:"#2a2a32",proj:"#ffcf3a",d:"Ave voadora que assobia e ataca à distância."},
 {n:"Surucucu",r:"Comum",c:2,a:1,t:"u",hp:300,dmg:90,hs:1.1,rg:.7,sp:"fast",tg:"g",ct:1,sz:8,col:"#b8862a",d:"Serpente rápida de golpe forte."},
 {n:"Assombração",r:"Comum",c:3,a:2,t:"u",hp:320,dmg:50,hs:1,rg:.7,sp:"med",tg:"g",ct:2,sz:9,air:1,col:"#dfe8f2",d:"Duas assombrações voadoras."},
 {n:"Lobisomem",r:"Comum",c:4,a:2,t:"u",hp:780,dmg:135,hs:1.3,rg:.8,sp:"fast",tg:"g",ct:1,sz:12,col:"#5a4a3c",d:"Fera rápida e resistente."},
 {n:"Caldeirão da Cuca",r:"Comum",c:3,a:3,t:"s",dmg:320,rad:2.8,fx:"slow",dur:3,col:"#3fd08a",d:"Poção em área: dano e lentidão."},
 {n:"Iara",r:"Rara",c:4,a:1,t:"u",hp:440,dmg:115,hs:1.2,rg:5,sp:"med",tg:"a",ct:1,sz:10,col:"#4fb0c9",proj:"#8fe0ff",d:"Atira jatos d'água em ar e terra."},
 {n:"Cobra-Norato",r:"Rara",c:5,a:1,t:"u",hp:1050,dmg:155,hs:1.4,rg:1,sp:"slow",tg:"g",ct:1,sz:15,aoe:1.5,col:"#2f6a3a",d:"Serpente gigante com dano em área."},
 {n:"Benzedeira",r:"Rara",c:3,a:3,t:"u",hp:400,dmg:0,hs:1,rg:3,sp:"med",tg:"g",ct:1,sz:9,heal:50,col:"#efe6cc",d:"Cura aliados próximos."},
 {n:"Encruzilhada",r:"Rara",c:4,a:3,t:"b",hp:680,life:35,spawn:"Assombração",every:7,col:"#6a3a2a",d:"Gera Assombrações a cada 7 s."},
 {n:"Curupira",r:"Rara",c:4,a:3,t:"u",hp:690,dmg:100,hs:1,rg:.8,sp:"vfast",tg:"g",ct:1,sz:10,col:"#7a5a3a",d:"Protetor da mata, muito rápido."},
 {n:"Saci-Pererê",r:"Rara",c:3,a:3,t:"u",hp:480,dmg:100,hs:.8,rg:.7,sp:"vfast",tg:"g",ct:1,sz:9,col:"#5a3a26",d:"Ataques rápidos e muita velocidade."},
 {n:"Ipupiara",r:"Rara",c:5,a:4,t:"u",hp:1050,dmg:110,hs:1.5,rg:3,sp:"slow",tg:"a",ct:1,sz:14,aoe:1.4,col:"#2a7a86",proj:"#a8f0e0",d:"Monstro das águas com dano em área."},
 {n:"Cuca",r:"Épica",c:5,a:3,t:"u",hp:820,dmg:140,hs:1.9,rg:4,sp:"slow",tg:"a",ct:1,sz:13,aoe:1.5,arc:1,col:"#4aa04a",proj:"#3fd08a",d:"Arremessa poções com dano em área."},
 {n:"Vitória-Régia",r:"Épica",c:4,a:4,t:"s",dmg:0,heal:540,rad:3,fx:"heal",col:"#ff8fc0",d:"Cura todos os aliados na área."},
 {n:"Mãe-d'Água",r:"Épica",c:6,a:4,t:"s",dmg:470,rad:3.2,fx:"push",col:"#2f8fff",d:"Onda pesada que empurra inimigos."},
 {n:"Boto-cor-de-rosa",r:"Épica",c:4,a:4,t:"u",hp:800,dmg:135,hs:1.1,rg:.8,sp:"fast",tg:"g",ct:1,sz:11,col:"#ff9ac4",d:"Encantador ágil de golpes fortes."},
 {n:"Boitatá",r:"Épica",c:5,a:4,t:"u",hp:640,dmg:106,hs:1.4,rg:3.5,sp:"fast",tg:"a",ct:1,sz:12,air:1,aoe:1.5,col:"#ff7a1a",proj:"#ffb02a",d:"Serpente de fogo voadora."},
 {n:"Mapinguari",r:"Lendária",c:6,a:5,t:"u",hp:3100,dmg:240,hs:1.8,rg:1,sp:"slow",tg:"B",ct:1,sz:18,col:"#6a4a2a",d:"Gigante que só ataca construções."},
 {n:"Mula-sem-Cabeça",r:"Lendária",c:5,a:5,t:"u",hp:1050,dmg:192,hs:1.2,rg:.8,sp:"vfast",tg:"g",ct:1,sz:13,col:"#2a1a12",d:"Galope em chamas; queima e deixa lento."},
 {n:"Bumba-meu-boi",r:"Lendária",c:6,a:5,t:"u",hp:1750,dmg:155,hs:1.3,rg:1,sp:"med",tg:"g",ct:1,sz:16,aoe:1.6,col:"#d0302c",d:"Boi festivo com dano em área."}
];
const C = n => CARDS.find(c => c.n == n);
const SPD = { slow: 30, med: 40, fast: 52, vfast: 66 }; // px por segundo
const STARTER = ["Corpo-Seco", "Iara", "Enxame de Anhangás", "Pisadeira", "Mandacaru", "Cobra-Norato", "Matinta Pereira", "Surucucu"];

// h: horas para abrir · c: [raridade, quantidade, chance]
// prettier-ignore
const CHESTS={
 palha:{n:"Baú de Palha",h:3,gold:40,c:[["Comum",2,1]]},
 barro:{n:"Baú de Barro Marajoara",h:5,gold:80,c:[["Comum",3,1],["Rara",1,.3]]},
 arca:{n:"Arca Bandeirante",h:8,gold:150,c:[["Comum",3,1],["Rara",1,.5],["Épica",1,.1],["Lendária",1,.05]]},
 reliquia:{n:"Baú Relíquia",h:12,gold:400,c:[["Comum",5,1],["Rara",2,1],["Épica",1,.5],["Lendária",1,.1]]}
};
// chance de cada baú por vitória, por arena
// prettier-ignore
const DRAW=[[["palha",1]],[["palha",1]],[["palha",.6],["barro",.4]],[["palha",.6],["barro",.4]],[["barro",.5],["arca",.5]]];
// Pajé: ouro para chegar a cada nível e Muiraquitãs por dia
const PAJE_GOLD = [0, 300, 600, 1200, 2200, 3500, 5000, 7000, 9000, 10500];
const PAJE_MUI = [10, 12, 15, 18, 22, 26, 31, 36, 42, 50];
