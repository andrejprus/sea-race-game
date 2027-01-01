(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,mix,tint,TAU}=k;
  const {sin,cos,PI}=Math;
  const sides=[-1,1];
  const white=0xf9f4e3,navy=0x142839,slate=0x285069,aqua=0x59dce9,amber=0xffc558;
  const iron=0x3c5056,gunmetal=0x253139,steel=0x93aaad,brass=0xc18a33;
  const timber=0x975134,canvas=0xffe6ba,orange=0xe9501d,teal=0x018483;
  const pairings=new Map();

  // A passage can have both a moored and a visiting ship. Choose them by
  // harbour name rather than the position of the course in the catalogue.
  function assign(local,visitor,names){
    for(const id of names.split(" ")){
      if(pairings.has(id))throw Error("Duplicate shipyard assignment "+id);
      pairings.set(id,[local,visitor]);
    }
  }
  assign("junk","schooner","karst");
  assign("dive","schooner","coral pearl maldives seychelles");
  assign("packet","cruise","harbor");
  assign("trawler","dive","mangrove roots delta");
  assign("packet","freight","canyon copper");
  assign("freight","schooner","dunes salt aqaba suez");
  assign("packet","trawler","pine cedar backwater");
  assign("trawler","express","fjord bergen lofoten chiloe");
  assign("icebreaker","survey","ice glacier bear polaris aurora");
  assign("survey","trawler","whaling valdes gulls");
  assign("survey","dive","volcano caldera vanuatu");
  assign("schooner","cruise","marina spinnaker regatta monaco");
  assign("freight","rescue","industrial docklands bridges kobe");
  assign("express","junk","neon laser singapore");
  assign("rescue","express","stadium thunder");
  assign("schooner","packet","fan terraces mills crown");
  assign("survey","schooner","gust beacons watch");
  assign("trawler","schooner","amber breaker");
  assign("cruise","packet","carnival fiesta garda");
  assign("rescue","survey","obsidian ash");
  assign("junk","dive","orchid");
  assign("schooner","express","moon naxos mykonos");
  assign("express","freight","express yokohama");
  assign("cruise","schooner","santorini rhodes antigua lucia");
  assign("express","trawler","crete stavanger reunion");
  assign("cruise","express","geiranger jeddah");
  assign("icebreaker","express","tromso");
  assign("schooner","dive","barbados borabora fiji zanzibar");
  assign("cruise","dive","jamaica mauritius");
  assign("freight","packet","curacao");
  assign("packet","express","como lugano leman");
  assign("packet","schooner","bled bariloche hakone");
  assign("dive","cruise","tahiti samoa hurghada");
  assign("dive","junk","okinawa");
  assign("express","rescue","tokyo");
  assign("schooner","survey","dahab");
  assign("trawler","icebreaker","arenas");
  assign("survey","icebreaker","ushuaia");
  assign("schooner","freight","lisbon");
  assign("express","packet","stockholm");
  assign("trawler","survey","reykjavik");

  function line(m,a,b,r,c=gunmetal,mat=M.metal,n=5){
    m.rod(a,b,r,r,c,mat,n);
  }

  // The deck bends upwards towards the prow. Fairleads attach to the
  // raised forward cap. The port entrance stays opposite the gangway.
  function equipment(m,c,docked){
    for(const s of sides){
      const windows=m.at(0,0,0,s*PI*.5);
      for(let j=0;j<16;j++){
        const z=5.1-1.465*j;
        if(docked&&s<0&&Math.abs(z+4)<1.02)continue;
        const x=-s*z;
        const w=windows.at(x,2.127,4.981);
        line(w,[0,0,-.076],[0,0,.064],.224,steel,M.metal,9);
        line(w,[0,0,.064],[0,0,.082],.162,j%5===1?amber:navy,j%5===1?M.light:M.glass,9);
      }
      for(const z of [-20,-10,10,19]){
        const a=m.at(s*(z>17?2.16:3.88),z>17?4.053:3.741,z);
        a.box(0,0,0,.84,.13,.588,iron,M.metal);
        for(const x of [-.21,.21])a.at(x,0,0).turn([[0,.12,iron],[.35,.116,gunmetal],
          [.38,.16,steel],[.437,.16,iron]],7,M.metal);
      }
      line(m,[s*1.6,4.25,18.55],[s*1.6,4.26,21.14],.114,iron);
      m.box(s*1.57,4.393,19.1,.635,.55,.88,c,M.paint);
      line(m,[s*1.03,4.6,19.2],[s*2.08,4.6,19.2],.235,gunmetal);
    }
    if(docked){
      m.box(-4.99,2.544,-4,.187,1.87,1.582,white);
      m.box(-5.104,2.513,-4,.12,1.76,1.303,navy,M.glass);
      m.box(-5.163,3.37,-4,.107,.101,1.391,amber,M.light);
    }
  }

  function crew(m,type,p,docked,trim){
    // Leave the central gangway clear. The crew are on the weather deck.
    const crewZ=type==="packet"?-15.35:type==="freight"?-11.98:type==="express"?-21.938:2.271;
    const width=type==="express"?2.588:type==="icebreaker"?4.537:4.209;
    for(const s of sides){
      const side=m.at(0,0,0,s*PI*.5);
      const sailor=m.at(s*width,3.768,crewZ,s*1.491);
      p.skipper(sailor,s===-1?orange:0xf8c541);
      sailor.turn([[1.517,.153,white],[1.624,.174,trim],[1.69,.105,trim]],7,M.fabric);
      for(const z of [-13.704,4.87]){
        const ring=side.at(-s*z,4.139,5.044),pos=a=>[.346*cos(a),.346*sin(a),.011];
        for(let j=0;j<16;j++)
          line(ring,pos(j*TAU/16),pos((j+1)*TAU/16),.101,j%4?orange:white,M.paint,6);
      }
      // Draft marks at different heights follow the flare below the rail.
      const gauge=side.at(s*8.637,0,0);
      for(let j=0;j<11;j++){
        const y=.876+.16*j;
        gauge.box(0,y,4.751+(y-.876)*.139,j%2?.185:.397,.057,.127,white,M.paint);
      }
      if(!docked)continue;
      for(const z of [-17.19,-12.33,6.12]){
        const lineBase=side.at(-s*z,0,5.078);
        line(lineBase,[0,3.889,0],[0,1.982,.024],.037,timber,M.fabric);
        line(lineBase,[0,1.323,.038],[0,2.624,.038],.128,gunmetal,M.fabric,9);
        line(lineBase,[0,1.603,.038],[0,1.708,.038],.143,white,M.fabric,9);
      }
    }
  }

  function stack(m,r,h,c){
    m.turn([[-.23,r*1.05,gunmetal,0,0,1.3],[.23,r*1.09,slate,0,0,1.3],
      [.27,r,c,0,0,1.3],[.62*h,r,c,0,-.19*h,1.19],[.634*h,r,white,0,-.19*h,1.19],
      [.77*h,r,white,0,-.237*h,1.14],[.775*h,r,gunmetal,0,-.237*h,1.14],
      [h,.91*r,gunmetal,0,-.31*h,1.12],[h+.054,.88*r,steel,0,-.31*h,1.12],
      [h+.05,.692*r,0x0d1521,0,-.31*h,1.12]],14,M.metal);
    for(const s of sides)m.box(s*r,.45*h,-.122*h,.067,.58,.705,navy,M.glass);
  }

  // Faceted, outward-raked wheelhouse glazing. The cabin behind it is
  // deliberately narrower than the bridge wings.
  function bridge(m,p,w,z,d,c,open=false){
    const deck=m.at(0,0,z),front=d*.5;
    p.cabin(deck,-.063,.231,w+.18,-front-.15,front+.16,.64,white);
    p.cabin(deck,.14,.943,w,-front,front,.633,c,M.paint);
    p.cabin(deck,1.07,1.346,w,-front,front,.63,navy,M.glass,-.355,-.158);
    const n=Math.max(4,Math.round((w-.65)*1.95));
    for(let i=0;i<=n;i++){
      const u=2*i/n-1;
      const a=[u*(w-.63),1.066,front+.018],b=[u*(w-.472),2.443,front+.391];
      line(deck,a,b,.059,white);
      if(i&&i%3===0)line(deck,[a[0],1.134,a[2]+.051],[a[0]-.378,1.88,b[2]-.086],.033,steel);
    }
    for(const s of sides){
      for(let i=0;i<=4;i++){
        const u=(front-.63)*(i*.5-1);
        line(deck,[w*s,1.055,u],[s*(w+.18),2.42,u+.137+.238*(i*.5-1)],.061,white);
      }
      deck.box(s*w,2.388,0,.21,.172,front*1.7,s>0?0xfd3025:0x34f68b,M.light);
      if(open){
        const edge=deck.at(s*(w+.348),.082,0);
        edge.box(0,0,0,.763,.156,2.155,iron,M.metal);
        for(const u of [-.98,0,.98])line(edge,[s*.303,0,u],[s*.303,.93,u],.041,steel);
        line(edge,[s*.303,.91,-1],[s*.303,.91,1],.049,white);
      }
    }
    p.cabin(deck,2.381,.196,w+.402,-front-.37,front+.696,.787,white);
    deck.box(0,2.547,front+.639,1.4,.109,.138,amber,M.light);
    p.antenna(deck.at(0,2.555,-.62),2.76);
    p.radome(deck.at(w*.62,2.588,.52),.486);
    return deck.at(0,2.551,0);
  }


  function deckhouse(m,p,w,z,d,h,c,count=1){
    const base=m.at(0,0,z),half=d*.5;
    p.cabin(base,-.15,h+.14,w,-half,half,.54,c);
    const n=Math.max(2,Math.floor((d-1.42)/1.59)),dy=h/count;
    for(const s of sides){
      for(let j=0;j<count;j++){
        const y=(j+.55)*dy;
        base.box(s*w,dy*j,0,.127,.148,d-1,iron);
        for(let i=0;i<n;i++){
          const a=base.at(s*w,y,(i-(n-1)*.5)*(d-1.17)/n);
          const light=(i*17+13*j+9*s)%7===0;
          a.box(0,0,0,.066,.728,.709,slate);
          a.box(s*.039,.011,0,.051,.591,.574,light?amber:navy,light?M.light:M.glass);
        }
      }
      const gate=base.at(0,0,s*half);
      gate.box(0,1.036,0,1.245,2.104,.123,steel);
      gate.box(0,1.403,.077*s,.815,.651,.044,navy,M.glass);
      gate.box(-.416,.761,.077*s,.106,.363,.087,white);
    }
    p.cabin(base,h-.035,.199,w+.11,-half-.143,half+.143,.643,white);
    return base.at(0,h+.155,0);
  }

  function davits(m,p,x,z){
    for(const s of sides){
      const f=m.at(s*x,.52,z,s>0?0:PI);
      p.lifeboat(f);
      for(const u of [-1.52,1.42]){
        line(f,[-.97,-.66,u],[-.97,1.024,u],.064,steel);
        line(f,[-.97,.151,u],[-.443,.926,u],.063,steel);
      }
    }
  }

  // Full battens on a lug sail, a cut-away leech and narrow seams on
  // a gaff sail. Curvature is across the cloth and between the battens.
  function rig(m,p,c,h,foot,gaff,junk){
    const oak=junk?0x753119:timber;
    const mast=h+2.35;
    line(m,[0,-.17,0],[0,mast,0],.149,oak,M.wood,9);
    line(m,[0,mast-.807,0],[0,mast+.738,0],.073,brass);
    const point=(u,v)=>{
      const s=junk?sin(PI*v):0;
      const luff=junk?.807+.69*v*v:.08;
      const leech=-foot*(1-.328*v+.146*s);
      const z=luff+(leech-luff)*u;
      const y=2.06+h*v+gaff*u*(v-.15)-.46*sin(u*PI)*(.45+.54*v);
      const x=-.187+(junk?.184:1.027)*sin(u*PI)
        +(.321+.147*u)*sin(v*PI)*(junk?1+.286*cos(v*PI*14):1)+.72*u;
      return [x,y,z];
    };
    const bands=junk?7:4,panels=junk?6:9;
    for(let i=0;i<bands;i++){
      const v=i/bands,b=(i+1)/bands;
      for(let j=0;j<panels;j++){
        const u=j/panels,t=(j+1)/panels;
        const shade=tint(c,(junk?.809:1.002)-.076*(j%2)+.087*sin(v*PI));
        m.quad(point(u,v),point(t,v),point(t,b),point(u,b),shade,M.fabric);
      }
    }
    for(let i=0;i<=bands;i++){
      if(!junk&&i&&i<bands)continue;
      const v=i/bands,r=i===0||i===bands?.086:.046;
      for(let j=0;j<panels;j++)
        line(m,point(j/panels,v),point((j+1)/panels,v),r,oak,M.wood);
      if(junk)line(m,point(1,v),[0,.21,-foot*.577],.022,brass,M.fabric,4);
    }
    for(const u of [0,1]){
      for(let i=0;i<bands;i++)
        line(m,point(u,i/bands),point(u,(i+1)/bands),.044,junk?brass:timber,M.fabric,4);
    }
    line(m,point(0,1),[0,mast-.141,0],.033,canvas,M.fabric);
    line(m,point(1,1),[0,mast-.274,0],.039,timber,M.fabric);
    for(const s of sides){
      for(const z of [-1.87,.93])
        line(m,[s*3.794,0,z],[0,h-.203,0],.036,iron,M.fabric,4);
    }
    p.ensign(m.at(0,mast-.41,0),1.173,junk?amber:0xe84131);
  }

  function canvasShip(m,p,junk,c){
    const cabin=deckhouse(m,p,3.54,-18.68,7.707,2.4,junk?0x8c3626:white);
    const visor=cabin.at(0,0,-.026);
    const beams=junk?7:4;
    for(let i=0;i<beams;i++){
      const z=(i/(beams-1)-.5)*7.21;
      line(visor,[-3.985,0,z],[3.985,0,z],.081,junk?brass:c,M.wood);
    }
    if(junk){
      for(const s of sides){
        // Sweep up the corners of the stern canopy.
        for(let j=-4;j<4;j++){
          const roof=(u,d)=>[u,.83+.069*u*u-.17*d,s*(d+.009*u*u)];
          visor.quad(roof(j,0),roof(j+1,0),roof(j+1,4.07),roof(j,4.07),0x385956,M.metal);
          if(!(j%2))line(visor,[j,0,2.991*s],roof(j,2.991),.067,brass);
        }
        for(const z of [-21.08,-18.98,-16.88]){
          const a=m.at(s*3.83,1.51,z);
          line(a,[0,.23,0],[0,1.01,0],.033,iron);
          a.turn([[-.443,.199,brass],[-.27,.365,orange],[.227,.365,0xff8423],[.422,.144,brass]],9,M.light);
        }
      }
    }else{
      const well=deckhouse(visor,p,2.947,-.23,4.24,2.157,white);
      p.antenna(well,1.83);
    }
    deckhouse(m,p,2.69,-3.87,9.21,1.01,timber);
    p.cabin(m,.04,1.447,2.916,9.62,15.46,.86,junk?0x73321e:white,M.paint,.631,.24);
    const aft=m.at(0,1.05,-2.899),fore=m.at(0,1.447,10.289);
    rig(aft,p,junk?0xfa4f28:canvas,junk?19.81:20.412,11.31,junk?3.5:5.72,junk);
    rig(fore,p,junk?0xe42f1a:0xfff5dd,junk?15.29:16.108,11.26,junk?3.916:4.83,junk);
    line(m,[0,16.54,10.289],[0,23.12,-2.899],.051,gunmetal,M.fabric);
    const mast=[0,17.402,10.289],bow=[0,1.536,24.676];
    line(m,mast,bow,.051,gunmetal,M.fabric);
    if(!junk){
      // The curved foot fans out from one head on the forestay. A strip
      // of quads folds back on itself where the upper edge narrows.
      const stayAt=y=>mast[2]+(bow[2]-mast[2])*(mast[1]-y)/(mast[1]-bow[1]);
      const head=[0,16.038,stayAt(16.038)],tack=stayAt(3.163);
      const foot=a=>[.593*sin(a*PI),2.71+.453*a,11.036+(tack-11.036)*a];
      for(let j=0;j<7;j++){
        m.tri(foot(j/7),foot((j+1)/7),head,j===6?c:0xedddbb,M.fabric);
      }
    }
    // Thwart seats, breastwork and canvas hatches.
    for(const s of sides){
      for(let i=0;i<5;i++){
        const z=1.79+i*1.633;
        const a=m.at(s*2.612,.141,z);
        a.box(0,.121,0,.974,.559,1.144,junk?0x753119:timber,M.wood);
        a.box(0,.417,0,1.009,.12,1.209,canvas,M.fabric);
      }
    }
  }


  function packet(m,p,c){
    // Belle-époque lake steamer with enclosed side paddles. Arched awning
    // supports cast a second rhythm of finer shadows on the lower saloon.
    const trim=mix(c,0xa52716,.577);
    const base=deckhouse(m,p,3.291,-.344,27.843,2.38,white);
    p.cabin(base,-.099,.185,4.619,-14.87,14.225,1.128,trim);
    for(const s of sides){
      const hall=base.at(s*4.29,0,0);
      for(let j=0;j<=16;j++){
        const z=1.655*(j-8);
        line(hall,[0,-2.628,z],[0,.923,z],.068,white);
        const f=hall.at(0,-.478,z);
        if(j)line(f,[0,0,0],[0,.386,-.466],.056,brass);
        if(j<16)line(f,[0,0,0],[0,.386,.466],.056,brass);
      }
      for(const y of [-2,-1.62,.65,.906])
        line(hall,[0,y,-13.251],[0,y,13.251],.045,y<0?white:brass);
    }
    const salon=deckhouse(base,p,3.105,-4.098,16.498,2.133,canvas);
    const hat=p.cabin(salon,-.19,.233,3.911,-9.207,8.802,.872,white);
    p.rails(salon,hat,.68,.041);
    for(const s of sides){
      for(let j=-2;j<=2;j++){
        const bench=salon.at(s*2.477,.199,3.01*j);
        bench.box(0,.29,0,.753,.399,1.592,timber,M.wood);
        bench.box(.291*s,.651,0,.158,.472,1.553,c,M.fabric);
      }
    }
    for(const z of [-5.59,.78])stack(salon.at(0,.053,z),1.001,4.277,0xcf3a14);
    bridge(base.at(0,.092,0),p,2.927,8.41,6.52,white);
    for(const z of [11.393,-14.1]){
      const mark=base.at(0,0,z);
      line(mark,[0,-.127,0],[0,6.552,0],.106,timber);
      for(const s of sides)line(mark,[0,6.426,0],[s*3.509,.097,-s*.924],.026,iron,M.fabric);
      p.ensign(mark.at(0,6.184,0),1.337,c);
    }
    // Side paddle boxes reach down to the loaded waterline. The wheels
    // are enclosed. Brass radial grilles sit on the outer painted face.
    for(const s of sides){
      const cover=m.at(s*4.92,-1.47,.621,s*PI*.5);
      const arc=(a,r,z)=>[r*cos(a),r*sin(a),z];
      cover.box(0,-.896,.071,7.181,2.117,.414,white);
      cover.box(0,-1.94,.07,7.224,.204,.486,navy);
      for(let j=0;j<20;j++){
        const a=PI*j/20,b=PI*(j+1)/20;
        cover.tri([0,0,.273],arc(a,3.586,.273),arc(b,3.586,.273),white,M.paint);
        cover.quad(arc(a,3.588,.271),arc(b,3.588,.271),arc(b,3.588,-.261),arc(a,3.588,-.261),trim,M.paint);
        cover.quad(arc(a,3.125,.291),arc(b,3.125,.291),arc(b,3.558,.291),arc(a,3.558,.291),trim,M.paint);
        cover.quad(arc(a+.025,.968,.298),arc(b-.025,.968,.298),arc(b-.025,2.861,.298),arc(a+.025,2.861,.298),
          j%2?navy:0x285574,M.metal);
        line(cover,arc(a,.885,.303),arc(a,2.877,.303),.044,brass);
      }
      line(cover,[0,0,.252],[0,0,.324],.84,trim,M.paint,18);
      line(cover,[0,0,.324],[0,0,.364],.57,brass,M.metal,18);
    }
    davits(m.at(0,.353,0),p,3.673,-18.407);
    const well=m.at(0,.13,-18.285);
    for(const z of [-1.36,0,1.36]){
      well.box(0,.478,z,4.87,.481,.706,timber,M.wood);
      for(const side of sides)well.box(side*1.871,.112,z,.362,.447,.584,white);
    }
  }

  function express(m,p,c){
    const trim=mix(c,teal,.39);
    const edges=[
      [-.188,4.641,-21.508,16.373,.931,white],
      [1.01,4.711,-21.368,16.41,.999,trim],
      [1.133,4.636,-21.192,16.251,.97,navy],
      [2.632,4.092,-20.408,14.132,.972,navy],
      [2.713,4.201,-20.627,14.171,.988,white],
      [2.921,3.949,-20.019,13.917,.961,white],
    ];
    for(let i=1;i<edges.length;i++){
      const [y,w,rear,front,cut,c1]=edges[i-1],b=edges[i];
      p.cabin(m,y,b[0]-y,w,rear,front,cut,i===2?trim:c1,i===3?M.glass:M.paint,front-b[3],w-b[1]);
    }
    for(const s of sides){
      const a=m.at(0,0,0,0);
      for(let j=0;j<20;j++){
        const z=-19.53+j*1.718;
        line(a,[4.694*s,1.065,z],[4.114*s,2.716,z-1.376],.096,j%5===3?white:slate);
        if(j%5===1)a.box(4.708*s,.834,z,.061,.142,1.482,aqua,M.light);
      }
      const f=m.at(3.21*s,2.552,-11.634);
      p.cabin(f,0,3.96,.551,-3.14,3.425,.203,trim,M.paint,4.353,.14);
      for(let j=0;j<3;j++)
        line(f,[.577*s,.788+j*.448,2.51-j*.485],[.413*s,3.48,-.651+j*.1],.103,white);
      f.box(0,3.919,-1.391,.811,.258,1.297,gunmetal,M.metal);
    }
    const upper=deckhouse(m.at(0,2.887,0),p,3.489,.232,15.731,2.044,trim);
    p.cabin(upper,.015,.233,3.995,-8.25,8.24,.864,white);
    bridge(upper.at(0,.185,0),p,3.244,3.16,7.23,white);
    p.radome(upper.at(0,.176,-4.04),1.06);
    davits(m.at(0,3.501,0),p,3.782,-17.719);
    for(const u of [-2.008,0,2.008]){
      const vent=m.at(u,2.907,-11.364);
      vent.box(0,.401,0,1.616,.902,6.178,white);
      for(let j=-4;j<=4;j++)vent.box(0,.866,j*.596,1.411,.064,.369,navy,M.metal);
    }
    const prow=m.at(0,.289,18.547);
    line(prow,[0,.081,0],[0,3.221,-.888],.088,iron);
    p.ensign(prow.at(0,2.98,-.84),1.503,c);
  }


  function boxes(m,c){
    // Locking posts, matching corrugations and a pair of doors at one end.
    m.box(0,1.121,0,2.447,2.242,5.992,c,M.paint);
    for(const s of sides){
      for(const z of [-2.982,2.984])
        m.box(s*1.225,1.127,z,.108,2.271,.107,steel,M.metal);
      m.box(s*.599,1.118,3.012,1.109,2.034,.052,tint(c,.87),M.paint);
      m.box(s*.261,1.148,3.057,.069,2.091,.074,steel,M.metal);
      for(let j=-5;j<=5;j++){
        const a=m.at(s*1.245,0,.49*j);
        a.quad([0,.164,-.094],[0,2.053,-.094],[0,2.053,.091],[0,.164,.091],tint(c,.684),M.metal);
      }
    }
  }

  function freight(m,p,c){
    const stern=deckhouse(m,p,3.662,-16.927,8.48,5.666,white,2);
    const roof=bridge(stern,p,3.971,1.096,5.395,white);
    stack(stern.at(0,0,-2.576),1.031,4.118,c);
    line(roof,[-2.389,.107,1.7],[2.389,.107,1.7],.047,brass);
    const colors=[0xde5728,c,0xda9c16,0x157c6b,0x822f28,0x386980,0xdfd7bd];
    for(let i=0;i<4;i++){
      const z=-9.152+6.288*i;
      for(let j=-1;j<=1;j++){
        const h=1+((i*3+j+4)%3)+Number(i===1&&j===0);
        for(let l=0;l<h;l++)
          boxes(m.at(j*2.613,2.274*l,z),colors[(i*4+3*j+l+4)%colors.length]);
      }
    }
    const a=m.at(0,.271,13.977);
    a.turn([[-.273,.976,gunmetal],[.17,1.07,iron],[.431,.736,amber],[6.563,.68,amber],
      [6.639,1.076,iron],[7.24,1.076,amber]],11,M.metal);
    a.box(0,7.798,.368,2.464,1.168,3.202,amber,M.metal);
    a.box(-.67,8.89,.781,.984,1.318,1.191,navy,M.glass);
    for(const s of sides){
      line(a,[s*.87,8.261,-.851],[s*.36,11.233,-14.537],.194,amber);
      line(a,[s*.79,8.381,1.636],[s*.482,11.687,.019],.211,amber);
      line(a,[s*.361,11.278,-14.604],[s*.482,11.687,.019],.045,gunmetal);
      line(a,[s*.272,11.178,-14.26],[s*.272,9.786,-14.26],.03,iron);
    }
    a.box(0,9.716,-14.26,.789,.429,.601,iron,M.metal);
  }

  function gantry(m,h,c){
    // Stern A-frame. The fairlead is centred over the instrument cage.
    for(const s of sides){
      const high=[s*2.621,h,-1.873];
      for(const d of [-1.416,3.491]){
        const low=[s*3.79,.138,d];
        line(m,low,high,d<0?.225:.149,c);
        m.box(s*3.79,.36,d,.651,.723,.772,iron,M.metal);
      }
      line(m,[s*3.63,h*.416,1.38],[s*3.018,h*.841,-1.653],.114,steel);
      line(m,[s*2.494,h,-1.871],[s*1.8,h+.951,-1.866],.081,white);
    }
    line(m,[-2.768,h,-1.875],[2.768,h,-1.875],.303,c);
    line(m,[-1.841,h+.936,-1.875],[1.841,h+.936,-1.875],.073,white);
    m.box(0,h-.101,-1.896,1.623,.802,1.102,gunmetal,M.metal);
    for(const s of sides)
      line(m,[s*.416,h-.201,-1.915],[s*.167,3.771,-1.915],.041,steel);
  }

  function winch(m,c,w=1.5){
    for(const s of sides){
      m.box(w*s,.728,0,.243,1.521,1.543,c,M.metal);
      line(m,[(w-.295)*s,1.021,0],[(w-.153)*s,1.021,0],.983,steel,M.metal,10);
    }
    line(m,[-w,1.021,0],[w,1.021,0],.623,iron,M.metal,10);
    const r=(w-.32)/10;
    for(let j=-4;j<=4;j++)
      line(m,[r*(2*j-.83),1.021,0],[r*(2*j+.84),1.021,0],.735,tint(c,.723),M.fabric,9);
  }

  function survey(m,p,c){
    const top=deckhouse(m,p,3.74,2.25,14.215,4.34,white,2);
    const wheel=bridge(top,p,3.775,3.408,5.214,c,true);
    p.radome(wheel.at(-1.949,0,-.669),1.122);
    stack(top.at(0,0,-4.731),1.576,4.377,orange);
    davits(m.at(0,1.037,0),p,3.61,-8.041);
    gantry(m.at(0,0,-18.54),7.282,amber);
    const pod=m.at(0,.261,-20.47);
    pod.turn([[.06,1.019,iron],[.286,1.194,brass],[.435,.683,steel],
      [3.082,.681,steel],[3.173,1.118,amber],[3.462,.821,iron],[3.529,.278,amber]],13,M.metal);
    for(let i=0;i<10;i++){
      const a=i/10*TAU;
      line(pod,[.909*sin(a),.367,.909*cos(a)],[.909*sin(a),3.146,.909*cos(a)],
        .167,i%2?white:0x41949c,M.paint,7);
    }
    winch(m.at(0,.005,-13.21),c,2.41);
    for(const s of sides){
      const f=top.at(2.404*s,0,-3.213);
      line(f,[0,0,0],[0,6.127,0],.109,white);
      line(f,[0,5.717,0],[s*1.517,5.717,0],.084,steel);
      f.box(s*1.403,5.793,0,.289,.293,.386,s>0?orange:aqua,M.light);
    }
    const a=m.at(0,.47,13.498);
    p.cabin(a,-.42,1.498,2.521,-2.05,2.353,.642,white);
    p.radome(a.at(0,1.073,.08),1.563);
  }

  function trawler(m,p,c){
    const upper=deckhouse(m,p,3.683,5.663,10.368,3.123,white);
    bridge(upper,p,3.498,.391,6.523,teal,true);
    stack(upper.at(-1.33,0,-4.288),.656,3.79,c);
    p.radome(upper.at(1.33,0,-4.146),.861);
    gantry(m.at(0,0,-19.58),6.1,c);
    const drum=m.at(0,0,-15.733);
    winch(drum,0x60935c,3.118);
    for(const s of sides){
      const base=m.at(3.683*s,.011,-5.489);
      const apex=[-.812*s,8.58,1.37];
      line(base,[0,0,0],apex,.163,iron);
      line(base,[0,0,-6.519],apex,.141,c);
      line(base,apex,[.308*s,5.361,-13.926],.113,amber);
      // A slack side net with knot lines and small cork floats.
      const sheet=(u,v)=>[s*(u*.181-.178-.639*sin(PI*v)),
        2.911+1.499*u+.852*cos(u*TAU)-v*(2.451+.802*u),-3.489-u*8.679];
      for(let j=0;j<=12;j++){
        const u=j/12;
        line(base,sheet(u,0),sheet(.073+.896*u,1),.027,0x517c55,M.fabric,4);
        const [x,y,z]=sheet(u,0);
        if(j%2===0)base.at(x,y,z).turn([[-.121,.071,white],[0,.133,orange],[.146,.062,amber]],5,M.paint);
        if(j<12)for(const v of [0,.357,.689,1])line(base,sheet(u,v),sheet(u+1/12,v),.028,0x779060,M.fabric,4);
      }
    }
    for(let i=0;i<4;i++)for(const s of sides){
      const box=m.at(s*.918,.034,-1.423-i*2.427);
      const shade=i%2?teal:amber;
      box.box(0,.592,0,1.636,1.131,2.081,shade,M.paint);
      for(let j=0;j<3;j++)
        box.box(0,.219+.437*j,0,1.679,.083,2.11,white,M.paint);
    }
    const mast=m.at(0,.359,14.786);
    line(mast,[0,-.287,0],[0,7.773,-1.332],.124,iron);
    for(const s of sides)line(mast,[0,6.582,-1.134],[2.633*s,.118,-2.966],.051,gunmetal);
  }


  function icebreaker(m,p,c){
    // High forecastle, stepped superstructure and open helicopter platform.
    const base=deckhouse(m,p,4.14,.074,18.127,4.18,orange,2);
    const top=deckhouse(base,p,3.911,1.375,13.859,2.139,white);
    const cabin=bridge(top,p,4.251,2.391,6.939,orange,true);
    const tower=cabin.at(0,.01,-1.63);
    for(const s of sides){
      const shoe=top.at(s*2.568,0,-4.413);
      stack(shoe,1.064,4.627,c);
      const side=cabin.at(s*3.037,.018,.174);
      p.radome(side,1.02);
      line(tower,[s*1.687,0,0],[s*.422,5.573,-.604],.096,white);
    }
    for(let i=0;i<4;i++){
      const level=i*1.22;
      const x=1.48-i*.27;
      line(tower,[-x,level+.489,-level*.109],[x-.256,level+1.732,-level*.109-.143],.058,c);
      line(tower,[x,level+.489,-level*.109],[-x+.256,level+1.732,-level*.109-.143],.058,c);
    }
    tower.box(0,5.768,-.68,4.01,.382,.522,white);
    tower.box(0,6.064,-.68,.321,.379,.321,orange,M.light);
    p.cabin(m,-.07,1.614,3.241,9.186,16.019,1.062,orange,M.paint,.809,.307);
    winch(m.at(0,1.595,12.068),iron,1.836);
    const pad=m.at(0,1.67,-16.727);
    p.cabin(pad,-.226,.347,4.88,-5.736,5.196,1.288,0x4f706b);
    for(const s of sides){
      for(const z of [-3.352,-.761,2.693]){
        line(pad,[s*2.813,-1.752,z],[s*4.518,-.221,z],.129,white);
        line(pad,[s*2.813,-1.752,z],[s*2.813,-.221,z],.156,iron);
      }
      pad.box(s*1.149,.139,0,.546,.028,4.619,white);
    }
    const ring=(a,r)=>[r*cos(a),.141,r*sin(a)];
    for(let i=0;i<25;i++){
      const a=i/25*TAU,b=a+TAU/25;
      pad.quad(ring(a,3.803),ring(b,3.803),ring(b,3.966),ring(a,3.966),amber,M.paint);
      if(i%2===0)pad.box(4.391*sin(a),.184,4.391*cos(a),.146,.11,.146,aqua,M.light);
    }
    pad.box(0,.146,0,2.333,.027,.529,white);
  }

  function rescue(m,p,c){
    const lower=deckhouse(m,p,3.681,-.743,13.46,2.508,orange);
    bridge(lower,p,3.879,.567,7.166,white,true);
    for(const s of sides){
      const base=m.at(s*2.613,.11,-9.288);
      stack(base,1.122,6.219,navy);
      const pipe=m.at(s*2.624,1.243,-15.917);
      const len=2.747;
      line(pipe,[0,0,-len],[0,0,len],1.041,white,M.paint,12);
      for(const z of [-2.341,.01,2.329]){
        pipe.box(0,-.897,z,2.233,.821,.33,iron);
        line(pipe,[0,0,z],[0,0,z+.138],1.079,orange,M.paint,11);
      }
    }
    function cannon(f,h,reach){
      line(f,[0,-.22,0],[0,h,0],.477,white,M.paint,10);
      line(f,[0,h-.204,0],[0,h+.116,0],.739,iron,M.metal,10);
      const a=f.at(0,h,0);
      for(const s of sides){
        line(a,[.33*s,0,0],[s*.36,.993,0],.123,c);
        line(a,[s*.191,.769,.451],[s*.619,.769,.451],.223,steel);
      }
      const dx=reach*.354;
      const high=[0,1.088+dx,reach];
      line(a,[0,.884,-.333],high,.292,orange,M.paint,10);
      line(a,high,[0,1.421+dx,reach+.718],.194,gunmetal,M.metal,9);
      line(a,[0,1.342+dx,reach+.597],[0,1.448+dx,reach+.739],.261,steel,M.metal,9);
    }
    cannon(m.at(0,0,10.744,-.434),3.833,3.006);
    cannon(m.at(0,.219,-21.188,PI+.614),3.689,2.05);
    winch(m.at(0,0,-15.428),amber,1.197);
    for(const x of [-2.431,2.431]){
      const arm=m.at(x,0,6.983);
      line(arm,[0,0,0],[0,6.319,-.32],.076,iron);
      arm.box(0,6.409,-.32,.82,.629,.34,white,M.light);
    }
    p.radome(lower.at(-1.986,.013,-5.141),.826);
    p.radome(lower.at(1.986,.013,-5.141),.826);
  }

  function dive(m,p,c){
    const a=deckhouse(m,p,3.457,4.012,13.276,2.574,teal);
    bridge(a,p,3.789,2.873,5.817,white,true);
    stack(a.at(0,.122,-4.693),.845,3.413,c);
    davits(m.at(0,.292,0),p,3.883,-6.062);
    // Air cylinders in saddles on both sides of the dive well. The
    // opening through the canvas shade clears the twin tender davits.
    for(const s of sides){
      for(let j=0;j<7;j++){
        const f=m.at(3.21*s,.286,-11.639-j*1.374);
        f.turn([[-.236,.277,slate],[0,.369,navy],[.226,.377,amber],
          [1.737,.376,amber],[1.943,.217,steel],[2.242,.119,iron]],9,M.metal);
        f.box(0,2.071,0,.17,.133,.507,gunmetal,M.metal);
      }
      const rack=m.at(s*3.241,0,-15.55);
      rack.box(0,.55,0,.916,.287,9.684,iron);
      rack.box(s*.43,1.423,0,.095,.105,9.684,white);
      for(const z of [-5.607,-1.123,4.727]){
        line(rack,[s*.67,0,z],[s*.86,3.776,z],.081,white);
      }
      rack.box(0,.54,4.227,.984,1.04,.26,c,M.paint);
      for(let j=0;j<5;j++){
        const p=(u,v)=>[s*u*.821,4.778-u*u*.041+.267*sin(v*PI),-21.248+10.429*v];
        m.quad(p(j,0),p(j+1,0),p(j+1,.5),p(j,.5),j%2?white:c,M.fabric);
        m.quad(p(j,.5),p(j+1,.5),p(j+1,1),p(j,1),j%2?white:c,M.fabric);
      }
    }
    for(const j of [-2,0,2]){
      const rail=m.at(j,.532,-22.971);
      line(rail,[0,-.706,0],[0,.796,0],.057,white);
      line(rail,[0,.796,0],[0,.809,-1.316],.061,white);
    }
    winch(m.at(0,.112,14.312),c,1.217);
    p.lifeboat(m.at(0,.863,-6.057));
  }

  // Keep the rubbing strake and boarding position common to all docks.
  // Change the stem, the fullness of the bow and the rise of each end.
  const lines={
    icebreaker:{stern:.884,shoulder:.883,bow:.713,stem:.512,flare:.968},
    survey:{stern:.921,bow:.629,stem:.397,flare:.543},
    trawler:{stern:.917,shoulder:.824,bow:.617,flare:.734},
    packet:{stern:.662,bow:.533,flare:.172},
    express:{shoulder:.758,bow:.474,stem:.208,flare:.137},
    freight:{stern:.911,shoulder:.914,bow:.773,stem:.543,flare:.218},
    rescue:{stern:.815,shoulder:.817,bow:.597,flare:.478},
    dive:{stern:.937,shoulder:.882,bow:.714,stem:.461,flare:.373},
    junk:{stern:.835,shoulder:.832,bow:.651,stem:.379,flare:.595,poop:1.55},
    schooner:{stern:.616,shoulder:.741,bow:.498,stem:.223,flare:.487,poop:.417},
  };

  const types={
    icebreaker:[0xc0411e,icebreaker],survey:[0x046078,survey],trawler:[0x275947,trawler],
    packet:[0x283238,packet],express:[0xe6eeee,express],freight:[0x5d252c,freight],
    rescue:[0xe23319,rescue],dive:[0x0d7885,dive],
    junk:[0x682915,(m,p,c)=>canvasShip(m,p,true,c)],
    schooner:[0x142439,(m,p,c)=>canvasShip(m,p,false,c)],
  };
  function build(m,track,accent,moored,p){
    const type=pairings.get(track.id)?.[moored?0:1];
    if(!type||type==="cruise")return false;
    const [paint,fit]=types[type],trim=mix(accent,moored?0xfcab3d:aqua,.207);
    const deck=p.hull(m,50,10.16,3.71,paint,trim,false,lines[type]);
    p.rails(m,deck,.8,.046,(a,b)=>a[2]<16.2&&b[2]<16.2&&a[2]>-21&&b[2]>-21);
    equipment(m,trim,moored);
    fit(m.at(0,3.71,0),p,trim);
    crew(m,type,p,moored,trim);
    p.ensign(m.at(0,3.849,-24.12),2.193,trim);
    m.batch.motion.shipyard=type;
    return true;
  }
  k.shore.shipyard={build,pair:id=>pairings.get(id)};
})();
