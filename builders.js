/* Builder charts: roofs, circles, arches, paths. Uses the shared zoom engine from app.js (window.MC). */
(function(){
function start(){
const{Zoomer,floaters,cv,IMG,RM,$}=window.MC;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

/* ---------- block shapes (in 16ths of a block) ---------- */
const SUB={F:[[0,0,16,16]],b:[[0,8,16,8]],t:[[0,0,16,8]],'/':[[0,8,16,8],[8,0,8,8]],'\\':[[0,8,16,8],[0,0,8,8]],
  J:[[0,0,16,8],[8,8,8,8]],L:[[0,0,16,8],[0,8,8,8]],l:[[0,0,4,16]],r:[[12,0,4,16]],h:[[0,0,16,4]],u:[[0,12,16,4]],
  W:[[0,0,16,16]],R:[[0,0,16,16]],Y:[[0,0,16,16]],C:[[0,0,16,16]],c:[[0,0,16,16]]};
const KIND=ch=>'Fbt'.includes(ch)?(ch==='F'?'full':'slab'):'/\\JL'.includes(ch)?'stair':'lrhu'.includes(ch)?'trapdoor':ch==='W'?'wall':ch==='R'?'center':ch==='Y'?'edge':ch==='C'?'circle':'';
const STYLE={full:['#f4df2a','#8f7d0c'],slab:['#f4df2a','#8f7d0c'],stair:['#f4df2a','#8f7d0c'],trapdoor:['#f4df2a','#8f7d0c'],center:['#e31b1b','#8e0c0c'],edge:['#f4df2a','#8f7d0c'],circle:['#8a1c8a','#5a0d5a']};
const dims=g=>({W:Math.max(...g.map(r=>r.length)),H:g.length});
const ch=(g,x,y)=>(g[y]||'')[x]||'.';
// vector diagram in the chart's own style
function svgOf(g,{anim=false,cls='blk',delayBase=0}={}){
  const{W,H}=dims(g);let out='';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=ch(g,x,y),k=KIND(c);if(!k)continue;
    const d=anim?` style="animation-delay:${delayBase+((H-y)*45+x*6)}ms"`:'';
    if(k==='wall'){out+=`<rect class="bk" x="${x}" y="${y}" width="1.01" height="1.01" fill="${(x+y)%2?'#1db923':'#24c82b'}"${d}/>`;continue}
    const[f,s]=STYLE[k];const p=SUB[c].map(([a,b,w,h])=>`M${x+a/16} ${y+b/16}h${w/16}v${h/16}h${-w/16}z`).join('');
    out+=`<path class="bk" d="${p}" fill="${f}" stroke="${s}" stroke-width=".07"${d}/>`}
  return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`}
// real-texture render: 16 px per block, so every texture shows at native size
function texCanvas(g,texFor,upto=Infinity,order=null){
  const{W,H}=dims(g),c=cv(W*16,H*16),x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const cells=order||cellOrder(g);
  cells.slice(0,upto).forEach(([cx,cy])=>{const code=ch(g,cx,cy),img=IMG['block_'+texFor(code)];if(!img)return;
    for(const[a,b,w,h]of SUB[code])x.drawImage(img,a,b,w,h,cx*16+a,cy*16+b,w,h)});
  return c}
const cellOrder=g=>{const{W,H}=dims(g),o=[];for(let y=H-1;y>=0;y--)for(let x=0;x<W;x++)if(KIND(ch(g,x,y)))o.push([x,y]);return o};
// animate a build, block by block
const anims=new WeakMap();
function playBuild(canvas,g,texFor,order){
  if(!canvas)return;const ctx=canvas.getContext('2d'),cells=order||cellOrder(g),n=cells.length;
  const{W,H}=dims(g);canvas.width=W*16;canvas.height=H*16;
  const sc=Math.min(3,560/(W*16),340/(H*16));canvas.style.width=Math.round(W*16*sc)+'px';
  if(RM){ctx.drawImage(texCanvas(g,texFor,Infinity,cells),0,0);return}
  const id={};anims.set(canvas,id);const t0=performance.now(),T=Math.min(2600,300+n*22);
  const step=t=>{if(anims.get(canvas)!==id)return;const k=Math.min(n,Math.ceil((t-t0)/T*n));ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(texCanvas(g,texFor,k,cells),0,0);if(k<n)requestAnimationFrame(step)};
  requestAnimationFrame(step)}
const count=g=>{const n={full:0,slab:0,stair:0,trapdoor:0,wall:0,center:0,edge:0,circle:0};g.forEach(r=>[...r].forEach(c=>{const k=KIND(c);if(k)n[k]++}));return n};
const mirror=half=>half.map(r=>{const m={'/':'\\','\\':'/',J:'L',L:'J',l:'r',r:'l'};return r+[...r.slice(0,-1)].reverse().map(c=>m[c]||c).join('')});
const matButtons=(mats,cur)=>`<div class="mpick">${mats.map((m,i)=>`<button data-mat="${i}" aria-pressed="${i===cur}"><img src="${TEXU(m[1])}" alt=""><span>${m[0]}</span></button>`).join('')}</div>`;
const TEXU=n=>TEX['block_'+n];
const countChips=n=>Object.entries(n).filter(([,v])=>v).map(([k,v],i)=>`<div style="animation-delay:${i*70}ms"><b>${v}</b><small>${{full:'full blocks',slab:'slabs',stair:'stairs',trapdoor:'trapdoors',wall:'wall blocks',center:'centre blocks',edge:'edge blocks',circle:'blocks'}[k]}</small></div>`).join('');

/* ---------- generic zoom wiring for a chart of shapes ---------- */
function shapeZoom({poster,theme,order,getGrid,title,meta,right,after,onButton,cellSel='[data-k]',targetSel='svg'}){
  const left=k=>{const g=getGrid(k),{W,H}=dims(g);return `${floaters('▪▫■□▪',12)}<div class="zbig shape" id="zbig" style="--ar:${W/H}">${svgOf(g,{anim:true,cls:'blk zsvg'})}</div><h2 id="ztitle">${title(k)}</h2><div class="zmeta">${meta(k)}</div>`};
  const Z=Zoomer({poster,theme,order,key:c=>c.dataset.k,target:c=>targetSel?c.querySelector(targetSel)||c:c,cellFor:k=>poster.querySelector(`${cellSel}[data-k="${k}"]`),left,right,after,onButton:(b,k)=>onButton&&onButton(b,k,Z)});
  poster.addEventListener('click',e=>{const c=e.target.closest(cellSel);if(c&&poster.contains(c))Z.open(c)});
  poster.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest(cellSel);if(!c)return;e.preventDefault();Z.open(c)});
  return Z}

/* ================= ROOFS ================= */
function roofGrid(hs,{base=0,wall=[1,hs.length-2]}){
  const n=hs.length,Hh=hs.map(h=>h+2*base),rows=Math.ceil(Math.max(...Hh)/2),cols=[];
  for(let x=0;x<n;x++){const h=Hh[x],hl=x>0?Hh[x-1]:h-2,hr=x<n-1?Hh[x+1]:h-2,col=Array(rows).fill('.'),top=Math.ceil(h/2)-1;
    let c;if(h%2)c='b';else if(h-hl>=2&&hr>=h)c='/';else if(h-hr>=2&&hl>=h)c='\\';else c='F';col[top]=c;
    const low=Math.min(hl,hr);for(let r=Math.ceil(low/2);r<top;r++)if(r>=0)col[r]='F';
    let first=top;while(first>0&&col[first-1]!=='.')first--;
    if(x>=wall[0]&&x<=wall[1])for(let r=0;r<first;r++)col[r]='W';
    cols.push(col)}
  const g=[];for(let r=rows-1;r>=0;r--)g.push(cols.map(c=>c[r]).join(''));return g}
const sym=a=>a.concat(a.slice(0,-1).reverse());
const arc=(n,R,lift)=>{const c=(n-1)/2;return[...Array(n)].map((_,x)=>Math.max(2,Math.round(2*Math.sqrt(Math.max(0,R*R-(x-c)*(x-c))))+lift))};
const ROOFS=[
 ['aframe','A Frame',roofGrid(sym([2,6,10,14,18,22,26]),{base:0,wall:[1,11]}),'Very steep sides that reach almost to the ground. Great for cabins and alpine builds.','63°, rising 2 blocks for every 1 across'],
 ['gable','Gable',roofGrid(sym([2,4,6,8,10,12,14,16,18]),{base:3,wall:[1,15]}),'The classic roof: two equal 45° sides meeting at a ridge. Fits almost any house.','45°, 1 up for 1 across'],
 ['gambrel','Gambrel',roofGrid(sym([2,6,10,14,16,18,20]),{base:3,wall:[1,11]}),'Two slopes per side, steep below and gentler above. The barn roof, with a roomy attic.','63° lower, 45° upper'],
 ['clere','Clerestory',roofGrid([8,9,10,11,12,13,14,15,16,26,24,22,20,18,16,14,12],{base:2,wall:[1,15]}),'Two roof levels with a wall between them, ideal for a strip of high windows that lights the middle of a room.','27° low side, 45° high side'],
 ['mono','Mono-pitched',roofGrid([4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],{base:2,wall:[1,15]}),'A single slope, also called a shed or skillion roof. Simple, modern and quick to build.','27°, 1 up for 2 across'],
 ['curved','Curved',roofGrid(arc(15,7.3,2),{base:3,wall:[1,13]}),'A smooth arch like a greenhouse, hangar or Quonset hut.','follows a circle'],
 ['mansard','Mansard',roofGrid([13,17,19,21,21,21,21,21,21,21,19,17,13],{base:2,wall:[0,12]}),'Steep sides with an almost flat top. A French style that gives the top floor full headroom.','steep sides, flat slab top'],
 ['saltbox','Saltbox',roofGrid([2,4,6,8,10,12,14,16,18,20,22,20,18,16,14,12],{base:2,wall:[1,14]}),'A gable with one long side and one short side. Colonial style; the long side faces the weather.','45°, uneven sides'],
 ['mshape','M-Shaped',roofGrid([2,4,6,8,10,12,10,8,10,12,10,8,6,4,2],{base:3,wall:[1,13]}),'Two gables side by side sharing a valley. Covers a wide building without a very tall roof.','45°, double ridge'],
 ['lowgable','Gable (Lower Pitch)',roofGrid(sym([2,3,4,5,6,7,8,9,10]),{base:3,wall:[1,15]}),'A gentler gable made with slabs and full blocks. Good for wide or low buildings.','27°, 1 up for 2 across'],
 ['butterfly','Butterfly',roofGrid(sym([16,15,14,13,12,11,10,9,8]).reverse(),{base:3,wall:[1,15]}),'Both sides slope down to a central valley. A modern look; the valley collects rain.','27°, inverted'],
];
const ROOFMATS=[['Spruce & oak','spruce_planks','oak_planks'],['Deepslate & stone','deepslate_tiles','stone_bricks'],['Brick & white','bricks','white_terracotta'],['Dark oak & birch','dark_oak_planks','birch_planks'],['Mud brick & sandstone','mud_bricks','sandstone']];
if($('#roofs')){
  const P=$('#roofs'),RM_={};ROOFS.forEach(r=>RM_[r[0]]=r);
  $('#roofgrid').innerHTML=ROOFS.map(([k,n,g],i)=>`<figure class="roof" data-k="${k}" tabindex="0" role="button" aria-label="Zoom in on the ${n} roof" style="--w:${dims(g).W}">${svgOf(g,{anim:true,delayBase:i*90})}<figcaption>${n}</figcaption></figure>`).join('');
  $('#legend-edge').innerHTML=svgOf(["...F...","../J\\..","./J.L\\.","/J...L\\"]);
  $('#legend-mid').innerHTML=svgOf(["...F...","../.\\..","./...\\.","/.....\\"]);
  let mat=0;const texFor=code=>code==='W'?ROOFMATS[mat][2]:ROOFMATS[mat][1];
  shapeZoom({poster:P,theme:'t-brown',order:ROOFS.map(r=>r[0]),getGrid:k=>RM_[k][2],title:k=>RM_[k][1]+' roof',meta:k=>`Pitch: <b>${RM_[k][4]}</b>`,
    right:k=>{const[,n,g,desc,pitch]=RM_[k],c=count(g),{W,H}=dims(g);
      return `<h3 class="zh">Roof details</h3><div class="zgrid">
      <section class="zc zwide"><h3>Build it in real blocks</h3><div class="tview"><canvas id="tcan" class="tcan"></canvas></div>${matButtons(ROOFMATS,mat)}<button class="replay" data-replay="1">▶ Replay build</button></section>
      <section class="zc"><h3>About this style</h3><p>${desc}</p><p class="small">Pitch: ${pitch}. The profile is ${W} blocks wide and ${H} tall.</p></section>
      <section class="zc"><h3>Blocks for one slice</h3><div class="stats2">${countChips(c)}</div><p class="small">Multiply by the length of your building. The middle of the roof doesn't need the underside blocks at the edge.</p></section>
      <section class="zc zwide"><h3>Tips</h3><p>Use a different material for the edge so the roof shape reads clearly. Make it bigger by continuing the same step pattern on each side.</p></section></div>`},
    after:k=>playBuild($('#tcan'),RM_[k][2],texFor),
    onButton:(b,k)=>{if(b.dataset.mat!==undefined){mat=+b.dataset.mat;$$('.mpick button').forEach(x=>x.setAttribute('aria-pressed',x===b));playBuild($('#tcan'),RM_[k][2],texFor)}else if(b.dataset.replay)playBuild($('#tcan'),RM_[k][2],texFor)}});
}

/* ================= CIRCLES ================= */
function circle(d,filled=false){const g=[],c=(d-1)/2,R=(d/2)*(d/2);const inside=(x,y)=>x>=0&&y>=0&&x<d&&y<d&&((x-c)**2+(y-c)**2<R);
  for(let y=0;y<d;y++){let row='';for(let x=0;x<d;x++){const i=inside(x,y),edge=i&&(!inside(x+1,y)||!inside(x-1,y)||!inside(x,y+1)||!inside(x,y-1));row+=edge?'C':(i&&filled?'c':'.')}g.push(row)}return g}
const DIAS=[[3,5,7,9,11,13,15,17,19,21],[23,25,27,29,31],[33,35,37,39],[41,43,45]];
if($('#circles')){
  const GW=152,gap=1,rowsY=[];let y=2;const place=[];
  DIAS.forEach(row=>{const h=Math.max(...row),w=row.reduce((a,b)=>a+b,0)+gap*(row.length-1);let x=Math.floor((GW-w)/2);const cy=y+(row.length===10?5:0)+h/2;
    row.forEach(d=>{place.push({d,x,y:Math.round(cy-d/2)});x+=d+gap});y+=h+4+(row.length===10?5:0)});
  const GH=y;let s=`<defs><pattern id="gp" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0H0V1" fill="none" stroke="#c9c9c9" stroke-width=".06"/></pattern></defs><rect width="${GW}" height="${GH}" fill="#fff"/><rect width="${GW}" height="${GH}" fill="url(#gp)"/>`;
  const cross=d=>{let o='';const m=(d-1)/2;for(let i=1;i<d-1;i++){if(i!==m)o+=`<rect x="${m}" y="${i}" width="1" height="1" fill="#a34ca3" opacity=".75"/>`;if(i%2===1&&i!==m)o+=`<rect x="${i}" y="${m}" width="1" height="1" fill="#a34ca3" opacity=".6"/>`}return o};
  place.forEach(({d,x,y},i)=>{const g=circle(d);let cells='';g.forEach((r,yy)=>[...r].forEach((c,xx)=>{if(c==='C')cells+=`<rect class="cc" x="${xx}" y="${yy}" width="1.02" height="1.02" fill="#8a1c8a" style="animation-delay:${i*70+Math.atan2(yy-(d-1)/2,xx-(d-1)/2)*60+200}ms"/>`}));
    s+=`<g class="cg" data-k="${d}" tabindex="0" role="button" aria-label="Zoom in on the ${d} block circle" transform="translate(${x} ${y})"><rect width="${d}" height="${d}" fill="transparent"/>${cross(d)}${cells}</g>`;
    const big=d>=23,lx=big?x+Math.round(d*.18):x+d/2,ly=big?y+Math.round(d*.32):y-1.2;
    s+=`<text class="lbl" x="${lx}" y="${ly}" ${big?'':'text-anchor="middle"'} font-size="${big?4.2:3.2}">${d}</text>`});
  $('#circles').innerHTML=`<svg id="csvg" viewBox="0 0 ${GW} ${GH}" shape-rendering="crispEdges">${s}</svg>`;
  const CM=[['Stone bricks','stone_bricks'],['Quartz','quartz_block_side'],['Spruce','spruce_planks'],['Deepslate tiles','deepslate_tiles'],['Bricks','bricks']];
  let mat=0,fill=false;
  const traceOrder=d=>{const g=circle(d),c=(d-1)/2,o=[];g.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='C')o.push([x,y,Math.atan2(y-c,x-c)])}));return o.sort((a,b)=>((a[2]+Math.PI*2.5)%(Math.PI*2))-((b[2]+Math.PI*2.5)%(Math.PI*2))).map(([x,y])=>[x,y])};
  const quarter=d=>{const g=circle(d),c=(d-1)/2,runs=[];for(let y=0;y<=c;y++){let n=0;for(let x=Math.ceil(c);x<d;x++)if(g[y][x]==='C')n++;if(n)runs.push(n)}return runs};
  shapeZoom({poster:$('#circles'),theme:'t-grid',order:DIAS.flat().map(String),cellSel:'.cg',targetSel:null,getGrid:k=>circle(+k),title:k=>`${k}-block circle`,meta:k=>`Radius <b>${(k/2).toFixed(1)}</b> · centre block in the middle`,
    right:k=>{const d=+k,o=circle(d),f=circle(d,true),co=count(o).circle,cf=co+count(f).circle*0+f.join('').split('c').length-1,q=quarter(d);
      return `<h3 class="zh">Circle details</h3><div class="zgrid">
      <section class="zc"><h3>Numbers</h3><div class="stats2"><div><b>${d}</b><small>diameter</small></div><div><b>${co}</b><small>blocks in the outline</small></div><div><b>${cf}</b><small>blocks to fill it</small></div><div><b>${Math.round(Math.PI*d)}</b><small>true circumference</small></div></div></section>
      <section class="zc"><h3>Build one quarter</h3><p>Start at the top centre and work outwards. Each number is how many blocks go in a row before stepping down one:</p><div class="runs">${q.map((n,i)=>`<span style="animation-delay:${i*60}ms">${n}</span>`).join('<i>↘</i>')}</div><p class="small">Repeat the same steps, mirrored, for the other three quarters.</p></section>
      <section class="zc zwide"><h3>Build it in real blocks</h3><div class="tview sq"><canvas id="tcan" class="tcan"></canvas></div>${matButtons(CM,mat)}<div class="seg2"><button data-fill="0" aria-pressed="${!fill}">Outline</button><button data-fill="1" aria-pressed="${fill}">Filled</button></div><button class="replay" data-replay="1">▶ Trace it again</button></section></div>`},
    after:k=>draw(+k),
    onButton:(b,k)=>{if(b.dataset.mat!==undefined){mat=+b.dataset.mat;$$('.mpick button').forEach(x=>x.setAttribute('aria-pressed',x===b))}if(b.dataset.fill!==undefined){fill=b.dataset.fill==='1';$$('[data-fill]').forEach(x=>x.setAttribute('aria-pressed',x===b))}if(b.dataset.mat!==undefined||b.dataset.fill!==undefined||b.dataset.replay)draw(+k)}});
  function draw(d){const g=circle(d,fill),tex=c=>c==='C'?CM[mat][1]:'smooth_stone';const o=traceOrder(d);if(fill){g.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='c')o.push([x,y])}))}
    const gg=g.map(r=>r.replace(/c/g,'C'));playBuild($('#tcan'),gg,tex,o)}
}

/* ================= ARCHES ================= */
const A=(n,rows,cat)=>({n,g:rows[0].length===5?mirror(rows):rows,cat,sym:rows[0].length===5});
const rest=(r,k)=>Array(k).fill(r);
const ARCHES=[
 A('Round',["FFFFF","FFLtt","FL...",...rest("F....",9)],'door'),
 A('Gothic',["FFFFF","FFFL.","FFL..","FL...",...rest("F....",8)],'door'),
 A('Lancet',["FFFFF","FFFF.","FFFL.","FFF..","FFL..","FF...","FL...",...rest("F....",5)],'door'),
 A('Tall round',["FFFFF","FFFFF","FFLtt","FF...","FL...",...rest("F....",7)],'door'),
 A('Ogee',["FFFFF","FFFFL","FFFL.","FFL..","FF...","FJ...",...rest("F....",6)],'door'),
 A('Cloud',["FFFFF","FFLtt","FL...","F....","Fb...","FF...","FL...",...rest("F....",5)],'door'),
 A('Keyhole',["FFFFF","FFFLt","FFF..","FFL..","FL...",...rest("F....",7)],'door'),
 A('Stepped point',["FFFFF","FFFF.","FFFb.","FFF..","FFb..","FF...","Fb...",...rest("F....",5)],'door'),
 A('Bulb',["FFFFF","FFLt.","FL...","F....","F....","FJ...","Fr...",...rest("F....",5)],'door'),
 A('Half circle',["FFFFF","FFFtt","FFt..","FL...",...rest("F....",8)],'door'),
 A('Diagonal brace',["FFFFFFFFF","FJ......F","F\\J.....F","F.\\J....F","F..\\J...F","F...\\J..F","F....\\J.F","F.....\\JF","F......\\F","F.......F","F.......F","F.......F"],'support'),
 A('Slatted',(()=>{const g=[...Array(12)].map((_,y)=>y===0?'FFFFFFFFF':'F.......F'.split(''));for(let y=1;y<12;y++)for(const off of[-4,0,4]){const x=y+off;if(x>=1&&x<=7&&y<=10){g[y][x]='\\';if(x+1<=7)g[y][x+1]='J'}}return g.map(r=>Array.isArray(r)?r.join(''):r)})(),'support'),
 A('Knee brace',["FFFFFFFFF","FFFFJ...F","FFFJ....F","FFJ.....F","FJ......F",...rest("F.......F",7)],'support'),
 A('X brace',["FFFFFFFFF","FJ.....LF","F\\J...L/F","F.\\J.L/.F","F..\\F/..F","F...F...F","F..L.J..F","F.L/.\\J.F","FL/...\\JF","F/.....\\F","F.......F","F.......F"],'support'),
 A('Corner curve',["FFFFFFFFF","F....ttFF","F......LF",...rest("F.......F",9)],'support'),
 A('Shallow brace',["FFFFF","FFFbb","FFb..","Fb...",...rest("F....",8)],'bridge'),
 A('Low arch',["FFFFF","FFFFF","FLt..",...rest("F....",9)],'bridge'),
 A('Ring',["FFFFF","FL...","F\\L..","F.\\tt","F.F..","F.F..","F.Lbb","F/...",...rest("F....",4)],'bridge'),
 A('Rail',["FFFFF","FFFFF","F....","Ftttt","Fl.r.","Fbbbb",...rest("F....",6)],'bridge'),
 A('Swoop',["FFFFFFFFF","FFFFFttFF","FFFL...LF","FFL.....F","FL......F",...rest("F.......F",7)],'bridge'),
];
const ACAT={door:'Doorway and hallway arch. Repeat it along a corridor, or vary how deep the pattern goes into the wall.',support:'A support or brace pattern. Shallow patterns like this look like structural beams; put them under bridges or between pillars.',bridge:'Good for bridges and wide halls. Widen it by adding blocks to the centre.'};
const ARCHMATS=[['Stone bricks','stone_bricks','spruce_trapdoor'],['Quartz','quartz_block_side','birch_trapdoor'],['Deepslate','deepslate_tiles','iron_trapdoor'],['Blackstone','polished_blackstone_bricks','dark_oak_trapdoor'],['Spruce','spruce_planks','spruce_trapdoor']];
if($('#arches')){
  $('#archgrid').innerHTML=ARCHES.map((a,i)=>`<div class="arch" data-k="${i}" tabindex="0" role="button" aria-label="Zoom in on the ${a.n} arch">${svgOf(a.g,{anim:true,delayBase:i*60})}</div>`).join('');
  $('#alegend').innerHTML=[['F','Full Block'],['/','Stair'],['b','Slab'],['l','Trapdoor']].map(([c,n])=>`<span>${svgOf([c])}<i>→</i>${n}</span>`).join('');
  let mat=0,wide=0,view='one';
  const widen=(a,k)=>!a.sym||!k?a.g:a.g.map(r=>{const m=(r.length-1)/2;return r.slice(0,m)+r[m].repeat(k+1)+r.slice(m+1)});
  const shown=i=>{const a=ARCHES[i],g=widen(a,wide);if(view==='hall')return g.map(r=>(r+r.slice(1)+r.slice(1)));if(view==='stack')return g.concat(g.slice(1).reverse().map(r=>r.replace(/[\/\\JLbt]/g,c=>({'/':'J','\\':'L',J:'/',L:'\\',b:'t',t:'b'}[c]))));return g};
  const texFor=c=>'lrhu'.includes(c)?ARCHMATS[mat][2]:ARCHMATS[mat][1];
  const redraw=i=>playBuild($('#tcan'),shown(i),texFor);
  shapeZoom({poster:$('#arches'),theme:'t-brown',order:ARCHES.map((_,i)=>String(i)),getGrid:k=>ARCHES[+k].g,title:k=>ARCHES[+k].n+' arch',meta:k=>({door:'Doorway & hallway',support:'Support & brace',bridge:'Bridge & wide hall'})[ARCHES[+k].cat],
    right:k=>{const a=ARCHES[+k],c=count(a.g);
      return `<h3 class="zh">Arch details</h3><div class="zgrid">
      <section class="zc zwide"><h3>Build it in real blocks</h3><div class="tview"><canvas id="tcan" class="tcan"></canvas></div>${matButtons(ARCHMATS,mat)}
      <div class="seg2"><button data-view="one" aria-pressed="${view==='one'}">Single</button><button data-view="hall" aria-pressed="${view==='hall'}">Hallway ×3</button><button data-view="stack" aria-pressed="${view==='stack'}">Stacked + flipped</button></div>
      ${a.sym?`<label class="wlab">Widen the centre: <b id="wv">${wide}</b> extra<input type="range" id="wide" min="0" max="5" value="${wide}"></label>`:'<p class="small">This pattern is one-sided, so flip it for the other side instead of widening it.</p>'}<button class="replay" data-replay="1">▶ Replay build</button></section>
      <section class="zc"><h3>Blocks</h3><div class="stats2">${countChips(c)}</div><p class="small">For one layer, ${dims(a.g).W} wide and ${dims(a.g).H} tall.</p></section>
      <section class="zc"><h3>Where to use it</h3><p>${ACAT[a.cat]}</p><p class="small">Continuing the pattern through the whole depth makes it look solid; a single layer looks lighter.</p></section></div>`},
    after:k=>{redraw(+k);const w=$('#wide');if(w)w.oninput=()=>{wide=+w.value;$('#wv').textContent=wide;redraw(+k)}},
    onButton:(b,k)=>{if(b.dataset.mat!==undefined){mat=+b.dataset.mat;$$('.mpick button').forEach(x=>x.setAttribute('aria-pressed',x===b))}if(b.dataset.view){view=b.dataset.view;$$('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x===b))}if(b.dataset.mat!==undefined||b.dataset.view||b.dataset.replay)redraw(+k)}});
}

/* ================= PATHS ================= */
const Lp=(x1,y1,x2,y2)=>({t:'l',x1,y1,x2,y2}),Ap=(cx,cy,r,a0,a1)=>({t:'a',cx,cy,r,a0,a1}),Dp=(cx,cy,r)=>({t:'d',cx,cy,r});
function dist(p,x,y){if(p.t==='d')return Math.max(0,Math.hypot(x-p.cx,y-p.cy)-p.r);
  if(p.t==='l'){const dx=p.x2-p.x1,dy=p.y2-p.y1,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-p.x1)*dx+(y-p.y1)*dy)/l)):0;return Math.hypot(x-p.x1-t*dx,y-p.y1-t*dy)}
  let best=1e9;for(let a=p.a0;a<=p.a1+1e-6;a+=2){const r=a*Math.PI/180;best=Math.min(best,Math.hypot(x-p.cx-p.r*Math.cos(r),y-p.cy-p.r*Math.sin(r)))}return best}
function raster(prims,W,H,width=3){const red=width===3?.5:1.5,yel=width/2,g=[];for(let y=0;y<H;y++){let r='';for(let x=0;x<W;x++){const d=Math.min(...prims.map(p=>dist(p,x+.5,y+.5)));r+=d<=red?'R':d<=yel?'Y':'.'}g.push(r)}return g}
const PATHS=[
 ['straight','Straight',9,3,[Lp(0,1.5,9,1.5)],'straight'],
 ['straightv','Straight (turned)',3,8,[Lp(1.5,0,1.5,8)],'straight'],
 ['d45a','45° segment',9,9,[Lp(0,9,9,0)],'diag'],
 ['d45b','45° segment',9,9,[Lp(0,0,9,9)],'diag'],
 ['s2d1','Straight to 45°',12,7,[Lp(0,5.5,5,5.5),Lp(5,5.5,9.5,1)],'trans'],
 ['s2d2','Straight to 45°',12,7,[Lp(12,5.5,7,5.5),Lp(7,5.5,2.5,1)],'trans'],
 ['s2d3','Straight to 45°',12,7,[Lp(0,1.5,5,1.5),Lp(5,1.5,9.5,6)],'trans'],
 ['s2d4','Straight to 45°',12,7,[Lp(12,1.5,7,1.5),Lp(7,1.5,2.5,6)],'trans'],
 ['cross','Crossroads',9,9,[Lp(0,4.5,9,4.5),Lp(4.5,0,4.5,9)],'junction'],
 ['tee','T junction',9,6,[Lp(0,4.5,9,4.5),Lp(4.5,0,4.5,4.5)],'junction'],
 ['plaza','Round plaza',11,11,[Lp(0,5.5,11,5.5),Lp(5.5,0,5.5,11),Dp(5.5,5.5,2)],'junction'],
 ['flare','Flared T',11,7,[Lp(0,5.5,11,5.5),Lp(5.5,5.5,5.5,1),Lp(5.5,2,2.5,5.5),Lp(5.5,2,8.5,5.5)],'junction'],
 ['xcross','Diagonal cross',10,10,[Lp(0,0,10,10),Lp(0,10,10,0)],'junction'],
 ['kjoin','Diagonal fork',10,10,[Lp(0,10,10,0),Lp(5,5,10,10)],'junction'],
 ['y1','Y split',11,11,[Lp(5.5,5.5,5.5,11),Lp(5.5,5.5,1,1),Lp(5.5,5.5,10,1)],'junction'],
 ['y2','Side split',11,11,[Lp(5.5,5.5,0,5.5),Lp(5.5,5.5,10,1),Lp(5.5,5.5,10,10)],'junction'],
 ['y3','Arrow split',11,11,[Lp(5.5,0,5.5,5.5),Lp(5.5,5.5,1,10),Lp(5.5,5.5,10,10)],'junction'],
 ['c2','Tight 90° curve',6,6,[Ap(6,6,4,180,270)],'curve'],
 ['c4','90° curve',8,8,[Ap(8,8,6,180,270)],'curve'],
 ['c6','Wide 90° curve',10,10,[Ap(10,10,8,180,270)],'curve'],
 ['c9','Sweeping 90° curve',13,13,[Ap(13,13,11,180,270)],'curve'],
 ['scurve','S curve',14,8,[Ap(0,8,6,270,360),Ap(14,0,6,90,180)],'curve'],
 ['hook','Hook',8,8,[Ap(4,4,2.6,90,360)],'curve'],
];
const PCAT={straight:'The basic 3-wide segment. Chain as many as you like.',diag:'A 45° run. The staggered edge is what makes diagonal paths look smooth from above.',trans:'Joins a straight run to a 45° one without a harsh corner.',junction:'Where paths meet. Add a feature in the middle, like a lamp, well or statue.',curve:'A smooth 90° turn. Connect two curves to make S-bends and loops.'};
const PATHMATS=[['Dirt path','dirt_path_top','coarse_dirt'],['Gravel road','gravel','cobblestone'],['Stone road','smooth_stone','andesite'],['Town street','stone_bricks','polished_andesite'],['Mud path','packed_mud','mud_bricks'],['Mossy trail','moss_block','mossy_cobblestone']];
const EXAMPLE=[Lp(2,10,12,10),Ap(12,16,6,270,360),Lp(18,16,18,30),Ap(24,30,6,90,180),Lp(24,36,40,36),Lp(18,22,30,10),Lp(30,10,46,10),Ap(46,16,6,270,360),Lp(52,16,52,24),Lp(30,10,30,2),Lp(40,36,50,26),Ap(50,30,4,180,270),Lp(8,30,18,30),Lp(8,30,4,34),Dp(18,22,1.2),Dp(30,10,1.2)];
if($('#paths')){
  const rot=g=>{const{W,H}=dims(g),o=[];for(let x=0;x<W;x++){let r='';for(let y=H-1;y>=0;y--)r+=ch(g,x,y);o.push(r)}return o};
  const P={};PATHS.forEach(([k,n,W,H,pr,cat])=>P[k]={n,W,H,pr,cat});P.example={n:'Example path',W:58,H:40,pr:EXAMPLE,cat:'example'};
  const grid=(k,w=3)=>raster(P[k].pr,P[k].W,P[k].H,w);
  const box=(ks)=>ks.map(k=>`<div class="pel" data-k="${k}" tabindex="0" role="button" aria-label="Zoom in on: ${P[k].n}" style="--w:${P[k].W}">${svgOf(grid(k),{anim:true})}</div>`).join('');
  $('#p-straight').innerHTML=box(['straight','straightv']);$('#p-diag').innerHTML=box(['d45a','d45b']);$('#p-trans').innerHTML=box(['s2d1','s2d2','s2d3','s2d4']);
  $('#p-junction').innerHTML=box(['cross','tee','plaza','flare','xcross','kjoin','y1','y2','y3']);$('#p-curve').innerHTML=box(['c2','c4','c6','c9','scurve','hook']);
  $('#p-example').innerHTML=box(['example']);
  let mat=0,turns=0,width=3;
  const shownGrid=k=>{let g=grid(k,width);for(let i=0;i<turns;i++)g=rot(g);return g};
  const texFor=c=>c==='R'?PATHMATS[mat][1]:PATHMATS[mat][2];
  const pave=k=>{const g=shownGrid(k),{W,H}=dims(g),o=[];for(let s=0;s<W+H;s++)for(let x=0;x<W;x++){const y=s-x;if(y>=0&&y<H&&KIND(ch(g,x,y)))o.push([x,y])}playBuild($('#tcan'),g,texFor,o)};
  shapeZoom({poster:$('#paths'),theme:'t-brown',order:[...PATHS.map(p=>p[0]),'example'],getGrid:k=>grid(k),title:k=>P[k].n,meta:k=>`Built on a <b>3-block</b> width`,
    right:k=>{const c=count(grid(k,width));
      return `<h3 class="zh">Path details</h3><div class="zgrid">
      <section class="zc zwide"><h3>Pave it in real blocks</h3><div class="tview"><canvas id="tcan" class="tcan"></canvas></div>${matButtons(PATHMATS,mat)}
      <div class="seg2"><button data-w="3" aria-pressed="${width===3}">3 wide</button><button data-w="5" aria-pressed="${width===5}">5 wide</button><button data-rot="1">↻ Rotate 90°</button></div><button class="replay" data-replay="1">▶ Pave again</button></section>
      <section class="zc"><h3>Blocks</h3><div class="stats2">${countChips(c)}</div></section>
      <section class="zc"><h3>How to use it</h3><p>${PCAT[P[k].cat]||'A full network made from the pieces on this page. Sketch yours on graph paper first.'}</p><p class="small">Rotate pieces 90° or join two curves to make new shapes. Widen busy sections.</p></section></div>`},
    after:k=>pave(k),
    onButton:(b,k,Z)=>{if(b.dataset.mat!==undefined){mat=+b.dataset.mat;$$('.mpick button').forEach(x=>x.setAttribute('aria-pressed',x===b));pave(k)}
      else if(b.dataset.w){width=+b.dataset.w;Z.refresh()}
      else if(b.dataset.rot){turns=(turns+1)%4;const c=$('#tcan');if(!RM)c.animate([{transform:'rotate(-90deg) scale(.7)',opacity:.4},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});pave(k)}
      else if(b.dataset.replay)pave(k)}});
}

/* ================= home page previews ================= */
if($('#home')){
  const put=(id,h)=>{const e=$(id);if(e)e.innerHTML=h};
  put('#pv-roofs',svgOf(ROOFS[1][2],{anim:true})+svgOf(ROOFS[2][2],{anim:true,delayBase:200}));
  put('#pv-circles',[9,15,21].map((d,i)=>svgOf(circle(d),{anim:true,delayBase:i*200})).join(''));
  put('#pv-arches',[0,1,13].map((i,j)=>svgOf(ARCHES[i].g,{anim:true,delayBase:j*150})).join(''));
  put('#pv-paths',[['c6',[Ap(10,10,8,180,270)],10,10],['cross',[Lp(0,4.5,9,4.5),Lp(4.5,0,4.5,9)],9,9]].map(([,p,W,H],j)=>svgOf(raster(p,W,H),{anim:true,delayBase:j*200})).join(''));
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('play');io.unobserve(e.target)}}),{threshold:.1});
$$('.bposter').forEach(p=>io.observe(p));
}
if(window.MC)start();else document.addEventListener('mcready',start,{once:true});
})();
