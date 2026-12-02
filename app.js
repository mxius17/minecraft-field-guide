/* compact site menu for phones and tablets */
(()=>{const n=document.querySelector('nav'),b=n&&n.querySelector('.navbtn');if(!b)return;
  const set=o=>{n.classList.toggle('open',o);b.setAttribute('aria-expanded',o)};
  b.addEventListener('click',e=>{e.stopPropagation();set(!n.classList.contains('open'))});
  document.addEventListener('click',e=>{if(!n.contains(e.target))set(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('open')){set(false);b.focus()}});
  const cur=n.querySelector('[aria-current]');if(cur&&matchMedia('(min-width:901px)').matches)cur.scrollIntoView({block:'nearest',inline:'center'})})();
{
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix=(h,t,a)=>{const p=x=>parseInt(x,16);const c=[1,3,5].map(i=>p(h.substr(i,2))),d=[1,3,5].map(i=>p(t.substr(i,2)));return'#'+c.map((v,i)=>Math.round(v+(d[i]-v)*a).toString(16).padStart(2,'0')).join('')};
/* in-game textures */
const IMG={};
const loaded=Promise.all(Object.entries(TEX).map(([k,u])=>new Promise(r=>{const i=new Image();i.onload=()=>{IMG[k]=i;r()};i.onerror=r;i.src=u})));
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const potCache={};
function potion(kind,color){const key=kind+color;if(potCache[key])return potCache[key];
  const c=cv(16,16),x=c.getContext('2d');x.drawImage(IMG.item_potion_overlay,0,0);x.globalCompositeOperation='multiply';x.fillStyle=color;x.fillRect(0,0,16,16);
  x.globalCompositeOperation='destination-in';x.drawImage(IMG.item_potion_overlay,0,0);x.globalCompositeOperation='source-over';x.drawImage(IMG['item_'+kind],0,0);
  return potCache[key]=c.toDataURL()}
function shieldURL(){const c=cv(22,22),x=c.getContext('2d');x.drawImage(IMG.shield,1,1,12,22,5,0,12,22);return c.toDataURL()}
loaded.then(()=>{

let countUp=null;

/* ---------- shared camera zoom: flies the chart into one item ---------- */
function Zoomer(o){
  const zoom=$('#zoom'),zp=$('#zpanel'),zl=$('#zleft'),poster=o.poster,EASE='cubic-bezier(.65,0,.35,1)';
  let cur=null,last=null,busy=false;if(o.theme)zoom.classList.add(o.theme);
  const render=k=>{cur=k;zl.innerHTML=o.left(k);zp.innerHTML=o.right(k);zp.scrollTop=0;zoom.scrollTop=0;o.after&&o.after(k)};
  const marked=()=>poster.querySelectorAll('.zt');
  function camera(cell){
    poster.style.transform='none';
    const pr=poster.getBoundingClientRect(),ir=o.target(cell).getBoundingClientRect(),br=$('#zbig').getBoundingClientRect();
    poster.style.transform='';
    const S=br.width/ir.width;
    return{o:`${ir.left-pr.left+ir.width/2}px ${ir.top-pr.top+ir.height/2}px`,t:`translate(${br.left+br.width/2-(ir.left+ir.width/2)}px,${br.top+br.height/2-(ir.top+ir.height/2)}px) scale(${S})`}}
  function open(cell){
    if(busy||!zoom.hidden)return;o.before&&o.before();last=cell;render(o.key(cell));
    document.body.style.overflow='hidden';zoom.hidden=false;
    if(RM){$('#zbig').classList.add('idle');zoom.focus({preventScroll:true});return}
    busy=true;cell.classList.add('zt');poster.classList.add('zooming');
    zoom.style.opacity='0';zp.style.visibility='hidden';
    const c=camera(cell),T=760;poster.style.transformOrigin=c.o;
    poster.animate([{transform:'none'},{transform:c.t}],{duration:T,easing:EASE,fill:'forwards'});
    zoom.animate([{opacity:0},{opacity:0,offset:.72},{opacity:1}],{duration:T}).onfinish=()=>{
      zoom.style.opacity='';poster.style.visibility='hidden';zp.style.visibility='';zp.innerHTML=o.right(cur);o.after&&o.after(cur);
      $('#zbig').classList.add('idle');busy=false;zoom.focus({preventScroll:true})}}
  function close(){
    if(zoom.hidden||busy)return;
    const done=()=>{zoom.hidden=true;document.body.style.overflow='';poster.classList.remove('zooming');marked().forEach(c=>c.classList.remove('zt'));poster.style.visibility='';if(last&&last.focus)last.focus({preventScroll:true})};
    if(RM){done();return}
    busy=true;$('#zbig').classList.remove('idle');poster.getAnimations().forEach(x=>x.cancel());
    marked().forEach(c=>c.classList.remove('zt'));last.classList.add('zt');
    const c=camera(last),T=640;poster.style.transformOrigin=c.o;poster.style.visibility='';
    zp.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'});
    zoom.animate([{opacity:1},{opacity:0,offset:.28},{opacity:0}],{duration:T,fill:'forwards'});
    setTimeout(()=>poster.classList.remove('zooming'),T*.5);
    poster.animate([{transform:c.t},{transform:'none'}],{duration:T,easing:EASE}).onfinish=()=>{
      zoom.getAnimations().forEach(x=>x.cancel());zp.getAnimations().forEach(x=>x.cancel());busy=false;done()}}
  function step(d){
    if(busy)return;const i=(o.order.indexOf(cur)+d+o.order.length)%o.order.length,k=o.order[i];last=o.cellFor(k);
    const go=()=>{render(k);const z=$('#zbig');z.classList.add('idle');if(!RM)z.animate([{transform:`translateX(${d*80}px) scale(.5)`,opacity:0},{transform:'none',opacity:1}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)'})};
    if(RM){go();return}
    busy=true;const z=$('#zbig');z.classList.remove('idle');
    z.animate([{transform:'none',opacity:1},{transform:`translateX(${-d*80}px) scale(.5)`,opacity:0}],{duration:180,fill:'forwards'}).onfinish=()=>{busy=false;go()}}
  zoom.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.z==='x')close();else if(b.dataset.z)step(+b.dataset.z);else o.onButton&&o.onButton(b,cur)});
  document.addEventListener('keydown',e=>{if(zoom.hidden)return;if(e.key==='Escape'){if(!(o.esc&&o.esc()))close()}else if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1)});
  return{open,jump(k){if(busy)return;last=o.cellFor(k);render(k);$('#zbig').classList.add('idle')},get cur(){return cur},get busy(){return busy},refresh(){const a=zp.scrollTop,b=zoom.scrollTop;zp.innerHTML=o.right(cur);o.after&&o.after(cur);zp.scrollTop=a;zoom.scrollTop=b}};
}
const floaters=(chars,n=14)=>{let f='';const G=[...chars];for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.4,r=150+Math.random()*90,x=Math.cos(a)*r,y=Math.sin(a)*r*.8;
  f+=`<span style="left:calc(50% + ${x.toFixed(0)}px);top:calc(38% + ${y.toFixed(0)}px);--dx:${(-x*.75).toFixed(0)}px;--dy:${(-y*.75).toFixed(0)}px;animation-delay:${(i*.26).toFixed(2)}s">${G[i*3%G.length]}</span>`}return `<div class="zfloat">${f}</div>`};
const bigItem=(u,glint)=>`<div class="zbig" id="zbig"><img src="${u}" alt="">${glint?`<i class="gl" style="-webkit-mask-image:url(${u});mask-image:url(${u})"></i>`:''}</div>`;
window.MC={Zoomer,floaters,cv,IMG,RM,$,potion};setTimeout(()=>document.dispatchEvent(new Event('mcready')));

if($('#ench')){
/* ---------- 1. Enchantments ---------- */
const COLS=[
 [['helmet',['Protection IV','Unbreaking III','Thorns III','Respiration III','Aqua Affinity','Mending']],
  ['chest',['Protection IV','Unbreaking III','Thorns III','Mending']],
  ['legs',['Protection IV','Unbreaking III','Swift Sneak III','Thorns III','Mending']],
  ['boots',['Protection IV','Unbreaking III','Thorns III','Feather Falling IV','Depth Strider III','Soul Speed III','Mending']],
  ['elytra',['Unbreaking III','Mending']]],
 [['sword',['Sharpness V / Smite V','Unbreaking III','Sweeping Edge III','Looting III','Fire Aspect II','Knockback I / II','Mending']],
  ['pickaxe',['Efficiency V','Unbreaking III','Fortune III / Silk Touch','Mending']],
  ['axe',['Efficiency V','Sharpness V / Smite V','Unbreaking III','Fortune III / Silk Touch','Mending']],
  ['shovel',['Efficiency V','Unbreaking III','Fortune III / Silk Touch','Mending']],
  ['hoe',['Efficiency V','Unbreaking III','Fortune III / Silk Touch','Mending']]],
 [['mace',['Density V / Breach IV','Unbreaking III','Wind Burst III','Fire Aspect II','Mending']],
  ['trident',['Riptide III  or','Loyalty III + Channeling','','Impaling V','Unbreaking III','Mending']],
  ['bow',['Power V','Punch II','Flame','Unbreaking III','Infinity / Mending']],
  ['crossbow',['Piercing IV / Multishot','Quick Charge III','Unbreaking III','Mending']],
  ['rod',['Lure III','Luck of the Sea III','Unbreaking III','Mending']]],
 [['shield',['Unbreaking III','Mending']],
  ['shears',['Efficiency V','Silk Touch','Unbreaking III','Mending']],
  ['flint',['Unbreaking III','Mending']]]
];
const ITEM={helmet:'netherite_helmet',chest:'netherite_chestplate',legs:'netherite_leggings',boots:'netherite_boots',elytra:'elytra',sword:'netherite_sword',pickaxe:'netherite_pickaxe',axe:'netherite_axe',shovel:'netherite_shovel',hoe:'netherite_hoe',mace:'mace',trident:'trident',bow:'bow',crossbow:'crossbow_standby',rod:'fishing_rod',shears:'shears',flint:'flint_and_steel'};
const SHIELD=shieldURL();
let eh='',k=0;
COLS.forEach((col,ci)=>{col.forEach(([s,list])=>{const u=s==='shield'?SHIELD:TEX['item_'+ITEM[s]];eh+=`<div class="cell" data-k="${s}" tabindex="0" role="button" aria-label="Zoom in on ${s}"><div class="ico"><img src="${u}" alt=""><i class="gl" style="-webkit-mask-image:url(${u});mask-image:url(${u})"></i></div><ul>${list.map((l,i)=>`<li style="animation-delay:${(k*60+i*55)}ms">${l||'&nbsp;'}</li>`).join('')}</ul></div>`;k++});
  if(ci===3)eh+=`<div class="note"><h2>NOTE:</h2><p>Some items with many enchantments can become <b>'Too Expensive!'</b> if enchanted the wrong way.</p></div>`});
$('#egrid').innerHTML=eh;
const SGA='ᔑʖᓵ↸ᒷ⎓⊣⍑╎⋮ꖌꖎᒲリ𝙹!¡ᑑ∷ᓭℸ⚍⍊∴/||⨅';
$('#egrid').addEventListener('mouseover',e=>{
  if(RM)return;const c=e.target.closest('.cell');if(!c||c.contains(e.relatedTarget))return;
  const ic=c.querySelector('.ico'),host=$('#ench'),hr=host.getBoundingClientRect(),ir=ic.getBoundingClientRect();
  const cx=ir.left-hr.left+ir.width/2,cy=ir.top-hr.top+ir.height/2;
  for(let i=0;i<8;i++){const g=document.createElement('span');g.className='glyph';const a=Math.random()*6.28,r=60+Math.random()*50;
    const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;g.textContent=[...SGA][Math.floor(Math.random()*SGA.length)]||'ᔑ';
    g.style.left=x+'px';g.style.top=y+'px';g.style.setProperty('--dx',(cx-x)+'px');g.style.setProperty('--dy',(cy-y)+'px');g.style.animationDelay=(i*60)+'ms';
    host.appendChild(g);setTimeout(()=>g.remove(),1400)}
});

/* ---------- zoom-in detail for each item ---------- */
const ROMAN=['','I','II','III','IV','V'];
const TBL='Enchanting table, books & librarians';
const D={
'Protection':{m:4,b:1,d:'Cuts most incoming damage. Each piece adds its share, and all armor enchantments together cap at 80%.',lv:['4%','8%','12%','16%'],u:'less damage per piece',x:['Fire Protection','Blast Protection','Projectile Protection']},
'Unbreaking':{m:3,b:1,d:'Each use has a chance to cost no durability. On armor the chance is lower: 20%, 27% and 30%.',lv:['50%','67%','75%'],u:'chance to skip wear on tools'},
'Thorns':{m:3,b:4,d:'Chance to deal 1–4 damage to anything that hits you. Costs extra durability each time it triggers.',lv:['15%','30%','45%'],u:'chance to trigger',src:'Table on chestplates; books for other pieces'},
'Respiration':{m:3,b:2,d:'Hold your breath longer and see more clearly underwater.',lv:['+15 s','+30 s','+45 s'],u:'extra air'},
'Aqua Affinity':{m:1,b:2,d:'Removes the 5× slower mining you get when your head is underwater.',lv:['normal speed']},
'Mending':{m:1,b:2,d:'XP orbs you collect repair this item (2 durability per XP point) before they reach your level bar. With it, gear lasts forever.',lv:['2 durability / XP'],t:1,src:'Librarian trades, loot chests, fishing',x:['Infinity']},
'Swift Sneak':{m:3,b:4,d:'Raises sneaking speed from 30% of walking speed. Great with redstone and in the Deep Dark.',lv:['45%','60%','75%'],u:'of walking speed',t:1,src:'Ancient City chests only'},
'Feather Falling':{m:4,b:1,d:'Reduces fall damage, ender pearl landings included.',lv:['−12%','−24%','−36%','−48%'],u:'fall damage'},
'Depth Strider':{m:3,b:2,d:'Reduces how much water slows you down. At III you walk underwater at full land speed.',lv:['−33%','−67%','−100%'],u:'water drag',x:['Frost Walker']},
'Soul Speed':{m:3,b:4,d:'Run much faster on soul sand and soul soil, faster at each level. Slowly wears the boots while active.',t:1,src:'Bastion chests & Piglin bartering'},
'Sharpness':{m:5,b:1,d:'Adds damage against every mob. The safest all-round choice.',lv:['+1','+1.5','+2','+2.5','+3'],u:'damage per hit',x:['Smite','Bane of Arthropods','Density','Breach']},
'Smite':{m:5,b:1,d:'Big damage bonus against undead: zombies, skeletons, phantoms, the Wither.',lv:['+2.5','+5','+7.5','+10','+12.5'],u:'vs undead',x:['Sharpness','Bane of Arthropods','Density','Breach']},
'Sweeping Edge':{m:3,b:2,d:'Increases sweep damage to mobs beside your target. Java Edition only.',lv:['50%','67%','75%'],u:'of hit damage to neighbors'},
'Looting':{m:3,b:2,d:'More drops from mobs and better odds of rare drops like wither skulls.',lv:['+1','+2','+3'],u:'max extra drops'},
'Fire Aspect':{m:2,b:2,d:'Sets targets on fire. Animals that burn drop cooked meat.',lv:['4 s','8 s'],u:'burn time'},
'Knockback':{m:2,b:1,d:'Pushes mobs further away. Level I keeps them in reach; II is better for keeping crowds off you.',lv:['+3 blocks','+6 blocks'],u:'extra knockback'},
'Efficiency':{m:5,b:1,d:'Mines faster. Efficiency V on netherite with Haste II breaks stone instantly.',lv:['+2','+5','+10','+17','+26'],u:'mining speed'},
'Fortune':{m:3,b:2,d:'More drops from ores, crops, glowstone and more. Fortune III gives about 2.2× diamonds on average.',lv:['×1.33','×1.75','×2.2'],u:'average ore drops',x:['Silk Touch']},
'Silk Touch':{m:1,b:4,d:'Blocks drop as themselves: glass, grass, ore blocks, ender chests, bee nests with bees.',lv:['block drops itself'],x:['Fortune']},
'Density':{m:5,b:1,d:'Each block you fall before a smash attack adds damage.',lv:['+0.5','+1','+1.5','+2','+2.5'],u:'damage per block fallen',x:['Breach','Smite','Bane of Arthropods']},
'Breach':{m:4,b:2,d:'Lowers how well the target\'s armor protects it. Best against armored mobs and players.',lv:['−15%','−30%','−45%','−60%'],u:'target armor effectiveness',x:['Density','Smite','Bane of Arthropods']},
'Wind Burst':{m:3,b:2,d:'Launches you upward after a smash attack, higher at each level, so you can chain smashes.',t:1,src:'Ominous Vaults in Trial Chambers only'},
'Riptide':{m:3,b:2,d:'In water or rain, throwing launches you with the trident instead. Further at each level.',x:['Loyalty','Channeling']},
'Loyalty':{m:3,b:1,d:'The trident returns after it is thrown, faster at each level.',x:['Riptide']},
'Channeling':{m:1,b:4,d:'During thunderstorms, hits call lightning on the target. Makes charged creepers.',x:['Riptide']},
'Impaling':{m:5,b:2,d:'Extra damage to aquatic mobs such as guardians, squid and dolphins.',lv:['+2.5','+5','+7.5','+10','+12.5'],u:'vs sea mobs'},
'Power':{m:5,b:1,d:'Increases arrow damage.',lv:['+50%','+75%','+100%','+125%','+150%'],u:'arrow damage'},
'Punch':{m:2,b:2,d:'Arrows knock targets back further.',lv:['+3 blocks','+6 blocks'],u:'knockback'},
'Flame':{m:1,b:2,d:'Arrows set targets on fire and can light TNT, candles and campfires.',lv:['5 s burn']},
'Infinity':{m:1,b:4,d:'Shooting no longer uses normal arrows; you only need one in your inventory.',lv:['∞ arrows'],x:['Mending']},
'Piercing':{m:4,b:1,d:'Arrows go through several mobs and through shields, and can always be picked up.',lv:['2','3','4','5'],u:'mobs hit per arrow',x:['Multishot']},
'Multishot':{m:1,b:2,d:'Fires three arrows for the cost of one.',lv:['3 arrows'],x:['Piercing']},
'Quick Charge':{m:3,b:1,d:'Loads the crossbow faster than the normal 1.25 seconds.',lv:['1.0 s','0.75 s','0.5 s'],u:'to load'},
'Lure':{m:3,b:2,d:'Fish bite sooner.',lv:['−5 s','−10 s','−15 s'],u:'wait time'},
'Luck of the Sea':{m:3,b:2,d:'Raises the chance of treasure such as books, saddles and nautilus shells, and lowers junk.',lv:['7%','9%','11%'],u:'treasure chance'},
};
const INFO={
helmet:['Netherite Helmet',407,'a','Top armor slot'],chest:['Netherite Chestplate',592,'a','Chest armor slot'],legs:['Netherite Leggings',555,'a','Legs armor slot'],boots:['Netherite Boots',481,'a','Feet armor slot'],elytra:['Elytra',432,'e','Chest slot, for gliding'],
sword:['Netherite Sword',2031,'t','Melee weapon'],pickaxe:['Netherite Pickaxe',2031,'t','Mining tool'],axe:['Netherite Axe',2031,'t','Tool and weapon'],shovel:['Netherite Shovel',2031,'t','Digging tool'],hoe:['Netherite Hoe',2031,'t','Farming tool'],
mace:['Mace',500,'t','Smash-attack weapon'],trident:['Trident',250,'t','Thrown or melee weapon'],bow:['Bow',384,'t','Ranged weapon'],crossbow:['Crossbow',465,'t','Ranged weapon'],rod:['Fishing Rod',64,'t','Fishing tool'],
shield:['Shield',336,'t','Offhand blocker'],shears:['Shears',238,'t','Tool'],flint:['Flint and Steel',64,'t','Fire starter']};
const SPEC={
helmet:['Protection IV','Unbreaking III','Thorns III','Respiration III','Aqua Affinity','Mending'],
chest:['Protection IV','Unbreaking III','Thorns III','Mending'],
legs:['Protection IV','Unbreaking III','Swift Sneak III','Thorns III','Mending'],
boots:['Protection IV','Unbreaking III','Thorns III','Feather Falling IV','Depth Strider III','Soul Speed III','Mending'],
elytra:['Unbreaking III','Mending'],
sword:['Sharpness V|Smite V','Unbreaking III','Sweeping Edge III','Looting III','Fire Aspect II','Knockback I|Knockback II','Mending'],
pickaxe:['Efficiency V','Unbreaking III','Fortune III|Silk Touch','Mending'],
axe:['Efficiency V','Sharpness V|Smite V','Unbreaking III','Fortune III|Silk Touch','Mending'],
shovel:['Efficiency V','Unbreaking III','Fortune III|Silk Touch','Mending'],
hoe:['Efficiency V','Unbreaking III','Fortune III|Silk Touch','Mending'],
mace:['Density V|Breach IV','Unbreaking III','Wind Burst III','Fire Aspect II','Mending'],
trident:['Riptide III|Loyalty III+Channeling','Impaling V','Unbreaking III','Mending'],
bow:['Power V','Punch II','Flame','Unbreaking III','Infinity|Mending'],
crossbow:['Piercing IV|Multishot','Quick Charge III','Unbreaking III','Mending'],
rod:['Lure III','Luck of the Sea III','Unbreaking III','Mending'],
shield:['Unbreaking III','Mending'],
shears:['Efficiency V','Silk Touch','Unbreaking III','Mending'],
flint:['Unbreaking III','Mending']};
const WARN={shears:'Heads up: in vanilla Java survival the anvil won\'t put Silk Touch on shears. The plan below leaves it out.',bow:'Infinity and Mending can\'t share a bow. Pick Mending if you have an XP farm, Infinity if you don\'t want to carry arrows.',trident:'Riptide is for travel in rain; Loyalty + Channeling is for combat and charged creepers. They can\'t be combined.'};
const one=t=>{const m=t.trim().match(/^(.*?)\s+(I|II|III|IV|V)$/);return m?{n:m[1],l:ROMAN.indexOf(m[2])}:{n:t.trim(),l:1}};
const slots=k=>SPEC[k].map(sl=>sl.split('|').map(o=>o.split('+').map(one)));
const ORDER=Object.keys(SPEC);
const pick={};
function plan(books){
  const n=books.length,IT=1<<n,FULL=(1<<(n+1))-1,val=new Array(FULL+1).fill(0);
  for(let m=0;m<=FULL;m++)for(let i=0;i<n;i++)if(m&(1<<i))val[m]+=books[i].l*D[books[i].n].b;
  const best=[];const pen=w=>2**w-1;
  for(let i=0;i<n;i++)best[1<<i]={0:{c:0}};best[IT]={0:{c:0}};
  const masks=[...Array(FULL+1).keys()].filter(m=>m).sort((a,b)=>pc(a)-pc(b));
  function pc(x){let c=0;while(x){c+=x&1;x>>=1}return c}
  for(const m of masks){if(pc(m)<2)continue;const r={};
    for(let t=(m-1)&m;t>0;t=(t-1)&m){const sc=m^t;if(sc&IT)continue;const A=best[t],B=best[sc];if(!A||!B)continue;
      for(const wa in A)for(const wb in B){const step=val[sc]+pen(+wa)+pen(+wb);if(step>39)continue;const w=Math.max(+wa,+wb)+1,c=A[wa].c+B[wb].c+step;
        if(!r[w]||c<r[w].c)r[w]={c,t,sc,wa:+wa,wb:+wb,step}}}
    if(Object.keys(r).length)best[m]=r}
  const fin=best[FULL];if(!fin)return null;
  const w=Object.keys(fin).sort((a,b)=>fin[a].c-fin[b].c)[0];const steps=[];
  const label=m=>m===IT?'item':m&IT?'item':'book';
  const names=m=>books.filter((b,i)=>m&(1<<i)).map(b=>b.n+(D[b.n].m>1?' '+ROMAN[b.l]:''));
  (function walk(m,w){const e=best[m][w];if(!e||e.t===undefined)return;walk(e.t,e.wa);walk(e.sc,e.wb);steps.push({t:e.t,sc:e.sc,step:e.step,tn:names(e.t),sn:names(e.sc),item:!!(e.t&IT)})})(FULL,+w);
  return {steps,total:fin[w].c}
}
const chip=(t,cls)=>`<span class="${cls}">${t}</span>`;
const CHART={};COLS.forEach(col=>col.forEach(([s,list])=>CHART[s]=list.filter(Boolean)));
const iconURL=k=>k==='shield'?SHIELD:TEX['item_'+ITEM[k]];
function leftHTML(k){
  const[name,dur,kind,slot]=INFO[k],u=iconURL(k),mult=kind==='a'?1/0.7:kind==='t'?4:null;
  return `${floaters(SGA)}${bigItem(u,1)}<h2 id="ztitle">${name}</h2><div class="zmeta">${slot} · Durability <b>${dur}</b>${mult?` · with Unbreaking III ≈ <b>${Math.round(dur*mult)}</b> uses`:''}</div><ul class="zlist">${CHART[k].map((l,i)=>`<li style="animation-delay:${300+i*60}ms">${l}</li>`).join('')}</ul>`}
function rightHTML(k){
  const[name,,kind]=INFO[k],sl=slots(k);pick[k]=pick[k]||{};
  let h=`<h3 class="zh">${sl.length} enchantments, in detail</h3>`;
  if(WARN[k])h+=`<div class="zwarn" style="margin:0 0 12px">${WARN[k]}</div>`;
  h+='<div class="zgrid">';let ci=0;
  sl.forEach((opts,si)=>{const oi=pick[k][si]||0,o=opts[oi];
    const tabs=opts.length>1?`<div class="ztabs">${opts.map((op,j)=>`<button data-s="${si}" data-o="${j}" aria-pressed="${j===oi}">${op.map(e=>e.n+(D[e.n].m>1?' '+ROMAN[e.l]:'')).join(' + ')}</button>`).join('')}</div>`:'';
    o.forEach((e,ei)=>{const d=e.n==='Unbreaking'&&kind==='a'?{...D.Unbreaking,d:'Each hit has a chance to cost no durability. Armor gets a smaller bonus than tools (50%, 67%, 75%).',lv:['20%','27%','30%'],u:'chance to skip wear on armor'}:D[e.n];
      const lv=d.lv?`<div class="lv">${d.lv.map((v,i)=>chip(`<em>${ROMAN[i+1]}</em>${v}`,i+1===e.l?'max':i+1<e.l?'on':'')).join('')}</div>${d.u?`<p style="font-size:12px;color:#9a8fb0;margin-top:4px">${d.u}</p>`:''}`:'';
      const tags=[chip(d.t?'Treasure: '+(d.src||''):(d.src||TBL),d.t?'':'tbl')].concat(d.x?[chip('Conflicts: '+d.x.join(', '),'x')]:[]).join('');
      h+=`<article class="zc" style="animation-delay:${(ci++)*45}ms">${ei===0?tabs:''}<h3><span>${e.n}</span><small>${d.m>1?ROMAN[e.l]+' / max '+ROMAN[d.m]:'max level'}</small></h3><p>${d.d}</p>${lv}<div class="tags">${tags}</div></article>`})});
  h+='</div>';
  const books=sl.flatMap((opts,si)=>opts[pick[k][si]||0]).filter(e=>!(k==='shears'&&e.n==='Silk Touch'));
  if(books.length>1){const P=plan(books);
    h+=`<section class="anv"><h3>Cheapest anvil order</h3><p>Start from an unenchanted item and one book per enchantment. Merging in this order keeps every step under the 40-level “Too Expensive!” limit.</p>`;
    if(P){h+=`<ol>${P.steps.map((s,i)=>`<li style="animation-delay:${200+i*130}ms"><span>${s.item?(s.tn.length?`<b>${name}</b> (${s.tn.join(', ')})`:`<b>${name}</b>`):`<b>Book</b> ${s.tn.join(' + ')}`} + <b>Book</b> ${s.sn.join(' + ')}</span><span class="c ${s.step>30?'hi':''}">${s.step} lvl</span></li>`).join('')}</ol><div class="tot"><span>Total</span><span>${P.total} levels</span></div>`}
    else h+=`<div class="zwarn">No order keeps every step under 40 levels. Apply some enchantments from the enchanting table first.</div>`;
    h+='</section>'}
  return h}
const EZ=Zoomer({poster:$('#ench'),order:ORDER,key:c=>c.dataset.k,target:c=>c.querySelector('.ico img'),cellFor:k=>document.querySelector(`.cell[data-k="${k}"]`),
  left:leftHTML,right:rightHTML,onButton:(b,k)=>{if(b.dataset.s!==undefined){pick[k][b.dataset.s]=+b.dataset.o;EZ.refresh()}}});
$('#egrid').addEventListener('click',e=>{const c=e.target.closest('.cell');if(c)EZ.open(c)});
$('#egrid').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.cell');if(!c)return;e.preventDefault();EZ.open(c)});

}
if($('#brew')){
/* ---------- small item icons for brewing ---------- */
const NAME={fse:'fermented_spider_eye',red:'redstone',glow:'glowstone_dust',wart:'nether_wart',gun:'gunpowder',breath:'dragon_breath',carrot:'golden_carrot',plaincarrot:'carrot',magma:'magma_cream',rabbit:'rabbit_foot',sugar:'sugar',puffer:'pufferfish',melon:'glistering_melon_slice',spider:'spider_eye',tear:'ghast_tear',blaze:'blaze_powder',mushroom:'brown_mushroom',nugget:'gold_nugget',slime:'slime_ball',melonslice:'melon_slice',turtle:'turtle_helmet',scute:'turtle_scute',phantom:'phantom_membrane',breeze:'breeze_rod',cobweb:'cobweb',slimeb:'slime_block',stone:'stone'};
const TX=k=>TEX['item_'+NAME[k]]||TEX['block_'+NAME[k]];
const ic=(k,x,y,s=2)=>`<image href="${TX(k)}" x="${x}" y="${y}" width="${8*s}" height="${8*s}" style="image-rendering:pixelated"/>`;
/* ---------- 2. Brewing chart (Minecraft 1.21 layout) ---------- */
const WATER='#385dc6',B=372,U=566,W=124,H=42,TRX=293,AW={x:265,y:700};
const N={};const node=(id,x,cy,lines,c,o={})=>N[id]={id,x,cy,w:o.w||W,h:o.h||H,lines,c,...o};
node('water',35,615,['Water Bottle'],WATER,{w:120,h:36});
node('awk',145,700,['Awkward Potion','(No Effects)'],WATER,{p:'water',w:120});
node('splash',145,793,['Splash Potion'],WATER,{p:'water',h:36,w:120});
node('ling',145,872,['Lingering Potion'],WATER,{p:'splash',h:36,w:120});
node('mund',145,1150,['Mundane Potion','(No Effects)'],WATER,{p:'water',grey:1,w:120});
node('thick',145,1205,['Thick Potion','(No Effects)'],WATER,{p:'water',grey:1,w:120});
const P=(id,x,cy,name,d,c,p,hearts,o={})=>node(id,x,cy,d?['Potion of',name,d]:['Potion of',name],c,{p,hearts,...o});
P('weak',145,965,'Weakness','(-4 dmg ; 1:30)','#484d48','water',null,{w:120});P('weakp',145,1043,'Weakness +','(-4 dmg ; 4:00)','#484d48','weak',null,{w:120});
P('swift',B,80,'Swiftness','(+20% ; 3:00)','#33ebff','awk');P('swift2',U,60,'Swiftness II','(+40% ; 1:30)','#33ebff','swift');P('swiftp',U,104,'Swiftness +','(+20% ; 8:00)','#33ebff','swift');
P('slow',B,192,'Slowness','(-15% ; 1:30)','#8bafe0','swift');P('slowp',U,172,'Slowness +','(-15% ; 4:00)','#8bafe0','slow');P('slow4',U,220,'Slowness IV','(-60% ; 0:20)','#8bafe0','slow');
P('leap',B,304,'Leaping','(+½ block ; 3:00)','#fdff84','awk');P('leapp',U,284,'Leaping +','(+½ block ; 8:00)','#fdff84','leap');P('leap2',U,330,'Leaping II','(+1¼ blocks ; 1:30)','#fdff84','leap');
P('str',B,405,'Strength','(+3 dmg ; 3:00)','#ffc700','awk');P('strp',U,385,'Strength +','(+3 dmg ; 8:00)','#ffc700','str');P('str2',U,430,'Strength II','(+6 dmg ; 1:30)','#ffc700','str');
P('heal',B,485,'Healing','','#f82423','awk',['#e01b1b',2]);P('heal2',U,485,'Healing II','','#f82423','heal',['#e01b1b',4]);
P('harm',B,556,'Harming','','#a9656a','heal',['#111',2]);P('harm2',U,556,'Harming II','','#a9656a','harm',['#111',4]);
P('poison',B,650,'Poison','(1.25s ; 0:45)','#87a363','awk');P('poison2',U,628,'Poison II','(0.6s ; 0:21)','#87a363','poison');P('poisonp',U,672,'Poison +','(1.25s ; 1:30)','#87a363','poison');
P('regen',B,748,'Regeneration','(2.5s ; 0:45)','#cd5cab','awk');P('regenp',U,726,'Regeneration +','(2.5s ; 1:30)','#cd5cab','regen');P('regen2',U,770,'Regeneration II','(1.2s ; 0:22)','#cd5cab','regen');
P('fire',B,828,'Fire Resistance','(3:00)','#ff9900','awk');P('firep',U,828,'Fire Resistance +','(8:00)','#ff9900','fire');
P('wb',B,892,'Water Breathing','(3:00)','#98dac0','awk');P('wbp',U,892,'Water Breathing +','(8:00)','#98dac0','wb');
P('nv',B,956,'Night Vision','(3:00)','#c2ff66','awk');P('nvp',U,956,'Night Vision +','(8:00)','#c2ff66','nv');
P('inv',B,1020,'Invisibility','(3:00)','#f6f6f6','nv');P('invp',U,1020,'Invisibility +','(8:00)','#f6f6f6','inv');
node('turtle',B,1103,['Potion of the','Turtle Master','(IV / III ; 0:20)'],'#8e6bc7',{p:'awk'});node('turtlep',U,1083,['Potion of the','Turtle Master +','(IV / III ; 0:40)'],'#8e6bc7',{p:'turtle'});node('turtle2',U,1128,['Potion of the','Turtle Master II','(VI / IV ; 0:20)'],'#8e6bc7',{p:'turtle'});
P('fall',B,1185,'Slow Falling','(1:30)','#f3cfb9','awk');P('fallp',U,1185,'Slow Falling +','(4:00)','#f3cfb9','fall');
P('wind',B,1245,'Wind Charging','(3:00)','#bdc9ff','awk');P('weave',B,1310,'Weaving','(3:00)','#78695a','awk');P('ooze',B,1373,'Oozing','(3:00)','#99ffa3','awk');P('infest',B,1436,'Infestation','(3:00)','#8c9b8c','awk');
const E=[];const top=n=>n.cy-n.h/2,bot=n=>n.cy+n.h/2;
const edge=(f,t,d,o={})=>E.push({f,t,d,...o});
const hz=(f,t,mod)=>{const a=N[f],b=N[t];const d=a.cy===b.cy?`M${a.x+a.w} ${a.cy}H${b.x-3}`:`M${a.x+a.w} ${a.cy}H520V${b.cy}H${b.x-3}`;edge(f,t,d,{mod,mx:526,my:b.cy-19})};
const vt=(f,t,x,mod='fse')=>{const a=N[f],b=N[t];const dn=a.cy<b.cy;const y1=dn?bot(a):top(a),y2=dn?top(b)-3:bot(b)+3;edge(f,t,`M${x} ${y1}V${y2}`,{mod,mx:x+6,my:(y1+y2)/2-8})};
const trunk=(t,ing,name)=>{const b=N[t];edge('awk',t,`M${AW.x} ${AW.y}H${TRX}V${b.cy}H${B-3}`,{ing,name,ix:310,iy:b.cy-31,lx:300,ly:b.cy+16})};
trunk('swift','sugar','Sugar');trunk('leap','rabbit',"Rabbit's Foot");trunk('str','blaze','Blaze Powder');trunk('heal','melon','Glistering|Melon Slice');trunk('poison','spider','Spider Eye');trunk('regen','tear','Ghast Tear');trunk('fire','magma','Magma Cream');trunk('wb','puffer','Pufferfish');trunk('nv','carrot','Golden Carrot');trunk('turtle','turtle','Turtle Shell');trunk('fall','phantom','Phantom|Membrane');trunk('wind','breeze','Breeze Rod');trunk('weave','cobweb','Cobweb');trunk('ooze','slimeb','Slime Block');trunk('infest','stone','Stone|(Non-infested)');
hz('swift','swift2','glow');hz('swift','swiftp','red');vt('swift','slow',434);vt('swiftp','slowp',628);
hz('slow','slowp','red');hz('slow','slow4','glow');vt('leap','slow',434);
edge('leapp','slowp',`M${U+W} 284H708V172H${U+W+3}`,{mod:'fse',mx:690,my:236});
hz('leap','leapp','red');hz('leap','leap2','glow');hz('str','strp','red');hz('str','str2','glow');
hz('heal','heal2','glow');vt('heal','harm',434);vt('heal2','harm2',628);hz('harm','harm2','glow');
vt('poison','harm',434);vt('poison2','harm2',628);hz('poison','poison2','glow');hz('poison','poisonp','red');
hz('regen','regenp','red');hz('regen','regen2','glow');hz('fire','firep','red');hz('wb','wbp','red');
hz('nv','nvp','red');vt('nv','inv',434);vt('nvp','invp',628);hz('inv','invp','red');
hz('turtle','turtlep','red');hz('turtle','turtle2','glow');hz('fall','fallp','red');
edge('water','awk',`M42 ${bot(N.water)}V700H142`,{ing:'wart',name:'Nether Wart',lx:52,ly:718,ix:86,iy:672});
edge('water','splash','M42 700V793H142',{dash:1,ing:'gun',name:'Gunpowder',lx:52,ly:810,ix:86,iy:765});
edge('splash','ling',`M205 ${bot(N.splash)}V${top(N.ling)-3}`,{dash:1,ing:'breath',ix:213,iy:820});
edge('water','weak','M42 793V965H142',{ing:'fse',name:'Fermented|Spider Eye',lx:52,ly:983,ix:86,iy:937});
edge('weak','weakp',`M205 ${bot(N.weak)}V${top(N.weakp)-3}`,{mod:'red',mx:213,my:995});
edge('water','mund','M42 965V1150H142');
edge('water','thick','M42 1150V1205H142',{ing:'glow',name:'Glowstone Dust',lx:52,ly:1223,ix:86,iy:1177});
const bands=[[30,140],[140,250],[250,355],[355,455],[455,595],[595,700],[700,795],[795,860],[860,925],[925,1055],[1055,1155],[1155,1215],[1215,1280],[1280,1342],[1342,1405],[1405,1470]];
let s=`<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#111"/></marker><marker id="ahh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7b3fe4"/></marker></defs>`;
s+=`<rect x="280" y="30" width="438" height="1440" fill="#dfe6ef" stroke="#a9b6c8"/>`+bands.map(([a,b],i)=>`<rect x="281" y="${a}" width="436" height="${b-a}" fill="${i%2?'#d2dbe7':'#e4eaf2'}"/>`).join('');
s+=`<text x="135" y="160" text-anchor="middle" font-size="32" font-weight="700">Brewing</text><text x="135" y="190" text-anchor="middle" font-size="19" font-weight="700">in Minecraft 1.21</text>`;
s+=`<rect x="28" y="228" width="218" height="272" fill="#e8f4df" stroke="#9cc48a"/>
${ic('fse',38,242)}<text x="62" y="255" font-size="11" font-weight="700">=  Fermented Spider Eye</text>
${ic('red',38,270)}<text x="62" y="283" font-size="11" font-weight="700">=  Redstone Dust</text>
${ic('glow',38,298)}<text x="62" y="311" font-size="11" font-weight="700">=  Glowstone Dust</text>
${ic('breath',38,326)}<text x="62" y="339" font-size="11" font-weight="700">=  Dragon's Breath</text>
<line x1="38" x2="236" y1="356" y2="356" stroke="#9cc48a"/>
${ic('fse',38,366)}<text x="62" y="379" font-size="12">=</text>${ic('spider',76,366)}<text x="96" y="379" font-size="12">+</text>${ic('sugar',108,366)}<text x="128" y="379" font-size="12">+</text>${ic('mushroom',140,366)}
${ic('melon',38,392)}<text x="62" y="405" font-size="12">=</text>${ic('melonslice',76,392)}<text x="96" y="405" font-size="12">+ 8</text>${ic('nugget',122,394)}
${ic('carrot',38,418)}<text x="62" y="431" font-size="12">=</text>${ic('plaincarrot',76,418)}<text x="96" y="431" font-size="12">+ 8</text>${ic('nugget',122,420)}
${ic('magma',38,444)}<text x="62" y="457" font-size="12">=</text>${ic('slime',76,444)}<text x="96" y="457" font-size="12">+</text>${ic('blaze',108,444)}
${ic('turtle',38,470)}<text x="62" y="483" font-size="12">=  5</text>${ic('scute',90,470)}`;
s+=`<image href="${TEX.item_glass_bottle}" x="24" y="512" width="40" height="40" style="image-rendering:pixelated"/><text x="72" y="538" font-size="15" font-weight="700">Glass Bottle</text><path class="e draw" pathLength="1" d="M42 556V${top(N.water)-3}" marker-end="url(#ah)"/>`;
s+=`<text x="88" y="1072" text-anchor="middle" font-size="8">(Non-infested)</text>`+['red','breeze','stone','slimeb','cobweb','melon','spider','rabbit','sugar','tear','blaze','magma'].map((k,i)=>ic(k,48+(i%6)*20,1077+Math.floor(i/6)*20)).join('');
s+=`<g id="edges">`+E.map((e,i)=>`<path class="e ${e.dash?'dash':'draw'}" data-i="${i}" ${e.dash?'':'pathLength="1"'} d="${e.d}" marker-end="url(#ah)" style="animation-delay:${(i*14)}ms"/>`).join('')+`</g>`;
s+=E.map((e,i)=>{let o='';const b=N[e.t];
  if(e.mod)o+=ic(e.mod,e.mx,e.my);
  if(e.ing){o+=ic(e.ing,e.ix,e.iy);
    if(e.name){const lines=e.name.split('|');o+=lines.map((l,j)=>`<text x="${e.lx}" y="${e.ly+j*11}"${/^\(/.test(l)?' font-size="8"':''}>${l.replace("'","&#39;")}</text>`).join('')}}
  return o?`<g class="lab" data-i="${i}">${o}</g>`:''}).join('');
let bi=0;
for(const n of Object.values(N)){const t=top(n),cx=n.x+n.w/2+9;const L=n.lines.length,ly0=n.cy-(L-1)*6.5+4;
  let h=`<g class="bx ${n.grey?'grey':''}" data-n="${n.id}" style="animation-delay:${bi++*22}ms"><rect class="f" x="${n.x}" y="${t}" width="${n.w}" height="${n.h}"/>`;
  h+=`<image class="zti" href="${potion(n.id==='splash'?'splash_potion':n.id==='ling'?'lingering_potion':'potion',n.c)}" x="${n.x+3}" y="${n.cy-12}" width="24" height="24" style="image-rendering:pixelated" ${n.grey?'opacity=".45"':''}/><rect class="bb" x="${n.x+14}" y="${n.cy+3}" width="2" height="2" fill="#fff" style="animation-delay:${(bi%7)*.25}s"/>`;
  h+=n.lines.map((l,j)=>`<text x="${cx}" y="${ly0+j*13}" text-anchor="middle" class="${j===2||(n.id==='awk'||n.grey)&&j===1?'d':''}${j===2&&!n.grey&&n.id!=='awk'?' dur':''}">${l}</text>`).join('');
  if(n.hearts){const[c,k]=n.hearts;for(let j=0;j<k;j++)h+=`<image href="${c==='#111'?TEX.heart_wither:TEX.heart_full}" x="${n.x+n.w-13}" y="${t+3+j*(k>3?9.5:12)}" width="9" height="9" style="image-rendering:pixelated"/>`}
  s+=h+'</g>'}
s+=`<text class="hint" x="24" y="1300">Hover a potion to trace its recipe.</text><text class="hint" x="24" y="1318">Click it to zoom in.</text><text class="hint" x="24" y="1346" font-size="10">Chart layout after the Minecraft Wiki.</text>`;
$('#bsvg').setAttribute('viewBox','0 0 740 1490');
const bsvg=$('#bsvg');bsvg.innerHTML=s;
const brew=$('#brew'),edgesG=$('#edges');
function trace(id){
  const path=new Set();let n=id;while(n){path.add(n);n=N[n].p}
  brew.classList.add('dim');
  bsvg.querySelectorAll('.bx').forEach(g=>g.classList.toggle('on',path.has(g.dataset.n)));
  E.forEach((e,i)=>{const on=path.has(e.f)&&path.has(e.t)&&N[e.t].p===e.f;const el=edgesG.querySelector(`[data-i="${i}"]`);el.classList.toggle('on',on);el.setAttribute('marker-end',on?'url(#ahh)':'url(#ah)');if(on)edgesG.appendChild(el);const lb=bsvg.querySelector(`.lab[data-i="${i}"]`);if(lb)lb.classList.toggle('on',on)});
}
function clear(){brew.classList.remove('dim');bsvg.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));edgesG.querySelectorAll('.e').forEach(x=>x.setAttribute('marker-end','url(#ah)'))}
let pinned=null;
bsvg.addEventListener('pointerover',e=>{const g=e.target.closest('.bx');if(g&&!pinned)trace(g.dataset.n)});
bsvg.addEventListener('pointerout',e=>{const g=e.target.closest('.bx');if(g&&!pinned&&!g.contains(e.relatedTarget))clear()});
bsvg.querySelectorAll('.bx').forEach(g=>{g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label','Zoom in on '+N[g.dataset.n].lines.join(' '))});
/* potion zoom-in */
const ING={wart:'Nether Wart',gun:'Gunpowder',breath:"Dragon's Breath",carrot:'Golden Carrot',magma:'Magma Cream',rabbit:"Rabbit's Foot",sugar:'Sugar',puffer:'Pufferfish',melon:'Glistering Melon Slice',spider:'Spider Eye',tear:'Ghast Tear',blaze:'Blaze Powder',fse:'Fermented Spider Eye',red:'Redstone Dust',glow:'Glowstone Dust',turtle:'Turtle Shell',phantom:'Phantom Membrane',breeze:'Breeze Rod',cobweb:'Cobweb',slimeb:'Slime Block',stone:'Stone'};
const FAMOF={nvp:'nv',invp:'inv',firep:'fire',leap2:'leap',leapp:'leap',slowp:'slow',slow4:'slow',swiftp:'swift',swift2:'swift',wbp:'wb',heal2:'heal',harm2:'harm',poison2:'poison',poisonp:'poison',regen2:'regen',regenp:'regen',str2:'str',strp:'str',weakp:'weak',turtlep:'turtle',turtle2:'turtle',fallp:'fall'};
const FAM={
nv:{e:'See in the dark as if it were noon, and see far more clearly underwater.',use:'Caving without torches, ocean monuments, building at night.',b:'3:00',p:'8:00',fse:'inv'},
inv:{e:'Mobs can\'t see you unless they bump into you. Armor and held items stay visible, so take them off for full stealth.',use:'Sneaking past mobs, escaping fights, PvP tricks.',b:'3:00',p:'8:00'},
fire:{e:'Complete immunity to fire, lava and blaze fireballs. You can swim in lava, though you still can\'t see far.',use:'The Nether, fighting blazes and ghasts, recovering items from lava.',b:'3:00',p:'8:00'},
leap:{e:'Jump half a block higher (1¼ blocks with Leaping II) and take less fall damage.',use:'Parkour, crossing gaps, climbing without stairs.',b:'3:00',p:'8:00',t:'1:30',fse:'slow'},
slow:{e:'Slows movement by 15% per level. Glowstone makes Slowness IV: 60% slower for 20 seconds.',use:'Splash at enemies, holding mobs in place.',b:'1:30',p:'4:00',t:'0:20'},
swift:{e:'Speeds you up by 20% per level, so Swiftness II is +40%.',use:'Long journeys, escaping, PvP chases.',b:'3:00',p:'8:00',t:'1:30',fse:'slow'},
wb:{e:'You don\'t lose air underwater, so you can\'t drown.',use:'Ocean monuments, underwater building, shipwreck looting.',b:'3:00',p:'8:00'},
heal:{e:'Instantly restores 4 health (2 hearts); Healing II restores 8. It hurts undead mobs instead.',use:'Emergency healing, or throw it at zombies and skeletons as a weapon.',b:'instant',t:'instant',fse:'harm'},
harm:{e:'Instantly deals 6 damage (3 hearts); Harming II deals 12. It heals undead mobs instead.',use:'Splash at players and living mobs; never at the Wither or zombies.',b:'instant',t:'instant'},
poison:{e:'Drains half a heart every 1.25 s (every 0.6 s with Poison II), but never below half a heart. Undead and spiders are immune.',use:'Weakening enemies before a fight.',b:'0:45',p:'1:30',t:'0:21',fse:'harm'},
regen:{e:'Heals half a heart every 2.5 s, or every 1.2 s with Regeneration II.',use:'Boss fights, raids, long battles.',b:'0:45',p:'1:30',t:'0:22'},
str:{e:'Adds 3 melee damage per level.',use:'Boss fights, raids, PvP.',b:'3:00',p:'8:00',t:'1:30'},
weak:{e:'Reduces melee damage by 4. The only effect potion brewed straight from a Water Bottle.',use:'Curing zombie villagers: splash Weakness, then feed them a Golden Apple.',b:'1:30',p:'4:00'},
turtle:{e:'Slowness IV and Resistance III together: you barely move but take far less damage. Turtle Master II gives Slowness VI and Resistance IV.',use:'Holding a position in a raid or boss fight.',b:'0:20',p:'0:40',t:'0:20'},
fall:{e:'Fall slowly and gently, and take no fall damage.',use:'Building tall, exploring mountains and End cities, escaping the void edge.',b:'1:30',p:'4:00'},
wind:{e:'When you die, you release a wind burst that knocks everything back. Added in 1.21.',use:'A last-resort trick in PvP or near cliffs.',b:'3:00'},
weave:{e:'When you die, cobwebs spread around you, and you move faster through cobwebs. Added in 1.21.',use:'Trapping whoever beats you; getting through trial chambers.',b:'3:00'},
ooze:{e:'When you die, two slimes spawn where you fell. Added in 1.21.',use:'Pranks, slime farms and arena tricks.',b:'3:00'},
infest:{e:'Each time you are hurt there is a 10% chance a silverfish appears. Added in 1.21.',use:'Arena chaos, or splash it at mobs.',b:'3:00'}};
const BASE={water:'Fill a Glass Bottle from water or a cauldron. Every potion starts here.',awk:'Water Bottle + Nether Wart. It does nothing by itself, but it is the base for almost every effect potion.',splash:'Add Gunpowder to any potion to make it throwable. It affects everything in the splash, with less effect further from the centre.',ling:'Add Dragon\'s Breath to a splash potion. It leaves a cloud that lasts a while (at ¼ of the duration) and can tip arrows.',mund:'Water Bottle + almost any ingredient other than Nether Wart. A dead end with no effect.',thick:'Water Bottle + Glowstone Dust. A dead end with no effect.'};
const pathTo=id=>{const p=[];let n=id;while(n){p.unshift(n);n=N[n].p}return p};
const kindOf=id=>id==='splash'?'splash_potion':id==='ling'?'lingering_potion':'potion';
const titleOf=n=>n.lines.filter(l=>!/^\(/.test(l)).join(' ').replace('Potion of Potion of','Potion of').replace('Potion of the ','Potion of the ');
const lingT=t=>{if(!t||t==='instant')return t;const[m,s]=t.split(':').map(Number),q=Math.round((m*60+s)/4);return `${Math.floor(q/60)}:${String(q%60).padStart(2,'0')}`};
const potImg=(id,size=32)=>`<img class="pi" src="${potion(kindOf(id),N[id].c)}" width="${size}" height="${size}" alt="">`;
const ingImg=k=>k?`<img class="pi" src="${TX(k)}" width="28" height="28" alt="">`:'<span class="pi"></span>';
function brewLeft(id){const n=N[id],dur=n.lines.find(l=>/^\(/.test(l));
  return `${floaters('°∘○◦•·°∘',12)}${bigItem(potion(kindOf(id),n.c),!['water','awk','mund','thick','splash','ling'].includes(id))}<h2 id="ztitle">${titleOf(n)}</h2><div class="zmeta">${dur?'Duration <b>'+dur.slice(1,-1)+'</b>':(n.hearts?'Instant effect':'No effect')}</div>`}
function brewRight(id){
  const n=N[id],f=FAMOF[id]||id,F=FAM[f],path=pathTo(id);let h='';
  if(F)h+=`<section class="zc zwide"><h3>What it does</h3><p>${F.e}</p><p><b>Good for:</b> ${F.use}</p></section>`;
  else h+=`<section class="zc zwide"><h3>About this bottle</h3><p>${BASE[id]}</p></section>`;
  h+=`<section class="zc zwide"><h3>Recipe, step by step</h3><ol class="steps"><li><img class="pi" src="${TEX.item_glass_bottle}" width="28" height="28" alt=""><span>Glass Bottle</span><span class="ar">→</span>${potImg('water')}<b>Water Bottle</b></li>`;
  for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],e=E.find(x=>x.f===a&&x.t===b),k=e&&(e.ing||e.mod);
    h+=`<li style="animation-delay:${i*140}ms">${ingImg(k)}<span>+ ${k?ING[k]:'any other ingredient'}</span><span class="ar">→</span>${potImg(b)}<b>${titleOf(N[b]).replace('Potion of ','')}</b></li>`}
  h+='</ol></section>';
  if(F){const rows=[['Base',`${ingImg(n.p==='awk'||f===id?null:null)}`,F.b],F.p&&['Extended','red',F.p],F.t&&[f==='slow'?'Level IV':f==='turtle'?'Level II':'Level II','glow',F.t]].filter(Boolean);
    h+=`<section class="zc zwide"><h3>Every version</h3><div class="scroll"><table class="vt"><thead><tr><th>Version</th><th>Add</th><th>Drink</th><th>Splash</th><th>Lingering</th></tr></thead><tbody>${rows.map(([v,k,t],i)=>`<tr><td>${v}</td><td>${i===0?'—':ingImg(k)+' '+ING[k]}</td><td>${t}</td><td>${t}</td><td>${lingT(t)}</td></tr>`).join('')}</tbody></table></div><p class="small">Splash potions keep the full time at the centre of the splash. Lingering clouds give ¼ of the time.</p></section>`;
    if(F.fse)h+=`<section class="zc"><h3>Corrupts into</h3><p>${ingImg('fse')} Add a Fermented Spider Eye to turn it into <b>${titleOf(N[F.fse])}</b>.</p></section>`}
  h+=`<section class="zc"><h3>Brewing basics</h3><p>1 Blaze Powder fuels 20 brews. Each brew takes 20 seconds and does up to 3 bottles at once.</p></section>`;
  return `<h3 class="zh">${F?'Potion details':'Brewing details'}</h3><div class="zgrid">${h}</div>`}
const BZ=Zoomer({poster:$('#brew'),theme:'t-brew',order:Object.keys(N),key:g=>g.dataset.n,target:g=>g.querySelector('.zti'),cellFor:k=>bsvg.querySelector(`.bx[data-n="${k}"]`),left:brewLeft,right:brewRight,before:()=>{pinned=null;clear()}});
bsvg.addEventListener('click',e=>{const g=e.target.closest('.bx');if(!g){pinned=null;clear();return}BZ.open(g)});
bsvg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target.closest('.bx');if(!g)return;e.preventDefault();BZ.open(g)});

}
if($('#ores')){
/* ---------- 3. Ore levels ---------- */
const ORES=[
 ['coal',['y 95'],'y256 a y135'],
 ['redstone',['y -59'],'y-48 a y-64',1],
 ['raw_gold',['y -16'],'y-64 a y32'],
 ['emerald',['y 255'],'y256 a y93',1],
 ['raw_iron',['y 15','y 232'],'y-64 a y320'],
 ['lapis_lazuli',['y -1'],'y-64 a y64',1],
 ['raw_copper',['y 48'],'y-16 a y112'],
 ['diamond',['y -59'],'y-48 a y-64',1],
 ['netherite_scrap',['y 15'],'y8 a y22'],
 ['quartz',['y 15'],'y10 a y114',1],
 ['gold_nugget',['y 15'],'y0 a y16',0,'(nether)'],
 ['amethyst_shard',['y 0'],'y-64 a y70',1],
];
$('#ogrid').innerHTML=ORES.map(([t,ys,rng,spark,cap],i)=>`<div class="ore" data-k="${t}" tabindex="0" role="button" aria-label="Zoom in on ${t.replace(/_/g,' ')}"><div><div class="oi" style="animation-delay:${-i*.37}s"><img src="${TEX['item_'+t]}" alt="${t.replace(/_/g,' ')}">${spark?`<i class="spark" style="left:18%;top:20%;animation-delay:${i*.3}s"></i><i class="spark" style="left:72%;top:62%;animation-delay:${i*.3+1.1}s"></i>`:''}</div>${cap?`<div class="ocap">${cap}</div>`:''}</div><div>${ys.map(y=>`<div class="oy" data-v="${y.slice(2)}">${y}</div>`).join('')}<div class="or">${rng}</div></div></div>`).join('');
countUp=function(){if(RM)return;document.querySelectorAll('.oy').forEach(el=>{const v=+el.dataset.v,t0=performance.now(),d=1100;const f=t=>{const k=Math.min(1,(t-t0)/d),e=1-(1-k)**3;el.textContent='y '+Math.round(v*e);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}

/* ore zoom-in */
const OI={
coal:{n:'Coal',dim:'o',c:[['t',0,192,96,1],['u',136,320,0,.5]],real:'0 to 320',best:'95',pick:'wooden',blocks:['coal_ore','deepslate_coal_ore'],drop:'1 Coal',fort:'up to 4 (≈2.2 avg)',xp:'0–2',smelt:null,use:'Fuel (8 items each), torches, campfires, blocks of coal.',tip:'The most common ore. Mountains are full of it above Y 136.'},
redstone:{n:'Redstone',dim:'o',c:[['t',-96,-32,-64,1],['u',-64,15,0,.3]],real:'-64 to 15',best:'-59',pick:'iron',blocks:['redstone_ore','deepslate_redstone_ore'],drop:'4–5 Redstone Dust',fort:'up to 8',xp:'1–5',smelt:null,use:'Circuits, pistons, repeaters, compasses, clocks, longer potions.',tip:'Gets more common the deeper you go. The ore glows when touched.'},
raw_gold:{n:'Gold',dim:'o',c:[['t',-64,32,-16,1]],real:'-64 to 32 (up to 256 in Badlands)',best:'-16',pick:'iron',blocks:['gold_ore','deepslate_gold_ore'],drop:'1 Raw Gold',fort:'up to 4 (≈2.2 avg)',xp:'0',smelt:'gold_ingot',use:'Golden apples and carrots, piglin bartering, powered rails, clocks.',tip:'Badlands (mesa) biomes have extra gold from Y 32 all the way up to 256.'},
emerald:{n:'Emerald',dim:'o',c:[['t',-16,480,232,1]],real:'-16 to 320, mountains only',best:'232+',pick:'iron',blocks:['emerald_ore','deepslate_emerald_ore'],drop:'1 Emerald',fort:'up to 4 (≈2.2 avg)',xp:'3–7',smelt:null,use:'Villager trading, beacon payment.',tip:'Only generates in mountain biomes, and the higher you climb, the more there is.'},
raw_iron:{n:'Iron',dim:'o',c:[['t',-24,56,16,1],['t',80,384,232,.9],['u',-64,72,0,.18]],real:'-64 to 320',best:'15 and 232',pick:'stone',blocks:['iron_ore','deepslate_iron_ore'],drop:'1 Raw Iron',fort:'up to 4 (≈2.2 avg)',xp:'0',smelt:'iron_ingot',use:'Tools, armor, buckets, rails, hoppers, anvils, iron golems.',tip:'Two peaks: underground around Y 15 and high in mountains around Y 232. Big veins with raw iron blocks hide below Y 0.'},
lapis_lazuli:{n:'Lapis Lazuli',dim:'o',c:[['t',-32,32,0,1],['u',-64,64,0,.3]],real:'-64 to 64',best:'0',pick:'stone',blocks:['lapis_ore','deepslate_lapis_ore'],drop:'4–9 Lapis',fort:'up to 36',xp:'2–5',smelt:null,use:'Enchanting (1–3 per enchant), blue dye, armor trim material.',tip:'Centred on Y 0, right where stone turns into deepslate.'},
raw_copper:{n:'Copper',dim:'o',c:[['t',-16,112,48,1]],real:'-16 to 112',best:'48',pick:'stone',blocks:['copper_ore','deepslate_copper_ore'],drop:'2–5 Raw Copper',fort:'up to 20',xp:'0',smelt:'copper_ingot',use:'Lightning rods, spyglasses, copper blocks and bulbs, copper tools and armor.',tip:'Dripstone caves have much more copper than anywhere else.'},
diamond:{n:'Diamond',dim:'o',c:[['t',-144,16,-64,1]],real:'-64 to 16',best:'-59',pick:'iron',blocks:['diamond_ore','deepslate_diamond_ore'],drop:'1 Diamond',fort:'up to 4 (≈2.2 avg)',xp:'3–7',smelt:null,use:'Diamond gear, enchanting tables, jukeboxes, copying smithing templates.',tip:'Most common at the very bottom. Diamonds rarely touch air, so strip-mining beats cave exploring. Watch for lava below Y -54.'},
netherite_scrap:{n:'Ancient Debris',dim:'n',c:[['t',8,24,16,1],['u',8,119,0,.22]],real:'8 to 119 (Nether)',best:'15',pick:'diamond',blocks:['ancient_debris_side'],drop:'1 Ancient Debris',fort:'no effect',xp:'0 (2 when smelted)',smelt:'netherite_scrap',use:'4 scrap + 4 gold = 1 Netherite Ingot for netherite gear.',tip:'Immune to explosions, so beds and TNT are the fastest way to find it at Y 15.'},
quartz:{n:'Nether Quartz',dim:'n',c:[['u',10,117,0,.7]],real:'10 to 117 (Nether)',best:'any',pick:'wooden',blocks:['nether_quartz_ore'],drop:'1 Quartz',fort:'up to 4',xp:'2–5',smelt:null,use:'Observers, comparators, daylight detectors, quartz blocks, armor trims.',tip:'Spread evenly through the whole Nether. A great source of XP.'},
gold_nugget:{n:'Nether Gold',dim:'n',c:[['u',10,117,0,.7]],real:'10 to 117 (Nether)',best:'any',pick:'wooden',blocks:['nether_gold_ore'],drop:'2–6 Gold Nuggets',fort:'up to 24',xp:'0–1',smelt:null,use:'Easy early gold. 9 nuggets make 1 ingot.',tip:'Mining it angers nearby piglins, even if you wear gold armor.'},
amethyst_shard:{n:'Amethyst',dim:'o',c:[['u',-58,30,0,.6]],real:'Geodes from -58 to 30',best:'any in range',pick:'wooden',blocks:['amethyst_block','budding_amethyst','amethyst_cluster'],drop:'4 shards per cluster',fort:'up to 16',xp:'0',smelt:null,use:'Spyglasses, tinted glass, calibrated sculk sensors, armor trims.',tip:'Budding amethyst can never be picked up, even with Silk Touch. Leave it and let clusters regrow.'}};
const PICKS={wooden:'Wooden',stone:'Stone',iron:'Iron',diamond:'Diamond'};
function depthSVG(k){const o=OI[k],ow=o.dim==='o',mn=ow?-64:0,mx=ow?320:128,W=320,H=340,L=46,T=12,B=12,ph=H-T-B,py=y=>T+(mx-y)/(mx-mn)*ph;
  const dens=y=>{let v=0;for(const[t,a,b,p,w]of o.c){if(y<a||y>b)continue;v+=t==='u'?w:w*(y<=p?(y-a)/((p-a)||1):(b-y)/((b-p)||1))}return v};
  let m=0;for(let y=mn;y<=mx;y++)m=Math.max(m,dens(y));
  const zones=ow?[[-64,-60,'#3a3a3a'],[-60,0,'#5a5a60'],[0,63,'#8a8a8e'],[63,320,'#b8cbe0']]:[[0,5,'#3a3a3a'],[5,31,'#c0502a'],[31,123,'#7a3a30'],[123,128,'#3a3a3a']];
  let s=zones.map(([a,b,c])=>`<rect x="${L}" y="${py(b)}" width="${W-L}" height="${py(a)-py(b)}" fill="${c}" opacity=".45"/>`).join('');
  for(let y=Math.ceil(mn/(ow?64:32))*(ow?64:32);y<=mx;y+=ow?64:32)s+=`<text x="${L-6}" y="${py(y)+4}" text-anchor="end">${y}</text><line x1="${L}" x2="${W}" y1="${py(y)}" y2="${py(y)}" stroke="#000" stroke-opacity=".12"/>`;
  let r='',l='';const cx=(L+W)/2,hw=(W-L)*.42;for(let y=mx;y>=mn;y-=2){const w=dens(y)/m*hw;r+=`${(cx+w).toFixed(1)},${py(y).toFixed(1)} `;l=`${(cx-w).toFixed(1)},${py(y).toFixed(1)} `+l}
  s+=`<polygon class="vio" points="${r}${l}" fill="${o.col}"/>`;
  const b=parseInt(o.best);if(!isNaN(b)){s+=`<line x1="${L}" x2="${W}" y1="${py(b)}" y2="${py(b)}" stroke="#1d7a12" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${W-6}" y="${py(b)-6}" text-anchor="end" font-weight="700" fill="#1d5a0a">best Y ${b}</text>`}
  return `<svg class="depth" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.n} spawn rate by height">${s}</svg>`}
const ORECOL={coal:'#555',redstone:'#d41a10',raw_gold:'#e8b923',emerald:'#17b244',raw_iron:'#d8b8a0',lapis_lazuli:'#2d5fbf',raw_copper:'#d27a58',diamond:'#4aedd9',netherite_scrap:'#6e4a40',quartz:'#efe6dc',gold_nugget:'#e8b923',amethyst_shard:'#9a5cc6'};
Object.keys(OI).forEach(k=>OI[k].col=ORECOL[k]);
const chartRow=k=>ORES.find(r=>r[0]===k);
function oreLeft(k){const o=OI[k],r=chartRow(k);
  return `${floaters('✦✧⋆✦·✧',12)}${bigItem(TEX['item_'+k])}<h2 id="ztitle">${o.n}</h2><div class="zmeta">Chart: <b>${r[1].join(' & ')}</b> · range ${r[2]}${r[4]?' · Nether':''}</div>`}
function oreRight(k){const o=OI[k],ing=o.smelt;
  const facts=[[TEX['item_'+o.pick+'_pickaxe'],'Pickaxe needed',PICKS[o.pick]+' or better'],[TEX['item_'+k],'Drops',o.drop],[TEX.item_netherite_pickaxe,'With Fortune III',o.fort],[null,'XP from mining',o.xp]];
  if(ing)facts.push([TEX['item_'+ing],'Smelts into',ing.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())]);
  return `<h3 class="zh">Ore details</h3><div class="zgrid">
  <section class="zc zdepth"><h3>Where it spawns</h3>${depthSVG(k)}<p class="small">Wider means more common. Full range: ${o.real}. The chart gives a simplified range.</p></section>
  <section class="zc"><h3>The ore block${o.blocks.length>1?'s':''}</h3><div class="blocks">${o.blocks.map(b=>`<figure><img src="${TEX['block_'+b]}" alt=""><figcaption>${b.replace(/_side$/,'').replace(/_/g,' ')}</figcaption></figure>`).join('')}</div></section>
  <section class="zc"><h3>Mining it</h3><div class="facts2">${facts.map(([u,t,v],i)=>`<div style="animation-delay:${i*80}ms">${u?`<img src="${u}" alt="">`:'<span class="xp">XP</span>'}<span><small>${t}</small><b>${v}</b></span></div>`).join('')}</div></section>
  <section class="zc"><h3>What it's for</h3><p>${o.use}</p></section>
  <section class="zc"><h3>Tip</h3><p>${o.tip}</p></section></div>`}
const OZ=Zoomer({poster:$('#ores'),theme:'t-ore',order:ORES.map(r=>r[0]),key:c=>c.dataset.k,target:c=>c.querySelector('.oi img'),cellFor:k=>document.querySelector(`.ore[data-k="${k}"]`),left:oreLeft,right:oreRight});
$('#ogrid').addEventListener('click',e=>{const c=e.target.closest('.ore');if(c)OZ.open(c)});
$('#ogrid').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.ore');if(!c)return;e.preventDefault();OZ.open(c)});

}
if($('#trims')||$('#home')){
/* ---------- 4. Armor trims ---------- */
const PATS=['sentry','vex','wild','coast','dune','wayfinder','raiser','shaper','host','ward','silence','tide','snout','rib','eye','spire'];
const pal=n=>{const c=cv(8,1),x=c.getContext('2d');x.drawImage(IMG['pal_'+n],0,0);return x.getImageData(0,0,8,1).data};
const KEY=pal('trim_palette');
function recolor(img,mat){const P=pal(mat),c=cv(64,32),x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,64,32),D=d.data;
  for(let i=0;i<D.length;i+=4){if(!D[i+3])continue;for(let j=0;j<8;j++)if(D[i]===KEY[j*4]&&D[i+1]===KEY[j*4+1]&&D[i+2]===KEY[j*4+2]){D[i]=P[j*4];D[i+1]=P[j*4+1];D[i+2]=P[j*4+2];break}}
  x.putImageData(d,0,0);return c}
const SKIN=[[8,8,8,8,4,0],[40,8,8,8,4,0],[20,20,8,12,4,8],[44,20,4,12,0,8],[36,52,4,12,12,8],[4,20,4,12,4,20],[20,52,4,12,8,20]];
const L1=[[8,8,8,8,4,0],[20,20,8,12,4,8],[44,20,4,12,0,8],[44,20,4,12,12,8,1],[4,20,4,12,4,20],[4,20,4,12,8,20,1]];
const L2=[[20,20,8,12,4,8],[4,20,4,12,4,20],[4,20,4,12,8,20,1]];
const blit=(x,src,parts)=>{for(const[sx,sy,w,h,dx,dy,f]of parts){if(f){x.save();x.translate(dx+w,dy);x.scale(-1,1);x.drawImage(src,sx,sy,w,h,0,0,w,h);x.restore()}else x.drawImage(src,sx,sy,w,h,dx,dy,w,h)}};
function fig(mat,pat){const c=cv(16,32),x=c.getContext('2d');
  blit(x,IMG.steve,SKIN);blit(x,IMG.arm2,L2);blit(x,recolor(IMG['trim_'+pat+'_leggings'],mat),L2);blit(x,IMG.arm1,L1);blit(x,recolor(IMG['trim_'+pat],mat),L1);
  return c.toDataURL()}
const MATS=[['REDSTONE','redstone'],['IRON','iron'],['COPPER','copper'],['GOLD','gold'],['EMERALD','emerald'],['DIAMOND','diamond'],['LAPIS LAZULI','lapis'],['AMETHYST','amethyst'],['QUARTZ','quartz'],['NETHERITE','netherite']];
if($('#pv-trims'))$('#pv-trims').innerHTML=[['gold','silence'],['diamond','ward'],['redstone','rib'],['amethyst','eye']].map(([m,p])=>`<span class="hf"><img src="${fig(m,p)}" alt=""></span>`).join('');
if($('#trims'))$('#trims').innerHTML=MATS.map(([name,m],mi)=>`<div class="tp"><h3>${name} TRIMS</h3><div class="figs">${PATS.map((pn,i)=>`<span class="fg" tabindex="0" role="button" data-k="${mi}-${pn}" aria-label="Zoom in on ${pn} trim, ${name.toLowerCase()}"><img alt="${pn} trim" src="${fig(m,pn)}" style="animation-delay:${-((i*0.31+mi*0.17)%2.6).toFixed(2)}s"><span>${pn[0].toUpperCase()+pn.slice(1)}</span></span>`).join('')}</div></div>`).join('');
/* ---------- trims zoom-in: figure, then single armor pieces ---------- */
if($('#trims')){
const SKINB=[[24,8,8,8,4,0],[56,8,8,8,4,0],[32,20,8,12,4,8],[52,20,4,12,12,8],[44,52,4,12,0,8],[12,20,4,12,8,20],[28,52,4,12,4,20]];
const PART={front:{helmet:[[8,8,8,8,4,0]],chest:[[20,20,8,12,4,8],[44,20,4,12,0,8],[44,20,4,12,12,8,1]],boots:[[4,20,4,12,4,20],[4,20,4,12,8,20,1]],legs:L2},
            back:{helmet:[[24,8,8,8,4,0]],chest:[[32,20,8,12,4,8],[52,20,4,12,12,8],[52,20,4,12,0,8,1]],boots:[[12,20,4,12,8,20],[12,20,4,12,4,20,1]],legs:[[32,20,8,12,4,8],[12,20,4,12,8,20],[12,20,4,12,4,20,1]]}};
const PIECES=['helmet','chest','legs','boots'];
const ARMORS=[
 {k:'netherite',n:'Netherite',l1:'arm1',l2:'arm2',it:'netherite',same:'netherite',st:[[3,407],[8,592],[6,555],[3,481]],tough:3,kb:'10%'},
 {k:'diamond',n:'Diamond',l1:'eq1_diamond',l2:'eq2_diamond',it:'diamond',same:'diamond',st:[[3,363],[8,528],[6,495],[3,429]],tough:2,kb:'0%'},
 {k:'iron',n:'Iron',l1:'eq1_iron',l2:'eq2_iron',it:'iron',same:'iron',st:[[2,165],[6,240],[5,225],[2,195]],tough:0,kb:'0%'},
 {k:'gold',n:'Gold',l1:'eq1_gold',l2:'eq2_gold',it:'golden',same:'gold',st:[[2,77],[5,112],[3,105],[1,91]],tough:0,kb:'0%'},
 {k:'copper',n:'Copper',l1:'eq1_copper',l2:'eq2_copper',it:'copper',same:'copper',st:[[2,121],[4,176],[3,165],[1,143]],tough:0,kb:'0%',note:'Copper armor arrived in 1.21.9.'},
 {k:'chainmail',n:'Chainmail',l1:'eq1_chainmail',l2:'eq2_chainmail',it:'chainmail',st:[[2,165],[5,240],[4,225],[1,195]],tough:0,kb:'0%',note:'Chainmail can\'t be crafted; get it from trades, mobs and chests.'},
 {k:'leather',n:'Leather',l1:'eq1_leather',l2:'eq2_leather',it:'leather',dye:'#a06540',st:[[1,55],[3,80],[2,75],[1,65]],tough:0,kb:'0%',note:'Leather can be dyed any colour; this is the undyed brown.'},
 {k:'turtle',n:'Turtle Shell',l1:'eq1_turtle_scute',it:'turtle',pieces:['helmet'],st:[[2,275]],tough:0,kb:'0%',note:'Only a helmet exists. It gives 10 s of Water Breathing after you leave water.'}];
let AR=ARMORS[0];
const piecesOf=A=>A.pieces||PIECES;
const ITN={helmet:'helmet',chest:'chestplate',legs:'leggings',boots:'boots'};
const tint=(img,col)=>{const c=cv(img.width,img.height),x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(img,0,0);x.globalCompositeOperation='source-over';return c};
const lcache={};
function layer(A,n){const key=A.k+n;if(key in lcache)return lcache[key];const base=IMG[n===1?A.l1:A.l2];if(!base)return lcache[key]=null;
  if(!A.dye)return lcache[key]=base;const c=tint(base,A.dye),ov=IMG[`eq${n}_leather_overlay`];if(ov)c.getContext('2d').drawImage(ov,0,0);return lcache[key]=c}
const icache={};
function itemURL(A,p){const key=A.k+p;if(icache[key])return icache[key];const name=A.k==='turtle'?'turtle_helmet':`${A.it}_${ITN[p]}`;let u=TEX['item_'+name];
  if(A.dye&&IMG['item_'+name]){const c=tint(IMG['item_'+name],A.dye),ov=IMG[`item_${name}_overlay`];if(ov)c.getContext('2d').drawImage(ov,0,0);u=c.toDataURL()}return icache[key]=u}
const palFor=(mat,A)=>A.same===mat&&IMG['pal_'+mat+'_darker']?mat+'_darker':mat;
const PNAME={helmet:'Helmet',chest:'Chestplate',legs:'Leggings',boots:'Boots'};
const PNOTE={helmet:'Only the top of the pattern shows on a helmet, so it carries the least trim.',chest:'The chestplate carries most of the pattern, across the body and both arms.',legs:'Leggings use their own separate pattern texture, so the design differs from the rest of the set.',boots:'Boots show the very bottom of the pattern, around the feet.'};
const PINFO={sentry:['Pillager Outpost chests','cobblestone'],vex:['Woodland Mansion chests','cobblestone'],wild:['Jungle Temple chests','mossy_cobblestone'],coast:['Shipwreck chests','cobblestone'],dune:['Desert Pyramid chests','sandstone'],wayfinder:['Trail Ruins, by brushing suspicious gravel','terracotta'],raiser:['Trail Ruins, by brushing suspicious gravel','terracotta'],shaper:['Trail Ruins, by brushing suspicious gravel','terracotta'],host:['Trail Ruins, by brushing suspicious gravel','terracotta'],ward:['Ancient City chests','cobbled_deepslate'],silence:['Ancient City chests (the rarest template)','cobbled_deepslate'],tide:['Dropped by Elder Guardians in Ocean Monuments','prismarine'],snout:['Bastion Remnant chests','blackstone'],rib:['Nether Fortress chests','netherrack'],eye:['Stronghold chests','end_stone'],spire:['End City chests','purpur_block']};
const MITEM={redstone:'redstone',iron:'iron_ingot',copper:'copper_ingot',gold:'gold_ingot',emerald:'emerald',diamond:'diamond',lapis:'lapis_lazuli',amethyst:'amethyst_shard',quartz:'quartz',netherite:'netherite_ingot'};
const cap=w=>w.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const tcache={},ccache={};
const trimCv=(pat,leg,mat)=>{const k=pat+leg+mat;return tcache[k]||(tcache[k]=recolor(IMG['trim_'+pat+(leg?'_leggings':'')],mat))};
// draw any combination: one piece or the full set, front or back, with or without the player
function compose(mat,pat,{piece=null,back=false,skin=true,trim=true,armor=AR}={}){
  const A=armor,key=[A.k,mat,pat,piece,back,skin,trim].join('|');if(ccache[key])return ccache[key];
  const c=cv(16,32),x=c.getContext('2d'),P=PART[back?'back':'front'],want=p=>piecesOf(A).includes(p)&&(!piece||piece===p),pn=palFor(mat,A),l1=layer(A,1),l2=layer(A,2);
  if(skin)blit(x,IMG.steve,back?SKINB:SKIN);
  if(want('legs')&&l2){blit(x,l2,P.legs);if(trim)blit(x,trimCv(pat,1,pn),P.legs)}
  for(const p of ['chest','boots','helmet'])if(want(p)&&l1){blit(x,l1,P[p]);if(trim)blit(x,trimCv(pat,0,pn),P[p])}
  return ccache[key]=c}
const url=c=>c.toDataURL();
const BB={};PIECES.forEach(p=>{const c=compose('iron','sentry',{piece:p,skin:false,trim:false,armor:ARMORS[0]}),d=c.getContext('2d').getImageData(0,0,16,32).data;let x0=16,y0=32,x1=0,y1=0;
  for(let i=0;i<512;i++)if(d[i*4+3]){const x=i%16,y=i>>4;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1)}BB[p]={x0,y0,x1,y1}});
const crop=(c,b)=>{const w=b.x1-b.x0,h=b.y1-b.y0,o=cv(w,h);o.getContext('2d').drawImage(c,b.x0,b.y0,w,h,0,0,w,h);return o};
const pimg=(mat,pat,q,box,opt={})=>{const b=BB[q],w=b.x1-b.x0,h=b.y1-b.y0,s=Math.max(1,Math.floor(Math.min(box/w,box*1.2/h)));return `<img src="${url(crop(compose(mat,pat,{piece:q,skin:false,...opt}),b))}" width="${w*s}" height="${h*s}" alt="">`};
const parse=k=>{const[mi,pat]=k.split('-');return{mi:+mi,pat,mat:MATS[+mi][1],mname:cap(MATS[+mi][0].toLowerCase())}};
const T={k:null,piece:null};
const slot=(u,label,extra='')=>`<span class="slot" title="${label}">${u?`<img src="${u}" alt="${label}" ${extra}>`:''}</span>`;
function trimLeft(k){
  if(T.k!==k){T.k=k;T.piece=null}
  const{pat,mat,mname}=parse(k);
  const hots=['legs','chest','helmet','boots'].filter(p=>piecesOf(AR).includes(p)).map(p=>{const b=BB[p];return `<button class="hot" data-piece="${p}" style="left:${b.x0/16*100}%;top:${b.y0/32*100}%;width:${(b.x1-b.x0)/16*100}%;height:${(b.y1-b.y0)/32*100}%" aria-label="Zoom into the ${PNAME[p].toLowerCase()}"><span>${PNAME[p]}</span></button>`}).join('');
  return `${floaters('✦✧⋆✦·✧',12)}<div class="zbig" id="zbig"><div class="zfig" id="zfig"><img class="full" src="${url(compose(mat,pat))}" alt=""><img class="part" alt=""></div>${hots}</div>
  <h2 id="ztitle">${cap(pat)} trim</h2><div class="zmeta" id="zsub">${mname} on ${AR.n} armor · tap a piece to zoom in</div>
  <button class="unpiece" data-unpiece="1" hidden>← Full armor</button>`}
function trimRight(k){
  const{pat,mat,mi,mname}=parse(k),[where,blk]=PINFO[pat],mi_=TEX['item_'+MITEM[mat]],tpl=TEX['item_'+pat+'_armor_trim_smithing_template'],p=T.piece;
  const palC=cv(8,1);palC.getContext('2d').drawImage(IMG['pal_'+palFor(mat,AR)],0,0);const pd=palC.getContext('2d').getImageData(0,0,8,1).data;
  const sw=[...Array(8)].map((_,i)=>`<i style="background:rgb(${pd[i*4]},${pd[i*4+1]},${pd[i*4+2]});animation-delay:${i*50}ms"></i>`).join('');
  const recipe=pc=>`<div class="smith">${slot(tpl,cap(pat)+' template')}<b>+</b>${slot(itemURL(AR,pc),AR.n+' '+PNAME[pc])}<b>+</b>${slot(mi_,mname)}<b class="eq">→</b>${`<span class="slot" title="Trimmed ${PNAME[pc]}">${pimg(mat,pat,pc,40).replace('<img ','<img class="fit" ')}</span>`}</div>`;
  const PS=piecesOf(AR),main=PS.includes('chest')?'chest':PS[0];
  if(p){const[ar,dur]=AR.st[PS.indexOf(p)];
    return `<h3 class="zh">${AR.n} ${PNAME[p]} · ${cap(pat)} · ${mname}</h3><div class="zgrid">
    <section class="zc zwide"><h3>Front and back</h3><div class="views"><figure>${pimg(mat,pat,p,130)}<figcaption>Front</figcaption></figure><figure>${pimg(mat,pat,p,130,{back:true})}<figcaption>Back</figcaption></figure><figure>${pimg(mat,pat,p,130,{trim:false})}<figcaption>Without trim</figcaption></figure></div><p>${PNOTE[p]}</p></section>
    <section class="zc"><h3>Smithing recipe</h3>${recipe(p)}<p class="small">Smithing Table: template + ${PNAME[p].toLowerCase()} + ${mname.toLowerCase()}. The template is used up each time.</p></section>
    <section class="zc"><h3>Armor stats</h3><div class="stats2"><div><b>${ar}</b><small>armor points</small></div><div><b>${AR.tough}</b><small>toughness</small></div><div><b>${AR.kb}</b><small>knockback resistance</small></div><div><b>${dur}</b><small>durability</small></div></div><p class="small">Trims are cosmetic only; they don't change any stats.${AR.note?' '+AR.note:''}</p></section>
    <section class="zc zwide"><h3>Other pieces</h3><div class="pieces">${PS.map(q=>`<button data-piece="${q}" aria-pressed="${q===p}"><span class="pv">${pimg(mat,pat,q,64)}</span><span>${PNAME[q]}</span></button>`).join('')}<button data-unpiece="1"><span class="pv"><img src="${url(compose(mat,pat))}" width="36" height="72" alt=""></span><span>Full armor</span></button></div></section></div>`}
  return `<h3 class="zh">Trim details</h3><div class="zgrid">
  <section class="zc zwide"><h3>Zoom into a piece</h3><div class="pieces">${PS.map(q=>`<button data-piece="${q}"><span class="pv">${pimg(mat,pat,q,64)}</span><span>${PNAME[q]}</span></button>`).join('')}</div></section>
  <section class="zc"><h3>${cap(pat)} template</h3><div class="row2">${slot(tpl,cap(pat)+' template')}<p>Found in <b>${where}</b>.</p></div><p class="small" style="margin-top:12px">Duplicate it before you use it:</p><div class="smith">${slot(TEX.item_diamond,'7 Diamonds')}<em>×7</em><b>+</b>${slot(tpl,'template')}<b>+</b>${slot(TEX['block_'+blk],cap(blk),'class="blk"')}<b class="eq">→</b>${slot(tpl,'2 templates')}<em>×2</em></div></section>
  <section class="zc"><h3>${mname} as a trim</h3><div class="row2">${slot(mi_,mname)}<p>Uses <b>${cap(MITEM[mat])}</b> in the smithing table.</p></div><div class="pal">${sw}</div><p class="small">The game recolours the grey pattern with these 8 shades.${palFor(mat,AR)!==mat?` On ${AR.n.toLowerCase()} armor the game swaps in this darker set so the trim still stands out.`:''}</p></section>
  <section class="zc zwide"><h3>Smithing recipe</h3>${recipe(main)}<p class="small">Repeat for each piece. Every piece can use a different pattern and material.</p></section>
  <section class="zc zwide"><h3>${cap(pat)} in every material</h3><div class="mats">${MATS.map(([n,m],j)=>`<button data-mat="${j}" aria-pressed="${j===mi}"><img src="${url(compose(m,pat))}" alt=""><span>${cap(n.toLowerCase())}</span></button>`).join('')}</div></section>
  <section class="zc zwide"><h3>${cap(pat)} ${mname.toLowerCase()} on every armor</h3><div class="mats">${ARMORS.map(A=>`<button data-armor="${A.k}" aria-pressed="${A===AR}"><img src="${url(compose(mat,pat,{armor:A}))}" alt=""><span>${A.n}</span></button>`).join('')}</div>${AR.note?`<p class="small">${AR.note}</p>`:''}</section></div>`}
let TZ;
function pieceTransform(p){const f=$('#zfig'),W=f.clientWidth,H=f.clientHeight,u=W/16,b=BB[p],bw=(b.x1-b.x0)*u,bh=(b.y1-b.y0)*u,cx=(b.x0+b.x1)/2*u,cy=(b.y0+b.y1)/2*u,s=Math.min(W*1.5/bw,H*.9/bh);
  return `translate(${W/2-cx*s}px,${H/2-cy*s}px) scale(${s})`}
function showPiece(p){
  if(TZ.busy)return;const{pat,mat,mname}=parse(TZ.cur),f=$('#zfig'),full=f.querySelector('.full'),part=f.querySelector('.part'),from=getComputedStyle(f).transform;
  T.piece=p;part.src=url(compose(mat,pat,{piece:p,skin:false}));$('#zbig').classList.add('pz');$('#zbig').classList.remove('idle');
  $('#ztitle').textContent=AR.n+' '+PNAME[p];$('#zsub').textContent=`${cap(pat)} trim · ${mname}`;document.querySelector('.unpiece').hidden=false;
  const to=pieceTransform(p),T_=RM?0:620;
  f.animate([{transform:from==='none'?'none':from},{transform:to}],{duration:T_,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
  full.animate([{opacity:getComputedStyle(full).opacity},{opacity:0}],{duration:T_,fill:'forwards'});part.animate([{opacity:getComputedStyle(part).opacity},{opacity:1}],{duration:T_,fill:'forwards'});
  TZ.refresh();$('#zpanel').scrollTop=0}
function hidePiece(){
  if(!T.piece||TZ.busy)return false;const{pat,mname}=parse(TZ.cur),f=$('#zfig'),T_=RM?0:560;T.piece=null;
  f.getAnimations().forEach(a=>a.commitStyles&&a.commitStyles());
  f.animate([{transform:getComputedStyle(f).transform},{transform:'none'}],{duration:T_,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
  f.querySelector('.full').animate([{opacity:0},{opacity:1}],{duration:T_,fill:'forwards'});f.querySelector('.part').animate([{opacity:1},{opacity:0}],{duration:T_,fill:'forwards'});
  setTimeout(()=>{$('#zbig').classList.remove('pz');$('#zbig').classList.add('idle')},T_);
  $('#ztitle').textContent=cap(pat)+' trim';$('#zsub').textContent=`${mname} on ${AR.n} armor · tap a piece to zoom in`;document.querySelector('.unpiece').hidden=true;
  TZ.refresh();$('#zpanel').scrollTop=0;return true}
const order=[...document.querySelectorAll('#trims .fg')].map(e=>e.dataset.k);
TZ=Zoomer({poster:$('#trims'),theme:'t-trim',order,key:c=>c.dataset.k,target:c=>c.querySelector('img'),cellFor:k=>document.querySelector(`#trims .fg[data-k="${k}"]`),left:trimLeft,right:trimRight,esc:hidePiece,
  onButton:(b,k)=>{if(b.dataset.piece){if(T.piece===b.dataset.piece)return;showPiece(b.dataset.piece)}else if(b.dataset.unpiece)hidePiece();
    else if(b.dataset.mat!==undefined){const{pat}=parse(k);TZ.jump(`${b.dataset.mat}-${pat}`)}else if(b.dataset.armor)setArmor(b.dataset.armor)}});
$('#trims').addEventListener('click',e=>{const c=e.target.closest('.fg');if(c)TZ.open(c)});
function renderChart(anim){document.querySelectorAll('#trims .fg').forEach((f,i)=>{const[mi,pat]=f.dataset.k.split('-'),img=f.querySelector('img');img.src=url(compose(MATS[+mi][1],pat));
  f.setAttribute('aria-label',`Zoom in on ${pat} trim, ${MATS[+mi][0].toLowerCase()}, on ${AR.n.toLowerCase()} armor`);
  if(anim&&!RM)img.animate([{transform:'scaleX(0)',opacity:.3},{transform:'scaleX(1)',opacity:1}],{duration:340,delay:(i%16)*22+Math.floor(i/16)*45,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})})}
function renderSel(){$('#armsel').innerHTML=ARMORS.map(A=>`<button data-a="${A.k}" aria-pressed="${A===AR}"><img src="${itemURL(A,A.pieces?'helmet':'chest')}" alt=""><span>${A.n}</span></button>`).join('')}
function setArmor(k){const A=ARMORS.find(a=>a.k===k);if(!A||A===AR)return;AR=A;renderSel();renderChart(true);
  if(!$('#zoom').hidden&&TZ.cur){T.piece=null;T.k=null;TZ.jump(TZ.cur)}}
$('#armsel').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setArmor(b.dataset.a)});
renderSel();renderChart(false);
$('#trims').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.fg');if(!c)return;e.preventDefault();TZ.open(c)});
}

}


/* ---------- home page previews ---------- */
if($('#home')){
  const gl=u=>`<span class="hi"><img src="${u}" alt=""><i class="gl" style="-webkit-mask-image:url(${u});mask-image:url(${u})"></i></span>`;
  $('#pv-ench').innerHTML=['netherite_sword','netherite_chestplate','netherite_pickaxe','mace'].map((t,i)=>gl(TEX['item_'+t])).join('');
  $('#pv-brew').innerHTML=[['potion','#f82423'],['splash_potion','#7cafc6'],['potion','#22ff4c'],['lingering_potion','#cd5cab']].map(([k,c])=>`<span class="hi"><img src="${potion(k,c)}" alt=""></span>`).join('');
  $('#pv-ores').innerHTML=['diamond','emerald','raw_gold','redstone'].map(t=>`<span class="hi"><img src="${TEX['item_'+t]}" alt=""></span>`).join('');
}

/* ---------- replay entrance animations when each chart scrolls into view ---------- */
const seen=new Set();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting||seen.has(e.target))return;seen.add(e.target);e.target.classList.add('play');if(e.target.id==='ores'&&countUp)countUp()}),{threshold:.2});
['#ench','#brew','#ores'].forEach(s=>{const el=$(s);if(el)io.observe(el)});
});
}