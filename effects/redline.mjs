// Redline • fingertip-only discharge. Time is relative to the start of the reach.
export const ZAP_START_MS = 125;
export const ZAP_END_MS = 49 * 1000 / 120;

export function createZap(colors = {}) {
  const draw = showArc({zap: '#ff2152', violet: '#7b3dff', ink: '#14101c', ...colors});
  return function zap(ctx, elapsedMs, tip, target) {
    if (!tip || !target || !Number.isFinite(elapsedMs) || elapsedMs < ZAP_START_MS || elapsedMs >= ZAP_END_MS) return;
    if (tip.x === target.x && tip.y === target.y) return;
    return draw(ctx, elapsedMs * .12 - 15, tip, target);
  };
}

function tracer(c,palette){
  const {zap:red,violet:edge}=palette;
  return function ribbon(nodes,col=red,w=.56){
    let a=[],b=[];
    for(let i=0;i<nodes.length;i++){
      const [x,y,r]=nodes[i],u=nodes[Math.max(0,i-1)],v=nodes[Math.min(nodes.length-1,i+1)];
      let dx=v[0]-u[0],dy=v[1]-u[1],l=Math.hypot(dx,dy)||1;
      const h=r*.5/l;
      a.push([x-h*dy,y+h*dx]);b.unshift([x+h*dy,y-h*dx])
    }
    let poly=a.concat(b);c.beginPath();c.moveTo(...poly[0]);for(let p of poly.slice(1))c.lineTo(...p);c.closePath();
    if(w){c.lineJoin='bevel';c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
    c.fillStyle=col;c.fill()
  }
}
function showArc(palette){
  return (c,f,from,to)=>{
    if(f<0||f>=34)return;
    c.save();c.translate(from.x,from.y);
    const dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy);
    // Limit the charge, forks and trailing sparks to the pointing side of the moving tip.
    c.beginPath();c.rect(dx<0?-d-48:0,-d-90,d+48,2*d+180);c.clip();
    c.rotate(Math.atan2(dy,dx));
    c.beginPath();c.rect(0,-48,d+48,96);c.clip();
    const trace=tracer(c,palette),{ink,zap:red}=palette;
    const bend=f<12?0:f<20?1:f<26?2:3;
    const u=Math.min(1,Math.max(0,(f-4)/7));
    const volts=[
      [[0,0,1.2],[.13,.6,3.7],[.24,-5.5,.9],[.23,-1,1.1],[.39,-2.6,2.9],[.52,5.8,1.1],[.59,2.3,4.5],[.72,6.7,1.3],[.70,2.6,.8],[.83,-3.4,3.4],[1,0,.65]],
      [[0,0,1.6],[.21,-3.2,3.6],[.31,5,1.1],[.41,3.3,2.2],[.39,7.7,.7],[.56,-3.6,5.2],[.71,-2.3,.9],[.78,-5.9,2.4],[.86,1.9,1.4],[1,0,.9]],
      [[0,0,.9],[.13,.3,2.3],[.24,4,.8],[.29,2,1.6],[.36,4.8,1],[.48,-4.5,3.6],[.61,-1.8,1],[.62,-5.5,.7],[.78,3.1,3.3],[1,0,.8]],
      [[0,0,.7],[.3,-2,1.6],[.38,3,.75],[.57,1,1.4],[.69,-2.4,.9],[1,0,.3]]
    ][bend].map(([x,y,w])=>[x*d,y,w]);
    if(u>0&&f<29){
      c.save();c.beginPath();c.rect(0,-22,d*u+.3,44);c.clip();
      trace(volts,red,.8);
      if(bend<3){
        const [x,y]=volts[5],sign=bend===0?1:-1;
        trace([[x,y,2.4],[x+3,y+5*sign,.85],[x+10,y+6*sign,1.4],[x+9,y+9*sign,.65],[x+18,y+13*sign,0]]);
        const [a,b]=volts[2];trace([[a,b,1.35],[a+6,b-4*sign,.85],[a+8,b-9*sign,0]],red,.4)
      }
      c.restore()
    }
    if(f<26){
      const k=f<6?(f+2)/7:f<16?.8:.52;
      trace([[0,0,1.1],[1,0,4*k],[6*k,1.5*k,.9],[7*k,5*k,0]]);
      trace([[0,0,1.6],[2*k,-4*k,1],[6*k,-5*k,0]],red,.4)
    }
    if(f>=11){
      const h=(f-11)/23,s=1-(1-h)**2;
      for(let i=0;i<6;i++){
        const a=i*1.03+.25,r=([19,12,15,8,16,12][i])*(.62+.4*s),
        point=(q,j,w)=>[d+q*Math.cos(a)-j*Math.sin(a),q*Math.sin(a)+j*Math.cos(a),w],
        x=h<.39?0:(h-.39)*1.62;
        if(x>.75&&i%2)continue;
        trace([point(r*x,0,.4),point(r*(.32+.68*x),i%2?-1:1.3,(1-x)*(i%2?2.1:3.6)),point(r*.68+r*x*.32,.2,.75*(1-x)),point(r,0,0)],i===2?ink:red,(1-x)*.6)
      }
    }
    c.restore();return {from,to,progress:u,hit:f>=11}
  }
}
