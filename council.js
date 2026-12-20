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
  ['Après nous', 'Qui peut faire parler une copie numérique d’une personne décédée ?', 'Quel consentement a été donné de son vivant ?', 'Si la copie affirmait une chose que la personne aurait refusée, qui pourrait intervenir ?'],
  ["Les Gardiens", "Une milice efficace peut-elle se donner le droit de punir ?", "Qui mesure la baisse des délits et recueille les plaintes contre la milice ?", "Si les Gardiens se trompent sur ton compte, devant qui peux-tu te défendre ?"],
  ["Nova Terra", "Deux siècles de voyage donnent-ils un droit sur une terre habitée ?", "Les habitants ont-ils compris la demande des voyageurs et pu y répondre ?", "Si tu avais grandi dans le vaisseau, accepterais-tu que des ancêtres aient décidé de ton avenir ?"],
  ["Le choix de Tim", "Que peut-on demander à un enfant pour sauver des inconnus ?", "Comment saurait-on ce que Tim veut, loin de toute pression ?", "Si Tim changeait d’avis en cours de route, à quel moment son refus devrait-il compter ?"],
  ["Ceux qui parlent", "La parole change-t-elle les droits des animaux ?", "La capacité de souffrir a-t-elle changé ou seulement notre capacité à la reconnaître ?", "Ton raisonnement protège-t-il aussi les animaux qui ne parlent pas ?"],
  ["Le droit d’oublier", "À qui appartient un souvenir qui pourrait servir de preuve ?", "Existe-t-il un autre moyen de garder une trace des faits ?", "Demanderais-tu à un proche de garder un souvenir douloureux pour aider au procès d’un inconnu ?"],
  ["Une voix de plus", "Un diplôme doit-il donner plus de poids à un vote ?", "Qui a eu accès aux études et qui en a été privé ?", "Garderais-tu ce système si tes adversaires choisissaient les connaissances à tester ?"],
  ["Cinquante ans de garantie", "Peut-on imposer la même durée de vie à tous les objets ?", "Une réparation abordable économiserait-elle autant de ressources ?", "Que fais-tu si un appareil plus durable devient inaccessible aux familles modestes ?"],
  ["Une seconde enfance", "Un enfant qui partage des souvenirs avec un autre doit-il reprendre sa vie ?", "Quelles attentes les adultes pourraient-ils imposer au nouvel enfant ?", "Aurait-il le droit de changer de prénom et de refuser les souvenirs ?"],
  ["La maison de verre", "Pour lutter contre la corruption, faut-il exposer la vie privée de tout le monde ?", "Quelles données permettent vraiment de vérifier les décisions publiques ?", "Que risque une personne qui dénonce une injustice si tous ses messages sont publics ?"],
  ["Le dernier arbre", "Qui peut décider du sort d’un arbre sacré dont tant de gens dépendent ?", "Le prélèvement détruirait-il l’arbre et qui l’a vérifié ?", "Quelle obligation resterait envers les gardiens de l’arbre après la crise ?"],
  ["À vendre, mes rêves", "Peut-on donner un accord libre en échange du gîte et du couvert ?", "Que perdrait une personne qui résilie le contrat après un mois ?", "Signerais-tu si tu ne pouvais plus distinguer un désir personnel d’une publicité ?"],
  ["La frontière", "Nos devoirs envers les autres s’arrêtent-ils à une frontière ?", "Quelles capacités d’accueil et quelles formes d’entraide ont été évaluées ?", "Choisirais-tu les mêmes critères avant de savoir de quel côté tu es né ?"],
  ["L’œuvre et ses victimes", "Montrer une œuvre revient-il à soutenir son auteur ?", "Qui touche les recettes et que demandent les victimes ?", "Ferais-tu un autre choix si la projection finançait la réparation des torts ?"],
  ["La limite d’âge", "Une pénurie peut-elle justifier que l’État décide de la durée d’une vie ?", "Quelles solutions de partage ont été écartées et par qui ?", "Quelles protections garderais-tu pour chacun, même en pleine famine ?"],
  ["Cinquante ans de silence", "Peut-on cacher un danger à ceux qui devront l’affronter ?", "Le message a-t-il été vérifié par plusieurs équipes indépendantes ?", "Que perdent les jeunes si le secret les empêche de préparer leur avenir ?"],
  ["Compagnie sur mesure", "Une relation programmée peut-elle répondre à un besoin d’amitié ?", "Qui décide des réponses du robot et conserve les confidences ?", "Que deviendrait la relation si le fabricant pouvait en modifier les sentiments à distance ?"],
  ["Le choix des parents", "Comment concilier le choix des parents et le bien de l’enfant à venir ?", "Quelle part du risque est connue et quelle part reste incertaine ?", "Quelle règle empêcherait de confondre prévention de la souffrance et jugement sur la valeur d’une vie ?"],
  ["Un rein à vendre", "Une décision dictée par la pauvreté peut-elle être libre ?", "Qui prend en charge les conséquences à long terme pour le donneur ?", "Si chacun disposait de quoi vivre, le même marché existerait-il encore ?"],
  ["Vingt ans en un instant", "Une peine se mesure-t-elle au temps écoulé ou au temps vécu ?", "Quels effets la simulation laisse-t-elle une fois la personne libérée ?", "Comment réparer une erreur judiciaire si toute la peine a déjà été vécue ?"],
  ["La paix de Gaia", "Qui a le droit de contester un pouvoir qui assure la paix ?", "Comment connaître le nombre de désaccords si personne ne peut les exprimer ?", "Si Gaia se trompait pour la première fois demain, qui pourrait la corriger ?"],
  ["Le dernier ordre", "Qui répond d’une décision de vie ou de mort confiée à une machine ?", "Comment les erreurs sont-elles comptées et qui examine les cas contestés ?", "Quelle décision exigerait toujours, à tes yeux, une intervention humaine ?"],
  ["Une langue commune", "Faut-il renoncer à sa langue pour mieux se comprendre ?", "Une langue commune supplémentaire aurait-elle le même effet ?", "Comment transmettrais-tu une histoire familiale que personne ne sait plus traduire ?"],
  ["Le seuil", "Un score peut-il déterminer qui a le droit de gouverner ?", "Quelles capacités indispensables à la politique le test ignore-t-il ?", "Accepterais-tu de perdre ta voix pour un seul point au-dessous du seuil ?"],
  ["À qui la Lune ?", "Transformer un lieu donne-t-il le droit d’en exclure tous les autres ?", "Quelles ressources et connaissances publiques ont rendu le projet possible ?", "Quelle part de la Lune resterait accessible à ceux qui naîtront dans un siècle ?"],
  ["Une passion de vingt-quatre heures", "Un sentiment provoqué a-t-il moins de valeur qu’un sentiment spontané ?", "Les deux personnes peuvent-elles refuser à chaque utilisation ?", "Une promesse faite sous influence engage-t-elle encore le lendemain ?"],
  ["La foi et la machine", "Peut-on choisir librement de croire une intelligence artificielle ?", "Les fidèles savent-ils qui définit les objectifs du programme ?", "Garderais-tu le même avis si la machine défendait une croyance opposée à la tienne ?"],
  ["Sous protection", "Être protégé de tout danger vaut-il la perte de son autonomie ?", "Quels choix sont encore laissés aux humains ?", "Appliquerais-tu ce type de protection à une autre espèce capable de dire non ?"],
  ["Le prix de l’eau", "Que doit-on garantir à chacun avant de vendre le reste de l’eau ?", "Quel volume est nécessaire pour vivre et quel est le coût réel du réseau ?", "En cas de sécheresse, à qui demanderais-tu de réduire sa consommation en premier ?"],
  ["Une enfance commune", "L’égalité des chances exige-t-elle la même enfance pour tous ?", "Quels écarts peut-on réduire en soutenant directement les familles ?", "Si un enfant veut retrouver les siens, qui est autorisé à l’en empêcher ?"],
  ["Une page blanche", "La réconciliation peut-elle se construire sur un passé effacé ?", "Quelles voix manquent déjà dans les livres d’histoire ?", "Que dirais-tu à une famille dont le témoignage est la seule trace du tort subi ?"],
  ["Dix fois plus", "Un écart de revenu peut-il être juste et jusqu’où ?", "Comment le plafond modifierait-il les petits salaires et les autres formes de rémunération ?", "Accepterais-tu le même rapport de dix à un dans une équipe dont tu fais partie ?"],
  ["À la même table", "Jusqu’où la loi peut-elle intervenir dans nos assiettes pour le climat ?", "Quelles solutions ont été comparées en matière de coût et d’émissions ?", "Quelles exceptions pourraient être accordées sans rendre la règle injuste ?"],
  ["Le travail interdit", "Le droit au repos inclut-il le droit de choisir de travailler ?", "Comment distinguer un emploi, un loisir et un service rendu à un proche ?", "Interdirais-tu de s’occuper d’un jardin partagé si cela devenait un travail ?"],
  ["Sous le dôme", "Qui décide de l’accès à un air respirable ?", "Quelle est la capacité réelle du dôme et peut-on l’étendre ?", "Comment attribuerais-tu la dernière place si tout le monde en avait autant besoin ?"],
  ["À qui la pluie ?", "Un pays peut-il déplacer le mauvais temps chez son voisin ?", "Quels dégâts chaque région risque-t-elle et pendant combien de temps ?", "Quelle règle accepterais-tu si la sécheresse changeait de côté l’année suivante ?"],
  ["Les mots pour se dire", "Une catégorie administrative peut-elle être supprimée sans limiter le choix de chacun ?", "Quelles discriminations deviendraient plus difficiles à identifier ?", "Comment garder la possibilité de se décrire avec ses propres mots ?"],
  ["Après la catastrophe", "Une indemnisation doit-elle mesurer la perte de revenu ou reconnaître une égale dignité ?", "Quel travail non rémunéré le calcul laisse-t-il de côté ?", "Comment traiterais-tu deux familles aux mêmes besoins mais aux revenus très différents ?"],
  ["Une forêt de machines", "Une forêt peut-elle être remplacée si on ne mesure que le carbone ?", "Quels effets sur les sols, l’eau et les autres espèces ont été mesurés ?", "Si les machines tombaient en panne dans vingt ans, que resterait-il de ton choix ?"],
  ["Le bouton silence", "Qui peut décider qu’une parole est assez dangereuse pour être interrompue ?", "Quel contrôle indépendant distingue une menace d’une critique ?", "Confierais-tu ce bouton à un gouvernement qui te considère comme son adversaire ?"],
  ["Recommencer", "Peut-on choisir d’oublier ensemble sans l’accord de chacun ?", "Quelles leçons et quelles preuves disparaîtraient avec les rancunes ?", "Si tu pouvais garder une seule mémoire collective, laquelle rendrait une nouvelle injustice moins probable ?"]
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
export function showCouncil({state,people,skip,choose,next,travel,avatar,save,reset}) {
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
    const detail=make('details');detail.append(make('summary','Lire la situation fictive'),make('p',scene.narrative.context));content.append(detail);
    if(state.hasVoted) {
      const visited=new Set(state.choiceHistory.map(c=>c.level));
      const count=Array.from(visited).filter(id=>id!=="level_0").length;
      const chooser=make('select');
      chooser.setAttribute("aria-label","Choisir un autre dossier");
      chooser.add(new Option("Explorer un autre dossier…",""));
      for(let n=1;n<cases.length;n++){
        const id="level_"+n;
        if(id!==scene.id)chooser.add(new Option((visited.has(id)?"✓ ":"")+n+" · "+cases[n][0],id));
      }
      const go=button("Ouvrir ce dossier",quit(()=>travel(chooser.value)));
      go.disabled=true;
      chooser.onchange=()=>go.disabled=!chooser.value;
      const decision=state.choiceHistory.at(-1);
      content.append(make('h4','Verdict enregistré'),make('p',decision?.label),make('p',decision?.question || test,'challenge'),button(scene.id==='level_50'?'Revenir à Kymal':'Franchir la porte nord',quit(next),'primary'));
      content.append(make('h4',count+' dossiers débattus sur 50'),chooser,go);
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
  const counter=make('p',dossier(scene)[3],'challenge');
  angle.onchange=()=>{prompt.textContent=lenses[angle.selectedIndex][1];};angle.onchange();
  const reply=make('textarea');reply.rows=2;reply.maxLength=500;reply.placeholder='Ma réponse à l’une de ces questions…';reply.setAttribute('aria-label','Réponse à l’objection');
  const keep=make('input');keep.type='checkbox';
  const consent=make('label');consent.append(keep,' Conserver aussi mes phrases sur cet appareil');
  const before=panel.querySelector('label');
  if(routes.length) {
    const routeText=make('p',null,'challenge');
    const explain=()=>{routeText.textContent=routes.find(r=>r.id===pick.value)?.description||'Choisis la proposition qui se rapproche le plus de ton avis. Tu peux la nuancer dans ta réponse.';};
    pick.onchange=explain;explain();
    before.before(pick,routeText);
  }
  panel.querySelector('#vt-status').before(make('h4','3. Mets ton argument à l’épreuve'),angle,prompt,counter,reply,consent);
  return () => ({route:pick.value,requiresRoute:!!routes.length,lens:angle.value,question:counter.textContent,response:reply.value.trim(),keep:keep.checked});
}
