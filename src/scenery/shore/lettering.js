(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { M, tint }=k;
  // A small architectural alphabet. Paths are laid out on a 4 by 6 unit
  // grid in a sign's local frame. Strokes have overlapping joints, side faces
  // and a return at the back so they can be viewed from the course.
  const strokes={
    A:"062046 1434", B:"06003041423303 033344453606", C:"4130100105163645",
    D:"06002041452606", E:"40000646 0333", F:"060040 0333", G:"41301001051636454323",
    H:"0006 4046 0343", I:"0040 2026 0646", J:"104045361605",
    K:"0006 4004 1346", L:"000646", M:"0600234046", N:"06004640",
    O:"103041453616050110", P:"06003041423303", Q:"103041453616050110 2446",
    R:"06003041423303 2346", S:"403010010213334445361606",
    T:"0040 2026", U:"000516364540", V:"002640", W:"0016233640", X:"0046 4006",
    Y:"002340 2326", Z:"00400646", "1":"012026 0646", "2":"01103041420646", "3":"003041422344453606",
    "4":"400444 3036", "5":"4000033344453606", "6":"4130100105163645443303", "7":"004016",
    "8":"103041423313020110 133344453616050213", "9":"0636454130100102133342", "0":"103041453616050110",
    "-":"0333", "'":"2012",
  };
  function relief(m,word,height,color=0xfff8ea,material=M.paint,w=1) {
    const unit=height/6,d=.67*unit;
    const edge=tint(color,.58),top=tint(color,.9);
    const letters=[...word.toUpperCase()];
    const space=c=>c===" "?3.1:c==="I"?4.59:6.16;
    let x=-letters.reduce((a,c)=>a+space(c),0)/2;
    const stroke=(cx,cy,dx,dy)=>{
      const ax=unit*(cx+x)*w,ay=unit*cy,bx=unit*(dx+x)*w,by=unit*dy;
      const l=Math.hypot(ax-bx,ay-by);
      if(!l)return;
      const b=unit*.471/l,tx=(bx-ax)*b,ty=(by-ay)*b;
      const L=[ax-tx*.72-ty,ay-ty*.72+tx,0],R=[ax-tx*.72+ty,ay-ty*.72-tx,0];
      const T=[bx+tx*.72-ty,by+ty*.72+tx,0],B=[bx+tx*.72+ty,by+ty*.72-tx,0];
      const a=[L[0],L[1],d],c=[T[0],T[1],d],e=[R[0],R[1],d],f=[B[0],B[1],d];
      m.quad(e,f,c,a,color,material);
      m.quad(L,T,B,R,edge,material);
      m.quad(L,R,e,a,edge,material);
      m.quad(B,T,c,f,edge,material);
      m.quad(R,B,f,e,top,material);
      m.quad(T,L,a,c,top,material);
    };
    for(const c of letters){
      const [letter,mark]=[...c.normalize("NFD")];
      if(strokes[letter]){
        for(const path of strokes[letter].split(" ")){
          for(let j=2;j<path.length;j+=2)stroke(+path[j-2],6-path[j-1],+path[j],6-path[j+1]);
        }
        if(mark==="\u030c"){stroke(1,8,2,7.37);stroke(2,7.37,3,8)}
        else if(mark==="\u0307")stroke(2,7.33,2,7.73);
        else if(mark==="\u0328")stroke(3,0,2.4,-1.23);
        else if(mark)stroke(1,7.34,3,7.42);
      }
      x+=space(c);
    }
  }
  k.shore.relief=relief;
})();
