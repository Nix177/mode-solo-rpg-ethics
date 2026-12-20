// Feuille de personnages native du jeu. Chaque pose reste dans sa cellule 32 × 32.
const palettes = [
  ['101f42','225ab4','35e8f3','683658','ffa878','44cbff'],
  ['211b32','49446a','fff1ba','412d32','ca815c','e9c3a4'],
  ['261f4d','357052','cfe66e','452543','e7a474','fa7544'],
  ['302048','7941bf','bda6ff','e1ebff','9f5b45','62ebf2'],
  ['101828','233d48','42e9ac','14263f','ffc094','79fdd7'],
  ['362742','cc4a3e','ffce68','362642','aa5e42','ff9a52'],
  ['182941','9bbdd2','f5fcff','6a4736','eba270','86d5ff'],
  ['251934','8c2448','fc6269','6a2047','ed975e','ff5681'],
  ['142035','235681','6ac9ec','121b3b','f8b288','ffc75a'],
  ['2a1e30','935135','ffbf66','523334','cd7751','e5f38d']
];
export function castSheet(indices=palettes.map((_,i)=>i)){
  const sheet=document.createElement('canvas');
  sheet.width=96*indices.length;sheet.height=128;
  const c=sheet.getContext('2d');
  const ink='#0c1227',white='#fff7df';
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function tile(x,y,w,h,color){box(x-1,y,w+2,h,ink);box(x,y-1,w,h+2,ink);box(x,y,w,h,color);}
  indices.forEach((i,id)=>{
    const [deep,coat,trim,hair,skin,accent]=palettes[i].map(v=>'#'+v);
    for(let row=0;row<4;row++) for(let frame=0;frame<3;frame++){
      const side=row===1||row===2, back=row===3, step=[0,1,-1][frame];
      c.save();c.translate(96*id+32*frame,32*row);
      if(row===1){c.translate(32,0);c.scale(-1,1);}
      for(const sign of [-1,1]){
        const x=side?14+sign*(step*4+1):sign<0?10:17,y=step*sign===1?26:28;
        tile(x,21,4,y-20,deep);box(x+1,23,2,2,coat);tile(x-1,y-1,6,2,deep);box(x,y,5,1,trim);
      }
      if(frame)c.translate(0,-1);
      if(side)tile(7,14,6,8,coat);
      tile(side?11:10,14,side?10:12,8,coat);box(11,20,10,2,deep);
      if(!back){box(side?19:15,15,2,6,trim);box(side?18:14,20,3,2,accent);}
      else {tile(12,15,8,6,deep);box(12,16,8,2,trim);box(15,17,2,2,white);}
      for(const sign of side?[1]:[-1,1]){
        const x=side?14-step*3:sign<0?7:21,y=side?15:15+sign*step;
        tile(x,y,4,6,coat);box(x,y+3,4,2,trim);box(x+1,y+5,3,2,skin);
      }
      tile(9,5,14,9,hair);tile(10,3,12,4,hair);box(9,6,14,5,hair);
      if(!back){
        const x=side?15:11;
        box(x,7,side?9:10,6,skin);box(x+1,12,side?6:8,2,skin);
        box(x,7,3,2,hair);box(x+3,7,2,1,hair);
        if(!side)box(12,10,2,2,ink);
        box(side?21:18,10,2,2,ink);
        if(i===0||i===4||i===6){box(x-1,9,side?10:12,3,deep);box(x,9,side?9:10,2,accent);box(x+4,9,2,1,white);}
      }
      box(10,4,7,1,accent);box(9,5,3,1,accent);
      if(i===0||i===3||i===7){tile(6,5,3,8,hair);box(6,6,2,3,accent);tile(8,2,5,3,hair);box(9,2,4,1,accent);}
      if(i===1||i===2||i===8){tile(11,2,8,2,hair);box(11,2,5,1,accent);}
      if(i===5||i===9){tile(8,5,16,2,trim);box(9,5,6,1,white);tile(8,8,3,4,coat);box(8,9,2,2,accent);}
      if(i===4||i===7||i===9){tile(10,13,12,2,trim);box(8,15,3,3,trim);box(6,17,3,2,accent);}
      c.restore();
    }
  });
  return sheet;
}
export function walkFrame(entity,size){
  const x=Math.abs(entity.x*size-entity.pixelX);
  const y=Math.abs(entity.y*size-entity.pixelY);
  const distance=Math.max(x,y);
  if(!(distance>size*.12 && distance<size*.88))return 0;
  return ((entity.x+entity.y+(x&&y?Math.floor(distance/(size/2)):0))%2)?1:2;
}
