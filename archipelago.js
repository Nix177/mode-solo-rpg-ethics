const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
// Cartographie déterministe. Une unité graphique = deux pixels à l'écran.
// Les îles, chemins et collisions partagent la même grille.
const districts=[
 ['Carrière d’ambre','mine','#ba795c','#d79562'],
 ['Bois des sources','forest','#539465','#76b962'],
 ['Place des halles','town','#a69673','#ccb992'],
 ['Quai des voiles','port','#c89c67','#e4bc7b'],
 ['Serres de verre','lab','#639e99','#8cbeb0'],
 ['Jardin de soin','garden','#699571','#90ba78'],
 ['Cratère rouge','planet','#b75848','#db8252'],
 ['Archives de nuit','archive','#626987','#8c8ea4'],
 ['Cité des dômes','city','#657c99','#92a5b4'],
 ['Hauts moulins','wind','#a49e4a','#d7bf60'],
 ['Temple des échos','temple','#856998','#aa8ba2'],
 ['Récif de givre','ice','#80b3c8','#b7dae1']
];
// Trois témoins et un lieu de recherche par dilemme. A = temple, B = givre.
const journeys=('0139 0129 2783 4581 827A 5421 6B84 8920 728A 3219 7A48 '+
 '8273 86B9 514A 1954 A754 2873 0829 A541 8274 10B9 '+
 '8472 3B82 27A3 5A14 7823 8452 4157 5243 87BA A287 '+
 '6083 237A 8279 B680 54A1 A874 1348 3B19 2741 7A28 '+
 '0289 1952 9231 8B41 9B34 2547 542A 4189 AB17 A6B1').split(' ');

export function archipelago(level){
  let seed=(level+9)*7133;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const w=56,h=42,X=28,Y=21,T=20;
  const grid=f=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>f(x,y)));
  const gridPos=level===1||!level?0:level%4;
  const islands=[[11,10],[44,10],[11,31],[44,31]];
  const zones=[...(journeys[level]||journeys[0])].map((key,i)=>{
    const [cx,cy]=islands[(i+gridPos)%4],x=cx+pick([-1,0,1]),y=cy+pick([-1,0,1]);
    const [name,kind,dark,light]=districts[parseInt(key,12)];
    return {x,y,name,kind,dark,light,rx:pick([7,8,9]),ry:pick([6,7,8]),theme:['forest','garden','wind'].includes(kind)?'nature':kind==='lab'?'laboratoire':kind==='planet'?'espace':'urbain',rect:[(x-6)/w,(y-5)/h,(x+6)/w,(y+5)/h]};
  });
  const hub={x:X,y:Y,name:'Belvédère',rx:8,ry:6,kind:'hub',dark:'#508667',light:'#85b86c'};
  const gate={...hub,y:5,rx:5,ry:4,name:'Porte nord'};
  const land=[hub,gate,...zones];
  const cells=grid((x,y)=>{
    const z=land.find(z=>Math.hypot((x-z.x)/z.rx,(y-z.y)/z.ry)<.98+rnd()*.13+.055*Math.sin(x*1.9+y*.51+level));
    return {z,x,y};
  });
  const road=(x,y,isV)=>{
    const c=cells[y][x]; c.road=true;c.vertical=isV;
  };
  function connect(a,b,firstH){
    let {x,y}=a;
    const line=(v,to)=>{
      const d=Math.sign(to-(v?y:x));
      while((v?y:x)!==to){road(x,y,v);if(v)y+=d;else x+=d}
      road(x,y,v);
    };
    const midX=Math.round((a.x+b.x)/2)+pick([-2,0,2]),midY=Math.round((a.y+b.y)/2)+pick([-1,0,1]);
    if(firstH){line(false,midX);line(true,b.y);line(false,b.x)}
    else {line(true,midY);line(false,b.x);line(true,b.y)}
  }
  for(const z of zones)connect(hub,z,Math.abs(z.x-X)>0&&((z.x<X)===(z.y<Y))===(level%2===1));
  for(let y=5;y<Y;y++)road(X,y,true);
  for(let x=X-4;x<=X+3;x++)road(x,Y-1,false);
  const [left,right]=zones.filter(z=>z.y>Y).sort((a,b)=>a.x-b.x);
  if(level%3===2)connect(left,right,true);
  const points=[{x:zones[3].x,y:zones[3].y},{x:X+3,y:7},{x:X-2,y:Y+3}];
  const canvas=document.createElement('canvas');canvas.width=w*T;canvas.height=h*T;
  const c=canvas.getContext('2d'),ink='#1a3142',cream='#fff2c3',gold='#f6bd53';
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function oval(x,y,rx,ry,color){
    for(let j=-ry;j<=ry;j++){
      const dx=Math.round(Math.sqrt(1-(j/ry)**2)*rx);
      box(x-dx,y+j,2*dx+1,1,color);
    }
  }
  function gem(x,y,r,col){for(let j=-r;j<=r;j++)box(x-r+Math.abs(j),y+j,(r-Math.abs(j))*2+1,1,col)}
  const sea=[['#133558','#196683','#298f9d'],['#123957','#10617a','#20968c'],['#262747','#3d4673','#637493'],['#173854','#18527a','#367e97'],['#183252','#2a5670','#549397']][level%5];
  const waves=[],rotors=[],lights=[];
  const near=(x,y)=>cells[y]?.[x]?.z;
  for(const row of cells)for(const {x,y,z} of row){
    if(z)continue;
    const shore=[1,2,3].find(d=>near(x+d,y)||near(x-d,y)||near(x,y+d)||near(x,y-d));
    const tone=shore===1?2:shore?1:0;
    const px=x*T,py=y*T;
    box(px,py,T,T,sea[tone]);
    for(let i=0;i<6;i++)box(px+rnd()*16,py+rnd()*19,2+Math.floor(rnd()*5),1,pick(['#93ede525','#06152922']));
    if(rnd()<.24)waves.push([px+10,py+10,rnd()*7]);
  }
  // Dessiner le récif par passes pour éviter les coutures entre deux cases.
  for(const [n,dy,col] of [[4,4,'#9ff5db'],[3,4,'#1b3849'],[2,4,'#915a44'],[2,1,'#f6d893'],[1,0,'#fcedae']]){
    for(const row of cells)for(const {x,y,z} of row)if(z)box(x*T-n,y*T-n+dy,T+2*n,T+2*n,col);
  }
  const tiles=grid(()=>1),props=[];
  for(const row of cells)for(const a of row){
    const {x,y,z,road,vertical}=a,px=x*T,py=y*T;
    if(!z&&!road)continue;
    tiles[y][x]=0;
    if(!z){
      const plank=(u,v,b,h,col)=>vertical?box(px+u,py+v,b,h,col):box(px+v,py+u,h,b,col);
      plank(0,0,20,20,'#543e3a');
      for(let i=0;i<20;i+=5){
        plank(1,i,18,4,pick(['#b16d42','#c98954','#d29359']));
        plank(1,i,18,1,'#f7ca7d');
        for(let j of [2,16])plank(j,i+2,1,1,ink);
      }
      for(let j of [0,17]){plank(j,0,3,4,ink);plank(j,0,3,2,'#f2ba67')}
      continue;
    }
    const u=x-z.x,v=y-z.y;
    const plaza=u*u+v*v<= (z===hub?10:4);
    box(px,py,T,T,z.light);
    for(let j=0;j<10;j++){
      const a=px+Math.floor(rnd()*17),b=py+Math.floor(rnd()*18);
      box(a,b,3,1,j%3?z.dark:'#fff6bc66');if(j%3)box(a+1,b-1,1,1,z.dark);
    }
    if(road||plaza){
      box(px,py,20,20,'#dfb477');
      if(!plaza){
        for(let i=0;i<15;i++)box(px+Math.floor(rnd()*17),py+Math.floor(rnd()*18),pick([2,3]),pick([1,2]),pick(['#c59559','#f3ce89','#efc581']));
        continue;
      }
      for(let j=0;j<3;j++){
        const w=pick([6,8,11]);
        box(px+1,py+2+j*6,w,4,'#f1d497');box(px+2+w,py+2+j*6,17-w,4,'#f5d99e');
      }
      continue;
    }
    if(Math.abs(u)<=2&&Math.abs(v)<=2||z===hub&&Math.abs(u)<=5&&Math.abs(v)<=3||z===gate)continue;
    if(rnd()<(z.kind==='forest'?.53:.25)){
      tiles[y][x]=1;
      props.push({x:px+10,y:py+16,kind:z.kind});
    }else if(rnd()<.53){
      const col=pick([cream,gold,'#fc9681','#fce2ad']);
      for(let j=0;j<3;j++){
        const a=px+3+rnd()*13,b=py+3+rnd()*13;
        box(a,b,1,3,'#41684b');box(a-1,b,3,1,col);box(a,b-1,1,3,col);
      }
    }
  }
  // Mosaïque de la rose des vents.
  const hx=X*T+10,hy=Y*T+10;
  for(const [r,col] of [[39,'#a46943'],[36,cream],[33,'#297783'],[28,'#1b4e63']])oval(hx,hy,r,r,col);
  for(const [r,col] of [[26,'#59adac'],[20,'#27667a']])gem(hx,hy,r,col);
  for(const sign of [-1,1])for(let i=0;i<35;i++){
    const d=Math.floor((35-i)/5);
    box(hx-d,hy+sign*i,d*2+1,1,sign<0?gold:cream);
    box(hx+sign*i,hy-d,1,d*2+1,cream);
  }
  function tree(x,y,kind){
    const [s,m,l]=kind==='garden'||kind==='temple'?['#823e63','#d16583','#ffb59e']:pick([['#16524a','#228060','#78c25e'],['#154a4b','#246c53','#55a96a'],['#805039','#c87737','#ffc256']]);
    box(x-2,y-12,5,13,'#683e37');box(x-1,y-8,2,8,'#bd7444');
    for(const [a,b,r] of [[0,-12,10],[-6,-13,6],[6,-14,6],[0,-20,8]]){
      oval(x+a,y+b,r,r,s);oval(x+a,y+b-2,r-1,r-2,m);
      oval(x+a-2,y+b-4,r-4,2,l);box(x+a+2,y+b-3,3,1,l);
    }
  }
  function crystal(x,y,kind){
    const [s,m,l]=kind==='mine'||kind==='planet'?['#854344','#e8814f','#ffcb73']:['#314777','#55bada','#d5fcff'];
    for(const [a,h] of [[-5,9],[4,13],[0,18]]){
      box(x+a-3,y-h,7,h,s);gem(x+a,y-h,3,l);box(x+a-2,y-h,3,h-1,m);box(x+a-2,y-h,1,h-5,l);
    }
  }
  function house(x,y,kind,big){
    const d=big?16:9,h=big?22:13;
    box(x-d-1,y-h,2*d+2,h+1,ink);
    box(x-d,y-h,2*d,h-1,'#ebbb78');box(x+d-5,y-h,5,h-1,'#bd7551');
    box(x-d,y-h,2*d,4,'#965348');box(x-3,y-9,7,9,ink);box(x-2,y-8,4,8,'#895045');
    for(let a of [-d+2,d-6]){box(x+a,y-h+5,4,5,ink);box(x+a+1,y-h+6,2,3,cream)}
    if(['lab','city','archive','hub'].includes(kind)){
      oval(x,y-h,d+1,d,ink);oval(x,y-h,d,d-1,'#27738a');oval(x-3,y-h-2,d-4,d-4,'#4bc2bd');
      box(x-6,y-h-d+4,5,3,'#adefd9');box(x-d-2,y-h,2*d+5,4,ink);box(x-d-1,y-h+1,d*2+3,2,gold);
      if(big){
        box(x-5,y-12,11,13,ink);box(x-4,y-10,8,10,'#28647c');box(x-1,y-10,1,10,ink);
        for(const a of [x-14,x+7]){box(a,y-16,7,10,ink);box(a+1,y-15,5,8,gold);box(a+2,y-15,2,6,cream)}
      }
      box(x,y-h-d-6,1,7,ink);gem(x,y-h-d-6,2,gold);
    }else{
      for(let i=0;i<d;i++){
        const r=d+3-i;box(x-r,y-h-i,2*r+1,2,ink);
        box(x-r+1,y-h-i,2*r-1,1,i%3===0?'#ab4040':'#d65a42');box(x-r+1,y-h-i,r,1,i%3===0?'#e9613f':'#fa894d');
      }
    }
  }
  for(const z of land){
    const px=z.x*T+10,py=z.y*T+10;
    const kind=z.kind;
    // Keep the forecourt clear for witnesses and the crossing.
    const x=z.x+(z===gate?0:2),y=z.y-(z===gate?1:3);
    if(!cells[y][x].road&&cells[y][x].z){
      tiles[y][x]=1;props.push({x:x*T+10,y:y*T+16,kind,big:true});
    }
    if(z!==gate)for(const side of [-1,1])lights.push([px+side*31,py+21]);
  }
  // Small landmarks are baked into the map and its atlas.
  function districtIcon(x,y,kind){
    const red='#bd543d', teal='#256578', pale='#ffe7a2', wood='#965336';
    if(kind==='port'){
      box(x-8,y-26,17,26,ink);box(x-6,y-24,13,24,cream);
      for(const i of [0,12])box(x-6,y-9-i,13,5,red);
      box(x-10,y-31,21,7,ink);box(x-7,y-30,15,5,gold);box(x-2,y-30,4,5,'#fffcdf');
      for(let i=0;i<8;i++)box(x-10+i,y-32-i,21-2*i,1,i<2?ink:red);
      lights.push([x+1,y-15]);return true;
    }
    if(kind==='temple'||kind==='archive'){
      box(x-17,y-4,34,5,ink);box(x-16,y-4,32,3,cream);box(x-13,y-23,27,19,teal);
      for(let i=-12;i<=12;i+=8){box(x+i-2,y-22,5,18,pale);box(x+i-1,y-22,2,17,cream)}
      for(let i=0;i<11;i++){const w=19-Math.round(i*1.6);box(x-w,y-22-i,2*w+1,1,i<2?ink:kind==='archive'?teal:red)}
      gem(x,y-26,3,gold);return true;
    }
    if(kind==='mine'){
      for(const a of [-11,10]){box(x+a-1,y-25,5,25,ink);box(x+a,y-24,2,23,wood)}
      box(x-13,y-23,27,23,ink);box(x-15,y-25,31,4,wood);
      for(const a of [-11,10]){box(x+a,y-20,2,20,wood);box(x+a,y-17,2,6,gold)}
      gem(x,y-18,4,gold);box(x-8,y-6,16,6,wood);for(const a of [-5,5])oval(x+a,y,3,3,ink);return true;
    }
    if(kind==='town'){
      box(x-14,y-22,29,22,wood);box(x-12,y-21,25,16,ink);
      for(let i=-3;i<=3;i++){box(x+i*5-2,y-26,5,11,i%2?cream:red);oval(x+i*5,y-15,2,2,i%2?pale:'#962d35')}
      for(const [a,b] of [[-7,gold],[0,'#8cdb65'],[7,red]])oval(x+a,y-7,4,3,b);
      box(x-15,y-5,31,3,pale);return true;
    }
    if(kind==='forest'||kind==='garden'){
      tree(x-6,y-2,kind);tree(x+6,y,kind);
      for(const a of [-7,0,7]){oval(x+a,y-1,4,3,teal);gem(x+a,y-5,3,kind==='garden'?'#ffa6a3':gold)}
      return true;
    }
    return false;
  }
  for(const {x,y,kind,big} of props.sort((a,b)=>a.y-b.y)){
    oval(x,y,10,4,'#28394465');
    if(big && districtIcon(x,y,kind))continue;
    if(big&&kind==='wind'){
      box(x-3,y-41,7,41,cream);box(x+1,y-41,3,41,'#b68358');rotors.push([x,y-39]);
    }else if(['ice','mine','planet'].includes(kind)){
      crystal(x,y,kind);if(big){crystal(x-8,y-8,kind);crystal(x+6,y-15,kind)}
    }else if(big||['town','port','lab','city','archive'].includes(kind)&&rnd()<.42)house(x,y,kind,big);
    else tree(x,y,kind);
  }
  // Jetée et barques.
  for(let i=0;i<38;i++){
    const x=2+Math.floor(rnd()*(w-4)),y=2+Math.floor(rnd()*(h-4));
    if(cells.slice(y-1,y+2).some(row=>row.slice(x-1,x+2).some(a=>a.z||a.road)))continue;
    const a=x*T,b=y*T;
    box(a-11,b,24,2,cream);box(a-9,b+2,19,3,'#924539');box(a-6,b+5,13,2,ink);box(a,b-16,1,17,ink);
    for(let j=0;j<13;j++){box(a+1,b-15+j,1+Math.floor(.7*j),1,cream);box(a-1-Math.floor(j/2),b-14+j,1+Math.floor(j/2),1,'#ef8360')}
  }
  // Give each district an identifier even where a road passes through its normal landmark.
  const banners=[];
  for(const z of zones){
    const x=z.x*T+20,y=z.y*T+5;
    box(x,y-20,2,20,ink);box(x,y-20,2,8,cream);gem(x+1,y-21,2,gold);
    banners.push([x+2,y-19,z.dark,z.light]);
  }
  return {w,h,canvas,tiles,banners,deco:[],themes:[],zones,zoneNames:zones.map(z=>z.name),points,spawnX:X,spawnY:Y,doorX:X,doorY:5,waves,lights,rotors};
}
export function scenery(c,world,x,y,t){
  c.save();c.translate(-Math.round(x),-Math.round(y));c.scale(2,2);c.imageSmoothingEnabled=false;
  c.drawImage(world.canvas,0,0);
  if (reducedMotion?.matches) t=0;
  for(const [a,b,off] of world.waves){
    if(a*2<x-25||a*2>x+c.canvas.width+25||b*2<y-8||b*2>y+c.canvas.height+8)continue;
    c.fillStyle='#b5ffe1';c.globalAlpha=.45+.36*Math.sin(t*1.8+off);
    c.fillRect(a+Math.round(4*Math.sin(t+off)),b,6,1);c.fillRect(a-3,b+2,3,1);
  }
  c.globalAlpha=1;
  for(const [a,b,shade,cloth] of world.banners){
    for(let i=0;i<15;i++){
      const off=Math.round(Math.sin(3*t-i*.4)*i*.13);
      const h=10-Math.floor(i/2);
      c.fillStyle=inkForFlag(i,shade,cloth);c.fillRect(a+i,b+off,1,h);
      c.fillStyle='#fff3af';c.fillRect(a+i,b+off,1,1);
    }
  }
  function inkForFlag(i,shade,cloth){return i<3?shade:i<5?'#fff8c8':cloth}
  for(const [a,b] of world.rotors){
    c.save();c.translate(a,b);c.rotate(t*.75);
    for(let j=0;j<3;j++){c.rotate(Math.PI*2/3);c.fillStyle='#ffedc5';c.fillRect(-1,-19,3,19);c.fillStyle='#c95841';c.fillRect(-1,-20,3,5)}
    c.restore();
  }
  for(const [a,b] of world.lights){
    c.fillStyle='#533843';c.fillRect(a-1,b-12,3,13);c.fillRect(a-3,b-15,7,7);
    c.fillStyle='#ffcd52';c.fillRect(a-2,b-14,5,5);c.fillStyle='#fff0ba';c.fillRect(a-1,b-13,3,3);
    const halo=c.createRadialGradient(a,b-12,0,a,b-12,11+Math.sin(t*3));
    halo.addColorStop(0,'#ffdc6077');halo.addColorStop(1,'#ffbc5400');c.fillStyle=halo;c.fillRect(a-13,b-25,26,26);
  }
  c.restore();
}
