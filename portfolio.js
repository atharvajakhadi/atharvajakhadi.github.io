'use strict';
const canvas=document.querySelector('#field'),ctx=canvas.getContext('2d');
const host=document.querySelector('.rack-stage');host.append(canvas);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches,w=0,h=0,t=0,raf=0,lastFrame=0,visible=true,scrollStart=0;
const motionState={progress:0,target:0,pointer:0,pointerTarget:0};
const palettes=[['#327f78','#3c7292','#6f8594']];const atmosphereIndex=0;
function updateTarget(){motionState.target=Math.min(1,Math.max(0,(scrollY-scrollStart)/(innerHeight*.7)))}
function resize(){const rect=host.getBoundingClientRect();w=rect.width;h=rect.height;const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);scrollStart=innerWidth<=800?Math.max(0,rect.top+scrollY-innerHeight*.45):0;updateTarget();draw()}
function draw(){
 ctx.clearRect(0,0,w,h);const colors=palettes[atmosphereIndex];
 const progress=reduced.matches?0:motionState.progress;
 const spread=progress*progress*(3-2*progress),phase=t*.4;
 const mx=motionState.pointer;
 const scale=Math.min(w/440,(h-36)/510)*(1-spread*.22);
 const cx=w*.59+mx*5,cy=h*.54;
 ctx.save();
 const yaw=.46+Math.sin(phase*.45)*.035+progress*.12;
 const cosYaw=Math.cos(yaw),sinYaw=Math.sin(yaw);
 function project(x,y,z){return[cx+(x*cosYaw-z*sinYaw)*scale,cy+(y-x*sinYaw*.22-z*cosYaw*.22)*scale]}
 function polygon(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>{const q=project(...p);if(i===0)ctx.moveTo(...q);else ctx.lineTo(...q)});ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke||'#28455488';ctx.lineWidth=.8;ctx.stroke()}
 function cube(x,y,z,bw,bh,bd,fill){polygon([[x,y,z],[x,y,z+bd],[x+bw,y,z+bd],[x+bw,y,z]],'#afbec7');polygon([[x+bw,y,z],[x+bw,y,z+bd],[x+bw,y+bh,z+bd],[x+bw,y+bh,z]],'#718894');polygon([[x,y,z],[x+bw,y,z],[x+bw,y+bh,z],[x,y+bh,z]],fill||'#344c5b')}
 function rect(x,y,z,rw,rh,fill,stroke){polygon([[x,y,z],[x+rw,y,z],[x+rw,y+rh,z],[x,y+rh,z]],fill,stroke)}
 function line(p,q,color,width=1){ctx.beginPath();ctx.moveTo(...project(...p));ctx.lineTo(...project(...q));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,h*.8);glow.addColorStop(0,colors[0]+'13');glow.addColorStop(.6,colors[1]+'06');glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 // A live server-rack assembly, continuously driven by page scroll.
 ctx.save();ctx.fillStyle='#32505c17';ctx.beginPath();ctx.ellipse(cx-35*scale,cy+235*scale,175*scale,24*scale,0,0,Math.PI*2);ctx.fill();ctx.restore();
 const edge=spread*115;cube(-137-edge,-220-spread*30,170,12,440,18,'#667f8c');cube(125+edge,-220-spread*30,170,12,440,18,'#667f8c');
 cube(-140,-232-spread*120,0,280,12,190,'#bac9d0');cube(-140,220+spread*95,0,280,12,190,'#829aa5');
 for(let side of [-1,1]){const x=side<0?-137-edge:125+edge;cube(x,-220,0,12,440,15,'#97aab4');for(let sy=-208;sy<210;sy+=16)rect(x+4,sy,-.4,4,5,'#080f22',colors[0]+'55')}
 for(let i=5;i>=0;i--){const direction=i%2===0?1:-1;
 const x=-120+direction*spread*(130+i*12),y=-195+i*68+(i-2.5)*spread*37+Math.sin(phase+i)*spread*3,z=-spread*(150+i*28);
 const accent=colors[i%3];const bh=i===0?40:52;
 if(spread>.01){ctx.setLineDash([3,9]);line([-120,-195+i*68,0],[x,y,z],accent+'35');ctx.setLineDash([])}
 cube(x,y,z,240,bh,165,'#263f50');
 for(let v=0;v<13;v++)line([x+14+v*17,y-.2,z+14],[x+14+v*17,y-.2,z+148],accent+'35');
 // Switch ports, drive bays, cooling fans, and redundant power bays.
 if(i===0){for(let k=0;k<16;k++){rect(x+13+k*13.3,y+12,z-.3,10,14,'#050d1e');rect(x+15+k*13.3,y+14,z-.5,6,2,accent)}}
 else if(i===4){for(let k=0;k<5;k++){const p=project(x+28+k*46,y+26,z-.4);ctx.beginPath();ctx.ellipse(p[0],p[1],14*scale,15*scale,0,0,Math.PI*2);ctx.fillStyle='#071122';ctx.fill();ctx.strokeStyle=accent+'80';ctx.stroke();for(let blade=0;blade<4;blade++){const an=blade*Math.PI/2+t*2;ctx.beginPath();ctx.moveTo(p[0]+Math.cos(an)*4*scale,p[1]+Math.sin(an)*4*scale);ctx.lineTo(p[0]+Math.cos(an+.5)*11*scale,p[1]+Math.sin(an+.5)*11*scale);ctx.strokeStyle=accent+'90';ctx.lineWidth=2*scale;ctx.stroke()}ctx.lineWidth=.8}}
 else if(i===5){for(let k=0;k<4;k++){rect(x+12+k*55,y+10,z-.3,46,32,'#0a172b');rect(x+23+k*55,y+18,z-.4,22,14,'#020818');rect(x+28+k*55,y+21,z-.5,3,7,accent);rect(x+37+k*55,y+21,z-.5,3,7,accent)}}
 else{for(let k=0;k<8;k++){rect(x+12+k*27,y+10,z-.3,23,32,'#0b172b');for(let v=0;v<3;v++)rect(x+17+k*27,y+15+v*7,z-.4,13,2,'#607795');rect(x+13+k*27,y+13,z-.6,2,24,accent+'99')}}
 for(let led=0;led<2;led++){const p=project(x+233,y+10+led*9,z-.5);ctx.beginPath();ctx.arc(p[0],p[1],1.7*scale,0,Math.PI*2);ctx.fillStyle=accent;ctx.globalAlpha=.55+.45*Math.sin(t*3+i+led)**2;ctx.fill();ctx.globalAlpha=1}
 }
 ctx.restore();canvas.dataset.explosion=progress.toFixed(3);
}


// Follow the display refresh rate; use elapsed time so easing is identical at 60/120 Hz.
function loop(now){raf=0;if(paused||document.hidden||!visible)return;const dt=lastFrame?Math.min((now-lastFrame)/1000,.05):1/60;lastFrame=now;const blend=1-Math.exp(-12*dt);motionState.progress+=(motionState.target-motionState.progress)*blend;motionState.pointer+=(motionState.pointerTarget-motionState.pointer)*blend;if(Math.abs(motionState.target-motionState.progress)<.0001)motionState.progress=motionState.target;t+=dt*.5;draw();raf=requestAnimationFrame(loop)}
function schedule(){if(!raf&&!paused&&!document.hidden&&visible){lastFrame=0;raf=requestAnimationFrame(loop)}}
const motion=document.querySelector('#motion');
function syncMotion(){motion.textContent=paused?'Resume animation':'Pause animation';motion.setAttribute('aria-pressed',String(paused));cancelAnimationFrame(raf);raf=0;if(reduced.matches){motionState.progress=0;motionState.pointer=0}draw();schedule()}
motion.addEventListener('click',()=>{paused=!paused;syncMotion()});
reduced.addEventListener('change',e=>{paused=e.matches;syncMotion()});
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);raf=0;schedule()});
addEventListener('scroll',updateTarget,{passive:true});
host.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||paused)return;const rect=host.getBoundingClientRect();motionState.pointerTarget=(e.clientX-rect.left)/rect.width-.5},{passive:true});
host.addEventListener('pointerleave',()=>{motionState.pointerTarget=0});
const visibilityObserver=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible){cancelAnimationFrame(raf);raf=0}else schedule()},{rootMargin:'100px'});visibilityObserver.observe(host);
new ResizeObserver(resize).observe(host);addEventListener('resize',resize);
resize();syncMotion();document.fonts.ready.then(resize);
const projects={ceramic:{type:'SPRING 2026 / MANUFACTURING SIMULATION',title:'Improving production flow',description:'A discrete-event simulation of a six-stage ceramic manufacturing process using Simio and FlexSim.',points:['Compared capacity expansion, process acceleration, and pull-based flow control scenarios.','Identified the primary bottleneck and tested optimization strategies in the model.','Simulated production increased from 7 to 18 units (+157%), with waiting time reduced by 86%. These are simulation results, not factory production claims.']},ev:{type:'SPRING 2026 / INFRASTRUCTURE ANALYTICS',title:'Planning for EV charging demand',description:'Urban EV charging demand forecasting and infrastructure optimization using DOE datasets.',points:['Analyzed more than 10,000 data points using Python, MATLAB, and Excel Solver.','Improved prediction accuracy by 20% in the project analysis.','Used Minitab and Power BI for scenario analysis, reducing projected wait times by 15%.']},campus:{type:'FALL 2025 / HUMAN-CENTERED DESIGN',title:'A more connected campus',description:'Campus Connect: a student networking and navigation platform concept developed with the DEDIPER design-thinking framework.',points:['Conducted 20+ user interviews and AEIOU observations to understand campus engagement.','Used Miro and FigJam for empathy mapping, personas, and stakeholder analysis.','Created 10+ Figma wireframes and interactive flows; used prioritization matrices and feedback grids to evaluate concepts.']}};
const dialog=document.querySelector('#project-dialog');document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>{const p=projects[button.dataset.project];document.querySelector('#dialog-type').textContent=p.type;document.querySelector('#dialog-title').textContent=p.title;document.querySelector('#dialog-description').textContent=p.description;document.querySelector('#dialog-points').replaceChildren(...p.points.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));dialog.setAttribute('aria-labelledby','dialog-title');dialog.showModal();document.body.classList.add('modal-open')}));document.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.querySelector('#copy-email').addEventListener('click',async()=>{const status=document.querySelector('#copy-status');try{await navigator.clipboard.writeText('ajakhadi@binghamton.edu');status.textContent='Email copied. Let’s start a conversation.'}catch{status.textContent='Email: ajakhadi@binghamton.edu — select and copy this address.'}});


dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
const sections=[...document.querySelectorAll('main section[id]')];
const navLinks=[...document.querySelectorAll('nav a')];
const sectionObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){navLinks.forEach(link=>{if(link.hash==='#'+entry.target.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})}})},{rootMargin:'-15% 0px -65% 0px'});
sections.forEach(section=>sectionObserver.observe(section));
