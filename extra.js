/* Storage room layout, inventory management, leather dye mixing. Uses the shared zoom engine (window.MC). */
(function(){
function start(){
const{Zoomer,floaters,cv,IMG,RM,$}=window.MC;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const nice=n=>n.replace(/_(top|side|front|still|0|00|16|standby|base|block)$/,'').replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const tint=(img,col)=>{const c=cv(img.width,img.height),x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(img,0,0);x.globalCompositeOperation='source-over';return c};
const ALIAS={clock:'item_clock_00',compass:'item_compass_16',crossbow:'item_crossbow_standby',furnace:'block_furnace_front',chiseled:'block_chiseled_stone_bricks',smooth_stone:'block_smooth_stone_slab_side',cactus:'block_cactus_side',quartz_block:'block_quartz_block_side',magma:'block_magma',stone_bricks:'block_stone_bricks'};
const cache={};
function U(n){if(n in cache)return cache[n];let u;
  if(n==='grass')u=(()=>{const c=cv(16,16);c.getContext('2d').drawImage(tint(IMG.block_grass_block_top,'#79c05a'),0,0);return c.toDataURL()})();
  else{const k=[ALIAS[n],'item_'+n,'block_'+n,n].find(q=>q&&TEX[q]);u=k?TEX[k]:null;const im=k&&IMG[k];
    if(im&&im.height>im.width){const c=cv(16,16);c.getContext('2d').drawImage(im,0,0,16,16,0,0,16,16);u=c.toDataURL()}}
  return cache[n]=u}
const have=list=>list.filter(n=>U(n));
const slot=(n,i=0)=>`<span class="sl" style="animation-delay:${i*35}ms" title="${n?nice(n):''}">${n?`<img src="${U(n)}" alt="${nice(n)}">`:''}</span>`;
function wire(poster,cellSel,Z){poster.addEventListener('click',e=>{const c=e.target.closest(cellSel);if(c&&poster.contains(c))Z.open(c)});
  poster.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest(cellSel);if(!c)return;e.preventDefault();Z.open(c)})}
const bigSvg=(inner,vb,ar)=>`<div class="zbig shape" id="zbig" style="--ar:${ar}"><svg viewBox="${vb}" style="width:100%;height:100%;display:block">${inner}</svg></div>`;

/* =================== STORAGE ROOM =================== */
// x, y, w, h in chest-row units; rot = label rotation
const BOXES=[
 ['minerals','Minerals',1,0,2,1,0],['redstone','Redstone',3,0,2,1,0],['food','Food',5,0,2,1,0],
 ['tools','Tools',0,1,1,2,-90],['building','Building',0,3,1,2,-90],['wood','Wood',0,5,1,2,-90],['stone','Stone',0,7,1,2,-90],
 ['travel','Travel',7,1,1,2,90],['plants','Plants',7,3,1,2,90],['drops','Drops',7,5,1,2,90],['brewing','Brewing',7,7,1,2,90],
 ['natural','Natural',1,9,2,1,0],['loot','Loot',5,9,2,1,0],
 ['end','End',3,3,2,1,0],['nether','Nether',3,4,1,2,90],['ocean','Ocean',4,4,1,2,-90],['misc','Misc',3,6,2,1,0]];
const SC={
minerals:['coal','iron_ingot','gold_ingot','copper_ingot','diamond','emerald','lapis_lazuli','quartz','netherite_ingot','amethyst_shard','raw_iron','raw_gold','raw_copper','netherite_scrap','flint'],
redstone:['redstone','repeater','comparator','redstone_torch','lever','observer_front','dispenser_front','hopper','piston_side','daylight_detector_top','target_side','note_block','tripwire_hook','slime_ball','rail'],
food:['bread','cooked_beef','cooked_porkchop','golden_carrot','apple','baked_potato','cooked_chicken','cooked_cod','cooked_salmon','cookie','pumpkin_pie','cake','sweet_berries','carrot','potato','golden_apple'],
travel:['ender_pearl','elytra','firework_rocket','saddle','oak_boat','minecart','rail','compass','map','lead','iron_horse_armor','diamond_horse_armor','spyglass'],
plants:['oak_sapling','wheat_seeds','poppy','dandelion','blue_orchid','cornflower','bamboo','sugar_cane','cactus','kelp','vine','melon_seeds','pumpkin_seeds','beetroot_seeds','sweet_berries'],
drops:['rotten_flesh','bone','string','spider_eye','gunpowder','ender_pearl','slime_ball','blaze_rod','ghast_tear','phantom_membrane','feather','leather','ink_sac','arrow','rabbit_hide'],
brewing:['nether_wart','blaze_powder','glass_bottle','glistering_melon_slice','golden_carrot','magma_cream','sugar','rabbit_foot','spider_eye','fermented_spider_eye','ghast_tear','glowstone_dust','redstone','gunpowder','dragon_breath','phantom_membrane','pufferfish','turtle_scute','brewing_stand'],
loot:['enchanted_book','golden_apple','name_tag','saddle','music_disc_cat','diamond_horse_armor','totem_of_undying','heart_of_the_sea','nautilus_shell','netherite_upgrade_smithing_template','silence_armor_trim_smithing_template','experience_bottle','trident'],
natural:['dirt','grass','sand','red_sand','gravel','clay','snow','ice','moss_block','mud','podzol_top'],
stone:['stone','cobblestone','granite','diorite','andesite','deepslate','tuff','calcite','stone_bricks','smooth_stone','cobbled_deepslate','polished_andesite'],
wood:['oak_log','spruce_log','birch_log','jungle_log','acacia_log','dark_oak_log','mangrove_log','cherry_log','oak_planks','spruce_planks','birch_planks','dark_oak_planks','stick'],
building:['bricks','glass','terracotta','white_concrete','white_wool','quartz_block','sandstone','lantern','mud_bricks','deepslate_tiles','polished_blackstone_bricks','white_glazed_terracotta','chiseled'],
tools:['diamond_pickaxe','diamond_axe','diamond_shovel','diamond_hoe','iron_pickaxe','shears','fishing_rod','flint_and_steel','bucket','water_bucket','brush','spyglass','compass','clock'],
end:['end_stone','purpur_block','chorus_fruit','popped_chorus_fruit','shulker_shell','dragon_breath','elytra','end_rod','ender_eye','ender_pearl','end_crystal'],
nether:['netherrack','soul_sand','basalt_side','blackstone','nether_bricks','crimson_stem','warped_stem','quartz','glowstone','magma','nether_wart','shroomlight','ancient_debris_side','nether_brick','blaze_rod'],
ocean:['prismarine','prismarine_shard','prismarine_crystals','sea_lantern','kelp','sea_pickle','tube_coral_block','brain_coral_block','heart_of_the_sea','nautilus_shell','sponge','tropical_fish','cod','salmon','turtle_scute','trident'],
misc:['book','paper','clock','name_tag','item_frame','painting','armor_stand','bucket','map','writable_book','bell','lantern','string']};
const SDESC={minerals:'Ores, ingots and gems. Keep it next to the furnaces and the beacon.',redstone:'Dust, repeaters, comparators, pistons and every other contraption part.',food:'Cooked food ready to grab before an adventure.',travel:'Everything for getting around: pearls, elytra, rockets, boats, rails and maps.',plants:'Saplings, seeds, flowers and anything you can replant.',drops:'Mob drops from your farms: bones, string, gunpowder and more.',brewing:'Every potion ingredient, next to the brewing stands.',loot:'Rare finds from chests and bosses. The trophy shelf.',natural:'Dirt, sand, gravel, snow and other terrain blocks.',stone:'Stone and its variants, the most common building blocks.',wood:'Logs and planks of every wood type.',building:'Decorative blocks: bricks, glass, terracotta, concrete and wool.',tools:'Spare tools and gear, ready to swap in when yours break.',end:'Blocks and items from the End.',nether:'Blocks and items from the Nether.',ocean:'Prismarine, coral, sea lanterns and other ocean finds.',misc:'Everything that doesn\'t fit anywhere else.'};
function boxSvg(b,anim){const[k,n,x,y,w,h,rot]=b,cx=x+w/2,cy=y+h/2;
  return `<g class="sbox" data-k="${k}" tabindex="0" role="button" aria-label="Zoom in on the ${n} chests"${anim?` style="animation-delay:${BOXES.indexOf(b)*55}ms"`:''}><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fbe8cf" stroke="#111" stroke-width=".035"/><text x="${cx}" y="${cy}" transform="rotate(${rot} ${cx} ${cy})" text-anchor="middle" dominant-baseline="central" font-size=".27" font-family="Pixelify Sans" fill="#111">${n}</text></g>`}
if($('#storage')){
  $('#storage').innerHTML=`<svg viewBox="-.3 -.3 8.6 10.6" class="ssvg" role="img" aria-label="Storage room floor plan"><rect x="-.3" y="-.3" width="8.6" height="10.6" fill="#fff"/>${BOXES.map(b=>boxSvg(b,true)).join('')}</svg>`;
  const BM={};BOXES.forEach(b=>BM[b[0]]=b);
  const Z=Zoomer({poster:$('#storage'),theme:'t-paper',order:BOXES.map(b=>b[0]),key:c=>c.dataset.k,target:c=>c.querySelector('rect'),cellFor:k=>$(`#storage .sbox[data-k="${k}"]`),
    left:k=>{const b=BM[k];return `${floaters('▪▫■',10)}${bigSvg(boxSvg(b,false),`${b[2]} ${b[3]} ${b[4]} ${b[5]}`,b[4]/b[5])}<h2 id="ztitle">${b[1]}</h2><div class="zmeta">${b[4]>b[5]?'A double chest wall':'A tall chest column'} · ${have(SC[k]).length} item types</div>`},
    right:k=>{const items=have(SC[k]),grid=[...items,...Array(Math.max(0,27-items.length)).fill(null)].slice(0,27);
      return `<h3 class="zh">What goes in the ${BM[k][1].toLowerCase()} chests</h3><div class="zgrid">
      <section class="zc zwide"><h3>Inside the chest</h3><div class="chestui">${grid.map((n,i)=>slot(n,i)).join('')}</div><p>${SDESC[k]}</p></section>
      <section class="zc"><h3>Items</h3><p class="ilist">${items.map(nice).join(' · ')}</p></section>
      <section class="zc"><h3>Tips</h3><p>Put an item frame with the category's best-known item on each chest so you can find things at a glance. Hoppers under an input chest can sort items into these rooms automatically.</p></section></div>`}});
  wire($('#storage'),'.sbox',Z);
}

/* =================== INVENTORY MANAGEMENT =================== */
const SX=c=>7+18*c,SY=r=>r<3?83+18*r:141;
const REG=[
 ['useful','useful blocks','#5fd0e6',[[0,0],[3,0],[3,1],[0,1]],[30,92,0,9],['crafting_table_front','furnace','barrel_side'],'Blocks you need at a moment\'s notice: a crafting table, a furnace and a chest or barrel.'],
 ['extra','extra swords, axes and pickaxes','#31c431',[[0,1],[3,1],[3,3],[0,3]],[34,119,0,8.5],['iron_sword','stone_pickaxe','iron_axe','diamond_pickaxe','iron_pickaxe','stone_axe'],'Backups for when your main tools break deep in a cave.'],
 ['other','other tools','#31c431',[[3,0],[4,0],[4,3],[3,3]],[70,110,90,8],['shears','fishing_rod','flint_and_steel'],'Tools you use now and then: shears, a fishing rod, flint and steel.'],
 ['blocks','blocks','#d42a37',[[4,0],[7,0],[7,3],[4,3]],[106,110,45,17],['cobblestone','oak_planks','dirt','stone_bricks','glass','sand','gravel','cobbled_deepslate','andesite'],'Stacks of building blocks. Refill your hotbar from here with shift-click.'],
 ['util','utilities and others','#2a2aa8',[[7,0],[9,0],[9,2],[8,2],[8,3],[7,3]],[151,103,-55,7.5],['bucket','water_bucket','ender_pearl','compass','map'],'Buckets, pearls, compasses, maps and anything else that\'s handy.'],
 ['foods','foods','#f0c419',[[8,2],[9,2],[9,4.22],[8,4.22]],[160,140,90,9],['cooked_beef','golden_carrot'],'Food sits above your last hotbar slot, so a spare stack drops straight into slot 9.'],
 ['hottools','sword, pick, axe, shovel','#31c431',[[0,3.22],[4,3.22],[4,4.22],[0,4.22]],[43,150,0,8],['diamond_sword','diamond_pickaxe','diamond_axe','diamond_shovel'],'Your main tools on keys 1 to 4, so muscle memory does the work.'],
 ['hotutil','utilities','#2a2aa8',[[4,3.22],[5,3.22],[5,4.22],[4,4.22]],[88,150,70,6],['water_bucket'],'A water bucket on key 5 for MLG jumps and putting out fires.'],
 ['hotblocks','blocks','#d42a37',[[5,3.22],[7,3.22],[7,4.22],[5,4.22]],[115,150,0,11],['cobblestone','oak_planks'],'Two stacks of blocks for bridging and towering.'],
 ['torches','torches','#e8862a',[[7,3.22],[8,3.22],[8,4.22],[7,4.22]],[142,150,60,6],['torch'],'Torches on key 8, always one press away in a dark cave.']];
// small, straight labels centred on each area
const LBL={useful:{x:34,y:92,fs:4.6,l:['useful blocks']},extra:{x:34,y:119,fs:4.2,l:['extra swords,','axes and pickaxes']},other:{x:70,y:110,fs:3.6,l:['other','tools']},
 blocks:{x:106,y:110,fs:6,l:['blocks']},util:{x:151,y:101,fs:3.6,l:['utilities','and others']},foods:{x:160,y:128,fs:3.6,l:['foods']},
 hottools:{x:43,y:150,fs:4,l:['sword, pick,','axe, shovel']},hotutil:{x:88,y:150,fs:3.2,l:['utili-','ties']},hotblocks:{x:115,y:150,fs:4.6,l:['blocks']},torches:{x:142,y:150,fs:3.2,l:['torches']}};
const pts=p=>p.map(([c,r])=>`${7+18*c},${83+18*r}`).join(' ');
const bbox=p=>{const xs=p.map(q=>7+18*q[0]),ys=p.map(q=>83+18*q[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]};
function slotSvg(x,y){return `<rect x="${x}" y="${y}" width="18" height="18" fill="#8b8b8b"/><path d="M${x} ${y+18}V${y}H${x+18}" stroke="#373737" fill="none"/><path d="M${x+18} ${y}V${y+18}H${x}" stroke="#fff" fill="none"/>`}
function steveFront(){const c=cv(16,32),x=c.getContext('2d');const S=[[8,8,8,8,4,0],[40,8,8,8,4,0],[20,20,8,12,4,8],[44,20,4,12,0,8],[36,52,4,12,12,8],[4,20,4,12,4,20],[20,52,4,12,8,20]];for(const[a,b,w,h,dx,dy]of S)x.drawImage(IMG.steve,a,b,w,h,dx,dy,w,h);return c.toDataURL()}
function invSvg(fill){
  let s=`<rect x="0" y="0" width="176" height="166" rx="4" fill="#c6c6c6" stroke="#000" stroke-width="1"/><path d="M2 164V2h172" stroke="#fff" stroke-width="2" fill="none"/><path d="M174 2v162H2" stroke="#555" stroke-width="2" fill="none"/>`;
  ['helmet','chestplate','leggings','boots'].forEach((p,i)=>{s+=slotSvg(7,7+18*i)+(U('gui_'+p)?`<image href="${U('gui_'+p)}" x="8" y="${8+18*i}" width="16" height="16" style="image-rendering:pixelated"/>`:'')});
  s+=`<rect x="25" y="7" width="51" height="72" fill="#000"/><image href="${steveFront()}" x="38" y="13" width="26" height="52" style="image-rendering:pixelated" class="pl"/>`;
  s+=slotSvg(76,61)+(U('gui_shield')?`<image href="${U('gui_shield')}" x="77" y="62" width="16" height="16" style="image-rendering:pixelated"/>`:'');
  s+=`<text x="97" y="14" font-family="Pixelify Sans" font-size="8" fill="#404040">Crafting</text>`;
  [[97,17],[115,17],[97,35],[115,35]].forEach(([x,y])=>s+=slotSvg(x,y));
  s+=`<path d="M136 31h9v-3l5 5-5 5v-3h-9z" fill="#8b8b8b"/>`+slotSvg(153,26);
  if(U('gui_button'))s+=`<image href="${U('gui_button')}" x="104" y="61" width="20" height="18" style="image-rendering:pixelated"/>`;
  s+=`<text x="100" y="56" font-family="Pixelify Sans" font-size="5" fill="#9a9a9a">@yominecrafts</text>`;
  for(let r=0;r<4;r++)for(let c=0;c<9;c++)s+=slotSvg(SX(c),SY(r));
  if(fill){REG.forEach(R=>{const cells=[];const[x0,y0,w,h]=bbox(R[3]);for(let r=0;r<4;r++)for(let c=0;c<9;c++){const cx=SX(c)+9,cy=SY(r)+9;if(cx>x0&&cx<x0+w&&cy>y0&&cy<y0+h&&inPoly(cx,cy,R[3]))cells.push([c,r])}
    cells.forEach(([c,r],i)=>{const n=R[5][i%R[5].length];if(U(n))s+=`<image class="itm" href="${U(n)}" x="${SX(c)+1}" y="${SY(r)+1}" width="16" height="16" style="image-rendering:pixelated;animation-delay:${(c+r*9)*30}ms"/>`})})}
  REG.forEach((R,i)=>{const[k,label,col,poly,[lx,ly,rot,fs]]=R;
    s+=`<g class="ireg" data-k="${k}" tabindex="0" role="button" aria-label="Zoom in on: ${label}"><polygon points="${pts(poly)}" fill="${col}" fill-opacity="0" style="animation-delay:${i*90}ms"/>${(()=>{const T=LBL[k],lh=T.fs*1.12;return `<text x="${T.x}" y="${T.y}" text-anchor="middle" dominant-baseline="central" font-size="${T.fs}" class="ilab" fill="${col}">${T.l.map((t,j)=>`<tspan x="${T.x}" dy="${j?lh:-(T.l.length-1)*lh/2}">${t}</tspan>`).join('')}</text>`})()}</g>`});
  return s}
function inPoly(x,y,p){const P=p.map(([c,r])=>[7+18*c,83+18*r]);let ins=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins}return ins}
if($('#inventory')){
  let filled=false;const draw=()=>{$('#invsvg').innerHTML=invSvg(filled)};
  $('#inventory').innerHTML=`<h1 class="ihead fade">Minecraft Inventory<br>Management</h1><svg id="invsvg" viewBox="-2 -2 180 170" role="img" aria-label="Inventory layout"></svg><ul class="ilegend fade">${REG.map(R=>`<li><button type="button" data-leg="${R[0]}"><i style="background:${R[2]}"></i>${R[1]}</button></li>`).join('')}</ul>`;draw();
  $('#invfill').addEventListener('click',e=>{filled=!filled;e.currentTarget.setAttribute('aria-pressed',filled);e.currentTarget.textContent=filled?'Show the empty layout':'Fill with example items';draw()});
  const RM_={};REG.forEach(r=>RM_[r[0]]=r);
  const Z=Zoomer({poster:$('#inventory'),theme:'t-gui',order:REG.map(r=>r[0]),key:c=>c.dataset.k,target:c=>c.querySelector('polygon'),cellFor:k=>$(`#inventory .ireg[data-k="${k}"]`),
    left:k=>{const[x,y,w,h]=bbox(RM_[k][3]);return `${floaters('▪▫',8)}${bigSvg(invSvg(true),`${x-1} ${y-1} ${w+2} ${h+2}`,(w+2)/(h+2))}<h2 id="ztitle">${RM_[k][1].replace(/^\w/,c=>c.toUpperCase())}</h2><div class="zmeta">${RM_[k][0].startsWith('hot')||k==='torches'?'Hotbar':'Main inventory'}</div>`},
    right:k=>{const R=RM_[k];return `<h3 class="zh">Why it goes here</h3><div class="zgrid">
      <section class="zc zwide"><h3>${R[1].replace(/^\w/,c=>c.toUpperCase())}</h3><p>${R[6]}</p><div class="row3">${R[5].filter(U).map((n,i)=>slot(n,i)).join('')}</div></section>
      <section class="zc"><h3>Handy controls</h3><p>Number keys 1–9 swap the item under your cursor into that hotbar slot. Shift-click moves a whole stack. Double-click collects matching items. F swaps an item to your offhand.</p></section>
      <section class="zc"><h3>Keep it consistent</h3><p>Using the same layout every time means your hands find items without looking, which matters most in a fight or a fall.</p></section></div>`}});
  wire($('#inventory'),'.ireg',Z);
  $('#inventory').addEventListener('click',ev=>{const b=ev.target.closest('[data-leg]');if(b)Z.open($(`#inventory .ireg[data-k="${b.dataset.leg}"]`))});
}

/* =================== LEATHER DYE MIXING =================== */
const DC={white:0xF9FFFE,orange:0xF9801D,magenta:0xC74EBD,light_blue:0x3AB3DA,yellow:0xFED83D,lime:0x80C71F,pink:0xF38BAA,gray:0x474F52,light_gray:0x9D9D97,cyan:0x169C9C,purple:0x8932B8,blue:0x3C44AA,brown:0x835432,green:0x5E7C16,red:0xB02E26,black:0x1D1D21};
const rgb=h=>[h>>16&255,h>>8&255,h&255];
const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
// Java leather armor dyeing: average the colours, then rescale by the average brightest channel
function mix(dyes,base=null){let t=[0,0,0],mx=0,n=0;const add=c=>{t=t.map((v,i)=>v+c[i]);mx+=Math.max(...c);n++};if(base)add(base);dyes.forEach(d=>add(rgb(DC[d])));
  const avg=t.map(v=>Math.floor(v/n)),am=Math.floor(mx/n),m=Math.max(...avg),g=am/m;return{col:avg.map(v=>Math.floor(v*g)),avg,am,m}}
const chestCache={};
function chest(col){const k=hex(col);if(chestCache[k])return chestCache[k];const c=tint(IMG.item_leather_chestplate,k);if(IMG.item_leather_chestplate_overlay)c.getContext('2d').drawImage(IMG.item_leather_chestplate_overlay,0,0);return chestCache[k]=c.toDataURL()}
const UNDYED=rgb(0xA06540);
const ORD={A:['red','orange','yellow','lime','green','light_blue','cyan','blue','purple','magenta','pink','brown','white','light_gray','gray','black'],B:['red','orange','yellow','lime','green','light_blue','cyan','blue','purple','magenta','pink','white','light_gray','gray','black','brown']};
const ICO={A:d=>U(d+'_dye'),B:d=>({blue:U('lapis_lazuli'),white:U('bone_meal'),black:U('ink_sac'),brown:U('cocoa_beans')})[d]||U(d+'_dye')};
function armorFig(col){const c=cv(16,32),x=c.getContext('2d'),k=hex(col),blit=(src,parts)=>{for(const[sx,sy,w,h,dx,dy,f]of parts){if(f){x.save();x.translate(dx+w,dy);x.scale(-1,1);x.drawImage(src,sx,sy,w,h,0,0,w,h);x.restore()}else x.drawImage(src,sx,sy,w,h,dx,dy,w,h)}};
  const SK=[[8,8,8,8,4,0],[40,8,8,8,4,0],[20,20,8,12,4,8],[44,20,4,12,0,8],[36,52,4,12,12,8],[4,20,4,12,4,20],[20,52,4,12,8,20]],L1=[[8,8,8,8,4,0],[20,20,8,12,4,8],[44,20,4,12,0,8],[44,20,4,12,12,8,1],[4,20,4,12,4,20],[4,20,4,12,8,20,1]],L2=[[20,20,8,12,4,8],[4,20,4,12,4,20],[4,20,4,12,8,20,1]];
  blit(IMG.steve,SK);blit(tint(IMG.eq2_leather,k),L2);if(IMG.eq2_leather_overlay)blit(IMG.eq2_leather_overlay,L2);blit(tint(IMG.eq1_leather,k),L1);if(IMG.eq1_leather_overlay)blit(IMG.eq1_leather_overlay,L1);return c.toDataURL()}
if($('#leather')){
  let lay='A';
  const build=()=>{const o=ORD[lay],ic=ICO[lay];let h=`<div class="lgrid ${lay==='B'?'dark':''}"><span class="lc hd"><img src="${chest(UNDYED)}" alt="Undyed leather tunic"></span>`;
    o.forEach(d=>h+=`<span class="lc hd"><img src="${ic(d)}" alt="${nice(d)} dye" title="${nice(d)} dye"></span>`);
    o.forEach((r,ri)=>{h+=`<span class="lc hd"><img src="${ic(r)}" alt="${nice(r)} dye" title="${nice(r)} dye"></span>`;o.forEach((c,ci)=>{const m=mix([r,c]).col;h+=`<span class="lc${ri===ci&&lay==='B'?' diag':''}" data-k="${r}-${c}" tabindex="0" role="button" aria-label="${nice(r)} and ${nice(c)} dye: ${hex(m)}" style="animation-delay:${(ri+ci)*22}ms"><img src="${chest(m)}" alt=""></span>`})});
    $('#leather').innerHTML=h+'</div>'};
  build();
  $('#lsel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.l===lay)return;lay=b.dataset.l;$$('#lsel button').forEach(x=>x.setAttribute('aria-pressed',x===b));build()});
  let extra=[];
  const mixer=k=>{const[a,b]=k.split('-'),all=[a,b,...extra],r=mix(all);
    return `<div class="mixout"><img src="${chest(r.col)}" alt=""><div><b>${hex(r.col)}</b><span class="swatch" style="background:${hex(r.col)}"></span><p class="small">${all.length} dyes: ${all.map(nice).join(' + ')}</p></div></div>
    <div class="dpick">${Object.keys(DC).map(d=>`<button data-add="${d}" title="Add ${nice(d)}"><img src="${U(d+'_dye')}" alt="${nice(d)}"></button>`).join('')}</div><button class="replay" data-reset="1">Reset to the two dyes</button><p class="small">A crafting grid fits the armor plus up to 8 dyes.</p>`};
  const Z=Zoomer({poster:$('#leather'),theme:'t-dark',order:ORD.A.flatMap(r=>ORD.A.map(c=>`${r}-${c}`)),key:c=>c.dataset.k,target:c=>c.querySelector('img'),cellFor:k=>$(`#leather .lc[data-k="${k}"]`)||$(`#leather .lc[data-k="${k.split('-').reverse().join('-')}"]`),
    left:k=>{const[a,b]=k.split('-'),m=mix([a,b]).col;extra=[];return `${floaters('●○◆',10)}<div class="zbig" id="zbig"><img src="${chest(m)}" alt="" style="width:100%;height:100%;image-rendering:pixelated"></div><h2 id="ztitle">${a===b?nice(a):nice(a)+' + '+nice(b)}</h2><div class="zmeta">Result <b>${hex(m)}</b> <span class="swatch" style="background:${hex(m)}"></span></div>`},
    right:k=>{const[a,b]=k.split('-'),r=mix([a,b]),ca=rgb(DC[a]),cb=rgb(DC[b]);
      return `<h3 class="zh">How this colour is made</h3><div class="zgrid">
      <section class="zc"><h3>Recipe</h3><div class="craft"><div class="g3">${['leather_chestplate',a+'_dye',b+'_dye',null,null,null,null,null,null].map((n,i)=>`<span class="sl" style="animation-delay:${i*110}ms">${n?`<img src="${n==='leather_chestplate'?chest(UNDYED):U(n)}" alt="">`:''}</span>`).join('')}</div><i class="arr">→</i><span class="sl out"><img src="${chest(r.col)}" alt=""></span></div><p class="small">Shapeless: the armor and dyes can go in any slots.</p></section>
      <section class="zc"><h3>Full set</h3><div class="row3"><img class="tfig" src="${armorFig(r.col)}" alt=""><p>The same two dyes on every leather piece give a matching set.</p></div></section>
      <section class="zc zwide"><h3>The maths</h3><div class="math"><span><i style="background:${hex(ca)}"></i>${nice(a)} ${hex(ca)}</span><span><i style="background:${hex(cb)}"></i>${nice(b)} ${hex(cb)}</span><span>Average: ${hex(r.avg)}</span><span>Brightness fix ×${(r.am/r.m).toFixed(2)}</span><span><i style="background:${hex(r.col)}"></i><b>${hex(r.col)}</b></span></div><p class="small">The game averages the dye colours, then scales the result back up so mixing doesn't make it duller than the dyes' brightest channels.</p></section>
      <section class="zc zwide"><h3>Mix more dyes</h3><div id="mixer">${mixer(k)}</div></section></div>`},
    onButton:(b,k)=>{if(b.dataset.add){if(extra.length<6)extra.push(b.dataset.add);$('#mixer').innerHTML=mixer(k)}else if(b.dataset.reset){extra=[];$('#mixer').innerHTML=mixer(k)}}});
  wire($('#leather'),'.lc[data-k]',Z);
}

/* =================== home previews =================== */
if($('#home')){const put=(id,h)=>{const e=$(id);if(e)e.innerHTML=h};
  put('#pv-storage',`<svg viewBox="-.3 -.3 8.6 10.6" style="height:120px">${BOXES.map(b=>boxSvg(b,true)).join('')}</svg>`);
  put('#pv-inventory',`<svg viewBox="-2 -2 180 170" style="height:130px">${invSvg(true)}</svg>`);
  put('#pv-leather',['red-blue','yellow-cyan','lime-pink','purple-orange','white-black'].map(k=>`<span class="hi"><img src="${chest(mix(k.split('-')).col)}" alt=""></span>`).join(''));
}
}
if(window.MC)start();else document.addEventListener('mcready',start,{once:true});
})();
