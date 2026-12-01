/* Trading, smithing template duplication, farm layouts, dye recipes. Uses the shared zoom engine (window.MC). */
(function(){
function start(){
const{Zoomer,floaters,cv,IMG,RM,$}=window.MC;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const nice=n=>n.replace(/_(top|side|front|still|0|00|16|standby|base)$/,'').replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const tint=(img,col)=>{const c=cv(img.width,img.height),x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(img,0,0);return c};
const frame=(img,col)=>{const c=cv(16,16),x=c.getContext('2d');x.drawImage(img,0,0,16,16,0,0,16,16);return col?tint(c,col):c};
const cache={};
const ALIAS={clock:'item_clock_00',compass:'item_compass_16',crossbow:'item_crossbow_standby',melon:'block_melon_side',pumpkin:'block_pumpkin_side',kelp_block:'block_dried_kelp_side',chiseled:'block_chiseled_stone_bricks',glass_pane:'block_glass',wool:'block_white_wool',carpet:'block_white_wool',bed:'block_red_wool',banner:'block_white_wool',glazed:'block_white_glazed_terracotta',quartz_block:'block_quartz_block_side',slab:'block_oak_planks',stone_slab:'block_smooth_stone_slab_side',smooth_stone:'block_smooth_stone_slab_side',furnace:'block_furnace_front',cactus:'block_cactus_side'};
function U(n){if(cache[n])return cache[n];let u;
  if(n==='tipped_arrow'){const c=tint(IMG.item_tipped_arrow_head,'#cd5cab');c.getContext('2d').drawImage(IMG.item_tipped_arrow_base,0,0);u=c.toDataURL()}
  else if(/^leather_(helmet|chestplate|leggings|boots)$/.test(n)){u=tint(IMG['item_'+n],'#a06540').toDataURL()}
  else if(n==='water')u=frame(IMG.block_water_still,'#3f76e4').toDataURL();
  else if(n==='fire')u=frame(IMG.block_fire_0).toDataURL();
  else if(n==='grass')u=tint(IMG.block_grass_block_top,'#79c05a').toDataURL();
  else u=TEX[ALIAS[n]]||TEX['item_'+n]||TEX['block_'+n]||TEX[n];
  return cache[n]=u}
const slot=(n,cnt,o={})=>`<span class="sl${o.ench?' ench':''}${o.cls?' '+o.cls:''}" title="${nice(n)}"><img src="${U(n)}" alt="${nice(n)}">${o.ench?`<i class="gl" style="-webkit-mask-image:url(${U(n)});mask-image:url(${U(n)})"></i>`:''}${cnt&&cnt!=='1'?`<b>${cnt}</b>`:''}</span>`;
const bigImg=(u,o={})=>`<div class="zbig${o.ar?' shape':''}" id="zbig"${o.ar?` style="--ar:${o.ar}"`:''}><img src="${u}" alt="" style="width:100%;height:100%;image-rendering:pixelated">${o.ench?`<i class="gl" style="-webkit-mask-image:url(${u});mask-image:url(${u})"></i>`:''}</div>`;
function grid3(cells,out,outCount,anim=true){let i=0;
  return `<div class="craft"><div class="g3">${cells.flat().map(c=>`<span class="sl"${anim&&c?` style="animation-delay:${(i++)*110}ms"`:''}>${c?`<img src="${U(c)}" alt="${nice(c)}" title="${nice(c)}">`:''}</span>`).join('')}</div><i class="arr">→</i><span class="sl out" style="animation-delay:${i*110+150}ms"><img src="${U(out)}" alt="${nice(out)}">${outCount>1?`<b>${outCount}</b>`:''}</span></div>`}
function wire(poster,cellSel,Z){poster.addEventListener('click',e=>{const c=e.target.closest(cellSel);if(c&&poster.contains(c))Z.open(c)});
  poster.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest(cellSel);if(!c)return;e.preventDefault();Z.open(c)})}

/* =================== TRADING =================== */
// draw a villager front-on from its skin layers
function villager(prof){const c=cv(16,30),x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const layers=prof==='wandering'?[IMG.vil_wandering_trader]:[IMG.vil_villager,IMG.vil_plains,IMG['vilp_'+prof]].filter(Boolean);
  for(const L of layers){
    x.drawImage(L,6,44,8,20,4,10,8,20);x.drawImage(L,22,26,8,12,4,10,8,12);x.drawImage(L,6,44,8,20,4,10,8,20);
    x.drawImage(L,48,26,4,4,0,13,4,4);x.drawImage(L,48,26,4,4,12,13,4,4);x.drawImage(L,44,42,8,4,4,13,8,4);
    x.drawImage(L,8,8,8,10,4,0,8,10);x.drawImage(L,40,8,8,10,4,0,8,10);x.drawImage(L,26,2,2,4,7,7,2,4)}
  return c.toDataURL()}
const LV=['Novice','Apprentice','Journeyman','Expert','Master'],LVC=['#9a9a9a','#e6e6e6','#f5c938','#45d36b','#5ff0e0'],LVXP=[0,10,70,150,250];
const P=(k,n,ws,wsName,recipe,lv,tip)=>({k,n,ws,wsName,recipe,lv,tip});
const PROFS=[
 P('farmer','Farmer','composter_side','Composter',[['slab',null,'slab'],['slab',null,'slab'],['slab','slab','slab']],[['20 wheat>emerald','26 potato>emerald','22 carrot>emerald','15 beetroot>emerald','emerald>6 bread'],['6 pumpkin>emerald','emerald>4 pumpkin_pie','emerald>4 apple'],['4 melon>emerald','3 emerald>18 cookie'],['emerald>cake','emerald>suspicious_stew'],['3 emerald>3 golden_carrot','4 emerald>3 glistering_melon_slice']],'Sell crops from your farm for endless emeralds. Master farmers sell golden carrots, one of the best foods in the game.'),
 P('butcher','Butcher','smoker_front','Smoker',[[null,'oak_log',null],['oak_log','furnace','oak_log'],[null,'oak_log',null]],[['14 chicken>emerald','7 porkchop>emerald','4 rabbit>emerald','emerald>rabbit_stew'],['15 coal>emerald','emerald>5 cooked_porkchop','emerald>8 cooked_chicken'],['7 mutton>emerald','10 beef>emerald'],['10 kelp_block>emerald'],['10 sweet_berries>emerald']],'Dried kelp blocks and sweet berries are easy, renewable emeralds.'),
 P('fisherman','Fisherman','barrel_side','Barrel',[['oak_planks','slab','oak_planks'],['oak_planks',null,'oak_planks'],['oak_planks','slab','oak_planks']],[['20 string>emerald','10 coal>emerald','emerald+6 cod>6 cooked_cod','3 emerald>cod_bucket'],['15 cod>emerald','emerald+6 salmon>6 cooked_salmon','2 emerald>campfire'],['13 salmon>emerald','8-22 emerald>fishing_rod*'],['6 tropical_fish>emerald'],['4 pufferfish>emerald','oak_boat>emerald']],'A good early source of emeralds from string and coal.'),
 P('librarian','Librarian','lectern_front','Lectern',[['slab','slab','slab'],[null,'bookshelf',null],[null,'slab',null]],[['24 paper>emerald','5-64 emerald+book>enchanted_book*','9 emerald>bookshelf'],['4 book>emerald','emerald>4 lantern','5-64 emerald+book>enchanted_book*'],['5 ink_sac>emerald','emerald>4 glass','5-64 emerald+book>enchanted_book*'],['2 writable_book>emerald','5 emerald>clock','4 emerald>compass','5-64 emerald+book>enchanted_book*'],['20 emerald>name_tag']],'The most valuable villager: they sell enchanted books, Mending included. Until you trade with a Novice, break and replace the lectern to reroll the book.'),
 P('armorer','Armorer','blast_furnace_front','Blast Furnace',[['iron_ingot','iron_ingot','iron_ingot'],['iron_ingot','furnace','iron_ingot'],['smooth_stone','smooth_stone','smooth_stone']],[['15 coal>emerald','5 emerald>iron_helmet','9 emerald>iron_chestplate','7 emerald>iron_leggings','4 emerald>iron_boots'],['4 iron_ingot>emerald','36 emerald>bell','emerald>chainmail_boots','3 emerald>chainmail_leggings'],['lava_bucket>emerald','diamond>emerald','emerald>chainmail_helmet','4 emerald>chainmail_chestplate','5 emerald>shield'],['19-33 emerald>diamond_leggings*','13-27 emerald>diamond_boots*'],['13-27 emerald>diamond_helmet*','21-35 emerald>diamond_chestplate*']],'Enchanted diamond armor at Expert and Master, plus cheap iron and chainmail early on.'),
 P('toolsmith','Tool Smith','smithing_table_front','Smithing Table',[['iron_ingot','iron_ingot',null],['oak_planks','oak_planks',null],['oak_planks','oak_planks',null]],[['15 coal>emerald','emerald>stone_axe','emerald>stone_shovel','emerald>stone_pickaxe','emerald>stone_hoe'],['4 iron_ingot>emerald','36 emerald>bell'],['30 flint>emerald','6-20 emerald>iron_axe*','7-21 emerald>iron_shovel*','8-22 emerald>iron_pickaxe*','4 emerald>diamond_hoe'],['diamond>emerald','17-31 emerald>diamond_axe*','10-24 emerald>diamond_shovel*'],['18-32 emerald>diamond_pickaxe*']],'Sells enchanted diamond tools at high levels.'),
 P('weaponsmith','Weapon Smith','grindstone_side','Grindstone',[['stick','stone_slab','stick'],['oak_planks',null,'oak_planks'],[null,null,null]],[['15 coal>emerald','3 emerald>iron_axe','7-21 emerald>iron_sword*'],['4 iron_ingot>emerald','36 emerald>bell'],['24 flint>emerald'],['diamond>emerald','17-31 emerald>diamond_axe*'],['13-27 emerald>diamond_sword*']],'Master weaponsmiths sell enchanted diamond swords.'),
 P('leatherworker','Leatherworker','cauldron_side','Cauldron',[['iron_ingot',null,'iron_ingot'],['iron_ingot',null,'iron_ingot'],['iron_ingot','iron_ingot','iron_ingot']],[['6 leather>emerald','3 emerald>leather_leggings','7 emerald>leather_chestplate'],['9 flint>emerald','5 emerald>leather_helmet','4 emerald>leather_boots'],['4 rabbit_hide>emerald','7 emerald>leather_chestplate'],['4 turtle_scute>emerald','6 emerald>leather_horse_armor'],['6 emerald>saddle','5 emerald>leather_helmet']],'Buys leather and sells dyed leather armor. The Master sells saddles.'),
 P('cleric','Cleric','brewing_stand','Brewing Stand',[[null,'blaze_rod',null],['cobblestone','cobblestone','cobblestone'],[null,null,null]],[['32 rotten_flesh>emerald','emerald>2 redstone'],['3 gold_ingot>emerald','emerald>lapis_lazuli'],['2 rabbit_foot>emerald','4 emerald>glowstone_dust'],['4 turtle_scute>emerald','9 glass_bottle>emerald','5 emerald>ender_pearl'],['22 nether_wart>emerald','3 emerald>experience_bottle']],'Turns rotten flesh into emeralds and sells ender pearls and Bottles o\' Enchanting.'),
 P('cartographer','Cartographer','cartography_table_side3','Cartography Table',[['paper','paper',null],['oak_planks','oak_planks',null],['oak_planks','oak_planks',null]],[['24 paper>emerald','7 emerald>map'],['11 glass_pane>emerald','13 emerald+compass>filled_map'],['compass>emerald','14 emerald+compass>filled_map'],['7 emerald>item_frame','3 emerald>banner'],['8 emerald>globe_banner_pattern']],'Explorer maps lead you to ocean monuments and woodland mansions.'),
 P('fletcher','Fletcher','fletching_table_front','Fletching Table',[['flint','flint',null],['oak_planks','oak_planks',null],['oak_planks','oak_planks',null]],[['32 stick>emerald','emerald>16 arrow','emerald+10 gravel>10 flint'],['26 flint>emerald','2 emerald>bow'],['14 string>emerald','3 emerald>crossbow'],['24 feather>emerald','7-21 emerald>bow*'],['8 tripwire_hook>emerald','8-22 emerald>crossbow*','2 emerald+5 arrow>5 tipped_arrow']],'Sticks are the easiest emerald trade in the game.'),
 P('mason','Mason','stonecutter_side','Stonecutter',[[null,'iron_ingot',null],['stone','stone','stone'],[null,null,null]],[['10 clay_ball>emerald','emerald>10 brick'],['20 stone>emerald','emerald>4 chiseled'],['16 granite>emerald','emerald>4 polished_granite'],['12 quartz>emerald','emerald>terracotta','emerald>glazed'],['emerald>quartz_pillar','emerald>quartz_block']],'Turns clay and stone into emeralds and sells decorative blocks.'),
 P('shepherd','Shepherd','loom_front','Loom',[['string','string',null],['oak_planks','oak_planks',null],[null,null,null]],[['18 wool>emerald','2 emerald>shears'],['12 white_dye>emerald','emerald>wool','emerald>4 carpet'],['12 yellow_dye>emerald','3 emerald>bed'],['12 brown_dye>emerald','3 emerald>banner'],['2 emerald>3 painting']],'Sells wool, carpets, beds and banners in any colour, and buys dyes.'),
 P('wandering','Wandering Trader',null,'No job block',null,[['emerald>dandelion','emerald>poppy','emerald>blue_orchid','emerald>allium','emerald>azure_bluet','emerald>cornflower','emerald>3 red_dye','emerald>3 blue_dye','emerald>3 yellow_dye','emerald>2 sea_pickle','3 emerald>cactus','2 emerald>glowstone_dust']],'Spawns near players with two llamas. Sells plants, dyes and other hard-to-find items. Its trades never level up.'),
];
const parseTrade=s=>{const[l,r]=s.split('>');const tok=t=>{const m=t.trim().match(/^([\d-]+)\s+(.*)$/);let n=m?m[2]:t.trim(),cnt=m?m[1]:'1',ench=n.endsWith('*');if(ench)n=n.slice(0,-1);return{n,cnt,ench}};return{give:l.split('+').map(tok),get:tok(r)}};
const tradeRow=(s,i=0)=>{const t=parseTrade(s);return `<li style="animation-delay:${i*35}ms">${t.give.map(g=>slot(g.n,g.cnt,{ench:g.ench})).join('')}<i class="arr">→</i>${slot(t.get.n,t.get.cnt,{ench:t.get.ench})}</li>`};
if($('#trading')){
  const VURL={};PROFS.forEach(p=>VURL[p.k]=villager(p.k));
  $('#tradegrid').innerHTML=PROFS.map((p,pi)=>`<section class="prof${p.k==='wandering'?' wand':''}" data-k="${p.k}" tabindex="0" role="button" aria-label="Zoom in on the ${p.n}">
    <h3 class="fade">${p.n}</h3><div class="pbody"><div class="pside"><img class="vil" src="${VURL[p.k]}" alt="${p.n}">${p.ws?`<img class="ws fade" src="${U(p.ws)}" alt="${p.wsName}" title="${p.wsName}">`:`<img class="ws fade" src="${TEX.item_lead||U('string')}" alt="">`}</div>
    <ol class="trades fade">${p.lv.map((L,li)=>`<li class="lvl" style="--c:${LVC[li]}"><ul>${L.map((s,i)=>tradeRow(s,pi*3+i)).join('')}</ul></li>`).join('')}</ol></div></section>`).join('');
  const PM={};PROFS.forEach(p=>PM[p.k]=p);
  const Z=Zoomer({poster:$('#trading'),theme:'t-dark',order:PROFS.map(p=>p.k),key:c=>c.dataset.k,target:c=>c.querySelector('.vil'),cellFor:k=>$(`#trading .prof[data-k="${k}"]`),
    left:k=>{const p=PM[k];return `${floaters('◆◇✦',12)}${bigImg(VURL[k],{ar:16/30})}<h2 id="ztitle">${p.n}</h2><div class="zmeta">${p.ws?`Job block: <b>${p.wsName}</b>`:'Travels with two llamas'}</div>`},
    right:k=>{const p=PM[k],n=p.lv.flat().length;
      return `<h3 class="zh">${p.n} trades</h3><div class="zgrid">
      <section class="zc zwide"><h3>Every trade by level</h3><div class="ladder">${p.lv.map((L,li)=>`<div class="rung" style="--c:${LVC[li]};animation-delay:${li*120}ms"><div class="rl"><b>${p.k==='wandering'?'Any time':LV[li]}</b>${p.k==='wandering'?'':`<small>${LVXP[li]} XP</small>`}</div><ul class="trades big">${L.map((s,i)=>tradeRow(s,li*4+i)).join('')}</ul></div>`).join('')}</div>
      <p class="small">${p.k==='wandering'?'Its offers are random each visit.':'Two trades unlock per level, picked at random from the ones listed when there are more. Gold, emerald and diamond badges show the villager\'s level.'} A glinting item comes enchanted.</p></section>
      ${p.recipe?`<section class="zc"><h3>${p.wsName}</h3><div class="row3"><img class="wsbig" src="${U(p.ws)}" alt=""><p>An unemployed villager who claims this block becomes a ${p.n.toLowerCase()}.</p></div>${grid3(p.recipe,p.ws,1)}</section>`:''}
      <section class="zc"><h3>Why trade with them</h3><p>${p.tip}</p><p class="small">${n} possible trades. Trades restock up to twice a day while the villager works at its job block. Curing a zombie villager or being Hero of the Village lowers prices.</p></section></div>`}});
  wire($('#trading'),'.prof',Z);
}

/* =================== SMITHING TEMPLATES =================== */
const TPL=k=>k==='netherite_upgrade'?'netherite_upgrade_smithing_template':k+'_armor_trim_smithing_template';
const SG=[['cobbled_deepslate',['ward','silence'],'#5d5d60'],['netherrack',['netherite_upgrade','rib'],'#8e5150'],['sandstone',['dune'],'#d9cf9c'],['end_stone',['eye'],'#dcd8a0'],['blackstone',['snout'],'#3c3539'],['purpur_block',['spire'],'#b58db8'],['prismarine',['tide'],'#86b9b1'],['mossy_cobblestone',['wild'],'#8ea27a'],['cobblestone',['coast','sentry','vex'],'#6f7076'],['terracotta',['wayfinder','raiser','shaper','host'],'#b5735d'],['breeze_rod',['flow'],'#9fb4e0'],['copper_block',['bolt'],'#c8845a']];
const TWHERE={ward:'Ancient City chests',silence:'Ancient City chests (the rarest template)',netherite_upgrade:'Bastion Remnant chests (always one in the treasure room)',rib:'Nether Fortress chests',dune:'Desert Pyramid chests',eye:'Stronghold chests',snout:'Bastion Remnant chests',spire:'End City chests',tide:'Dropped by Elder Guardians',wild:'Jungle Temple chests',coast:'Shipwreck chests',sentry:'Pillager Outpost chests',vex:'Woodland Mansion chests',wayfinder:'Trail Ruins (brush suspicious gravel)',raiser:'Trail Ruins (brush suspicious gravel)',shaper:'Trail Ruins (brush suspicious gravel)',host:'Trail Ruins (brush suspicious gravel)',flow:'Ominous Vaults in Trial Chambers',bolt:'Vaults in Trial Chambers'};
function trimFigure(pat){const c=cv(16,32),x=c.getContext('2d'),K=(()=>{const q=cv(8,1),y=q.getContext('2d');y.drawImage(IMG.pal_trim_palette,0,0);return y.getImageData(0,0,8,1).data})(),Pd=(()=>{const q=cv(8,1),y=q.getContext('2d');y.drawImage(IMG.pal_diamond,0,0);return y.getImageData(0,0,8,1).data})();
  const rec=img=>{const q=cv(64,32),y=q.getContext('2d');y.drawImage(img,0,0);const d=y.getImageData(0,0,64,32),D=d.data;for(let i=0;i<D.length;i+=4){if(!D[i+3])continue;for(let j=0;j<8;j++)if(D[i]===K[j*4]&&D[i+1]===K[j*4+1]&&D[i+2]===K[j*4+2]){D[i]=Pd[j*4];D[i+1]=Pd[j*4+1];D[i+2]=Pd[j*4+2];break}}y.putImageData(d,0,0);return q};
  const blit=(src,parts)=>{for(const[sx,sy,w,h,dx,dy,f]of parts){if(f){x.save();x.translate(dx+w,dy);x.scale(-1,1);x.drawImage(src,sx,sy,w,h,0,0,w,h);x.restore()}else x.drawImage(src,sx,sy,w,h,dx,dy,w,h)}};
  const SK=[[8,8,8,8,4,0],[40,8,8,8,4,0],[20,20,8,12,4,8],[44,20,4,12,0,8],[36,52,4,12,12,8],[4,20,4,12,4,20],[20,52,4,12,8,20]],L1=[[8,8,8,8,4,0],[20,20,8,12,4,8],[44,20,4,12,0,8],[44,20,4,12,12,8,1],[4,20,4,12,4,20],[4,20,4,12,8,20,1]],L2=[[20,20,8,12,4,8],[4,20,4,12,4,20],[4,20,4,12,8,20,1]];
  blit(IMG.steve,SK);blit(IMG.arm2,L2);if(IMG['trim_'+pat+'_leggings'])blit(rec(IMG['trim_'+pat+'_leggings']),L2);blit(IMG.arm1,L1);if(IMG['trim_'+pat])blit(rec(IMG['trim_'+pat]),L1);return c.toDataURL()}
if($('#smithing')){
  $('#sgrid').innerHTML=grid3([['diamond','__tpl','diamond'],['diamond','__blk','diamond'],['diamond','diamond','diamond']].map(r=>r.map(c=>c&&c.startsWith('__')?null:c)),'diamond',1,true).replace(/<i class="arr">.*$/s,'</div>');
  const gs=$$('#sgrid .g3 .sl');gs[1].innerHTML=`<img class="ghost" src="${U('netherite_upgrade_smithing_template')}" alt="template">`;gs[4].innerHTML=`<img class="ghost" src="${U('cobblestone')}" alt="block">`;
  const rec=document.createElement('div');rec.className='tg recipe fade';rec.innerHTML='<p>Template + block + 7 diamonds</p>'+$('#sgrid').innerHTML;$('#sgrid').remove();
  const SPAN={cobbled_deepslate:2,netherrack:2,cobblestone:3,terracotta:3,breeze_rod:3,copper_block:3};
  $('#sgroups').innerHTML=SG.map(([blk,ts,col],gi)=>`<div class="tg${gi>=10?' newer':''}" style="--bg:${col};grid-column:span ${SPAN[blk]||1}"><div class="tts">${ts.map((t,i)=>`<span class="tt" data-k="${t}" tabindex="0" role="button" aria-label="Zoom in on the ${nice(t)} template" style="animation-delay:${-(gi*0.4+i*0.7)}s"><img src="${U(TPL(t))}" alt="${nice(t)}"></span>`).join('')}</div><div class="tb fade"><img src="${U(blk)}" alt=""><span>${nice(blk).toLowerCase()}</span></div>${gi>=10?'<em class="fade">1.21</em>':''}</div>`).join('');
  $('#sgroups').prepend(rec);
  const blockOf=t=>SG.find(g=>g[1].includes(t))[0];
  const Z=Zoomer({poster:$('#smithing'),theme:'t-smith',order:SG.flatMap(g=>g[1]),key:c=>c.dataset.k,target:c=>c.querySelector('img'),cellFor:k=>$(`#smithing .tt[data-k="${k}"]`),
    left:k=>`${floaters('✦✧⋆',12)}${bigImg(U(TPL(k)))}<h2 id="ztitle">${nice(k)} ${k==='netherite_upgrade'?'':'Armor Trim'}</h2><div class="zmeta">Smithing Template · duplicate with <b>${nice(blockOf(k))}</b></div>`,
    right:k=>{const b=blockOf(k),up=k==='netherite_upgrade';
      return `<h3 class="zh">Template details</h3><div class="zgrid">
      <section class="zc zwide"><h3>Duplicate it</h3><p>7 Diamonds + the template + ${nice(b)} make 2 templates, so you never lose the original.</p>${grid3([['diamond',TPL(k),'diamond'],['diamond',b,'diamond'],['diamond','diamond','diamond']],TPL(k),2)}<button class="replay" data-replay="1">▶ Craft again</button></section>
      <section class="zc"><h3>Where to find it</h3><p>${TWHERE[k]}.</p><p class="small">Templates are used up when you apply them, so copy one before your first use.</p></section>
      <section class="zc"><h3>${up?'What it does':'What it looks like'}</h3>${up?`<div class="row3">${slot('netherite_upgrade_smithing_template')}<b class="op">+</b>${slot('diamond_chestplate')}<b class="op">+</b>${slot('netherite_ingot')}<i class="arr">→</i>${slot('netherite_chestplate')}</div><p>Upgrades diamond gear to netherite in a Smithing Table, keeping its enchantments.</p>`:`<div class="row3"><img class="tfig" src="${trimFigure(k)}" alt=""><p>${nice(k)} trim in diamond on netherite armor. Try every material and armor type on the Armor Trims page.</p></div>`}</section></div>`},
    onButton:(b,k,)=>{if(b.dataset.replay)Z.refresh()}});
  wire($('#smithing'),'.tt',Z);
}

/* =================== FARM LAYOUTS =================== */
const FL=[
 {s:[44.0,25.8,19.0,25.0],f:(x,y)=>x<=1||x===4||x>=7},
 {s:[38.9,20.5,16.5,22.4],f:(x,y)=>(x+y)%2===0&&!(x%4===2&&y%4===2)},
 {s:[38.9,20.5,16.5,22.4],f:(x,y)=>(x+y)%2===1},
 {s:[47.1,24.4,18.1,29.0],f:(x,y)=>{const m=Math.max(Math.abs(x-4),Math.abs(y-4));return m===2||m===4||(m===3&&x===1&&y>4)}},
 {s:[22.0,15.1,13.1,8.94],f:(x,y)=>x%2===0&&y%2===0},
 {s:[41.8,22.9,16.8,25.0],f:(x,y)=>x%2===0},
 {s:[36.9,21.4,17.3,19.6],f:(x,y)=>x===4||y===4||((x===2||x===6)&&(y<=1||y>=7))||((y===2||y===6)&&(x<=1||x>=7))},
 {s:[38.9,22.0,17.3,21.7],f:(x,y)=>y%2===0?(x%3!==2):(x%3!==0)},
 {s:[42.5,24.5,18.3,24.2],f:(x,y)=>x===0||y===8||y===4||(x===8&&y>=4)||(x===4&&y<4)},
];
const FN=['Wide rows','Checkerboard','Offset checkerboard','Square rings','Scattered plots','Single rows','Crossroads','Brick pattern','Loop'];
const layout=i=>{const g=[];for(let y=0;y<9;y++){let r='';for(let x=0;x<9;x++)r+=(x===4&&y===4)?'W':FL[i].f(x,y)?'F':'.';g.push(r)}return g};
// Java crop growth: points from the 3x3 farmland below, halved when the same crop crowds both axes or a diagonal
function growth(g){const F=(x,y)=>(g[y]||'')[x]==='F',out=[];
  for(let y=0;y<9;y++)for(let x=0;x<9;x++){if(!F(x,y))continue;let f=1;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){let v=F(x+i,y+j)?3:0;if(i||j)v/=4;f+=v}
    const ns=F(x,y-1)||F(x,y+1),ew=F(x-1,y)||F(x+1,y),diag=F(x-1,y-1)||F(x+1,y-1)||F(x-1,y+1)||F(x+1,y+1);
    if(ns&&ew)f/=2;else if(diag)f/=2;
    out.push({x,y,p:1/(Math.floor(25/f)+1)})}return out}
function farmCanvas(g,crops=null){const c=cv(11*16,11*16),x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const grass=frame(tint(IMG.block_grass_block_top,'#79c05a')),water=frame(IMG.block_water_still,'#3f76e4');
  for(let y=0;y<11;y++)for(let xx=0;xx<11;xx++){const ch=(g[y-1]||'')[xx-1];x.drawImage(ch==='F'?IMG.block_farmland_moist:ch==='W'?water:grass,xx*16,y*16)}
  if(crops)crops.forEach(cr=>x.drawImage(IMG['block_wheat_stage'+cr.st],(cr.x+1)*16,(cr.y+1)*16));
  return c}
if($('#farms')){
  $('#fgrid').innerHTML=FL.map((L,i)=>`<div class="farm" data-k="${i}" tabindex="0" role="button" aria-label="Zoom in on farm layout ${i+1}"><img src="${farmCanvas(layout(i)).toDataURL()}" alt="Farm layout ${i+1}"><div class="fs fade">Maximum Yield: ${L.s[0]}<br>Growth Time: ${L.s[1]}<br>Effective Growth Time: ${L.s[2]}<br>Efficiency: ${L.s[3]}</div></div>`).join('');
  let sim=null;
  const runSim=(k,heat)=>{const g=layout(k),G=growth(g),can=$('#fcan');if(!can)return;const ctx=can.getContext('2d');can.width=can.height=176;
    sim&&cancelAnimationFrame(sim);const crops=G.map(c=>({...c,st:0}));let ticks=0;const t0=performance.now();
    const draw=()=>{ctx.drawImage(farmCanvas(g,crops),0,0);if(heat){crops.forEach(c=>{ctx.fillStyle=`hsla(${(c.p-1/13)/(1/3-1/13)*120},90%,50%,.55)`;ctx.fillRect((c.x+1)*16,(c.y+1)*16,16,16)})}};
    if(RM||heat){crops.forEach(c=>c.st=7);draw();$('#fday').textContent=heat?'Green = fastest growth, red = slowest':'Fully grown';return}
    const step=()=>{ticks++;crops.forEach(c=>{if(c.st<7&&Math.random()<c.p*0.35)c.st++});draw();const done=crops.filter(c=>c.st===7).length;
      $('#fday').textContent=`${done} of ${crops.length} crops fully grown`;if(done<crops.length&&ticks<400)sim=setTimeout(()=>requestAnimationFrame(step),45)};step()};
  const Z=Zoomer({poster:$('#farms'),theme:'t-farm',order:FL.map((_,i)=>String(i)),key:c=>c.dataset.k,target:c=>c.querySelector('img'),cellFor:k=>$(`#farms .farm[data-k="${k}"]`),
    left:k=>`${floaters('✿❀✦',12)}${bigImg(farmCanvas(layout(+k)).toDataURL())}<h2 id="ztitle">${FN[+k]}</h2><div class="zmeta">Layout ${+k+1} of 9 · water in the centre</div>`,
    right:k=>{const L=FL[+k],G=growth(layout(+k)),avg=G.reduce((a,c)=>a+c.p,0)/G.length,mins=7/(avg*20*3/4096)/60;
      return `<h3 class="zh">Farm details</h3><div class="zgrid">
      <section class="zc zwide"><h3>Watch it grow</h3><div class="tview"><canvas id="fcan" class="tcan" style="width:352px"></canvas></div><p class="small" id="fday"></p><div class="seg2"><button data-sim="grow" aria-pressed="true">▶ Grow wheat</button><button data-sim="heat">Show growth speed</button></div></section>
      <section class="zc"><h3>The chart's numbers</h3><div class="stats2"><div><b>${L.s[0]}</b><small>maximum yield</small></div><div><b>${L.s[1]}</b><small>growth time</small></div><div><b>${L.s[2]}</b><small>effective growth time</small></div><div><b>${L.s[3]}</b><small>efficiency</small></div></div><p class="small">Values as measured in the original study. Higher efficiency means more crops for the same waiting.</p></section>
      <section class="zc"><h3>Worked out from the game's rules</h3><div class="stats2"><div><b>${G.length}</b><small>crops planted</small></div><div><b>1 in ${Math.round(1/avg)}</b><small>average growth chance per random tick</small></div><div><b>≈${mins.toFixed(0)} min</b><small>average time to fully grow</small></div><div><b>1 in ${Math.round(1/Math.max(...G.map(c=>c.p)))}</b><small>fastest crop's chance</small></div></div><p class="small">A crop grows faster when more hydrated farmland surrounds it, but only half as fast if the same crop also fills its row and column, or a diagonal. That is why alternating rows beat one solid field.</p></section></div>`},
    after:k=>runSim(+k,false),
    onButton:(b,k)=>{if(b.dataset.sim){$$('[data-sim]').forEach(x=>x.setAttribute('aria-pressed',x===b));runSim(+k,b.dataset.sim==='heat')}}});
  wire($('#farms'),'.farm',Z);
}

/* =================== DYES =================== */
const DY=[
 ['white','White','#f2f2f2','#F9FFFE',[['bone','→','bone_meal*','→'],['lily_of_the_valley','→']]],
 ['light_gray','Light Gray','#b6b6b6','#9D9D97',[['azure_bluet','oxeye_daisy','white_tulip','→'],['black_dye','+','white_dye:2','→'],['gray_dye','+','white_dye','→']]],
 ['gray','Gray','#6c6c6c','#474F52',[['black_dye','+','white_dye','→']]],
 ['brown','Brown','#8d5c30','#835432',[['cocoa_beans*','→']]],
 ['black','Black','#060606','#1D1D21',[['ink_sac*','→'],['wither_rose','→']]],
 ['red','Red','#cc3b33','#B02E26',[['poppy','red_tulip','rose_bush_top','→'],['beetroot','→']]],
 ['orange','Orange','#e08a1f','#F9801D',[['red_dye','+','yellow_dye','→'],['orange_tulip','→']]],
 ['yellow','Yellow','#e7da22','#FED83D',[['dandelion','sunflower_front','→']]],
 ['lime','Lime','#7cc51b','#80C71F',[['green_dye','+','white_dye','→'],['sea_pickle','fire','→']]],
 ['green','Green','#506b1d','#5E7C16',[['cactus','fire','→']]],
 ['cyan','Cyan','#2e8fa9','#169C9C',[['blue_dye','+','green_dye','→'],['pitcher_plant','→']]],
 ['light_blue','Light Blue','#71a2e1','#3AB3DA',[['blue_orchid','→'],['blue_dye','+','white_dye','→']]],
 ['blue','Blue','#3259c9','#3C44AA',[['cornflower','→'],['lapis_lazuli*','→']]],
 ['purple','Purple','#7b30b9','#8932B8',[['blue_dye','+','red_dye','→']]],
 ['magenta','Magenta','#b14bb9','#C74EBD',[['allium','lilac_top','→'],['purple_dye','+','pink_dye','→'],['blue_dye','+','red_dye:2','+','white_dye','→'],['blue_dye','+','red_dye','+','pink_dye','→']]],
 ['pink','Pink','#e18db5','#F38BAA',[['pink_tulip','peony_top','→'],['red_dye','+','white_dye','→']]],
];
const OUTN={'black_dye+white_dye:2':3,'gray_dye+white_dye':2,'black_dye+white_dye':2,'red_dye+yellow_dye':2,'green_dye+white_dye':2,'blue_dye+green_dye':2,'blue_dye+white_dye':2,'blue_dye+red_dye':2,'purple_dye+pink_dye':2,'blue_dye+red_dye:2+white_dye':4,'blue_dye+red_dye+pink_dye':3,'red_dye+white_dye':2,'lilac_top':2,'rose_bush_top':2,'sunflower_front':2,'peony_top':2,'pitcher_plant':2};
const INOTE={bone:'Dropped by skeletons',bone_meal:'Craft from bones',lily_of_the_valley:'Forests and flower forests',azure_bluet:'Plains and flower forests',oxeye_daisy:'Plains and flower forests',white_tulip:'Plains and flower forests',cocoa_beans:'Cocoa pods on jungle trees',ink_sac:'Dropped by squid',wither_rose:'Grows where the Wither kills a mob',poppy:'Almost every grassy biome',red_tulip:'Plains and flower forests',rose_bush_top:'Forests (2 dye each)',beetroot:'Village farms',orange_tulip:'Plains and flower forests',dandelion:'Almost every grassy biome',sunflower_front:'Sunflower plains (2 dye each)',sea_pickle:'Warm oceans; smelt it',cactus:'Deserts and badlands; smelt it',pitcher_plant:'Grown from sniffer seeds',blue_orchid:'Swamps',cornflower:'Plains, meadows, flower forests',lapis_lazuli:'Mined underground',allium:'Flower forests and meadows',lilac_top:'Forests (2 dye each)',pink_tulip:'Plains and flower forests',peony_top:'Forests (2 dye each)'};
const ditem=t=>{const m=t.match(/^(.*?)(\*)?(?::(\d))?$/);return{n:m[1],star:!!m[2],c:m[3]||''}};
if($('#dyes')){
  $('#dyes').style.setProperty('--dirt',`url(${TEX.block_dirt})`);
  const half=[DY.slice(0,8),DY.slice(8)];
  $('#dcols').innerHTML=half.map(col=>`<div class="dcol">${col.map(([k,n,bg,,rows],di)=>`<div class="dye" data-k="${k}" tabindex="0" role="button" aria-label="Zoom in on ${n} dye" style="--bg:${bg};--h:${rows.length}"><div class="dpanel"><div class="drows fade">${rows.map((r,ri)=>`<div class="drow">${r.map(t=>t==='→'?'<i class="arr">→</i>':t==='+'?'<i class="op">+</i>':(()=>{const d=ditem(t);return `<span class="di"><img src="${U(d.n)}" alt="${nice(d.n)}" title="${nice(d.n)}">${d.star?'<em>×</em>':''}${d.c?`<b>${d.c}</b>`:''}</span>`})()).join('')}</div>`).join('')}</div><img class="dout" src="${U(k+'_dye')}" alt="${n} dye"></div><span class="dlab fade">${n}</span></div>`).join('')}</div>`).join('');
  const DM={};DY.forEach(d=>DM[d[0]]=d);
  const Z=Zoomer({poster:$('#dyes'),theme:'t-dye',order:DY.map(d=>d[0]),key:c=>c.dataset.k,target:c=>c.querySelector('.dout'),cellFor:k=>$(`#dyes .dye[data-k="${k}"]`),
    left:k=>{const d=DM[k];return `${floaters('●○◆',12)}${bigImg(U(k+'_dye'))}<h2 id="ztitle">${d[1]} Dye</h2><div class="zmeta">Colour <b>${d[3]}</b> <span class="swatch" style="background:${d[3]}"></span></div>`},
    right:k=>{const[,n,,hex,rows]=DM[k];
      const recipes=rows.map(r=>{const items=r.filter(t=>t!=='→'&&t!=='+'&&t!=='fire');const smelt=r.includes('fire');
        if(items.length>1&&r.includes('+')){const flat=[];items.forEach(t=>{const d=ditem(t);for(let i=0;i<(+d.c||1);i++)flat.push(d.n)});const key=items.map(t=>t.replace('*','')).join('+');
          const cells=[0,1,2].map(y=>[0,1,2].map(x=>flat[y*3+x]||null));return `<div class="rcp">${grid3(cells,k+'_dye',OUTN[key]||flat.length)}<small>Shapeless crafting: ${flat.map(nice).join(' + ')}</small></div>`}
        return items.map(t=>{const d=ditem(t);return smelt?`<div class="rcp"><div class="craft"><span class="sl">${`<img src="${U(d.n)}" alt="">`}</span><span class="sl"><img src="${U('fire')}" alt="smelt"></span><i class="arr">→</i><span class="sl out"><img src="${U(k+'_dye')}" alt=""></span></div><small>Smelt ${nice(d.n)} in a furnace${INOTE[d.n]?' · '+INOTE[d.n]:''}</small></div>`:
          `<div class="rcp">${grid3([[d.n,null,null],[null,null,null],[null,null,null]],k+'_dye',OUTN[d.n]||1)}<small>${nice(d.n)}${INOTE[d.n]?' · '+INOTE[d.n]:''}${d.star?' · usable directly as dye in Bedrock':''}</small></div>`}).join('')}).join('');
      const blocks=['wool','concrete','terracotta','stained_glass'].map((b,i)=>`<figure style="animation-delay:${i*90}ms"><img src="${U(k+'_'+b)}" alt=""><figcaption>${nice(b)}</figcaption></figure>`).join('');
      const leather=tint(IMG.item_leather_chestplate,hex).toDataURL();
      return `<h3 class="zh">${n} dye details</h3><div class="zgrid">
      <section class="zc zwide"><h3>Every way to make it</h3><div class="rcps">${recipes}</div><button class="replay" data-replay="1">▶ Craft again</button></section>
      <section class="zc"><h3>What it colours</h3><div class="blocks2">${blocks}<figure style="animation-delay:360ms"><img src="${leather}" alt=""><figcaption>Leather armor</figcaption></figure></div></section>
      <section class="zc"><h3>Other uses</h3><p>Dye sheep to get ${n.toLowerCase()} wool forever, colour beds, banners, candles, shulker boxes and fireworks, and make concrete powder with sand and gravel.</p></section></div>`},
    onButton:(b,k)=>{if(b.dataset.replay)Z.refresh()}});
  wire($('#dyes'),'.dye',Z);
}

/* =================== home previews =================== */
if($('#home')){const put=(id,h)=>{const e=$(id);if(e)e.innerHTML=h};
  put('#pv-trading',['librarian','farmer','armorer'].map(p=>`<img class="hv" src="${villager(p)}" alt="">`).join('')+`<span class="hi"><img src="${U('emerald')}" alt=""></span>`);
  put('#pv-smithing',['silence','netherite_upgrade','eye','wayfinder'].map(t=>`<span class="hi"><img src="${U(TPL(t))}" alt=""></span>`).join(''));
  put('#pv-farms',[0,3,5].map(i=>`<img class="hf2" src="${farmCanvas(layout(i)).toDataURL()}" alt="">`).join(''));
  put('#pv-dyes',['red','yellow','lime','light_blue','magenta'].map(d=>`<span class="hi"><img src="${U(d+'_dye')}" alt=""></span>`).join(''));
}
}
if(window.MC)start();else document.addEventListener('mcready',start,{once:true});
})();
