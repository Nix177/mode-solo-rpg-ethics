// Direct the player to the next passage, even when the destination is two regions away.
export function passage(regions, origin, destination, exits) {
  const seen = new Set([origin]);
  const queue = exits.map(first => ({id:first.target,first}));
  for (let i=0; i<queue.length; ++i) {
    const {id,first}=queue[i];
    if (id===destination) return first;
    if (seen.has(id)) continue;
    seen.add(id);
    for(const next of regions[id]?.portals || []) queue.push({id:next.target,first});
  }
}

export function waypoint(world, quest, config, remaining) {
  if (config) {
    const goal=remaining.includes(world.regionId) ? world.regionId : remaining[0] || config.start;
    if (world.regionId!==goal) {
      const point=passage(config.regions,world.regionId,goal,world.portals);
      if (point) return {point,label:point.label,range:88};
    }
    const point=remaining.length ? world.npcs[0] : world.master;
    if (point) return {point,label:remaining.length ? point.name : "Conseil",range:remaining.length ? 82 : 90};
  } else {
    const npc=world.npcs.find(n=>!quest.talked.has(n.id));
    if(npc)return {point:npc,label:npc.name,range:82};
    const guard=world.enemies.find(e=>e.hp>0&&e.challengeNpcId&&!quest.seals.has(e.challengeNpcId));
    if(guard)return {point:guard,label:"Zone à stabiliser",range:0};
    if(world.gate)return {point:world.gate,label:"Porte du vote",range:88};
  }
}

// Tiny pieces of adjacent poses on the original 256 px sheets must not move the anchor.
export function frameWindow(path, w, h) {
  let y=0,end=h;
  if (w===256 && h===256 && path.startsWith("./assets/sprite_frames/player/")) {
    if (/hunter\/walk\/(?:down_right\/0[134567]|down_left\/03)\.png$/.test(path)) y=40;
    if (/(?:warrior\/walk\/up_right\/0[1-6]|hunter\/walk\/left\/03)\.png$/.test(path)) end=230;
  }
  return [0,y,w,end-y];
}
