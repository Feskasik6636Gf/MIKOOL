// Everybody in the bell film. Hero: round white head, forked black forelock, teal; the monastery jacket, the clean shirt for the city, the evening hoodie, the yellow raincoat.
import {makeHero,makeMan,makeGoat} from './rigs.js';
const sz=(p,s)=>p.then(F=>(F.s0=s,F));
const OCH=['#d98a3a','#a8432f','#f3cf7a'],PLUM=['#e2b36a','#7a3f4a','#f3cf7a'],SAF=['#e6a63e','#c2632c','#fbe3a8'],LEGS=['#8a6a4a','#6b4f38'];
const mk=(o)=>makeMan('monk',{paint:'robe',top:OCH,legs:LEGS,shoe:'#b98a52',sole:'#6b4a34',sash:'#7a2f2a',on:['none'],...o});
const JU={skin:'#d9a27c',ss:'#94606a',paint:'robe',top:SAF,legs:LEGS,shoe:'#b98a52',sole:'#6b4a34',sash:'#8a2f2a'};
const MACF={iris:'#4c7a8a',brow:'#5a2412',bw:.085,eh:.088,wr:1,mouth:.35,my:-.50},MAC={skin:'#eab48e',ss:'#a8707a',hair:['#b8562a','#e08a48'],beard:['#b8562a','#e08a48'],on:['slick','fullbeard'],f:MACF,shoe:'#4a2c20',sole:'#23202b'};
const MUM={skin:'#eab998',ss:'#ad7a80',hair:['#d9d4dc','#fbf8fb'],on:['bun','cap'],cap:'#26365f',paint:'peacoat',top:['#2f4273','#c8323a','#f3c14b'],legs:['#4a4a5e','#3a3a4a'],shoe:'#e2b13c',sole:'#23202b'};
const LYN={skin:'#e7b48c',ss:'#a9747a',hair:['#23202a','#4a4452'],paint:'gi',top:['#c8485c','#f3e9d2'],legs:['#d9c79c','#b79c68'],shoe:'#b98a52',sole:'#6b4a34'};
const kidgi=(rig,o)=>makeMan(rig,{paint:'gi',legs:['#d9c79c','#b79c68'],shoe:'#b98a52',sole:'#6b4a34',...o});
export const PEEPS={
 gi:()=>makeHero('gi'),fest:()=>makeHero('tee',{jeans:'#4a5a86'}),hood:()=>makeHero('hood'),rain:()=>makeHero('rain'),
 june:()=>sz(makeMan('june',{...JU,hair:['#b9b4bc','#e9e5ee'],beard:['#c9c4cc','#fbf8fb'],on:['longbeard','tash'],f:{iris:'#4a2f22',brow:'#cfcad4',bw:.080,eh:.092,wr:1,mouth:.45,my:-.52}}),1.10),
 june0:()=>sz(makeMan('june',{...JU,hair:['#2b2028','#4a3a44'],beard:['#3a2c30','#5e4a4c'],on:['longbeard','tash'],f:{iris:'#4a2f22',brow:'#2b2028',bw:.078,eh:.096,mouth:.45,my:-.52}}),1.10),
 juneY:()=>sz(makeMan('june',{...JU,hair:['#2b2028','#4a3a44'],beard:['#3a2c30','#5e4a4c'],on:['topknot','tash'],f:{iris:'#4a2f22',brow:'#2b2028',bw:.070,eh:.105,mouth:.6,my:-.50}}),1.06),
 old:()=>mk({skin:'#e8bd9a',ss:'#ab7d80',beard:['#e6e2ea','#ffffff'],on:['longbeard','tash'],top:PLUM,f:{iris:'#4c6a8a',brow:'#f1eef4',wr:1,bw:.085,eh:.075,mouth:.3}}),
 mk1:()=>mk({skin:'#b57a52',ss:'#7b4c50',f:{iris:'#3b2418',brow:'#2b2028'}}),
 mk2:()=>mk({skin:'#efc3a2',ss:'#b17f86',beard:['#8a5232','#c08a4a'],on:['beard','tash'],f:{iris:'#4c6a4a',brow:'#7a4a2c'}}),
 mk3:()=>mk({skin:'#8f5a3c',ss:'#5a3640',on:['none'],top:PLUM,f:{iris:'#2b1a14',wr:1}}),
 mk4:()=>mk({skin:'#d9a27c',ss:'#94606a',hair:['#2b2028','#4a3a44'],on:['topknot','tash'],f:{iris:'#4a2f22'}}),
 lynn7:()=>kidgi('girl',{...LYN,f:{kid:1,snot:1,iris:'#4a2c1c',brow:'#23202a',lash:1,eh:.155,ew:.175,bw:.040,bup:.03,mouth:.2,blush:'rgba(240,110,100,.38)'}}),
 lynnK:()=>kidgi('girl',{...LYN,f:{kid:1,iris:'#4a2c1c',brow:'#23202a',lash:1,eh:.150,ew:.172,bw:.040,bup:.02,mouth:.2,blush:'rgba(240,110,100,.30)'}}),
 lynn:()=>sz(makeMan('rosa',{...LYN,on:['bun'],f:{iris:'#4a2c1c',brow:'#23202a',lash:1,eh:.130,ew:.155,bw:.042,smooth:1,blush:'rgba(230,95,90,.28)',mouth:.4,my:-.46,mw:.14}}),1.02),
 kA:()=>kidgi('eddie',{skin:'#b57a52',ss:'#7b4c50',hair:['#2a1c1d','#4a3230'],top:['#e2913c','#f3e9d2'],f:{kid:1,iris:'#4a2c1c',eh:.150,ew:.170,bw:.045,bup:.03,mouth:.5}}),
 kB:()=>kidgi('boy',{skin:'#e2ab82',ss:'#a76f74',hair:['#3a2a3a','#5b4458'],top:['#d9a62f','#7a3f2a'],f:{kid:1,iris:'#6a4a2c',eh:.150,ew:.170,bw:.045,bup:.03,mouth:.3}}),
 kC:()=>kidgi('girl7',{skin:'#f3c6a4',ss:'#bd858a',hair:['#c9702c','#e6974a'],top:['#8a5a9a','#f3e9d2'],f:{kid:1,iris:'#3f7d6a',brow:'#8a4a1f',lash:1,eh:.155,ew:.175,bw:.040,bup:.03,mouth:.5}}),
 kD:()=>kidgi('boy',{skin:'#8f5a3c',ss:'#5a3640',hair:['#1c161c','#3a3040'],top:['#5f8a4a','#f3e9d2'],f:{kid:1,iris:'#2b1a14',eh:.155,ew:.172,bw:.045,bup:.03,mouth:.4}}),
 mac:()=>sz(makeMan('mac_tank',{...MAC,paint:'singlet',top:['#26365f','#f3c14b','#f3c14b'],legs:['#b3303a','#7a2028']}),1.06),
 macS:()=>sz(makeMan('mac_shirt',{...MAC,paint:'plaid',top:['#c8483c','#7a2a30','#f3e3c0'],legs:['#4a5a86','#3a4669'],jeans:1}),1.06),
 macR:()=>sz(makeMan('mac_coat',{...MAC,paint:'oil',top:['#e8702a','#f3ecd0','#23202b'],legs:['#3a4a5e','#2b3646']}),1.06),
 wife:()=>makeMan('rosa',{skin:'#a8704c',ss:'#6b444c',hair:['#2a1c22','#54383e'],on:['pony'],paint:'blazer',top:['#d9486e','#fbf6ee','#f3c14b'],legs:['#fbf6ee','#ddd5cc'],shoe:'#d9486e',sole:'#fbf6ee',f:{iris:'#3b2418',lash:1,smooth:1,eh:.128,bw:.042,lip:'#b8344c',my:-.46,mw:.15,mouth:.6}}),
 mum:()=>makeMan('skip',{...MUM,f:{iris:'#4c8aa0',brow:'#c9c4cc',wr:1,lash:1,eh:.100,bw:.050,mouth:.5,my:-.48}}),
 mumY:()=>makeMan('skip',{...MUM,hair:['#8a4a2a','#c07a40'],f:{iris:'#4c8aa0',brow:'#7a3f22',lash:1,smooth:1,eh:.125,bw:.045,mouth:.8,my:-.46,blush:'rgba(230,95,90,.28)'}}),
 rg1:()=>makeMan('long',{skin:'#d9a27c',ss:'#94606a',on:['crop','beard'],paint:'rugby',top:['#c8323a','#fbf6ee'],legs:['#fbf6ee','#d9d4cc'],shoe:'#23202b',f:{bw:.08}}),
 rg2:()=>makeMan('long',{skin:'#8f5a3c',ss:'#5a3640',hair:['#1c161c','#3a3040'],on:['curls'],paint:'rugby',top:['#c8323a','#fbf6ee'],legs:['#fbf6ee','#d9d4cc'],shoe:'#23202b',f:{bw:.08}}),
 rg3:()=>makeMan('long',{skin:'#f1c6a2',ss:'#b98288',hair:['#b9772e','#e0a050'],on:['slick','tash'],paint:'rugby',top:['#c8323a','#fbf6ee'],legs:['#fbf6ee','#d9d4cc'],shoe:'#23202b',f:{bw:.08}}),
 rider:()=>makeMan('long',{skin:'#e2a888',ss:'#a06a74',hair:['#23202a','#45404c'],on:['cap'],cap:'#e2b13c',paint:'oil',top:['#33353f','#e2b13c','#c8323a'],legs:['#33353f','#23242c'],shoe:'#23202b',f:{bw:.07}}),
 ref:()=>makeMan('long',{skin:'#efc3a2',ss:'#b17f86',hair:['#8a5232','#c08a4a'],on:['crop','tash'],paint:'guard0',top:['#fbf6ee','#fbf6ee','#c8323a'],legs:['#23222f','#23222f'],shoe:'#23202b',f:{mood:.4}}),
 fan:()=>makeMan('con',{skin:'#d9a27c',ss:'#94606a',hair:['#3a2a20','#5a4434'],on:['curls'],num:'MAC',paint:'uni',top:['#4b86a8','#fbf6ee'],legs:['#6b5a86','#4f4266'],f:{iris:'#4a2f22'}}),
 cook:()=>makeMan('con',{skin:'#eab394',ss:'#ac7078',hair:['#6b3420','#9a5432'],on:['tash','cap'],cap:'#fbf6ee',num:'FISH',paint:'uni',top:['#fbf6ee','#d9d4cc'],legs:['#4a5a86','#3a4669'],f:{iris:'#4c6a4a',eh:.12}}),
 girlF:()=>makeMan('girl7',{skin:'#8f5a3c',ss:'#5a3640',hair:['#231a1c','#44302e'],paint:'tee',top:['#e2b13c','#fbf6ee','#b98a1c'],legs:['#c8483c','#e8605a'],shoe:'#fbf6ee',sole:'#c8323a',f:{kid:1,iris:'#3b2418',lash:1,eh:.155,ew:.175,bw:.040,bup:.05,mouth:.9}}),
 boyT:()=>makeMan('boy',{skin:'#f3c6a4',ss:'#bd858a',hair:['#c9702c','#e6974a'],paint:'tee',top:['#4b86a8','#fbf6ee','#2f5f80'],legs:['#3a3f52','#5a607a'],shoe:'#f1ece0',sole:'#4b86a8',f:{kid:1,iris:'#3f7d6a',brow:'#8a4a1f',eh:.160,ew:.175,bw:.045,bup:.05,mouth:.3}}),
 goat:()=>makeGoat(),goat2:()=>makeGoat({fur:['#b98a62','#8f6646','#4a3634']}),
};
