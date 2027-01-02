(() => {
  "use strict";
  const kit=SeaRace.sceneryKit.backdrops;
  const {C,M,both,tint,mix,TAU}=kit;
  const {sin,cos}=Math;

  // Two foreshore studies per course. A shoal is deliberately interrupted
  // in plan as well as in elevation. For example, the channel has a clear
  // strip of water between the two heads. Their position, shape, aspect,
  // maximum height and bearing are authored, never sampled at runtime.
  // Beds [x,z,radius,depth], crests [x,z,fraction of height,width gain].
  const landforms={
    crescent:[
      [[-.3,-2,5.6,2.1],[-5.1,.2,2.8,3.8],[5.3,-.25,2.7,3.3]],
      [[-6,2.6,.33],[-5,-.4,.74],[-2.2,-2.16,1],[1,-2.53,.81],[4.3,-1.7,.54],[6,1.35,.32]],
    ],
    lagoon:[
      [[-.4,-3.3,5.8,1.7],[.54,3.6,4.7,1.85],[-5,-.6,2.35,3.1],[5,.77,2.29,3.2]],
      [[-4.9,.8,.69],[-3.4,-3,.86],[.1,-3.53,.43],[3.3,-2.7,.6],[5,.42,1],[2.5,3.45,.81],[-1.42,3.6,.34]],
    ],
    channel:[
      [[-4.7,-.8,2.95,4.56],[4.89,1,3.37,3.87]],
      [[-5.3,-3.31,.71],[-4.59,-.3,1,1.18],[-4.93,2.28,.42],[4.33,2.23,.84],[5.98,-.84,.5]],
    ],
    spine:[
      [[.5,.9,2.5,7.3],[-1.61,-4.4,2.27,3.71]],
      [[-1.6,-6.47,.43],[-1,-3.8,.78],[.2,-1,1,1.32],[.56,2.9,.54],[.6,6,.35]],
    ],
    steps:[
      [[-4,1.44,4.14,3.37],[3.12,-.9,5.67,2.28]],
      [[-6.1,2.2,1,1.16],[-2.9,.9,.82,1.27],[.86,.13,.61],[3.92,-.9,.42],[6.9,-1.27,.23]],
    ],
    twins:[
      [[-3.5,-1.2,4.37,2.84],[2.76,.81,4.47,3.32]],
      [[-5.42,-.8,.37],[-2.66,-1.1,.99,1.17],[.24,.13,.36],[3.1,1.5,1,1.12],[5.71,.82,.57]],
    ],
    stack:[
      [[.37,-.3,4.44,3.97],[5.79,1.53,2.44,2.71]],
      [[-2.53,-1.6,.31],[.05,0,1,1.49],[3.62,.35,.37],[6.5,1.99,.23]],
    ],
    chain:[
      [[-6.44,-.69,2.3,2.34],[-2.28,-2.14,2.31,2.75],[2.28,1.21,2.36,2.39],[6.51,-.22,2.31,1.87]],
      [[-6,-1,.59],[-2.31,-2.2,.83],[2.41,1.45,1],[6.62,-.09,.67]],
    ],
    spur:[
      [[-4.1,-.28,3.28,5.16],[1.16,.52,6.65,1.85]],
      [[-4,-3.7,.56],[-4,-.37,1,1.16],[-4.63,3.02,.73],[-.7,.48,.41],[2.66,.25,.58],[5.8,.51,.28]],
    ],
    shoal:[
      [[-.91,-.44,7.35,4.22],[5.22,2.49,3.34,2.24]],
      [[-5.52,-.7,.56],[-2.61,1.67,.43],[-1.61,-1.16,.82,1.11],[1.86,-1.86,.56],[3,.87,1],[6,2.24,.47]],
    ],
    hook:[
      [[-.8,1.11,7.7,2.25],[5.24,-1.4,2.85,4.04],[1.61,-4.84,2.77,1.85]],
      [[-6.45,.72,.28],[-3.43,1.19,.47],[.4,1.16,.64],[4.5,1,.95],[5,-2.27,1],[1.67,-4.7,.51]],
    ],
    ridge:[
      [[0,-1.44,8.63,1.98],[-1.98,1.82,5.07,1.61]],
      [[-6.2,-1.57,.71],[-3.33,-1.4,.83],[.33,-1.5,1],[3.66,-1.64,.77],[6.69,-1.32,.56],[-4.27,1.92,.36],[-1,1.78,.41]],
    ],
    saddle:[
      [[-4.78,1.27,3.27,3.03],[4.69,-1.47,3.21,2.93],[0,0,4.37,1.93]],
      [[-5.43,1.7,1,1.12],[-2.34,1,.54],[.49,0,.26],[2.75,-1.25,.48],[5.28,-1.32,.91,1.12]],
    ],
    fork:[
      [[.3,-3.72,2.46,4.7],[-2.8,2.16,2.84,3.33],[3,2.6,2.22,3.43]],
      [[.11,-5.7,.41],[.19,-2.48,1],[-1.68,.37,.79],[-3.76,3.88,.43],[2.12,1.5,.62],[3.72,4.34,.32]],
    ],
    bar:[
      [[.3,0,8.78,2.3]],
      [[-6.31,0,.45],[-3.43,0,.38],[.13,0,.73],[3.48,0,1,1.22],[6.55,0,.66]],
    ],
    // Rhodes. A broken limestone spur steps down from the fort wall.
    talus:[
      [[-4.9,-1.27,3.98,2.89],[.24,.96,4.52,2.24],[5.17,2.83,2.87,2.32]],
      [[-6.41,-1.92,.74],[-3.72,-1.31,1,1.3],[-1.96,.97,.81],[.36,.41,.58],[2.43,.95,.45],
        [4.23,2.61,.39],[6.43,3.26,.24]],
    ],
    // Chiloé. Island roots on the ragged edge, inlets between the arms.
    inlets:[
      [[0,-3.65,7.53,2.27],[-5.48,.81,1.99,4.91],[.22,-.27,1.83,4.37],[5.47,1.54,1.87,5.67]],
      [[-5.7,3.65,.32],[-5.63,-.44,.68],[-3.63,-3.54,.87],[.31,-3.31,1],[.08,1.37,.67],
        [4.17,-3.21,.74],[5.38,.74,.57],[5.67,4.87,.39]],
    ],
    // Marina. Fans radiate from a circular reef like the hour marks of
    // the sundial on shore. Leave a low gap towards the sailing channel.
    rays:[
      [[.08,-1.47,4.46,4.07],[-5.13,1.66,2.97,2.78],[5.06,1.74,2.88,2.64],[.03,-5.7,1.94,2.33]],
      [[-6.1,2.26,.55],[-3.17,.54,.73],[-2.2,-2.61,.91],[0,-5.85,.56],[.19,-1.7,1,1.2],
        [2.77,-2.29,.87],[3.57,.79,.69],[6.26,2.23,.56]],
    ],
    // Docklands. Parallel rubble moles and a separate, breached groyne.
    moles:[
      [[.5,-2.43,7.37,1.67],[-1.85,2.18,6.42,1.84]],
      [[-5.41,-2.55,.61],[-1.83,-2.32,.88],[1.84,-2.54,.99],[5.71,-2.41,.7],
        [-6.17,2.14,.36],[-2.66,2.15,.77],[1.4,2.24,1]],
    ],
    groyne:[
      [[-6,-1.23,1.93,4.04],[-2.31,-3.29,4.6,1.94],[4.32,.95,2.08,5.31]],
      [[-6,1.51,.44],[-5.86,-2.67,.88],[-2.53,-3.31,1],[.36,-3.31,.55],
        [4.28,-2.74,.47],[4.27,.85,.66],[4.32,4.45,.31]],
    ],
    // Three different cuts across the mountains. Broad glacial bowl
    // at Geiranger, a lone needle at Aqaba and split ridges at Garda.
    cirque:[
      [[-4.74,.26,2.41,5.79],[.13,-4.18,5.42,2.37],[4.92,-.19,2.36,5.2]],
      [[-5.12,4,.27],[-4.67,.98,.69],[-4.08,-2.69,.86],[-.81,-4.13,1,1.26],
        [2.3,-4.16,.85],[4.71,-1.31,.81],[5.1,2.41,.39]],
    ],
    needle:[
      [[-.36,.28,4.12,4.87],[-5.27,-1.46,3.16,1.85],[4.62,2.11,4.2,1.49]],
      [[-6.34,-1.72,.24],[-3.48,-1.54,.53],[-.37,-2.19,.47],[.16,.16,1,1.54],
        [-.69,2.78,.41],[3.21,2.27,.38],[6.52,2.02,.16]],
    ],
    defile:[
      [[-4.21,.78,2.91,6.49],[3.85,-1.41,2.63,6.34]],
      [[-4.62,-3.66,.47],[-3.81,-.7,.89],[-4.31,2.49,.77],[-4.12,5.68,.37],
        [3.51,-5.6,.33],[3.68,-2.64,.72],[3.67,.38,1,1.21],[4.15,3.1,.55]],
    ],
    // Three windward shelves along the foot of the dunes.
    barchans:[
      [[-4.63,-2.89,3.81,2.81],[.14,.11,4.64,2.36],[4.66,2.75,3.83,2.37]],
      [[-5.93,-3.48,.26],[-3.86,-2.66,.54],[-1.67,.03,.77],[1.47,.31,1,1.19],
        [3.47,2.44,.72],[5.84,2.81,.46]],
    ],
    // A tilted line of teeth and a detached boulder off Crete.
    escarpment:[
      [[-2.27,1.44,6.21,2.34],[3.93,-1.61,4.1,2.88],[-3.27,-4.64,1.68,1.88]],
      [[-6.34,1.92,.36],[-3.45,1.44,.61],[-.1,1.21,.93],[2.46,.06,1],
        [4.63,-1.94,.83],[6.12,-2.6,.34],[-3.39,-4.53,.28]],
    ],
    // Caribbean shelf in two unequal arms. An offset tidal creek opens
    // between the mangroves of the second site.
    ledges:[
      [[-2.71,-2.17,5.44,2.44],[2.16,2.22,5.99,2.04],[-5.34,1.86,2.14,2.63]],
      [[-6.21,-2.54,.53],[-3.17,-2.43,.93],[-.18,-2.24,.72],[-5.13,1.81,.43],
        [-1.52,2.04,.81],[2.37,2.23,1],[5.88,2.35,.49]],
    ],
    creek:[
      [[-4.93,-2.61,2.72,4.13],[-2.07,2.62,2.69,4.21],[3.38,-2.44,2.83,4.46],[5.91,2.57,2.28,3.38]],
      [[-5.05,-5.21,.34],[-4.73,-1.55,.94],[-2.77,1.71,.76],[-1.71,4.96,.29],
        [2.86,-4.37,.64],[3.73,-.84,1],[5.72,2.34,.62],[6.17,4.71,.29]],
    ],
    // Tokyo's terraced basalt mirrors the blocks of the equalizer.
    blocks:[
      [[-5.3,-.88,2.87,3.78],[.07,-.29,2.61,5.76],[5.13,.37,2.73,3.01]],
      [[-5.47,-2.79,.65],[-5.32,.89,.41],[.08,-4.17,.45],[.04,-.42,1,1.18],
        [.14,3.58,.65],[5.14,-1.12,.87],[5.03,1.95,.36]],
    ],
    // One long ice tongue in the deep water behind the whale museum.
    tongue:[
      [[-.26,-2.83,5.14,3.31],[-.53,2.47,2.31,5.86],[5.67,3.43,1.81,1.56]],
      [[-3.78,-3.33,.68],[-.51,-4.21,.84],[2.93,-2.71,.72],[-.52,-1.47,1],
        [-.62,2.04,.72],[-.38,5.73,.41],[5.66,3.44,.21]],
    ],
    // A small delta of packed brash close to the research boats.
    brash:[
      [[-4.66,-3.68,2.55,2.31],[-4.01,1.34,3.24,2.44],[1.62,-1.42,2.97,3.07],
        [3.21,4.26,2.54,2.13],[6.31,-.34,2.07,1.71]],
      [[-4.81,-3.72,.41],[-4.88,1.42,.84],[-2.76,1.43,.54],[1.61,-1.29,1,1.24],
        [3.07,4.31,.71],[6.26,-.33,.26]],
    ],
  };
  const pairs={
    coral:"crescent shoal",pearl:"chain crescent",borabora:"lagoon channel",fiji:"fork ridge",maldives:"shoal lagoon",
    ice:"ridge channel",aurora:"twins spine",glacier:"steps ridge",polaris:"saddle stack",ushuaia:"channel chain",
    caldera:"lagoon steps",volcano:"hook stack",obsidian:"spine ridge",vanuatu:"fork chain",reunion:"stack spur",
    harbor:"saddle bar",mills:"bar channel",mykonos:"shoal steps",curacao:"steps crescent",lisbon:"channel spur",
    bridges:"channel ridge",express:"ridge bar",kobe:"twins steps",yokohama:"bar spine",stockholm:"shoal chain",
    delta:"fork shoal",backwater:"spur spine",carnival:"crescent chain",ash:"bar steps",suez:"channel bar",
    mangrove:"hook fork",orchid:"shoal crescent",roots:"fork lagoon",samoa:"steps fork",zanzibar:"lagoon shoal",
    breaker:"spine channel",watch:"spur bar",lofoten:"chain ridge",hurghada:"crescent twins",arenas:"channel steps",
    industrial:"ridge steps",copper:"steps bar",docklands:"moles groyne",bergen:"spur hook",stavanger:"stack ridge",
    fjord:"saddle channel",beacons:"stack twins",geiranger:"twins cirque",tromso:"chain stack",bear:"spine steps",
    canyon:"saddle steps",dunes:"crescent barchans",salt:"bar lagoon",fiesta:"hook twins",aqaba:"steps needle",
    fan:"spur steps",amber:"stack fork",thunder:"fork spine",lucia:"twins crescent",reykjavik:"lagoon spur",
    rhodes:"talus saddle",crete:"hook escarpment",antigua:"ledges stack",jamaica:"creek channel",okinawa:"lagoon fork",
    karst:"stack chain",terraces:"steps shoal",bled:"shoal twins",hakone:"channel crescent",chiloe:"spur inlets",
    neon:"stack spine",laser:"spine bar",tokyo:"blocks twins",jeddah:"hook shoal",singapore:"fork twins",
    pine:"bar fork",cedar:"spine spur",gust:"ridge hook",valdes:"chain shoal",mauritius:"steps lagoon",
    marina:"rays hook",santorini:"lagoon stack",barbados:"shoal bar",tahiti:"hook ridge",monaco:"spur twins",
    como:"twins bar",lugano:"fork saddle",garda:"defile hook",leman:"bar twins",bariloche:"chain spine",
    whaling:"brash tongue",stadium:"lagoon bar",spinnaker:"twins channel",regatta:"ridge spine",dahab:"crescent lagoon",
    gulls:"chain twins",moon:"lagoon saddle",naxos:"saddle spur",crown:"ridge lagoon",seychelles:"shoal stack",
  };

  // Elkhorn corals grow in broad forks. Wetlands add reeds at the base,
  // but retain the fan silhouette specified on the course card.
  function fan(a,w,y,stone,pale,stem,mat,glow) {
    const n=a.n(5,5,3);
    for (let k=0;k<n;k++) {
      const j=4*k/(n-1)-2;
      const p=[.43*w*j,y*(.58-.068*Math.abs(j)),.16*cos(j*2.3)];
      const q=[j*w*.63,y*(1-.12*Math.abs(j)),.35*sin(2*j)];
      a.rod([0,.25*y,0],p,.22,.155,stem,mat,5);
      a.rod(p,q,.17,.079,stone,mat,5,true);
      if (a.mid) a.rod(p,[q[0]+.37,q[1]-.14,q[2]+.22],.117,.06,pale,mat,4,true);
      if (a.near) a.rod(q,[q[0]-.21,q[1]+.15,q[2]+.04],.075,.046,pale,glow?M.light:mat,5,true);
    }
  }
  function armor(a,r,color){
    // Four massive interlocking arms cast in the same concrete.
    const center=[0,r*.5,0];
    a.rod(center,[0,r*1.72,.1],r*.39,r*.27,color,M.rock,5,true);
    for(let i=0;i<3;i++){
      const t=TAU*i/3;
      a.rod(center,[r*cos(t),-.07*r,r*sin(t)],r*.45,r*.23,color,M.rock,5,true);
    }
  }

  // The peak heights and yaw of both fragments live with the venue card.
  function reef(root,slot,pair) {
    const {reef:style,stone,foliage}=SeaRace.coasts.styles[root.site.id];
    const {id,region,ground,water,trim}=root.site;
    const h=pair[slot*2], m=root.at(0,0,0,pair[slot*2+1]);
    const frozen=style==="shards"||water==="arctic"||water==="glacier";
    const dark=style==="basalt"||id==="obsidian";
    const sand=!dark&&(water==="tropical"||water==="desert"||region==="T01");
    const crystal=id==="salt"||id==="moon"||id==="obsidian"||id==="amber";
    const canopy=["delta","carnival","orchid","bled","mauritius"].includes(id);
    const harbor=region==="T05"&&id!=="stockholm"||region==="T09"||id==="monaco";
    const electric=water==="neon",fire=water==="volcanic",glow=region==="T20";
    const base=frozen?mix(stone,C.ice,.38):sand?mix(stone,C.sand,.82):mix(stone,ground,.38);
    const mat=frozen?M.ice:crystal?M.glass:M.rock;
    const [beds,parts]=landforms[pairs[id].split(" ")[slot]];
    for (const [i,[x,z,r,d]] of beds.entries()) {
      m.at(x,0,z).bank(r,d,.36-.04*i,tint(base,1-.08*i),sand?M.sand:mat);
    }
    for (let i=0;i<parts.length;i++) {
      const [x,z,f,spread=1]=parts[i], y=h*f;
      const a=m.at(x,0,z,i*.64), w=(f*1.04+.83)*spread;
      const color=tint(stone,1-.08*(i%3));
      const pale=mix(color,frozen?C.white:C.cream,.37);
      const accent=fire?0xff702e:glow?0x5dffe9:slot?trim:C.cyan;
      const radiant=electric||glow;
      if(harbor&&a.mid&&i%2===0) {
        const p=a.at(w*.83,0,w*.51,.42*i);
        armor(p,.48+w*.17,mix(C.concrete,color,.14));
      }
      switch (style) {
        case "shelf": {
          a.turn([[-.35,w*1.12,tint(color,.52)],[y*.6,w*.86,color],[y*.75,w*1.17,pale],[y,w*.98,color]],
            m.n(9,7,5),mat,false);
          if (a.mid) {
            a.at(.36*w,y*.75,-.4*w).rock(.6*w,.68*w,.29*y,pale,mat);
            if (id==="pearl"&&i%2===0) for(const side of both)
              a.oval(side*.29*w,y+.032,w*.51,.35,.13,.26,C.bone,M.rock);
            if (id==="stockholm"||id==="bear"||id==="como")
              a.at(-.29*w,y-.03,.29*w).grass(.67,foliage,8);
            if (frozen) a.at(0,y-.06,0).rock(.62*w,.87*w,.31,C.snow,M.snow);
          }
          break;
        }
        case "shards":
        case "fang": {
          const s=i%2?1:-1,shine=frozen?C.white:pale;
          const slab=id==="glacier"||id==="ushuaia";
          const ridge=[[-.4,w,tint(color,.55)],[y*.56,w*.77,color,w*.24*s]];
          if (frozen||crystal) ridge.push([y*.81,w*(slab?.69:.47),pale,w*.43*s,w*.1]);
          ridge.push([y,slab?.58*w:.12,shine,w*.61*s,.18*w]);
          a.turn(ridge,style==="shards"?4:6,mat,false);
          if(id==="cedar"&&i%2){
            // Fallen cedar snags protrude from the rock at the waterline.
            a.rod([0,.71,0],[.52,.98,w*1.14],.21,.16,C.timber,M.wood,6,true);
            if(a.mid)a.at(.58,.13,w*.91).grass(.86,foliage,6);
          }
          if (a.mid) for (const j of both)
            a.at(w*.53*j,0,w*.51).turn([[0,w*.47,color],[y*(.58+j*.12),.065,shine,w*.25*j]],4,mat,false);
          if (electric||glow) a.post(w*.61*s,.18*w,y*.74,y+.09,.117,accent,M.light,.057);
          if (frozen&&a.near){
            for(let k=0;k<4;k++){
              const phase=k*.36+i, q=.21+.084*k,r=k%2?.13:.074;
              a.bead(.19*w*s+w*.53*sin(phase),q*y,w*.71*cos(phase),r,r,r,C.snow,M.snow);
            }
          }
          break;
        }
        case "basalt": {
          a.turn([[-.42,w,tint(color,.57)],[y*.7,w,color],[y*.93,.95*w,tint(color,1.15)],
            [y,.92*w,pale]],6,mat,false);
          if(id==="tahiti"&&a.mid)for(const d of both)
            a.oval(.24*w*d,.41,.83*w,.31,.14,.27,C.bone,M.rock);
          for (let k=0;k<a.n(5,3,1);k++) {
            const b=a.at(0,0,0,TAU*k/5).at(0,0,w*1.18),r=w*.44;
            b.turn([[0,r,tint(color,.59)],[y*(.28+.32*(k%2)),r,color]],6,mat,false);
            if (fire&&a.mid) b.box(0,.127*y,r*.88,.092,.271*y,.12,accent,M.lava);
            if (electric&&k%2===0) b.box(0,.16*y,r*.88,r*.54,.086,.14,accent,M.light);
          }
          break;
        }
        case "roots": {
          const bark=mix(C.timber,color,.36);
          a.rod([0,-.34,0],[.22*w,y,0],.46*w,.21*w,bark,M.wood,6,true);
          for (let j=0;j<a.n(6,4,3);j++) {
            const b=a.at(0,0,0,TAU*j/a.n(6,4,3)),r=w*(1+.19*sin(3*j));
            b.rod([0,y*.76,0],[0,y*.56,r*.68],.23*w,.14*w,bark,M.wood,5);
            b.rod([0,y*.56,r*.68],[0,-.36,r],.14*w,.07*w,C.wood,M.wood,5);
            if (a.near) b.rod([0,y*.46,.74*r],[r*.37,.1,.76*r],.11*w,.043*w,bark,M.wood,4);
          }
          if (electric) a.post(.22*w,0,y-.12,y+.084,.24*w,accent,M.light);
          else if (a.mid) a.at(.22*w,y-.06,0).grass(.46,foliage,6);
          if(id==="chiloe"&&i%2)for(let k=0;k<a.n(5,3,2);k++){
            const frond=a.at(.22*w,y-.07,0,TAU*k/a.n(5,3,2));
            frond.leaf(.83,.17,-.12,foliage);
            if(k%2===0)frond.rod([0,0,0],[0,.54,.27],.11,.03,0xeb492b,M.leaf,5,true);
          }
          break;
        }
        case "fan": {
          const stem=id==="mauritius"?[0xb23b21,0xc96a36,0xe29d4f,0xeca852,0xe38343,0xc25536,0x8e3542][i%7]:
            mix(color,trim,.54);
          a.rock(w,w*.77,.42*y,base,mat);
          fan(a,w,y,color,pale,stem,mat,radiant||id==="maldives");
          if(canopy&&a.mid) a.at(0,.25*y,.4*w).grass(y*.47,foliage,8);
          break;
        }
        default: throw Error("Local reef "+style);
      }
      // Soft blue light marks the tide line, never the driving line.
      if (glow||id==="maldives") for(const s of both)
        a.bead(s*w*.4,.47,w*.91,.38,.28,.32,0x68ffdc,M.light);
    }
    // Pebbles follow the closest shelf. Never fill a designed water gap.
    if (m.mid) for (let i=0;i<m.n(8,4,0);i++) {
      const [x,z,r,d]=beds[i%beds.length];
      const a=m.q(0,TAU),radius=m.q(.34,.8),y=m.q(.32,.68);
      const p=m.at(x+.86*r*cos(a),0,z+.86*d*sin(a),a);
      p.rock(radius,.82*radius,y,tint(base,m.q(.73,1.13)),mat);
      if (m.near&&!frozen&&!dark&&!crystal&&!harbor&&i%2===0) p.at(0,y-.05,0).grass(.6,foliage,6);
    }
  }
  kit.reef=reef;
})();
