// Diagonal Shatter • draw a single frame using the two registered sprite images.
export const TELEPORT_MS = 721;
const sat=t=>Math.min(1,Math.max(0,t)),ease=t=>sat(t)**2*(3-2*sat(t));

function surface(w,h){
  const v=document.createElement('canvas');v.width=w;v.height=h;
  return v.getContext('2d')
}

export function createTeleport(colors = {}) {
  const {violet, teleport:red, paper, ink} = {
    violet:'#7b3dff', teleport:'#ff2152', paper:'#fff4f6', ink:'#14101c', ...colors
  };
  let dyes;
  return function teleport(g, t, a, b) {
    if (!Number.isFinite(t)) return;
    const chosen = t < 330 ? a : b;
    const raw = {canvas: chosen.image};
    const w = raw.canvas.naturalWidth || raw.canvas.width, h = raw.canvas.naturalHeight || raw.canvas.height;
    const rw = chosen.width ?? w, rh = chosen.height ?? h;
    const ox = chosen.pivotX ?? rw/2, oy = chosen.pivotY ?? rh/2;
    if (t < 0 || t >= TELEPORT_MS) {
      g.drawImage(raw.canvas, chosen.x - ox, chosen.y - oy, rw, rh);
      return;
    }
    g.save();
    dyes ??= [surface(w,h),surface(w,h)];
    if(t<260||t>=425)for(let i=0;i<2;i++){
      const u=dyes[i];if(u.canvas.width!==w||u.canvas.height!==h){u.canvas.width=w;u.canvas.height=h}
      u.globalCompositeOperation='copy';u.drawImage(raw.canvas,0,0);u.globalCompositeOperation='source-in';u.fillStyle=i?violet:red;u.fillRect(0,0,w,h)
    }
    function shape(c,points,color,alpha=1){
      if(alpha<=0)return;c.save();c.globalAlpha=sat(alpha);c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fillStyle=color;c.fill();c.restore()
    }
    function shard(c,x,y,w,h,a,col,opacity=1){
      c.save();c.translate(x,y);c.rotate(a);
      shape(c,[[-w*.62,0],[w*.11,-h*.56],[w*.5,-h*.2],[w*.29,h*.34]],violet,opacity);
      shape(c,[[-w*.67,-1],[w*.08,-h*.75],[w*.55,-h*.46],[w*.3,h*.15]],col,opacity);
      c.restore()
    }
    function slit(c,d,v){
      if(v<=0)return;
      const h=196*v,w=3+4*v;
      c.save();c.translate(d.x,d.y);
      shape(c,[[-w*1.6,0],[-2,-h],[w*.84,-h*.44],[w*1.45,h*.27],[1,h],[1-w,h*.68]],violet);
      shape(c,[[-w,-4],[0,-h],[w*.85,-h*.45],[w*.5,h*.5],[0,h]],ink);
      shape(c,[[-3,1],[1,-h],[3,12],[0,h]],red);
      shape(c,[[-2,0],[1,-h*.6],[1,0],[0,h*.8]],paper);
      c.restore()
    }
    function relay(c,t){

      if(t<260)fold(c,a,t/260,false);
      if(t>=140&&t<424)slit(c,a,ease((t-140)/100)*(1-ease((t-350)/74)));
      if(t>=330&&t<509){
        const u=sat((t-330)/60),q=ease((t-396)/113),w=b.x-a.x;
        c.save();c.translate(a.x,a.y-77);c.rotate(Math.atan2(b.y-a.y,w));const len=Math.hypot(w,b.y-a.y);
        c.beginPath();c.rect(q*len,-86,Math.max(0,(u-q)*len+1),172);c.clip();
        const pts=[[0,0],[.21,-4],[.4,-27],[.365,-8],[.68,9],[.63,-6],[1,0],[.59,-14],[.63,1],[.405,-14],[.446,-40],[.2,-10]].map(([x,y])=>[x*len,y]);
        shape(c,pts.map(([x,y])=>[x-2,y+4]),violet);shape(c,pts,red);
        shape(c,[[0,0],[len*.215,-7],[len*.414,-31],[len*.21,-5]],paper);
        shape(c,[[len*.45,-9],[len*.658,5],[len*.645,-2],[len*.66,7]],paper);c.restore();
        if(u<1)shard(c,a.x+w*u,a.y-77+(b.y-a.y)*u+(u<.42?-34*ease((u-.19)/.24):u<.64?-8+12*ease((u-.42)/.22):-7+7*ease((u-.64)/.36)),34,12,Math.PI,red)
      }
      if(t>=390&&t<478){
        const touch=1-ease((t-390)/88);
        for(const [x,y]of [[21,-35],[36,7],[-10,34],[-33,12]])shape(c,[[b.x-4,b.y-77],[b.x+x*touch,b.y-77+y*touch],[b.x+5,b.y-82]],red,touch)
      }
      if(t>=390&&t<638)slit(c,b,ease((t-390)/61)*(1-ease((t-474)/164)));
      if(t>=425&&t<721)fold(c,b,(t-425)/296,true);

    }

    function fold(c,anchor,t,arr){
      c.save();c.translate(anchor.x,anchor.y);
      const f=arr?1-t:t;
      const base=(dx=0,dy=0)=>c.drawImage(raw.canvas,-ox+dx,-oy+dy,rw,rh);
      const piece=(u,tilt=0)=>{
        if(u>.995)return;
        const e=Math.sin(u*Math.PI);
        c.save();c.globalAlpha=e*.86;
        c.drawImage(dyes[1].canvas,-ox+tilt-5,2-oy,rw,rh);
        c.drawImage(dyes[0].canvas,-ox+tilt+3,-oy,rw,rh);
        c.globalAlpha=1-u**3;base();c.restore()
      };

      if(f<.042){base();c.restore();return}
      // A joined tessellation. Each shard retains a fixed slant and travels to its own vertical slot.
      const rows=[[-238,-238,-238],[-129,-168,-112],[-103,-84,-53],[1,-37,-28],[52,39,3],[102,86,126],[181,139,109],[245,245,245]];
      const joint=[-24,18,-30,28,-16,28,-10,16];
      const pt=(j,h)=>[h===1?joint[j]:(h-1)*(chosen.wide?211:163),rows[j][h]];
      for(let j=0;j<7;j++)for(let side=0;side<2;side++){
        const sign=side?1:-1,delay=((j*3+side*5)%8)*.024;
        const u=ease((f-delay)/.825),e=Math.sin(Math.PI*u);
        if(u>.992)continue;
        const dx=sign*(11+((j+1)*13+side*5)%22)*e;
        const dy=(((j*5+side*13)%24)-12)*e;
        const poly=[pt(j,side),pt(j,side+1),pt(j+1,side+1),pt(j+1,side)];
        c.save();c.translate(dx,dy);c.scale(1-u*.993,1);c.transform(1,-.065*e*sign,0,1,0,0);
        const cx=poly.reduce((sum,p)=>sum+p[0],0)/4,cy=poly.reduce((sum,p)=>sum+p[1],0)/4;
        for(const p of poly){p[0]+=(p[0]-cx)*.018;p[1]+=(p[1]-cy)*.035}
        c.beginPath();c.moveTo(...poly[0]);for(let k=1;k<4;k++)c.lineTo(...poly[k]);c.closePath();c.save();c.clip();piece(u,sign*6);c.restore();

        c.restore()
      }

      for(const [i,[x,y,r]]of [[-110,-125,-.44],[99,-73,.3],[-85,4,.32],[64,69,-.33],[-56,136,-.54],[83,145,.41],[121,-152,-.6]].entries()){
        const u=ease((f-.025*i)/.85),e=Math.sin(u*Math.PI);
        if(e>.05)shard(c,x*(1-u)+Math.sign(x)*42*e,y+(i%2?15:-17)*e,48*e,10*e,r+(x<0?Math.PI:0),i%3===0?ink:red,e)
      }

      c.restore()
    }
    relay(g,t);g.restore()
  };
}
