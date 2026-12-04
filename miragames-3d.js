/* MiraGames 3D — worlds generated with real Three.js geometry. */
(() => {
  'use strict';
  const GAMES = [
    {id:'paris-life',name:'Miraculous: Paris Life',genre:'Simulador de vida',desc:'Crie seu personagem, explore Paris e conheça moradores.',world:'paris',goal:'Conheça os cinco moradores de Paris.'},
    {id:'segredo-kwamis',name:'Miraculous: O Segredo dos Kwamis',genre:'Aventura mágica',desc:'Explore o templo, encontre artefatos e converse com Kwamis.',world:'temple',goal:'Recupere os cinco fragmentos do templo.'},
    {id:'academia',name:'Miraculous: Academia dos Portadores',genre:'Simulador escolar',desc:'Conheça a academia, participe das atividades e faça amizades.',world:'school',goal:'Participe das três aulas especiais.'},
    {id:'guardioes',name:'Miraculous: Guardiões de Paris',genre:'Aventura e missões',desc:'Ajude moradores e restaure os pontos mágicos da cidade.',world:'night',goal:'Restaure os cinco selos mágicos de Paris.'},
    {id:'ilha',name:'Miraculous: Ilha da Maré Muda',genre:'Mistério narrativo',desc:'Investigue a ilha, descubra pistas e desvende seus segredos.',world:'island',goal:'Encontre as cinco pistas da ilha.'},
    {id:'mundo-magico',name:'Miraculous: Meu Mundo Mágico',genre:'Construção e simulação',desc:'Decore seu espaço mágico e organize seus ambientes.',world:'magic',goal:'Monte cinco itens para decorar seu mundo.'}
  ];
  const $=(s,r=document)=>r.querySelector(s);
  let app=null,raf=0,last=0,keys={x:0,z:0},joy=null,cleanup=[];
  const saved=()=>{try{return JSON.parse(localStorage.getItem('mf_miragames3d_v1')||'{}')}catch{return {}}};
  const persist=(id,data)=>{const all=saved();all[id]={...(all[id]||{}),...data,updatedAt:Date.now()};try{localStorage.setItem('mf_miragames3d_v1',JSON.stringify(all))}catch{}};
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function library(){
    return `<div class="mg3-library-head"><span>MIRAFRIENDS · EXPERIÊNCIAS 3D</span><h1>MiraGames 3D</h1><p>Seis mundos para explorar. Escolha sua próxima aventura.</p></div><div class="mg3-library">${GAMES.map(g=>{const p=saved()[g.id]||{};return `<article class="mg3-game-card"><div class="mg3-cover mg3-cover-${g.world}"><span>✦</span><small>3D WORLD</small></div><div class="mg3-card-copy"><span>${g.genre}</span><h2>${g.name}</h2><p>${g.desc}</p><small>${p.visits?`Progresso salvo · ${p.visits} sessão(ões)`:'Nova aventura'}</small><button type="button" data-mg3-play="${g.id}">Jogar ↗</button></div></article>`}).join('')}</div>`;
  }
  function leaveFullscreen(root){
    const active=document.fullscreenElement;
    if(active&&(active===root||root.contains(active)))document.exitFullscreen?.().catch(()=>{});
  }
  function showLibrary(root){leaveFullscreen(root);dispose();root.classList.remove('mg3-running');root.innerHTML=library();root.onclick=e=>{const b=e.target.closest('[data-mg3-play]');if(b)open(b.dataset.mg3Play,root)};}
  function open(id,root){
    const game=GAMES.find(g=>g.id===id);if(!game)return;
    dispose();
    root.classList.add('mg3-running');
    root.innerHTML=`<div class="mg3-world"><canvas id="mg3-canvas"></canvas><div class="mg3-hud"><div class="mg3-hud-title"><b>${game.name}</b><small id="mg3-location">Paris · Centro</small></div><button type="button" class="mg3-close" data-mg3-close aria-label="Sair do jogo" title="Sair do jogo">×</button></div><div class="mg3-objective"><b>Objetivo</b><span id="mg3-objective">${game.goal}</span></div><div class="mg3-dialogue" id="mg3-dialogue" hidden><b id="mg3-speaker">Morador</b><p id="mg3-line"></p><button type="button" data-mg3-dialogue-close>Continuar</button></div><div class="mg3-controls"><div class="mg3-joystick" id="mg3-joystick" role="application" aria-label="Controle de movimento"><span></span></div><button type="button" class="mg3-action" data-mg3-action>Interagir</button></div><div class="mg3-avatar-setup" id="mg3-avatar-setup" ${id==='paris-life'?'':'hidden'}><div class="mg3-setup-card"><span>SEU PRIMEIRO DIA EM PARIS</span><h2>Crie seu personagem</h2><label>Nome do personagem<input id="mg3-avatar-name" maxlength="24" placeholder="Seu nome"></label><label>Cor do cabelo<input id="mg3-hair-color" type="color" value="#49302b"></label><label>Cor da roupa<input id="mg3-clothes-color" type="color" value="#7b61c9"></label><button type="button" data-mg3-create>Entrar em Paris ↗</button></div></div><div class="mg3-toast" id="mg3-toast" aria-live="polite"></div><div class="mg3-loading" id="mg3-loading">Preparando seu mundo 3D...</div></div>`;
    // O CSS garante tela cheia em WebViews; requestFullscreen é usado quando o navegador permite.
    try{root.requestFullscreen?.({navigationUI:'hide'})?.catch?.(()=>{});}catch{}
    startWorld(game,root);
  }
  function startWorld(game,root){
    const THREE=window.THREE,canvas=$('#mg3-canvas',root);
    if(!THREE){$('#mg3-loading',root).textContent='Não foi possível carregar o motor 3D. Verifique a conexão e recarregue.';return}
    let renderer;
    try{renderer=new THREE.WebGLRenderer({canvas,antialias:!(/Android/i.test(navigator.userAgent)),powerPreference:'high-performance'});}
    catch(error){const loading=$('#mg3-loading',root);if(loading)loading.textContent='Este aparelho ou navegador não conseguiu iniciar os gráficos 3D. Feche outras abas e tente novamente.';console.warn('[MiraGames 3D] WebGL indisponível:',error.message);return;}
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.setSize(canvas.clientWidth||innerWidth,canvas.clientHeight||innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    const scene=new THREE.Scene(),world=game.world;
    const bg=world==='night'?'#101a36':world==='island'?'#8bcbd4':world==='temple'?'#28213d':world==='magic'?'#34244c':'#9bc9df';
    scene.background=new THREE.Color(bg);scene.fog=new THREE.Fog(bg,28,90);
    const camera=new THREE.PerspectiveCamera(58,1,.1,180);
    const hemi=new THREE.HemisphereLight(0xdcecff,0x536078,2.0);scene.add(hemi);
    const sun=new THREE.DirectionalLight(0xffedcf,world==='night'?1.1:2.5);sun.position.set(-15,28,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
    const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
    const mats={ground:mat(world==='island'?'#d7c49a':world==='temple'?'#766b86':world==='magic'?'#6d558a':'#858e99'),road:mat('#424954'),side:mat('#d7c9b6'),wall:mat(world==='school'?'#dfd5bd':'#d9bca8'),roof:mat('#8d4e55'),glass:mat('#6e9db3'),green:mat('#4d8960'),trunk:mat('#70513d'),gold:mat('#e9c56d'),stone:mat('#aab3c0')};
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(180,180),mats.ground);plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;scene.add(plane);
    const road=new THREE.Mesh(new THREE.PlaneGeometry(12,100),mats.road);road.rotation.x=-Math.PI/2;road.position.y=.015;road.receiveShadow=true;scene.add(road);
    const box=(x,y,z,w,h,d,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o};
    const sphere=(x,y,z,r,m)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o};
    const beam=(a,b,r,m)=>{const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start),mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),10),m);mesh.position.copy(start.add(end).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());mesh.castShadow=true;scene.add(mesh);return mesh;};
    const addTree=(x,z,scale=1)=>{const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.17*scale,.24*scale,1.7*scale,10),mats.trunk);trunk.position.set(x,.85*scale,z);trunk.castShadow=true;scene.add(trunk);for(let tier=0;tier<3;tier++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry((1.05-tier*.12)*scale,1),mat(tier===1?'#5b9b69':'#4d8960'));crown.position.set(x,(1.75+tier*.62)*scale,z);crown.castShadow=true;scene.add(crown);}};
    const addStreetLamp=(x,z)=>{const pole=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,3.1,8),mat('#263244',.5));pole.position.set(x,1.55,z);pole.castShadow=true;scene.add(pole);beam([x,3,z],[x+(x<0?.48:-.48),3,z],.045,mat('#263244',.5));const lamp=sphere(x+(x<0?.48:-.48),2.91,z,.16,mat('#f8e4a5',.25));lamp.material.emissive=new THREE.Color('#f2cf78');lamp.material.emissiveIntensity=.45;};
    const buildings=[];
    for(let i=0;i<14;i++){
      const side=i%2?1:-1,z=-38+i*6.2,x=side*(10+Math.random()*2),h=5+Math.random()*8;
      const facade=mat(['#e7d5c2','#d9c7b9','#e5d9c7','#cdb7ad'][i%4]);
      const b=box(x,h/2,z,5,h,5.2,facade);box(x,h+.22,z,5.35,.45,5.5,mats.roof);
      box(x,1.95,z+2.67,1.05,1.85,.12,mat('#6b4651'));
      for(let yy=1.6;yy<h-1;yy+=2.1){
        for(let xx=-1.4;xx<=1.4;xx+=2.8){
          box(x+xx,yy,z+2.66,.92,1.12,.08,mats.glass);
          box(x+xx,yy+0.59,z+2.72,1.04,.07,.1,mats.side);
          box(x+xx-.49,yy,z+2.72,.07,1.18,.1,mats.side);
          box(x+xx+.49,yy,z+2.72,.07,1.18,.1,mats.side);
        }
      }
      box(x,h*.55,z+2.78,5.25,.12,.35,mat('#aa8d7d'));
      box(x,h+.48,z,4.7,.09,4.9,mat('#e9d3bd'));
      buildings.push(b);
    }
    for(let i=0;i<12;i++){const z=-34+i*6;box(-7.5,.08,z,2.7,.16,5.8,mats.side);box(7.5,.08,z,2.7,.16,5.8,mats.side);}
    for(let z=-34;z<25;z+=8)box(0,.035,z, .22,.04,3.5,mat('#e4d8bd'));
    // Recognizable landmarks by game world
    if(world==='paris'||world==='night'){
      // Eiffel-inspired Paris landmark, assembled from tapered structural beams.
      beam([-2.15,.12,-22],[0,7.4,-22],.12,mats.gold);beam([2.15,.12,-22],[0,7.4,-22],.12,mats.gold);
      beam([-1.15,3.6,-22],[1.15,3.6,-22],.1,mats.gold);beam([-.72,5.3,-22],[.72,5.3,-22],.08,mats.gold);
      beam([-1.7,1.65,-22],[1.7,1.65,-22],.08,mats.gold);beam([0,7.35,-22],[0,8.35,-22],.075,mats.gold);
      const towerTop=sphere(0,8.35,-22,.16,mat('#f7d88d',.25));towerTop.material.emissive=new THREE.Color('#f0c76a');towerTop.material.emissiveIntensity=.35;
      // Café terrace, striped awning and outdoor tables.
      box(-6,1.2,-7,3.5,2.4,2.8,mat('#bd8060'));box(-6,2.5,-7,4,.25,3.2,mat('#fff0d2'));
      box(-6,3.0,-5.95,4,.72,.15,mat('#c85c6c'));
      for(let x=-7.45;x<=-4.55;x+=.62)box(x,3.0,-5.85,.08,.7,.08,mat('#f7e6d4'));
      for(let i=0;i<3;i++){const tx=-7+i*1.15;const table=new THREE.Mesh(new THREE.CylinderGeometry(.38,.42,.1,16),mat('#e3c8a5'));table.position.set(tx,.85,-3.8);scene.add(table);beam([tx,.82,-3.8],[tx,.18,-3.8],.045,mat('#59484a'));}
      // Park and fountain with layered canopies.
      box(16,.03,-4,20,.12,28,mats.green);
      const fountain=new THREE.Mesh(new THREE.CylinderGeometry(2,2.4,.65,24),mats.stone);fountain.position.set(16,.35,-5);scene.add(fountain);
      const water=new THREE.Mesh(new THREE.CylinderGeometry(1.65,1.65,.08,24),mat('#71c8dd'));water.position.set(16,.72,-5);scene.add(water);
      for(let i=0;i<8;i++){const x=11+(i%4)*3.2,z=-15+Math.floor(i/4)*18;addTree(x,z,.9+(i%3)*.08);}
      for(let z=-26;z<=10;z+=12){addStreetLamp(-6.2,z);addStreetLamp(6.2,z);}
    }else if(world==='school'){
      box(0,3,-20,17,6,10,mat('#e6d9c1'));box(0,6.2,-20,18,.5,11,mats.roof);
      for(let x=-6;x<=6;x+=3){box(x,2.2,-14.8,1.5,2.6,.1,mats.glass);beam([x-.9,.2,-14.6],[x-.9,3.7,-14.6],.07,mats.gold);beam([x+.9,.2,-14.6],[x+.9,3.7,-14.6],.07,mats.gold);}
      box(0,1.15,-13.8,5,.2,.8,mat('#a88e75'));for(let x=-5;x<=5;x+=2.5)box(x,.55,-12.6,1.5,.9,.3,mat('#876f62'));
    }else if(world==='temple'){
      box(0,1.4,-19,15,2.8,12,mat('#786b91'));for(let x=-6;x<=6;x+=4){const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.7,6,16),mats.gold);p.position.set(x,3,-13);p.castShadow=true;scene.add(p);const cap=new THREE.Mesh(new THREE.CylinderGeometry(.78,.6,.35,8),mat('#d6b979'));cap.position.set(x,6.15,-13);scene.add(cap);}
      const portal=new THREE.Mesh(new THREE.TorusGeometry(2.4,.22,16,56),mat('#a78bfa'));portal.position.set(0,3,-10);portal.material.emissive=new THREE.Color('#6547be');portal.material.emissiveIntensity=.5;scene.add(portal);
      for(let i=0;i<4;i++){const rune=new THREE.Mesh(new THREE.OctahedronGeometry(.38),mat('#f4d98a',.32));const a=i*Math.PI/2;rune.position.set(Math.cos(a)*3.2,3+Math.sin(a)*1.5,-10);scene.add(rune);}
    }else if(world==='island'){
      const sea=new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat('#328ba7'));sea.rotation.x=-Math.PI/2;sea.position.y=-.3;scene.add(sea);
      box(0,.1,-22,28,.25,30,mat('#cdbb8c'));box(0,2,-32,9,4,8,mat('#b4a18c'));box(0,4.2,-32,10,.4,9,mats.roof);
      for(const x of [-11,11]){beam([x,.15,-16],[x,3,-16],.14,mats.trunk);beam([x,3,-16],[x-1.35,3.75,-16],.08,mats.trunk);beam([x,3,-16],[x+1.35,3.75,-16],.08,mats.trunk);for(const dx of [-1.35,0,1.35]){const frond=new THREE.Mesh(new THREE.ConeGeometry(.42,2.2,8),mat('#4d986e'));frond.position.set(x+dx,4.15,-16);frond.rotation.z=dx*.35;scene.add(frond);}}
    }else if(world==='magic'){
      const platform=new THREE.Mesh(new THREE.CylinderGeometry(13,13,.5,48),mat('#9d7acb'));platform.position.set(0,.2,-10);scene.add(platform);
      for(let i=0;i<5;i++){const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(1+Math.random()),mat('#b6a2f5'));crystal.position.set(-8+i*4,1.2,-13-Math.random()*8);scene.add(crystal)}
    }
    // Personagens 3D estilizados: rosto com expressão, cabelo, uniforme, braços,
    // pernas e calçados separados para evitar a aparência de cápsulas genéricas.
    function buildCharacter(palette={}){
      const group=new THREE.Group();
      const skinMat=mat(palette.skin||'#e8b895',.9),hairMat=mat(palette.hair||'#49302b',.92),outfitMat=mat(palette.clothes||'#7b61c9',.72),accentMat=mat(palette.accent||'#e9c56d',.48),darkMat=mat(palette.dark||'#303044',.8),whiteMat=mat('#fff8ed',.4),eyeMat=mat('#27334d',.45);
      const make=(geometry,material,x,y,z,sx=1,sy=1,sz=1)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;};
      // Shoes and legs
      const leftLeg=make(new THREE.CapsuleGeometry(.16,.56,4,10),darkMat,-.2,.58,0);
      const rightLeg=make(new THREE.CapsuleGeometry(.16,.56,4,10),darkMat,.2,.58,0);
      make(new THREE.BoxGeometry(.34,.18,.5),darkMat,-.2,.16,.11,1,1,1);
      make(new THREE.BoxGeometry(.34,.18,.5),darkMat,.2,.16,.11,1,1,1);
      // Torso, jacket and neck
      make(new THREE.CapsuleGeometry(.43,.7,5,12),outfitMat,0,1.35,0,1,1,.82);
      make(new THREE.BoxGeometry(.42,.08,.035),accentMat,0,1.55,.37);
      make(new THREE.CylinderGeometry(.13,.15,.22,16),skinMat,0,1.94,0);
      // Arms with independent pivots for a small walking animation
      const leftArm=new THREE.Group();leftArm.position.set(-.43,1.66,0);group.add(leftArm);
      const rightArm=new THREE.Group();rightArm.position.set(.43,1.66,0);group.add(rightArm);
      for(const [pivot,side] of [[leftArm,-1],[rightArm,1]]){
        const sleeve=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.48,4,9),outfitMat);sleeve.position.set(side*.03,-.28,0);sleeve.rotation.z=side*-.12;sleeve.castShadow=true;pivot.add(sleeve);
        const hand=new THREE.Mesh(new THREE.SphereGeometry(.14,12,10),skinMat);hand.position.set(side*.02,-.61,.025);hand.castShadow=true;pivot.add(hand);
      }
      // Face, ears, eye whites, irises, highlights and smile
      make(new THREE.SphereGeometry(.45,24,18),skinMat,0,2.33,.035,1,.98,.82);
      for(const side of [-1,1]){
        make(new THREE.SphereGeometry(.105,12,10),skinMat,side*.43,2.31,.015,1,1,.7);
        make(new THREE.SphereGeometry(.085,12,10),whiteMat,side*.16,2.36,.366,.9,1,.55);
        make(new THREE.SphereGeometry(.047,12,10),eyeMat,side*.16,2.35,.407,1,1,.55);
        make(new THREE.SphereGeometry(.018,8,8),whiteMat,side*.145,2.37,.432,1,1,.5);
        const brow=make(new THREE.BoxGeometry(.15,.035,.035),hairMat,side*.16,2.51,.37);brow.rotation.z=side*-.08;
      }
      make(new THREE.SphereGeometry(.045,10,8),mat('#a86458'),0,2.22,.42,.7,.6,.7);
      make(new THREE.TorusGeometry(.075,.018,6,16,Math.PI),darkMat,0,2.16,.386,1,1,1).rotation.z=Math.PI;
      // Hair cap, side locks and fringe give every resident a distinct silhouette.
      make(new THREE.SphereGeometry(.47,24,16,0,Math.PI*2,0,Math.PI*.58),hairMat,0,2.5,0,1.02,1,.9);
      make(new THREE.SphereGeometry(.21,14,10),hairMat,-.32,2.31,.12,.78,1.45,.75);
      make(new THREE.SphereGeometry(.21,14,10),hairMat,.32,2.31,.12,.78,1.45,.75);
      const fringe=make(new THREE.SphereGeometry(.24,16,10),hairMat,0,2.47,.31,1.2,.48,.62);fringe.rotation.z=.12;
      make(new THREE.SphereGeometry(.09,12,8),accentMat,0,1.78,.315,.85,.55,.45);
      group.userData.walkParts={leftLeg,rightLeg,leftArm,rightArm};
      group.userData.colorMaterials={hair:hairMat,clothes:outfitMat};
      return group;
    }
    const savedGame=saved()[game.id]||{},avatar=savedGame.avatar||{name:'Portador',hair:'#49302b',clothes:'#7b61c9'};
    const player=buildCharacter({hair:avatar.hair,clothes:avatar.clothes,accent:'#f0d58e'});scene.add(player);player.position.set(0,0,4);
    const npcs=[];
    const npcNames=game.id==='academia'?['Professor(a)','Alya','Marinette','Nino','Luka']:['Sophie','Luka','Alya','Marinette','Nino'];
    const npcLines=game.id==='academia'
      ? ['Bem-vindo à academia! A primeira atividade é conhecer o espaço.','A aula de criação começa depois do intervalo.','Vamos estudar os símbolos e suas histórias.','A atividade em equipe está quase pronta.','Você concluiu sua visita. Continue explorando!']
      : ['Bem-vindo! Há muito para descobrir por aqui.','Você já explorou o caminho ao lado?','Ouvi dizer que algo especial está acontecendo.','Que bom encontrar você! Continue explorando.','Sempre há uma nova aventura esperando por aqui.'];
    const npcPalettes=[
      {skin:'#e8b895',hair:'#352b32',clothes:'#d78372',accent:'#f6d7a5'},
      {skin:'#dba47d',hair:'#7b4939',clothes:'#6b9bba',accent:'#f3d0aa'},
      {skin:'#f0c4a2',hair:'#2b2432',clothes:'#b28cce',accent:'#f4d98a'},
      {skin:'#c98d69',hair:'#3a2d27',clothes:'#d1a45c',accent:'#34465f'},
      {skin:'#e4b18d',hair:'#27313b',clothes:'#78a88c',accent:'#e8d6bf'}
    ];
    for(let i=0;i<5;i++){
      const npc=buildCharacter(npcPalettes[i]);
      npc.scale.setScalar(.9+(i%3)*.035);
      npc.position.set(i%2?4:-4,0,-5-i*6);scene.add(npc);npcs.push(npc);
    }
    const objectiveObjects=[];
    const completed=new Set(Array.isArray(savedGame.objectives)?savedGame.objectives:[]);
    const totalObjectives=game.id==='academia'?3:5;
    const markerColors={ 'segredo-kwamis':'#ffe28b', academia:'#74c9ed', guardioes:'#ff71b5', ilha:'#d4bf8c', 'mundo-magico':'#b99aff' };
    const markerMat=mat(markerColors[game.id]||'#ffe28b',.35);
    const markerPositions=Array.from({length:totalObjectives},(_,i)=>({x:(i%2?1:-1)*(game.id==='guardioes'?8:7),z:-8-i*6}));
    if(game.id!=='paris-life'){
      markerPositions.forEach((pos,i)=>{
        let mesh;
        if(game.id==='guardioes'){
          mesh=new THREE.Mesh(new THREE.TorusGeometry(.9,.16,10,28),markerMat);mesh.rotation.x=Math.PI/2;mesh.position.set(pos.x,1.15,pos.z);
          const core=new THREE.Mesh(new THREE.SphereGeometry(.35,14,12),mat('#fff0fd'));core.position.set(pos.x,1.15,pos.z);scene.add(core);
        }else if(game.id==='ilha'){
          mesh=new THREE.Mesh(new THREE.BoxGeometry(.95,1.4,.35),mat('#b89e76'));mesh.position.set(pos.x,.75,pos.z);
          const rune=new THREE.Mesh(new THREE.TorusGeometry(.24,.06,8,20),mat('#f6e8c4'));rune.position.set(pos.x,.8,pos.z+.2);scene.add(rune);
        }else if(game.id==='academia'){
          mesh=new THREE.Mesh(new THREE.BoxGeometry(1.25,.18,.9),mat('#74c9ed'));mesh.position.set(pos.x,.7,pos.z);
          const sign=new THREE.Mesh(new THREE.BoxGeometry(.16,1.4,.16),mat('#dcecf7'));sign.position.set(pos.x,.8,pos.z);scene.add(sign);
        }else{
          mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.58),markerMat);mesh.position.set(pos.x,1.1,pos.z);
        }
        mesh.userData.objectiveIndex=i;mesh.userData.objectiveType=game.id;scene.add(mesh);mesh.visible=!completed.has(String(i));objectiveObjects.push(mesh);
      });
    }
    const obstacles=buildings.map(b=>({x:b.position.x,z:b.position.z,w:2.6,d:2.6}));
    const ray=new THREE.Raycaster();let dialogueIndex=0,started=false,clock=new THREE.Clock();
    const locationLabels={paris:'Paris · Praça central',temple:'Templo dos Guardiões',school:'Academia · Pátio',night:'Paris · Patrulha noturna',island:'Ilha · Costa misteriosa',magic:'Meu Mundo Mágico'};
    $('#mg3-location',root).textContent=locationLabels[world];
    function progressCount(){return game.id==='paris-life'?completed.size:completed.size;}
    function updateObjective(){
      const n=progressCount();
      const label=game.id==='paris-life'?'Moradores conhecidos':game.id==='segredo-kwamis'?'Fragmentos recuperados':game.id==='academia'?'Aulas concluídas':game.id==='guardioes'?'Selos restaurados':game.id==='ilha'?'Pistas descobertas':'Itens construídos';
      $('#mg3-objective',root).textContent=`${label}: ${n}/${totalObjectives}`;
    }
    updateObjective();
    $('#mg3-loading',root).hidden=true;
    if(world==='paris'&&!savedGame.avatar)$('#mg3-avatar-setup',root).hidden=false;
    function toast(t){const el=$('#mg3-toast',root);el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}
    function showDialogue(name,line){const d=$('#mg3-dialogue',root);d.hidden=false;$('#mg3-speaker',root).textContent=name;$('#mg3-line',root).textContent=line}
    function saveProgress(){persist(game.id,{objectives:[...completed],collected:completed.size,visits:Number(savedGame.visits||0),avatar,completed:completed.size>=totalObjectives});}
    function finishObjective(index,name,line){
      const key=String(index);if(completed.has(key)){toast('Você já concluiu esta etapa.');return;}
      completed.add(key);const marker=objectiveObjects[index];if(marker)marker.visible=false;
      if(game.id==='mundo-magico'){
        const pos=marker?.position||player.position;const x=pos.x,z=pos.z;
        const base=new THREE.Mesh(new THREE.BoxGeometry(1.15,.55,.85),mat(['#b9a1ed','#77b9d5','#e8bf82','#9acb9e','#d98fb7'][index]));base.position.set(x,.35,z);scene.add(base);
        const deco=new THREE.Mesh(new THREE.OctahedronGeometry(.42),mat('#f3e7ff'));deco.position.set(x,.95,z);scene.add(deco);
      }
      saveProgress();updateObjective();toast(line);
      if(completed.size>=totalObjectives){saveProgress();showDialogue('MiraFriends','Missão concluída! Você completou este mundo. Seu progresso ficou salvo neste aparelho.');}
      else showDialogue(name,line);
    }
    function interact(){
      if(game.id==='paris-life'){
        const near=npcs.find(n=>n.position.distanceTo(player.position)<3.2);
        if(!near){toast('Aproxime-se de um morador para conhecê-lo.');return;}
        const n=npcs.indexOf(near),key=`resident-${n}`;
        if(!completed.has(key)){completed.add(key);saveProgress();updateObjective();toast(`Você conheceu ${npcNames[n]}!`);}
        showDialogue(npcNames[n],completed.size>=totalObjectives?'Você conheceu todos os moradores! Agora Paris é sua cidade.':npcLines[n]);
        if(completed.size>=totalObjectives)showDialogue('Alya','Você conheceu todos os moradores de Paris. Missão concluída!');
        return;
      }
      const near=objectiveObjects.find(o=>o.visible&&o.position.distanceTo(player.position)<3.1);
      if(near){
        const i=objectiveObjects.indexOf(near);
        const titles={ 'segredo-kwamis':['Fragmento da Criação','Fragmento da Coragem','Fragmento da União','Fragmento da Harmonia','Fragmento da Origem'],academia:['Aula de História','Aula de Símbolos','Atividade em Equipe'],guardioes:['Selo da Praça','Selo do Parque','Selo do Rio','Selo da Torre','Selo Central'],ilha:['Pegadas na areia','Diário antigo','Mapa rasgado','Símbolo na rocha','Mensagem final'],'mundo-magico':['Jardim luminoso','Fonte encantada','Banco mágico','Cristal decorativo','Portal ornamental']};
        const lines={ 'segredo-kwamis':'O artefato reage à energia dos Kwamis. Um fragmento foi recuperado.',academia:'Atividade concluída! Você aprendeu algo novo na academia.',guardioes:'O selo voltou a brilhar. Mais uma região de Paris está protegida.',ilha:'Pista registrada. A história da ilha está ficando mais clara.','mundo-magico':'Decoração construída e adicionada ao seu espaço mágico.'};
        finishObjective(i,titles[game.id][i],lines[game.id]);return;
      }
      const npc=npcs.find(n=>n.position.distanceTo(player.position)<3.2);
      if(npc){const i=npcs.indexOf(npc);showDialogue(npcNames[i],npcLines[i]);return;}
      toast('Aproxime-se do objetivo brilhante ou de um personagem para interagir.');
    }
    function move(dt){
      const speed=keys.run?7:4.2,dx=keys.x,dz=keys.z,len=Math.hypot(dx,dz)||1;
      if(Math.abs(dx)+Math.abs(dz)>.02){player.position.x+=dx/len*speed*dt;player.position.z+=dz/len*speed*dt;player.rotation.y=Math.atan2(dx,dz);player.position.x=THREE.MathUtils.clamp(player.position.x,-22,22);player.position.z=THREE.MathUtils.clamp(player.position.z,-43,12)}
      camera.position.lerp(new THREE.Vector3(player.position.x,player.position.y+6.2,player.position.z+9),1-Math.pow(.001,dt));camera.lookAt(player.position.x,1.4,player.position.z-2.8);
    }
    function resize(){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
    function loop(t){if(!app)return;raf=requestAnimationFrame(loop);const dt=Math.min(.04,(t-last)/1000||.016);last=t;move(dt);const moving=Math.abs(keys.x)+Math.abs(keys.z)>.02,walk=moving?Math.sin(t*.012)*.48:0;const parts=player.userData.walkParts;if(parts){parts.leftLeg.rotation.x=walk;parts.rightLeg.rotation.x=-walk;parts.leftArm.rotation.x=-walk*.72;parts.rightArm.rotation.x=walk*.72;}objectiveObjects.forEach((p,i)=>{if(p.visible){p.rotation.y+=dt*1.25;if(game.id!=='guardioes'&&game.id!=='ilha'&&game.id!=='academia')p.position.y=(game.id==='mundo-magico'?.95:1.1)+Math.sin(t*.002+i)*.16;}});renderer.render(scene,camera)}
    const down=e=>{const r=$('#mg3-joystick',root).getBoundingClientRect();joy={id:e.pointerId,cx:r.left+r.width/2,cy:r.top+r.height/2};e.currentTarget.setPointerCapture(e.pointerId);joyMove(e)};
    const joyMove=e=>{if(!joy||e.pointerId!==joy.id)return;const dx=e.clientX-joy.cx,dy=e.clientY-joy.cy,len=Math.hypot(dx,dy),max=42;keys.x=THREE.MathUtils.clamp(dx/max,-1,1);keys.z=THREE.MathUtils.clamp(dy/max,-1,1);const knob=$('#mg3-joystick span',root);knob.style.transform=`translate(${Math.max(-max,Math.min(max,dx))}px,${Math.max(-max,Math.min(max,dy))}px)`};
    const up=e=>{if(joy&&e.pointerId===joy.id){joy=null;keys.x=keys.z=0;$('#mg3-joystick span',root).style.transform='translate(0,0)'}};
    const keydown=e=>{if(e.key==='Escape'){showLibrary(root);return}if(['ArrowUp','w','W'].includes(e.key))keys.z=-1;if(['ArrowDown','s','S'].includes(e.key))keys.z=1;if(['ArrowLeft','a','A'].includes(e.key))keys.x=-1;if(['ArrowRight','d','D'].includes(e.key))keys.x=1;if(e.key==='Shift')keys.run=true;if(e.key===' '){e.preventDefault();interact()}};
    const keyup=e=>{if(['ArrowUp','w','W','ArrowDown','s','S'].includes(e.key))keys.z=0;if(['ArrowLeft','a','A','ArrowRight','d','D'].includes(e.key))keys.x=0;if(e.key==='Shift')keys.run=false};
    const click=e=>{const b=e.target.closest('[data-mg3-play]');if(b){open(b.dataset.mg3Play,root);return}if(e.target.closest('[data-mg3-close]')){showLibrary(root);return}if(e.target.closest('[data-mg3-action]')){interact();return}if(e.target.closest('[data-mg3-dialogue-close]')){$('#mg3-dialogue',root).hidden=true;return}if(e.target.closest('[data-mg3-create]')){const av={name:$('#mg3-avatar-name',root).value.trim()||'Portador',hair:$('#mg3-hair-color',root).value,clothes:$('#mg3-clothes-color',root).value};player.userData.colorMaterials.hair.color.set(av.hair);player.userData.colorMaterials.clothes.color.set(av.clothes);persist(game.id,{avatar:av,visits:(savedGame.visits||0)+1});$('#mg3-avatar-setup',root).hidden=true;toast(`Bem-vindo a Paris, ${av.name}!`)}};
    root.onclick=click;canvas.addEventListener('pointerdown',()=>{});const joyEl=$('#mg3-joystick',root);joyEl.addEventListener('pointerdown',down);window.addEventListener('pointermove',joyMove);window.addEventListener('pointerup',up);window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('resize',resize);
    cleanup.push(()=>joyEl.removeEventListener('pointerdown',down),()=>window.removeEventListener('pointermove',joyMove),()=>window.removeEventListener('pointerup',up),()=>window.removeEventListener('keydown',keydown),()=>window.removeEventListener('keyup',keyup),()=>window.removeEventListener('resize',resize),()=>renderer.dispose());
    app={renderer,scene,camera,player,game,root};resize();raf=requestAnimationFrame(loop);
    if(game.id==='paris-life')showDialogue('Alya','Oi! Você chegou a Paris. Conheça os cinco moradores para concluir sua primeira missão.');else if(game.id==='segredo-kwamis')showDialogue('Nooro','Os fragmentos foram espalhados pelo templo. Recupere os cinco para revelar o segredo.');else if(game.id==='academia')showDialogue('Professor(a)','Sua agenda tem três atividades. Procure os marcadores azuis pelo pátio.');else if(game.id==='guardioes')showDialogue('Guardião','A cidade precisa de você. Restaure os cinco selos corrompidos.');else if(game.id==='ilha')showDialogue('Explorador','Há cinco pistas escondidas nesta ilha. Examine cada marco para reconstruir a história.');else showDialogue('Mirax','Este é seu espaço mágico. Interaja com os cinco pontos de construção para decorá-lo.');
  }
  function dispose(){if(raf)cancelAnimationFrame(raf);raf=0;if(app?.root){leaveFullscreen(app.root);app.root.onclick=null;}cleanup.splice(0).forEach(fn=>{try{fn()}catch{}});app=null;keys={x:0,z:0};joy=null}
  window.MiraGames3D={games:GAMES,render:showLibrary,open,dispose};
})();
