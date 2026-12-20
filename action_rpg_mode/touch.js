// Un pointeur par contrôle. Un second doigt peut déclencher une action en mouvement.
export function installTouch(processInput, state) {
  const pad=document.getElementById("field-pad");
  const held=new Map();
  const send=(code,down)=>processInput({code,target:pad,preventDefault(){}},down);
  function release(id){
    const key=held.get(id);
    if(!key)return;
    held.delete(id);
    if(!Array.from(held.values()).includes(key)){
      send(key.dataset.code,false);
      key.classList.remove("pressed");
    }
  }
  function reset(){
    for(const id of held.keys())release(id);
    state.keysDown.clear();
  }
  function bind(el) {
    el.addEventListener("pointerdown",e=>{
      if(e.button!==0)return;
      e.preventDefault();el.setPointerCapture(e.pointerId);
      held.set(e.pointerId,el);el.classList.add("pressed");
      send(el.dataset.code,true);
    });
    for(const type of ["pointerup","pointercancel","lostpointercapture"]) el.addEventListener(type,e=>release(e.pointerId));
    el.addEventListener("click",e=>{
      if(!e.detail){send(el.dataset.code,true);send(el.dataset.code,false);}
    });
    el.oncontextmenu=e=>e.preventDefault();
  }
  pad.querySelectorAll("[data-code]").forEach(bind);
  const tutor=document.querySelector("#tutorial-action");
  tutor.addEventListener("click",()=>{
    if(state.overlay!=="tutorial"||!tutor.dataset.code)return;
    send(tutor.dataset.code,true);send(tutor.dataset.code,false);
  });
  const screen=document.getElementById("action-screen");
  function fit(active){
    document.body.classList.toggle("focus-game",active);
    screen.textContent=active?"Réduire":"Plein écran";
    screen.setAttribute("aria-pressed",String(active));
  }
  screen.onclick=async()=>{
    if(document.fullscreenElement){try{await document.exitFullscreen();}finally{fit(false);}return;}
    if(document.body.classList.contains("focus-game"))return fit(false);
    fit(true);
    try{await document.documentElement.requestFullscreen?.();}catch{}
  };
  document.addEventListener("fullscreenchange",()=>fit(!!document.fullscreenElement));
  addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!document.fullscreenElement&&document.body.classList.contains("focus-game")){
      e.preventDefault();e.stopImmediatePropagation();fit(false);
    }
  },true);
  addEventListener("blur",reset);
  addEventListener("orientationchange",reset);
  document.addEventListener("visibilitychange",reset);
  let last=null;
  return ()=>{
    const mode=state.mode==="running"?(state.overlay||"play"):"start";
    if(mode!==last){
      reset();last=mode;
      document.body.dataset.field=mode;
      pad.hidden=mode!=="play";
      screen.hidden=false;
    }
  };
}
