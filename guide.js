// Parcours en largeur. L'arrivée se fait sur une case libre, face à la cible.
export function pathTo(world,player,entities,target){
  const {w,h,tiles}=world,at=(x,y)=>y*w+x;
  const prev=new Int32Array(w*h).fill(-1);
  for(const e of entities)if(e.blocking&&!e.removed)prev[at(e.x,e.y)]=-2;
  const start=at(player.x,player.y),queue=[start];prev[start]=start;
  for(let i=0;i<queue.length;i++){
    let k=queue[i],x=k%w,y=Math.floor(k/w);
    if(Math.abs(x-target.x)+Math.abs(y-target.y)<=1){
      const path=[];
      while(k!==start){path.push({x:k%w,y:Math.floor(k/w)});k=prev[k]}
      return path.reverse();
    }
    for(const [a,b] of [[x,y-1],[x+1,y],[x,y+1],[x-1,y]]){
      const q=at(a,b);
      if(a>=0&&a<w&&b>=0&&b<h&&!tiles[b][a]&&prev[q]===-1){prev[q]=k;queue.push(q)}
    }
  }
  return null;
}
const $=id=>document.getElementById(id);
export function makeGuide(state,{title,reset,hideChat,closeDialog,locked,tutorial,openCouncil}){
  const panel=$('atlas'),go=$('travel'),player=state.player;
  let selected=null,auto=false,cache=null;
  const entity=type=>state.entities.find(e=>e.type===type&&!e.removed);
  const people=()=>state.entities.filter(e=>e.type==='npc'&&!e.isAmbient);
  function goal(){
    if(state.hasVoted)return entity('door');
    if(tutorial()){
      const step=state.tutorial.step;
      if(step<=1)return entity('npc');
      if(step===2)return entity('computer');
      if(step===3)return entity('insight');
    }else{
      const next=people().find(e=>!e.talkedTo);
      if(next)return next;
      if(state.currentSceneId==='level_0'&&!state.sceneProgress.terminalPuzzleSolved)return entity('computer');
    }
    return entity('altar');
  }
  const target=()=>selected&&!selected.removed?selected:goal();
  function name(e){
    if(e.type==='npc')return state.currentPersonas[e.personaId].name;
    return ({door:'Porte nord',insight:'Indice',computer:'Terminal',altar:'Autel du vote'})[e.type];
  }
  function zone(e){
    if(e.zoneName)return e.zoneName;
    const z=state.world.zones.find(z=>Math.hypot(z.x-e.x,z.y-e.y)<6);
    return z?.name||(e.y<10?'Île du nord':'Belvédère');
  }
  function path(e){
    if(cache?.e===e&&cache.x===player.x&&cache.y===player.y)return cache.route;
    const route=pathTo(state.world,player,state.entities,e);
    cache={e,x:player.x,y:player.y,route};return route;
  }
  function stop(){auto=false;selected=null;cache=null}
  function arrive(e){
    stop();
    player.dir=e.x<player.x?'left':e.x>player.x?'right':e.y<player.y?'up':'down';
    e.interact();
  }
  function start(e){
    if(locked())return;
    reset();hideChat();if(state.isLocked)closeDialog();
    selected=e;auto=true;go.textContent="Stop";
  }
  function step(manual){
    if(manual){stop();return}
    if(!auto)return;
    const e=target(),route=path(e);
    if(!route){stop();return}
    if(!route.length){arrive(e);return}
    return [route[0].x-player.x,route[0].y-player.y];
  }
  go.onclick=()=>{
    if(auto){stop();return}
    if(state.isLocked){closeDialog();return}
    if(state.chatOpen){hideChat();return}
    start(target());
  };
  $('open-atlas').onclick=()=>{
    if(locked()||!state.levelData)return;
    stop();reset();
    const map=$('atlas-map'),c=map.getContext('2d');
    c.drawImage(state.world.canvas,0,0,map.width,map.height);
    c.fillStyle='#00182944';c.fillRect(0,0,map.width,map.height);
    const trail=path(goal());
    if(trail?.length){
      c.beginPath();c.moveTo((player.x+.5)*10,(player.y+.5)*10);
      for(const p of trail)c.lineTo((p.x+.5)*10,(p.y+.5)*10);
      c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#291c20';c.stroke();
      c.lineWidth=3;c.strokeStyle='#ffd764';c.stroke();
    }
    const dot=(p,label,color)=>{
      const x=(p.x+.5)*10,y=(p.y+.5)*10;
      c.fillStyle='#0b1c30';c.beginPath();c.arc(x,y,16,0,Math.PI*2);c.fill();
      c.strokeStyle=c.fillStyle=color;c.lineWidth=3;c.stroke();
      c.font='bold 20px system-ui';c.textAlign='center';c.fillText(label,x,y+7);
    };
    const current=goal(),group=$('atlas-list');group.replaceChildren();
    $('atlas-title').textContent=title();
    $('atlas-brief').textContent=tutorial()?'Le trait doré relie ton personnage à la prochaine étape. Touche un numéro ou choisis une destination pour t’y rendre.':state.levelData.narrative.context;
    const destinations=[...people(),entity('computer'),entity('altar'),entity('door'),...state.entities.filter(e=>e.type==='insight'&&!e.removed)];
    const handles=[];
    destinations.forEach((e,i)=>{
      const btn=document.createElement('button');
      btn.disabled=e.type==='door'&&!state.hasVoted;
      const label=e===current?'→ ':e.talkedTo?'✓ ':'';
      btn.textContent=label+(i+1)+' · '+name(e)+' — '+zone(e)+(btn.disabled?' · fermée':'');
      btn.classList.toggle('next',e===current);
      btn.onclick=()=>{panel.close();start(e)};
      group.append(btn);
      handles.push([e,btn]);
      dot(e,i+1,e===current?'#ffcf68':e.talkedTo?'#78fbd0':'#fff');
    });
    const overlap=destinations.find(p=>Math.hypot(player.x-p.x,player.y-p.y)<3);
    if(overlap){
      const x=player.x+.5,y=player.y+.5;
      c.fillStyle='#61e4ff';c.fillRect(x*10-4,y*10-4,8,8);
      c.strokeStyle='#61e4ff';c.beginPath();c.moveTo(x*10,y*10);c.lineTo(x*10+27,y*10+27);c.stroke();
      dot({x:player.x+2.7,y:player.y+2.7},'✦','#61e4ff');
    }else dot(player,'✦','#61e4ff');
    map.onclick=ev=>{
      const b=map.getBoundingClientRect();
      const x=(ev.clientX-b.left)/b.width*56-.5,y=(ev.clientY-b.top)/b.height*42-.5;
      const dist=([e])=>Math.hypot(x-e.x,y-e.y);
      const match=handles.sort((a,b)=>dist(a)-dist(b))[0];
      if(dist(match)<2.4)match[1].click();
    };
    panel.showModal();
  };
  $('atlas-council').onclick=()=>{panel.close();openCouncil()};
  // Taper un personnage, un autel ou un indice permet d'y aller directement.
  $('gameCanvas').addEventListener('click',ev=>{
    if(locked()||state.chatOpen||state.isLocked)return;
    const b=ev.currentTarget.getBoundingClientRect();
    const d=e=>Math.hypot(((ev.clientX-b.left)/b.width*ev.currentTarget.width+state.camera.x)/40-e.x-.5,
      ((ev.clientY-b.top)/b.height*ev.currentTarget.height+state.camera.y)/40-e.y-.5);
    const e=state.entities.filter(e=>!e.removed&&d(e)<1.12).sort((a,b)=>d(a)-d(b))[0];
    if(e)start(e);
  });
  function hud(c,t){
    const e=target();if(!e)return;
    const route=path(e),n=route?.length;
    const text=(el,value)=>{if(el.textContent!==value)el.textContent=value};
    const progress=tutorial()?'Initiation '+(state.tutorial.step+1)+'/6':'N° '+state.currentSceneId.slice(6)+' · '+people().filter(p=>p.talkedTo).length+'/'+people().length+' témoins';
    const verb={computer:'Lire',npc:'Parler à',altar:'Voter',insight:'Recueillir',door:'Traverser'}[e.type];
    text($('quest-line'),state.chatOpen?'Témoignage · '+state.currentPersonas[state.currentChatTarget].name:progress+' · '+zone(e));
    text($('next-goal'),state.isLocked?'Lire puis continuer':state.chatOpen?'Écouter et questionner':(e.type==='npc'?'Voir '+name(e):({computer:'Lire le terminal',altar:'Rendre ton verdict',insight:'Prendre un indice',door:'Franchir la porte'})[e.type])+(n?' · '+n+' pas':''));
    text(go,state.isLocked?'Suite':state.chatOpen?'Fermer':auto?'Stop':!n?(e.type==='npc'?'Parler':verb):'Y aller');
    if(!route||state.chatOpen||state.isLocked)return;
    const {x,y}=state.camera;
    c.save();c.translate(-x,-y);
    route.forEach((p,i)=>{
      const a=p.x*40+20,b=p.y*40+20;
      if(a<x||a>x+c.canvas.width||b<y||b>y+c.canvas.height)return;
      c.fillStyle='#543122';c.beginPath();c.arc(a,b,7,0,7);c.fill();
      c.fillStyle=(i+8-Math.floor(t*4)%8)%8===0?'#fff':'#ffce37';
      c.beginPath();c.arc(a,b,4,0,7);c.fill();
    });
    c.translate(e.x*40+20,e.y*40-12+3*Math.sin(t*3));c.rotate(Math.PI/4);
    c.fillStyle='#4d301d';c.fillRect(-10,-10,20,20);
    c.fillStyle='#ffcb48';c.fillRect(-7,-7,14,14);
    c.fillStyle='#fff6c3';c.fillRect(-4,-4,6,6);
    c.restore();
  }
  return {hud,step,stop};
}
export function landmark(c,e,x,y,open,t){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(2,2);
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const dark='#132a42',white='#fff6c8',gold='#ffbf4f',blue='#4bf6e5';
  if(e.type==='insight'){
    c.translate(10,10+Math.round(Math.sin(t*3)));c.rotate(Math.PI/4);
    box(-6,-6,12,12,dark);box(-5,-5,10,10,blue);box(-3,-3,6,6,white);
  }else if(e.type==='door'){
    box(-2,-3,24,23,dark);box(1,-6,18,3,dark);
    box(2,-4,16,23,open?blue:'#773e40');box(4,-2,12,21,open?'#d5fffc':'#af6344');
    for(const a of [-1,17])box(a,0,4,19,gold);
    if(!open){box(9,-1,2,20,dark);box(3,7,14,3,dark);box(8,6,4,5,gold)}
  }else{
    box(1,16,18,4,dark);box(4,10,12,7,dark);box(6,10,8,7,'#476681');
    if(e.type==='computer'){
      box(1,0,18,13,dark);box(3,2,14,8,blue);
      box(5,4,9,1,dark);box(5,6,6,1,dark);
    }else{
      box(0,8,20,5,dark);box(1,9,18,2,gold);
      box(3,1,14,8,dark);box(4,2,5,6,'#ff785a');box(10,2,5,6,white);
    }
  }
  c.restore();
}
