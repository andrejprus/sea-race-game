"use strict";

// Development-only resource counters. Installed before the game's first
// context in an isolated browser. Do not retain WebGL objects in a log.
globalThis.meterGL = function meterGL() {
  const proto=globalThis.WebGL2RenderingContext?.prototype;
  if(!proto)return;
  const stats={draws:0,triangles:0,bytes:0,peak:0,uploads:0,uploaded:0,allocated:0,
    objects:{},byType:{}};
  const owned=new WeakMap(), bindings=new Map();
  function hook(key,after) {
    const orig=proto[key];
    proto[key]=function(...args){
      const result=orig.apply(this,args);
      if(this.canvas.id==="game")after(result,this,...args);
      return result;
    };
  }
  function resize(row,n) {
    if(!row||!Number.isFinite(n))return;
    stats.bytes+=n-row.bytes;
    stats.byType[row.key]+=n-row.bytes;
    stats.peak=Math.max(stats.peak,stats.bytes);
    row.bytes=n;
  }
  for(const name of ["Texture","Framebuffer","Renderbuffer","Buffer","VertexArray","Program","Shader","Query"]){
    stats.objects[name]=stats.byType[name]=0;
    hook("create"+name,v=>{
      if(v){
        owned.set(v,{key:name,bytes:0,base:0});
        stats.objects[name]++;
      }
    });
    hook("delete"+name,(_r,_g,v)=>{
      if(!owned.has(v))return;
      resize(owned.get(v),0);stats.objects[name]--;owned.delete(v);
    });
  }
  for(const name of ["Buffer","Texture","Renderbuffer"])hook("bind"+name,(_r,_g,t,o)=>bindings.set(t,owned.get(o)));
  hook("bufferData",(_r,_g,k,data,_u,start,count)=>{
    const bytes=typeof data==="number"?data:count?count*data.BYTES_PER_ELEMENT:data?.byteLength;
    resize(bindings.get(k),bytes);
    stats.allocated+=bytes||0;
  });
  hook("bufferSubData",(_r,_g,k,offset,data,start,count)=>{
    stats.uploads++;stats.uploaded+=count?count*data.BYTES_PER_ELEMENT:data.byteLength;
  });
  hook("texImage2D",(_r,g,k,level,fmt,...params)=>{
    const tex=bindings.get(k);
    if(!tex||level!==0)return;
    const [w,h]=params.length===3?[params[2].width,params[2].height]:params;
    const channels=fmt===g.RGB?3:fmt===g.RED?1:4;
    tex.base=w*h*channels;
    resize(tex,tex.base);
  });
  hook("generateMipmap",(_r,_g,k)=>{
    const tex=bindings.get(k);if(tex)resize(tex,Math.round(tex.base*4/3));
  });
  hook("renderbufferStorage",(_r,g,k,fmt,w,h)=>resize(bindings.get(k),w*h*(fmt===g.DEPTH_COMPONENT16?2:4)));
  function draw(g,mode,n,instances=1) {
    stats.draws++;
    if(mode===g.TRIANGLES)stats.triangles+=n/3*instances;
    if(mode===g.TRIANGLE_STRIP||mode===g.TRIANGLE_FAN)stats.triangles+=(n-2)*instances;
  }
  hook("drawArrays",(_r,g,m,first,n)=>draw(g,m,n));
  hook("drawElements",(_r,g,m,n)=>draw(g,m,n));
  hook("drawArraysInstanced",(_r,g,m,first,n,c)=>draw(g,m,n,c));
  hook("drawElementsInstanced",(_r,g,m,n,t,f,c)=>draw(g,m,n,c));
  // Count each multi-draw submission once, including all of its triangles.
  const measured=new WeakSet();
  hook("getExtension",(extension,g,name)=>{
    if(name!=="WEBGL_multi_draw"||!extension||measured.has(extension))return;
    measured.add(extension);
    const submit=extension.multiDrawElementsWEBGL;
    extension.multiDrawElementsWEBGL=function(mode,sizes,first,type,offsets,start,ranges){
      submit.call(this,mode,sizes,first,type,offsets,start,ranges);
      let n=0;
      for(let i=0;i<ranges;i++)n+=sizes[first+i];
      draw(g,mode,n);
    };
  });
  window.venueGPU=stats;
};
meterGL();
