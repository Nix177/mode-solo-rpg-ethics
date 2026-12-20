// Dossiers et contre-épreuves sans appel réseau. Aucun texte libre dans le stockage par défaut.
const cases = [
  null,
  ['La vallée de Kymal', 'Une mine peut-elle justifier la disparition d’une forêt sacrée ?', 'Le lithium servirait ici à stocker l’électricité du parc. Quelles alternatives au stockage dans cette vallée ont été étudiées ?', 'Si les habitants pouvaient refuser le projet, leur donnerais-tu le dernier mot ?'],
  ['Le prix de la création', 'Qui mérite la reconnaissance pour une œuvre créée avec une IA ?', 'Les artistes dont les œuvres ont servi à entraîner le modèle ont-ils donné leur accord ?', 'Changerais-tu de règle si une personne handicapée créait ainsi sa première œuvre ?'],
  ['Un avenir sur mesure', 'Où finit le soin et où commence le choix d’un enfant sur mesure ?', 'Quels effets sont réversibles et qui pourra en décider plus tard ?', 'Accepterais-tu ce choix si seules les familles riches pouvaient y accéder ?'],
  ['Avant la faute', 'Peut-on restreindre la liberté de quelqu’un sur une prédiction ?', 'Combien de personnes innocentes seraient signalées à tort ?', 'Si ton nom figurait par erreur dans la liste, quel recours exigerais-tu ?'],
  ['Le dernier lit', 'Comment répartir des soins quand les ressources manquent ?', 'Qui a établi les chances de survie et avec quelle incertitude ?', 'Accepterais-tu ta règle avant de connaître le nom des malades ?'],
  ['Une autre planète', 'A-t-on le droit de transformer Mars pour y habiter ?', 'Comment exclure la présence d’une forme de vie encore inconnue ?', 'Qui pourrait représenter les générations qui vivront avec les conséquences ?'],
  ['Après le travail', 'À qui devraient profiter les gains de l’automatisation ?', 'Qui perdrait un revenu et qui gagnerait du temps ?', 'Défendrais-tu la même règle si ta tâche était automatisée demain ?'],
  ['Pour votre bien', 'Qui décide de ce que les autres ont le droit de lire ?', 'Peut-on contester une suppression et connaître ses motifs ?', 'Confierais-tu ce pouvoir à quelqu’un qui combat tes idées ?'],
  ['Une ville à visiter', 'Comment partager un lieu entre celles et ceux qui y vivent et qui le visitent ?', 'Qui reçoit les recettes et qui assume les nuisances ?', 'Si le tourisme était ton seul revenu, quelle limite trouverais-tu équitable ?'],
  ['Après nous', 'Qui peut faire parler une copie numérique d’une personne décédée ?', 'Quel consentement a été donné de son vivant ?', 'Si la copie affirmait une chose que la personne aurait refusée, qui pourrait intervenir ?']
];
const lenses = [
  ['Justice','Qui supporte le coût de ta décision ? Que proposerais-tu à cette personne ?'],
  ['Liberté','Qui ne peut pas dire non ? Dans quelles conditions son accord serait-il libre ?'],
  ['Conséquences','Quel effet à long terme pourrait te faire regretter cette décision ?'],
  ['Responsabilité','Si tu te trompes, qui devra réparer le tort et comment ?']
];
export function dossier(scene) {
  const n = Number(scene.id.split('_')[1]);
  const people = scene.narrative.characters;
  return cases[n] || ['Dilemme '+n, 'Quelle décision peux-tu défendre devant les trois témoins ?',
    'Quelle affirmation de '+people[0].name+' faudrait-il vérifier avant de décider ?',
    'Prends la place de '+people[1].name+'. Quelle objection adresserais-tu à ton propre choix ?'];
}
export function localReply(scene, persona, turn) {
  if (scene.isTutorialLevel) return 'Ouvre le Conseil pour rejoindre le premier dilemme ou suis les objectifs de l’entraînement.';
  const [,question,proof,test] = dossier(scene);
  const idx = scene.narrative.characters.findIndex(p=>p.id===persona?.id);
  return [persona?.bio || question, proof, test, ...lenses.map(l=>l[1])][(turn + Math.max(idx,0)) % 7];
}
function make(tag,text,cls) {
  const el=document.createElement(tag);
  if (text) el.textContent=text;
  if (cls) el.className=cls;
  return el;
}
function button(label,fn,cls) {
  const b=make('button',label,cls);
  b.type='button'; b.onclick=fn; return b;
}
export function showCouncil({state,people,skip,choose,next,avatar,save,reset}) {
  const dialog=document.getElementById('decision-log');
  const content=dialog.querySelector('#council-body');
  const tabs=dialog.querySelector('nav');
  const scene=state.levelData;
  if (!scene || dialog.open) return;
  reset();
  state.input.keys=Object.create(null);
  const quit=fn=>()=>{dialog.close();fn();};
  const pages=['Dilemme','Mes choix','Avatar'];
  function show(page) {
    content.replaceChildren();
    for(const b of tabs.children) b.setAttribute('aria-pressed',String(b.textContent===page));
    dialog.scrollTop=0;
    if(page==='Avatar') {
      content.append(make('h3','Choisis ton personnage'),make('p','Tu gardes ta progression et tes capacités.'));
      const grid=make('div',null,'cast'); content.append(grid);
      state.assets.playerManifest?.presets.forEach(({label},i)=>{
        const b=button(label.split(' /')[0],()=>{avatar(i);show(page);});
        const canvas=make('canvas'); canvas.width=canvas.height=32;
        canvas.getContext('2d').drawImage(state.assets.player_sheet,i*96,0,32,32,0,0,32,32);
        b.prepend(canvas);b.setAttribute('aria-pressed',String(i===state.assets.playerPresetIndex));grid.append(b);
      });
      const a=make('a','Découvrir la variante Action RPG ↗');a.href='./action_rpg_mode/';content.append(a);
      return;
    }
    if(page==='Mes choix') {
      const list=make('ol');list.id='decisions';content.append(list);
      if(!state.choiceHistory.length) content.append(make('p','Après ton premier vote, tu pourras relire ici les décisions prises sur cet appareil.'));
      for(const entry of [...state.choiceHistory].reverse()){
        const li=make('li');
        li.append(make('strong',String(entry.level).replace('level_','Niveau ')+' · '+(entry.label || String(entry.decision).replaceAll('_',' '))));
        for(const line of [entry.context,entry.argument,entry.response,entry.question]) if(line) li.append(make('p',line));
        list.append(li);
      }
      return;
    }
    if(scene.isTutorialLevel) {
      content.append(make('small','ENTRAÎNEMENT'),make('h3','La forêt ou la mine ?'),
        make('p','Explore la carte pour apprendre les commandes, ou entre directement dans la vallée de Kymal. Tu pourras y consulter les trois témoins et rendre ton verdict ici, même sans IA.'),
        button('Entrer dans la vallée',quit(skip),'primary'),button('Continuer l’entraînement',quit(()=>{})));
      return;
    }
    const [title,question,proof,test]=dossier(scene);
    content.append(make('small','DOSSIER '+scene.id.split('_')[1]+' / 50   ·   '+title),make('h3',question));
    const detail=make('details');detail.append(make('summary','Lire la situation'),make('p',scene.narrative.context));content.append(detail);
    if(state.hasVoted) {
      const decision=state.choiceHistory.at(-1);
      content.append(make('h4','Verdict enregistré'),make('p',decision?.label),make('p',decision?.question || test,'challenge'),button('Franchir la porte nord',quit(next),'primary'));
      return;
    }
    const count=make('h4');content.append(count);
    const action=button('Préparer mon verdict',quit(choose),'primary');
    function progress() {
      const n=people.filter(p=>p.talkedTo).length;
      count.textContent='Témoignages   ·   '+n+' / '+people.length;
      action.disabled=n!==people.length;
      if(!action.disabled) action.textContent='Préparer mon verdict →';
    }
    people.forEach((npc,i)=>{
      const p=state.currentPersonas[npc.personaId];
      const d=make('details'),s=make('summary');
      const label=()=>s.textContent=(npc.talkedTo?'✓ ':'')+p.displayName;
      label(); d.append(s,make('p',p.bio),make('p',[proof,test,lenses[0][1]][i%3],'challenge'));
      if(!npc.talkedTo) d.append(button('Point de vue lu',e=>{
        npc.talkedTo=true;label();progress();save();e.currentTarget.remove();d.open=false;s.focus();
      }));
      content.append(d);
    });
    progress();content.append(action);
  }
  tabs.replaceChildren(...pages.map(page=>button(page,()=>show(page))));
  show('Dilemme');dialog.showModal();
}

export function attachReasoning(panel,scene) {
  const routes=scene.exits || [];
  const pick=make('select');
  pick.setAttribute('aria-label','Issue retenue');
  pick.append(new Option('Choisir une issue…',''),...routes.map(r=>new Option(r.description,r.id)));
  const angle=make('select');
  angle.setAttribute('aria-label','Valeur prioritaire');
  lenses.forEach(([value])=>angle.add(new Option(value,value)));
  const prompt=make('p',null,'challenge');
  angle.onchange=()=>{prompt.textContent=lenses[angle.selectedIndex][1];};angle.onchange();
  const reply=make('textarea');reply.rows=2;reply.maxLength=500;reply.placeholder='Ma réponse à cette objection…';reply.setAttribute('aria-label','Réponse à l’objection');
  const keep=make('input');keep.type='checkbox';
  const consent=make('label');consent.append(keep,' Conserver aussi mes phrases sur cet appareil');
  const before=panel.querySelector('label');
  if(routes.length) before.before(pick);
  panel.querySelector('#vt-status').before(make('h4','3. Mets ton argument à l’épreuve'),angle,prompt,reply,consent);
  return () => ({route:pick.value,requiresRoute:!!routes.length,lens:angle.value,question:prompt.textContent,response:reply.value.trim(),keep:keep.checked});
}
