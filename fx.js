// Falling roses, petals and golden dust on one canvas.
const R=(a,b)=>a+Math.random()*(b-a);
function sprite(size,draw){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.translate(size/2,size/2);draw(g,size/2);return c;}
function petalPath(g,w,h){g.beginPath();g.moveTo(0,h*.55);g.bezierCurveTo(-w*.55,h*.4,-w*.75,-h*.3,-w*.3,-h*.52);g.bezierCurveTo(-w*.12,-h*.62,-w*.04,-h*.44,0,-h*.45);g.bezierCurveTo(w*.08,-h*.6,w*.28,-h*.6,w*.4,-h*.45);g.bezierCurveTo(w*.75,-h*.2,w*.5,h*.42,0,h*.55);g.closePath();}
function paintPetal(g,w,h,hue,l){const gr=g.createLinearGradient(-w*.2,h*.55,w*.15,-h*.55);gr.addColorStop(0,`hsl(${hue},80%,${l*.35}%)`);gr.addColorStop(.6,`hsl(${hue},76%,${l}%)`);gr.addColorStop(1,`hsl(${hue},68%,${l*1.3}%)`);petalPath(g,w,h);g.fillStyle=gr;g.fill();g.strokeStyle=`hsla(${hue},70%,${l*1.65}%,.45)`;g.lineWidth=Math.max(1,w*.018);g.stroke();}
const loosePetal=()=>sprite(96,(g,r)=>{const hue=R(343,357);paintPetal(g,r*1.25,r*1.55,hue,R(27,37));g.beginPath();g.moveTo(0,r*.7);g.quadraticCurveTo(R(-12,12),0,R(-6,6),-r*.55);g.strokeStyle=`hsla(${hue},80%,14%,.35)`;g.lineWidth=2;g.stroke();});
const roseHead=()=>sprite(200,(g,r)=>{const hue=R(345,355);
 g.save();g.fillStyle='#26341f';for(let i=0;i<3;i++){g.rotate(Math.PI*2/3+R(-.3,.3));g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.35,-r*.5,0,-r*.98);g.quadraticCurveTo(-r*.35,-r*.5,0,0);g.fill();}g.restore();
 [[6,.78,.82,.52,30],[5,.66,.70,.40,27],[5,.54,.56,.29,31],[4,.44,.46,.18,26],[3,.34,.36,.09,30]].forEach(([n,w,h,d,l],k)=>{const off=k*.7+R(0,1);for(let i=0;i<n;i++){g.save();g.rotate(off+i*Math.PI*2/n+R(-.15,.15));g.translate(0,-r*d*.78);g.shadowColor='rgba(20,0,4,.6)';g.shadowBlur=9;paintPetal(g,r*w,r*h,hue,l+R(-3,3));g.restore();}});
 g.lineCap='round';for(let i=0;i<7;i++){const rad=r*(.035+i*.028),a=i*2.2;g.beginPath();g.arc(R(-2,2),R(-2,2),rad,a,a+R(2.4,3.8));g.strokeStyle=`hsl(${hue},75%,${i%2?44:13}%)`;g.lineWidth=r*.035;g.stroke();}});

export function startFx(canvas){
 const g=canvas.getContext('2d');const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const petals=Array.from({length:7},loosePetal),roses=Array.from({length:4},roseHead);
 let W,H,raf,last=performance.now(),born=last;
 const fit=()=>{const d=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*d;canvas.height=H*d;g.setTransform(d,0,0,d,0,0);};
 fit();addEventListener('resize',fit);
 const make=(isRose,first,i)=>{const z=R(.45,1.15);return{img:isRose?roses[i%roses.length]:petals[i%petals.length],rose:isRose,x:R(-20,W+20),y:first?R(-H*1.1,-40):R(-140,-60),s:(isRose?R(40,66):R(17,32))*z,vy:(isRose?R(70,110):R(38,80))*(.6+z*.5),sw:R(14,46),f:R(.5,1.5),p:R(0,7),a:R(0,7),va:R(-1,1),flip:R(.6,2.2),alpha:.6+Math.min(z,1)*.4};};
 const n=calm?14:44;
 const items=Array.from({length:n},(_,i)=>make(i%5===0,true,i));
 const dust=Array.from({length:calm?20:70},()=>({x:R(0,1),y:R(0,1),r:R(.6,2.1),v:R(6,22),p:R(0,7)}));
 const glow=sprite(32,(c,r)=>{const gr=c.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,'rgba(255,238,190,1)');gr.addColorStop(.25,'rgba(232,184,92,.7)');gr.addColorStop(1,'rgba(232,184,92,0)');c.fillStyle=gr;c.fillRect(-r,-r,r*2,r*2);});
 const tick=t=>{const dt=Math.min((t-last)/1000,.05);last=t;const s=t/1000;g.clearRect(0,0,W,H);
  g.globalCompositeOperation='lighter';for(const d of dust){d.y-=d.v*dt/H;if(d.y<-.02){d.y=1.02;d.x=Math.random();}g.globalAlpha=.25+.55*Math.abs(Math.sin(s*1.3+d.p));const k=d.r*6;g.drawImage(glow,d.x*W+Math.sin(s*.6+d.p)*10-k/2,d.y*H-k/2,k,k);}
  g.globalCompositeOperation='source-over';
  // shower is dense for the first 25 seconds, then settles into a gentle drift
  const keep=t-born<25000?items.length:Math.ceil(items.length*.4);
  items.forEach((q,i)=>{q.y+=q.vy*dt;q.a+=q.va*dt;if(q.y>H+70){if(i<keep)Object.assign(q,make(q.rose,false,i));else return;}
   g.save();g.globalAlpha=q.alpha;g.translate(q.x+Math.sin(s*q.f+q.p)*q.sw,q.y);g.rotate(q.a);if(!q.rose)g.scale(1,.3+.7*Math.abs(Math.cos(s*q.flip+q.p)));g.drawImage(q.img,-q.s/2,-q.s/2,q.s,q.s);g.restore();});
  raf=requestAnimationFrame(tick);};
 raf=requestAnimationFrame(tick);
 return()=>{cancelAnimationFrame(raf);removeEventListener('resize',fit);};
}
