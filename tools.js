/* Interactive tools: enchant tester and trim tester. Uses shared helpers from app.js (window.MC). */
(function(){
function start(){
const{cv,IMG,RM,$}=window.MC;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const cap=w=>w.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const tint=(img,col)=>{const c=cv(img.width,img.height),x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(img,0,0);x.globalCompositeOperation='source-over';return c};
const ROMAN=['','I','II','III','IV','V'];

/* =================== ENCHANT TESTER =================== */
// [max level, book cost multiplier]
const EN={protection:[4,1],fire_protection:[4,1],blast_protection:[4,2],projectile_protection:[4,1],respiration:[3,2],aqua_affinity:[1,2],thorns:[3,4],feather_falling:[4,1],depth_strider:[3,2],frost_walker:[2,2],soul_speed:[3,4],swift_sneak:[3,4],
 sharpness:[5,1],smite:[5,1],bane_of_arthropods:[5,1],knockback:[2,1],fire_aspect:[2,2],looting:[3,2],sweeping_edge:[3,2],efficiency:[5,1],silk_touch:[1,4],fortune:[3,2],unbreaking:[3,1],mending:[1,2],
 power:[5,1],punch:[2,2],flame:[1,2],infinity:[1,4],luck_of_the_sea:[3,2],lure:[3,2],loyalty:[3,1],impaling:[5,2],riptide:[3,2],channeling:[1,4],multishot:[1,2],quick_charge:[3,1],piercing:[4,1],
 density:[5,1],breach:[4,2],wind_burst:[3,2],lunge:[3,2],curse_of_binding:[1,4],curse_of_vanishing:[1,4]};
const TREASURE=new Set(['mending','frost_walker','soul_speed','swift_sneak','wind_burst','curse_of_binding','curse_of_vanishing']);
const CONFLICT=[['protection','fire_protection','blast_protection','projectile_protection'],['sharpness','smite','bane_of_arthropods','density','breach'],['depth_strider','frost_walker'],['silk_touch','fortune'],['infinity','mending'],['multishot','piercing'],['riptide','loyalty'],['riptide','channeling']];
const ARMOR=['protection','fire_protection','blast_protection','projectile_protection','thorns','unbreaking','mending','curse_of_binding','curse_of_vanishing'];
const TOOL=['efficiency','silk_touch','fortune','unbreaking','mending','curse_of_vanishing'];
const ITEMS=[
 ['helmet','Netherite Helmet','item_netherite_helmet',[...ARMOR,'respiration','aqua_affinity'],{protection:4,unbreaking:3,thorns:3,respiration:3,aqua_affinity:1,mending:1}],
 ['chest','Netherite Chestplate','item_netherite_chestplate',ARMOR,{protection:4,unbreaking:3,thorns:3,mending:1}],
 ['legs','Netherite Leggings','item_netherite_leggings',[...ARMOR,'swift_sneak'],{protection:4,unbreaking:3,swift_sneak:3,thorns:3,mending:1}],
 ['boots','Netherite Boots','item_netherite_boots',[...ARMOR,'feather_falling','depth_strider','frost_walker','soul_speed'],{protection:4,unbreaking:3,thorns:3,feather_falling:4,depth_strider:3,soul_speed:3,mending:1}],
 ['elytra','Elytra','item_elytra',['unbreaking','mending','curse_of_binding','curse_of_vanishing'],{unbreaking:3,mending:1}],
 ['sword','Netherite Sword','item_netherite_sword',['sharpness','smite','bane_of_arthropods','knockback','fire_aspect','looting','sweeping_edge','unbreaking','mending','curse_of_vanishing'],{sharpness:5,unbreaking:3,sweeping_edge:3,looting:3,fire_aspect:2,knockback:1,mending:1}],
 ['pickaxe','Netherite Pickaxe','item_netherite_pickaxe',TOOL,{efficiency:5,unbreaking:3,fortune:3,mending:1}],
 ['axe','Netherite Axe','item_netherite_axe',[...TOOL,'sharpness','smite','bane_of_arthropods'],{efficiency:5,sharpness:5,unbreaking:3,fortune:3,mending:1}],
 ['shovel','Netherite Shovel','item_netherite_shovel',TOOL,{efficiency:5,unbreaking:3,fortune:3,mending:1}],
 ['hoe','Netherite Hoe','item_netherite_hoe',TOOL,{efficiency:5,unbreaking:3,fortune:3,mending:1}],
 ['mace','Mace','item_mace',['density','breach','wind_burst','smite','bane_of_arthropods','fire_aspect','unbreaking','mending','curse_of_vanishing'],{density:5,unbreaking:3,wind_burst:3,fire_aspect:2,mending:1}],
 ['spear','Netherite Spear','item_netherite_spear',['sharpness','smite','bane_of_arthropods','knockback','fire_aspect','looting','lunge','unbreaking','mending','curse_of_vanishing'],{sharpness:5,lunge:3,fire_aspect:2,looting:3,unbreaking:3,mending:1}],
 ['trident','Trident','item_trident',['loyalty','riptide','channeling','impaling','unbreaking','mending','curse_of_vanishing'],{loyalty:3,channeling:1,impaling:5,unbreaking:3,mending:1}],
 ['bow','Bow','item_bow',['power','punch','flame','infinity','unbreaking','mending','curse_of_vanishing'],{power:5,punch:2,flame:1,unbreaking:3,mending:1}],
 ['crossbow','Crossbow','item_crossbow_standby',['multishot','piercing','quick_charge','unbreaking','mending','curse_of_vanishing'],{piercing:4,quick_charge:3,unbreaking:3,mending:1}],
 ['rod','Fishing Rod','item_fishing_rod',['lure','luck_of_the_sea','unbreaking','mending','curse_of_vanishing'],{lure:3,luck_of_the_sea:3,unbreaking:3,mending:1}],
 ['shield','Shield','shield',['unbreaking','mending','curse_of_vanishing'],{unbreaking:3,mending:1}],
 ['shears','Shears','item_shears',['efficiency','unbreaking','mending','curse_of_vanishing'],{efficiency:5,unbreaking:3,mending:1}],
 ['flint','Flint and Steel','item_flint_and_steel',['unbreaking','mending','curse_of_vanishing'],{unbreaking:3,mending:1}],
 ['turtle','Turtle Shell','item_turtle_helmet',[...ARMOR,'respiration','aqua_affinity'],{protection:4,unbreaking:3,respiration:3,aqua_affinity:1,mending:1}],
 ['brush','Brush','item_brush',['unbreaking','mending','curse_of_vanishing'],{unbreaking:3,mending:1}],
 ['carrot','Carrot on a Stick','item_carrot_on_a_stick',['unbreaking','mending','curse_of_vanishing'],{unbreaking:3,mending:1}],
 ['fungus','Warped Fungus on a Stick','item_warped_fungus_on_a_stick',['unbreaking','mending','curse_of_vanishing'],{unbreaking:3,mending:1}],
 ['compass','Compass','item_compass_16',['curse_of_vanishing'],{}],
 ['pumpkin','Carved Pumpkin','block_carved_pumpkin',['curse_of_binding','curse_of_vanishing'],{}]];
ITEMS.unshift(['book','Enchanted Book','item_enchanted_book',Object.keys(EN),{mending:1,unbreaking:3}]);
const DESC={protection:'Less damage from almost everything.',fire_protection:'Less fire damage and shorter burning.',blast_protection:'Less explosion damage and knockback.',projectile_protection:'Less damage from arrows and other projectiles.',respiration:'Breathe longer underwater.',aqua_affinity:'Mine at normal speed underwater.',thorns:'Hurts attackers when they hit you.',feather_falling:'Less fall damage.',depth_strider:'Walk faster underwater.',frost_walker:'Freezes water into ice as you walk.',soul_speed:'Run faster on soul sand and soul soil.',swift_sneak:'Move faster while sneaking.',
 sharpness:'Extra damage to every mob.',smite:'Extra damage to undead.',bane_of_arthropods:'Extra damage to spiders, bees and other arthropods.',knockback:'Pushes targets further.',fire_aspect:'Sets targets on fire.',looting:'More mob drops.',sweeping_edge:'Stronger sweep attacks.',efficiency:'Mines faster.',silk_touch:'Blocks drop themselves.',fortune:'More drops from ores and crops.',unbreaking:'Uses durability less often.',mending:'XP repairs the item.',
 power:'More arrow damage.',punch:'More arrow knockback.',flame:'Arrows set targets on fire.',infinity:'Shooting doesn\'t use arrows.',luck_of_the_sea:'Better fishing treasure.',lure:'Fish bite sooner.',loyalty:'The trident flies back to you.',impaling:'Extra damage to sea mobs.',riptide:'Launches you with the trident in water or rain.',channeling:'Calls lightning during thunderstorms.',multishot:'Fires three arrows at once.',quick_charge:'Loads the crossbow faster.',piercing:'Arrows pass through mobs.',
 density:'More smash damage per block fallen.',breach:'Ignores part of the target\'s armor.',wind_burst:'Launches you up after a smash.',lunge:'Spear attacks lunge you forward. New in 1.21.11.',curse_of_binding:'Can\'t be taken off once worn.',curse_of_vanishing:'Disappears when you die.'};
const shieldURL=()=>{const c=cv(22,22);c.getContext('2d').drawImage(IMG.shield,1,1,12,22,5,0,12,22);return c.toDataURL()};
const iconOf=it=>it[2]==='shield'?shieldURL():TEX[it[2]];
const conflictsWith=(e,set)=>Object.keys(set).filter(o=>o!==e&&CONFLICT.some(g=>g.includes(e)&&g.includes(o)));
// cheapest anvil order: search every way of merging the books, keeping each step under 40 levels
function plan(books){
  if(books.length>10)return 'many';const n=books.length,IT=1<<n,FULL=(1<<(n+1))-1,val=new Array(FULL+1).fill(0),pen=w=>2**w-1,pc=x=>{let c=0;while(x){c+=x&1;x>>=1}return c};
  for(let m=0;m<=FULL;m++)for(let i=0;i<n;i++)if(m&(1<<i))val[m]+=books[i].l*EN[books[i].n][1];
  const best=[];for(let i=0;i<n;i++)best[1<<i]={0:{c:0}};best[IT]={0:{c:0}};
  const masks=[...Array(FULL+1).keys()].filter(m=>pc(m)>1).sort((a,b)=>pc(a)-pc(b));
  for(const m of masks){const r={};
    for(let t=(m-1)&m;t>0;t=(t-1)&m){const sc=m^t;if(sc&IT)continue;const A=best[t],B=best[sc];if(!A||!B)continue;
      for(const wa in A)for(const wb in B){const step=val[sc]+pen(+wa)+pen(+wb);if(step>39)continue;const w=Math.max(+wa,+wb)+1,c=A[wa].c+B[wb].c+step;if(!r[w]||c<r[w].c)r[w]={c,t,sc,wa:+wa,wb:+wb,step}}}
    if(Object.keys(r).length)best[m]=r}
  const fin=best[FULL];if(!fin)return null;const w=Object.keys(fin).sort((a,b)=>fin[a].c-fin[b].c)[0],steps=[];
  const names=m=>books.filter((b,i)=>m&(1<<i)).map(b=>cap(b.n)+(EN[b.n][0]>1?' '+ROMAN[b.l]:''));
  (function walk(m,w){const e=best[m][w];if(!e||e.t===undefined)return;walk(e.t,e.wa);walk(e.sc,e.wb);steps.push({item:!!(e.t&IT),tn:names(e.t),sn:names(e.sc),step:e.step})})(FULL,+w);
  return{steps,total:fin[w].c}}
if($('#enchanter')){
  let cur=ITEMS[5],set={...cur[4]};
  const T=$('#enchanter');
  T.innerHTML=`<div class="et-items" id="etItems" role="listbox" aria-label="Item">${ITEMS.map(it=>`<button role="option" data-it="${it[0]}" title="${it[1]}" aria-label="${it[1]}"><img src="${iconOf(it)}" alt=""></button>`).join('')}</div>
  <div class="et-main"><div class="et-stage"><div class="et-big" id="etBig"></div><div class="tooltip" id="etTip"></div></div>
  <div class="et-list"><div class="et-bar"><h3>Enchantments</h3><div><button class="chip" id="etBest">Best set</button> <button class="chip" id="etClear">Clear</button></div></div><div id="etRows"></div></div></div>
  <div class="et-anvil" id="etAnvil"></div><div class="et-all" id="etAll"></div>`;
  const glint=u=>`<i class="gl" style="-webkit-mask-image:url(${u});mask-image:url(${u})"></i>`;
  function render(anim){
    const u=iconOf(cur),has=Object.keys(set).length;
    $('#etBig').innerHTML=`<img src="${u}" alt="${cur[1]}">${has?glint(u):''}`;if(anim&&!RM)$('#etBig').animate([{transform:'scale(.6) rotate(-10deg)',opacity:.3},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});
    $('#etTip').innerHTML=`<b class="${has?'en':''}">${cur[1]}</b>${cur[3].filter(e=>set[e]).map(e=>`<span class="${e.startsWith('curse')?'curse':''}">${cap(e)}${EN[e][0]>1?' '+ROMAN[set[e]]:''}</span>`).join('')}`;
    $$('#etItems button').forEach(b=>b.setAttribute('aria-selected',b.dataset.it===cur[0]));
    $('#etRows').innerHTML=cur[3].map(e=>{const mx=EN[e][0],cf=conflictsWith(e,set),blocked=!set[e]&&cf.length;
      return `<div class="et-row${blocked?' blocked':''}${set[e]?' on':''}"><span class="et-name">${cap(e)}${TREASURE.has(e)?' <em>treasure</em>':''}${blocked?`<small>conflicts with ${cf.map(cap).join(', ')}</small>`:''}</span><span class="et-lv">${[...Array(mx+1).keys()].map(l=>`<button data-e="${e}" data-l="${l}" aria-pressed="${(set[e]||0)===l}" ${blocked&&l?'disabled':''} title="${l?cap(e)+' '+ROMAN[l]:'None'}">${l?ROMAN[l]:'–'}</button>`).join('')}</span></div>`}).join('');
    const books=Object.entries(set).map(([n,l])=>({n,l}));
    if(books.length<2){$('#etAnvil').innerHTML=`<h3>Anvil order</h3><p>${books.length?'One book goes straight onto the item.':'Pick some enchantments to see the cheapest anvil order.'}</p>${books.length?`<div class="tot"><span>Cost</span><span>${books[0].l*EN[books[0].n][1]} levels</span></div>`:''}`;return}
    const P=plan(books);
    if(P==='many'){$('#etAnvil').innerHTML=`<h3>Anvil order</h3><div class="zwarn">That's ${books.length} enchantments. No real item can hold that many without a step going over the 40-level limit. Pick fewer to see a plan.</div>`;return}
    $('#etAnvil').innerHTML=`<h3>Cheapest anvil order</h3><p>Start from an unenchanted item and one book per enchantment. Every step stays under the 40-level “Too Expensive!” limit.</p>${P?`<ol>${P.steps.map((s,i)=>`<li style="animation-delay:${i*90}ms"><span>${s.item?`<b>${cur[1]}</b>${s.tn.length?' ('+s.tn.join(', ')+')':''}`:`<b>Book</b> ${s.tn.join(' + ')}`} + <b>Book</b> ${s.sn.join(' + ')}</span><span class="c ${s.step>30?'hi':''}">${s.step} lvl</span></li>`).join('')}</ol><div class="tot"><span>Total</span><span>${P.total} levels</span></div>`:`<div class="zwarn">Too Expensive! No order keeps every step under 40 levels. Remove an enchantment or get some from the enchanting table first.</div>`}`}
  $('#etItems').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cur=ITEMS.find(i=>i[0]===b.dataset.it);set={...cur[4]};render(true)});
  $('#etRows').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const l=+b.dataset.l;if(l)set[b.dataset.e]=l;else delete set[b.dataset.e];render(false)});
  $('#etBest').addEventListener('click',()=>{set={...cur[4]};render(true)});
  $('#etClear').addEventListener('click',()=>{set={};render(false)});
  // reference list of every enchantment in the game
  const takers=e=>ITEMS.filter(it=>it[0]!=='book'&&it[3].includes(e));
  $('#etAll').innerHTML=`<h3>All ${Object.keys(EN).length} enchantments</h3><p class="small">Every enchantment in Java 1.21.11. Click a name to try it on a book, or an item to try it there.</p><div class="ea-grid">${Object.keys(EN).sort().map(e=>`<div class="ea${e.startsWith('curse')?' curse':''}"><button class="ea-n" data-try="${e}">${cap(e)} <small>${EN[e][0]>1?'max '+ROMAN[EN[e][0]]:'one level'}${TREASURE.has(e)?' · treasure':''}</small></button><p>${DESC[e]}</p><div class="ea-it">${takers(e).map(it=>`<button data-tryit="${it[0]}" data-e="${e}" title="${it[1]}"><img src="${iconOf(it)}" alt="${it[1]}"></button>`).join('')}</div></div>`).join('')}</div>`;
  $('#etAll').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const en=b.dataset.try||b.dataset.e;
    cur=ITEMS.find(i=>i[0]===(b.dataset.tryit||'book'));set={};set[en]=EN[en][0];render(true);$('#enchanter').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})});
  render(true);
}

/* =================== TRIM TESTER =================== */
const PATS=['sentry','vex','wild','coast','dune','wayfinder','raiser','shaper','host','ward','silence','tide','snout','rib','eye','spire','flow','bolt'];
const MATS=[['quartz','Quartz','quartz'],['iron','Iron','iron_ingot'],['netherite','Netherite','netherite_ingot'],['redstone','Redstone','redstone'],['copper','Copper','copper_ingot'],['gold','Gold','gold_ingot'],['emerald','Emerald','emerald'],['diamond','Diamond','diamond'],['lapis','Lapis','lapis_lazuli'],['amethyst','Amethyst','amethyst_shard'],['resin','Resin','resin_brick']].filter(m=>IMG['pal_'+m[0]]);
const ARMS=[['none','No armor'],['netherite','Netherite','arm1','arm2','netherite'],['diamond','Diamond','eq1_diamond','eq2_diamond','diamond'],['iron','Iron','eq1_iron','eq2_iron','iron'],['gold','Gold','eq1_gold','eq2_gold','golden'],['copper','Copper','eq1_copper','eq2_copper','copper'],['chainmail','Chainmail','eq1_chainmail','eq2_chainmail','chainmail'],['leather','Leather','eq1_leather','eq2_leather','leather'],['turtle','Turtle Shell','eq1_turtle_scute',null,'turtle']];
const DYES={undyed:'#a06540',white:'#F9FFFE',light_gray:'#9D9D97',gray:'#474F52',black:'#1D1D21',brown:'#835432',red:'#B02E26',orange:'#F9801D',yellow:'#FED83D',lime:'#80C71F',green:'#5E7C16',cyan:'#169C9C',light_blue:'#3AB3DA',blue:'#3C44AA',purple:'#8932B8',magenta:'#C74EBD',pink:'#F38BAA'};
const PIECES=['helmet','chest','legs','boots'],PN={helmet:'Helmet',chest:'Chestplate',legs:'Leggings',boots:'Boots'},ITN={helmet:'helmet',chest:'chestplate',legs:'leggings',boots:'boots'};
const SKIN={front:[[8,8,8,8,4,0],[40,8,8,8,4,0],[20,20,8,12,4,8],[44,20,4,12,0,8],[36,52,4,12,12,8],[4,20,4,12,4,20],[20,52,4,12,8,20]],back:[[24,8,8,8,4,0],[56,8,8,8,4,0],[32,20,8,12,4,8],[52,20,4,12,12,8],[44,52,4,12,0,8],[12,20,4,12,8,20],[28,52,4,12,4,20]]};
const PART={front:{helmet:[[8,8,8,8,4,0]],chest:[[20,20,8,12,4,8],[44,20,4,12,0,8],[44,20,4,12,12,8,1]],boots:[[4,20,4,12,4,20],[4,20,4,12,8,20,1]],legs:[[20,20,8,12,4,8],[4,20,4,12,4,20],[4,20,4,12,8,20,1]]},
 back:{helmet:[[24,8,8,8,4,0]],chest:[[32,20,8,12,4,8],[52,20,4,12,12,8],[52,20,4,12,0,8,1]],boots:[[12,20,4,12,8,20],[12,20,4,12,4,20,1]],legs:[[32,20,8,12,4,8],[12,20,4,12,8,20],[12,20,4,12,4,20,1]]}};
const blit=(x,src,parts)=>{for(const[sx,sy,w,h,dx,dy,f]of parts){if(f){x.save();x.translate(dx+w,dy);x.scale(-1,1);x.drawImage(src,sx,sy,w,h,0,0,w,h);x.restore()}else x.drawImage(src,sx,sy,w,h,dx,dy,w,h)}};
const palData=n=>{const c=cv(8,1),x=c.getContext('2d');x.drawImage(IMG['pal_'+n],0,0);return x.getImageData(0,0,8,1).data};
const KEY=palData('trim_palette'),rc={};
function recolor(img,pal){const k=img.src.length+pal+img.width;const id=(img._id=img._id||Math.random())+pal;if(rc[id])return rc[id];const P=palData(pal),c=cv(64,32),x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,64,32),D=d.data;
  for(let i=0;i<D.length;i+=4){if(!D[i+3])continue;for(let j=0;j<8;j++)if(D[i]===KEY[j*4]&&D[i+1]===KEY[j*4+1]&&D[i+2]===KEY[j*4+2]){D[i]=P[j*4];D[i+1]=P[j*4+1];D[i+2]=P[j*4+2];break}}x.putImageData(d,0,0);return rc[id]=c}
function layer(a,n,dye){const A=ARMS.find(q=>q[0]===a),src=IMG[n===1?A[2]:A[3]];if(!src)return null;if(a!=='leather')return src;const c=tint(src,dye);const ov=IMG[`eq${n}_leather_overlay`];if(ov)c.getContext('2d').drawImage(ov,0,0);return c}
const palFor=(mat,arm)=>{const same={netherite:'netherite',diamond:'diamond',iron:'iron',gold:'gold',copper:'copper'}[arm];return same===mat&&IMG['pal_'+mat+'_darker']?mat+'_darker':mat};
function figure(S,view){const c=cv(16,32),x=c.getContext('2d'),P=PART[view];blit(x,IMG.steve,SKIN[view]);
  const draw=p=>{const s=S[p];if(s.arm==='none'||(s.arm==='turtle'&&p!=='helmet'))return;const legs=p==='legs',L=layer(s.arm,legs?2:1,DYES[s.dye]);if(!L)return;blit(x,L,P[p]);
    if(s.pat!=='none'&&IMG['trim_'+s.pat+(legs?'_leggings':'')])blit(x,recolor(IMG['trim_'+s.pat+(legs?'_leggings':'')],palFor(s.mat,s.arm)),P[p])};
  draw('legs');draw('chest');draw('boots');draw('helmet');return c.toDataURL()}
const armItem=(arm,p,dye)=>{if(arm==='none')return null;if(arm==='turtle')return p==='helmet'?TEX.item_turtle_helmet:null;const A=ARMS.find(q=>q[0]===arm),n=`item_${A[4]}_${ITN[p]}`;if(!IMG[n])return TEX[n];if(arm!=='leather')return TEX[n];const c=tint(IMG[n],DYES[dye]);const ov=IMG[n+'_overlay'];if(ov)c.getContext('2d').drawImage(ov,0,0);return c.toDataURL()};
const tplOf=p=>TEX[`item_${p}_armor_trim_smithing_template`];
// ---- 3D figure: every body part is a box whose six faces come from the skin, armor and trim textures ----
// s = [width, height, depth] in texels, uv = skin texture corner, pos = box centre (x right, y down, z toward viewer)
const PARTS=[
 {k:'head',s:[8,8,8],uv:[0,0],ov:[32,0],pos:[0,4,0],l1:'helmet'},
 {k:'body',s:[8,12,4],uv:[16,16],ov:[16,32],pos:[0,14,0],l1:'chest',l2:'legs'},
 {k:'rarm',s:[4,12,4],uv:[40,16],ov:[40,32],pos:[-6,14,0],l1:'chest'},
 {k:'larm',s:[4,12,4],uv:[32,48],ov:[48,48],pos:[6,14,0],l1:'chest',mirror:[40,16]},
 {k:'rleg',s:[4,12,4],uv:[0,16],ov:[0,32],pos:[-2,26,0],l1:'boots',l2:'legs'},
 {k:'lleg',s:[4,12,4],uv:[16,48],ov:[0,48],pos:[2,26,0],l1:'boots',l2:'legs',mirror:[0,16]}];
const FACES=['front','back','right','left','top','bottom'];
function faceRect([u,v],[w,h,d],f){return{top:[u+d,v,w,d],bottom:[u+d+w,v,w,d],right:[u,v+d,d,h],front:[u+d,v+d,w,h],left:[u+d+w,v+d,d,h],back:[u+d+w+d,v+d,w,h]}[f]}
function partFaces(P,S){
  const out={},armorLayers=[];
  const add=(piece,n)=>{const st=S[piece];if(!st||st.arm==='none'||(st.arm==='turtle'&&piece!=='helmet'))return;const L=layer(st.arm,n,DYES[st.dye]);if(!L)return;
    const uv=P.mirror||P.uv;armorLayers.push([L,uv,!!P.mirror]);
    const tk='trim_'+st.pat+(n===2?'_leggings':'');if(st.pat!=='none'&&IMG[tk])armorLayers.push([recolor(IMG[tk],palFor(st.mat,st.arm)),uv,!!P.mirror])};
  if(P.l2)add(P.l2,2);if(P.l1)add(P.l1,1);
  for(const f of FACES){
    const[,,fw,fh]=faceRect(P.uv,P.s,f),c=cv(fw,fh),x=c.getContext('2d');
    const draw=(img,uv,mir)=>{let face=f;if(mir&&(f==='left'||f==='right'))face=f==='left'?'right':'left';const[sx,sy]=faceRect(uv,P.s,face);
      if(mir){x.save();x.translate(fw,0);x.scale(-1,1);x.drawImage(img,sx,sy,fw,fh,0,0,fw,fh);x.restore()}else x.drawImage(img,sx,sy,fw,fh,0,0,fw,fh)};
    draw(IMG.steve,P.uv,false);draw(IMG.steve,P.ov,false);
    for(const[img,uv,mir]of armorLayers)draw(img,uv,mir);
    out[f]=c.toDataURL()}
  return out}
const SHADE={front:1,back:.82,right:.88,left:.88,top:1.12,bottom:.6};
function build3d(S,px){
  return PARTS.map(P=>{const[w,h,d]=P.s,F=partFaces(P,S),[x,y,z]=P.pos;
    const tf={front:`translateZ(${d/2*px}px)`,back:`rotateY(180deg) translateZ(${d/2*px}px)`,right:`rotateY(-90deg) translateZ(${w/2*px}px)`,left:`rotateY(90deg) translateZ(${w/2*px}px)`,top:`rotateX(90deg) translateZ(${h/2*px}px)`,bottom:`rotateX(-90deg) translateZ(${h/2*px}px)`};
    const size=f=>{const[,,fw,fh]=faceRect(P.uv,P.s,f);return[fw*px,fh*px]};
    return `<div class="v3p" style="transform:translate3d(${x*px}px,${(y-16)*px}px,${z*px}px)">${FACES.map(f=>{const[a,b]=size(f);return `<img src="${F[f]}" alt="" style="width:${a}px;height:${b}px;transform:translate(-50%,-50%) ${tf[f]};filter:brightness(${SHADE[f]})">`}).join('')}</div>`}).join('')}
if($('#trimmer')){
  const S={};PIECES.forEach(p=>S[p]={arm:'netherite',pat:'silence',mat:'gold',dye:'undyed'});
  let sel='all',ang=-25,spin=!RM,drag=null,last=0;
  const T=$('#trimmer');
  T.innerHTML=`<div class="tt-stage"><div class="v3" id="ttFig" aria-label="3D armor preview. Drag to turn it."><div class="v3fig" id="v3fig"></div></div><p class="v3hint">Drag to turn the figure</p><div class="seg2"><button data-ang="0" aria-pressed="true">Front</button><button data-ang="90" aria-pressed="false">Right side</button><button data-ang="180" aria-pressed="false">Back</button><button data-ang="270" aria-pressed="false">Left side</button><button id="ttSpin" aria-pressed="true">&#8635; Spin</button><button id="ttRand">Random look</button></div></div>
  <div class="tt-ctl"><div class="tt-tabs" id="ttTabs">${[['all','All pieces'],...PIECES.map(p=>[p,PN[p]])].map(([k,l])=>`<button data-sel="${k}" aria-pressed="${k===sel}">${l}</button>`).join('')}</div>
  <h4>Armor</h4><div class="tt-grid" id="ttArm"></div><div id="ttDyeWrap" hidden><h4>Leather colour</h4><div class="tt-grid" id="ttDye"></div></div>
  <h4>Trim pattern</h4><div class="tt-grid" id="ttPat"></div><h4>Trim material</h4><div class="tt-grid" id="ttMat"></div></div>
  <div class="tt-need" id="ttNeed"></div>`;
  const targets=()=>sel==='all'?PIECES:[sel];
  const val=k=>{const v=targets().map(p=>S[p][k]);return v.every(x=>x===v[0])?v[0]:null};
  function render(anim){
    const fig=$('#v3fig'),px=Math.max(5,Math.min(11,Math.floor($('#ttFig').clientWidth/22)));fig.innerHTML=build3d(S,px);
    if(anim&&!RM)fig.animate([{opacity:.3},{opacity:1}],{duration:350});
    const a=val('arm'),pt=val('pat'),m=val('mat'),d=val('dye'),pp=sel==='all'?'chest':sel;
    $('#ttArm').innerHTML=ARMS.filter(A=>A[0]!=='turtle'||sel==='helmet'||sel==='all').map(A=>{const ic=A[0]==='none'?null:armItem(A[0],A[0]==='turtle'?'helmet':pp,'undyed');return `<button data-arm="${A[0]}" aria-pressed="${a===A[0]}" title="${A[1]}">${ic?`<img src="${ic}" alt="">`:'<span class="x">✕</span>'}<span>${A[1]}</span></button>`}).join('');
    const anyLeather=targets().some(p=>S[p].arm==='leather');$('#ttDyeWrap').hidden=!anyLeather;
    if(anyLeather)$('#ttDye').innerHTML=Object.entries(DYES).map(([k,c])=>`<button class="sw2" data-dye="${k}" aria-pressed="${d===k}" title="${cap(k)}" style="--c:${c}"><i></i><span>${cap(k)}</span></button>`).join('');
    $('#ttPat').innerHTML=[`<button data-pat="none" aria-pressed="${pt==='none'}"><span class="x">✕</span><span>No trim</span></button>`,...PATS.map(p=>`<button data-pat="${p}" aria-pressed="${pt===p}" title="${cap(p)}">${tplOf(p)?`<img src="${tplOf(p)}" alt="">`:''}<span>${cap(p)}</span></button>`)].join('');
    $('#ttMat').innerHTML=MATS.map(([k,n,it])=>`<button data-mat="${k}" aria-pressed="${m===k}" title="${n}"><img src="${TEX['item_'+it]}" alt=""><span>${n}</span></button>`).join('');
    $$('#ttTabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sel===sel));
    // shopping list
    const rows=PIECES.map(p=>{const s=S[p];if(s.arm==='none'||(s.arm==='turtle'&&p!=='helmet'))return null;const it=armItem(s.arm,p,s.dye);
      return `<li>${it?`<img src="${it}" alt="">`:''}<span><b>${ARMS.find(q=>q[0]===s.arm)[1]} ${PN[p]}</b>${s.arm==='leather'&&s.dye!=='undyed'?` · dyed ${cap(s.dye)}`:''}${s.pat!=='none'?` · ${cap(s.pat)} trim in ${MATS.find(q=>q[0]===s.mat)[1]}`:' · no trim'}</span></li>`}).filter(Boolean);
    const pats=[...new Set(PIECES.filter(p=>S[p].arm!=='none'&&!(S[p].arm==='turtle'&&p!=='helmet')&&S[p].pat!=='none').map(p=>S[p].pat))];
    const mats={};PIECES.forEach(p=>{const s=S[p];if(s.arm!=='none'&&!(s.arm==='turtle'&&p!=='helmet')&&s.pat!=='none')mats[s.mat]=(mats[s.mat]||0)+1});
    const uses={};PIECES.forEach(p=>{const s=S[p];if(s.arm!=='none'&&!(s.arm==='turtle'&&p!=='helmet')&&s.pat!=='none')uses[s.pat]=(uses[s.pat]||0)+1});
    $('#ttNeed').innerHTML=`<h3>What you need</h3><ul class="tt-list">${rows.join('')||'<li>No armor selected.</li>'}</ul>
    ${pats.length?`<div class="tt-shop"><div><h4>Templates</h4>${pats.map(p=>`<div class="tt-chip">${tplOf(p)?`<img src="${tplOf(p)}" alt="">`:''}<span>${cap(p)} ×${uses[p]}</span></div>`).join('')}<p class="small">Each trim uses up one template. Find one, then copy the rest with 7 diamonds each.</p></div>
    <div><h4>Materials</h4>${Object.entries(mats).map(([k,n])=>{const M=MATS.find(q=>q[0]===k);return `<div class="tt-chip"><img src="${TEX['item_'+M[2]]}" alt=""><span>${M[1]} ×${n}</span></div>`}).join('')}
    <p class="small">Extra diamonds for copying templates: <b>${Object.values(uses).reduce((a,n)=>a+(n-1)*7,0)}</b></p></div></div>`:''}`}
  T.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;let anim=false;
    if(b.dataset.sel){sel=b.dataset.sel}
    else if(b.dataset.ang!==undefined){spin=false;$('#ttSpin').setAttribute('aria-pressed',false);turnTo(+b.dataset.ang);return}
    else if(b.id==='ttSpin'){spin=!spin;b.setAttribute('aria-pressed',spin);return}
    else if(b.id==='ttRand'){PIECES.forEach(p=>{const A=ARMS.filter(q=>q[0]!=='none'&&(q[0]!=='turtle'||p==='helmet'));S[p]={arm:A[Math.floor(Math.random()*A.length)][0],pat:PATS[Math.floor(Math.random()*PATS.length)],mat:MATS[Math.floor(Math.random()*MATS.length)][0],dye:Object.keys(DYES)[Math.floor(Math.random()*17)]}});anim=true}
    else{for(const k of['arm','pat','mat','dye'])if(b.dataset[k])targets().forEach(p=>{if(k==='arm'&&b.dataset.arm==='turtle'&&p!=='helmet')return;S[p][k]=b.dataset[k]});anim=!!b.dataset.arm}
    render(anim)});
  const fig=$('#v3fig'),view=$('#ttFig');
  const apply=()=>{fig.style.transform=`rotateX(-12deg) rotateY(${ang}deg)`;const a=((Math.round(-ang/90)*90)%360+360)%360;$$('[data-ang]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.ang===a))};
  const turnTo=a=>{let target=-a;while(target-ang>180)target-=360;while(target-ang<-180)target+=360;const from=ang,t0=performance.now(),T=RM?0:500;
    const step=t=>{const k=T?Math.min(1,(t-t0)/T):1,e=1-(1-k)**3;ang=from+(target-from)*e;apply();if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
  view.addEventListener('pointerdown',e=>{drag={x:e.clientX,a:ang};spin=false;$('#ttSpin').setAttribute('aria-pressed',false);view.setPointerCapture(e.pointerId);view.classList.add('grab')});
  view.addEventListener('pointermove',e=>{if(drag){ang=drag.a+(e.clientX-drag.x)*.6;apply()}});
  const end=()=>{drag=null;view.classList.remove('grab')};view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);
  const tick=t=>{if(spin&&!drag)ang-=(t-(last||t))*.02;last=t;if(spin&&!drag)apply();requestAnimationFrame(tick)};requestAnimationFrame(tick);
  let lastW=0;new ResizeObserver(()=>{const w=view.clientWidth;if(w!==lastW){lastW=w;render(false)}}).observe(view);
  apply();render(true);
}

/* =================== home previews =================== */
if($('#home')){const put=(id,h)=>{const e=$(id);if(e)e.innerHTML=h};
  put('#pv-enchanter',['item_netherite_sword','item_netherite_chestplate','item_bow','item_trident'].map(k=>`<span class="hi"><img src="${TEX[k]}" alt=""><i class="gl" style="-webkit-mask-image:url(${TEX[k]});mask-image:url(${TEX[k]})"></i></span>`).join(''));
  const S1={},S2={};PIECES.forEach(p=>{S1[p]={arm:'diamond',pat:'flow',mat:'gold',dye:'undyed'};S2[p]={arm:'leather',pat:'wayfinder',mat:'amethyst',dye:'blue'}});
  put('#pv-trimmer',[S1,S2].map(s=>`<span class="hf"><img src="${figure(s,'front')}" alt=""></span>`).join('')+`<span class="hf"><img src="${figure(S1,'back')}" alt=""></span>`);
}
}
if(window.MC)start();else document.addEventListener('mcready',start,{once:true});
})();
