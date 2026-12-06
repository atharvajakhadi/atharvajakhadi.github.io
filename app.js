const canvas=document.querySelector('#field'),ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let paused=reduced.matches,w=0,h=0,t=0,raf=0;const mouse={x:-1000,y:-1000};
function resize(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(d,0,0,d,0,0);if(paused)draw()}
let atmosphereIndex=0;const palettes=[['#1e9292','#356b90','#c16c37'],['#386f7d','#2b9991','#b86a3a'],['#785c89','#387a8d','#ac6437']];let ripples=[];

function draw(){
 ctx.clearRect(0,0,w,h);const colors=palettes[atmosphereIndex];
 const progress=paused?0:Math.min(1,Math.max(0,scrollY/(h*1.15)));
 const spread=progress*progress*(3-2*progress),phase=t*.4;
 const mx=mouse.x<0?0:(mouse.x/w-.5),my=mouse.y<0?0:(mouse.y/h-.5);
 const scale=Math.min(h/570,w<600?w/370:w/960);
 const cx=w*(w<600?.63:.79)+mx*14,cy=h*(w<600?1.05-progress*.45:.53)+my*9;
 const yaw=.46+Math.sin(phase*.45)*.035+progress*.12;
 function project(x,y,z){return[cx+(x*Math.cos(yaw)-z*Math.sin(yaw))*scale,cy+(y-x*Math.sin(yaw)*.22-z*Math.cos(yaw)*.22)*scale]}
 function polygon(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>{const q=project(...p);if(i===0)ctx.moveTo(...q);else ctx.lineTo(...q)});ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke||'#28455488';ctx.lineWidth=.8;ctx.stroke()}
 function cube(x,y,z,bw,bh,bd,fill){polygon([[x,y,z],[x,y,z+bd],[x+bw,y,z+bd],[x+bw,y,z]],'#afbec7');polygon([[x+bw,y,z],[x+bw,y,z+bd],[x+bw,y+bh,z+bd],[x+bw,y+bh,z]],'#718894');polygon([[x,y,z],[x+bw,y,z],[x+bw,y+bh,z],[x,y+bh,z]],fill||'#344c5b')}
 function rect(x,y,z,rw,rh,fill,stroke){polygon([[x,y,z],[x+rw,y,z],[x+rw,y+rh,z],[x,y+rh,z]],fill,stroke)}
 function line(p,q,color,width=1){ctx.beginPath();ctx.moveTo(...project(...p));ctx.lineTo(...project(...q));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,h*.8);glow.addColorStop(0,colors[0]+'13');glow.addColorStop(.6,colors[1]+'06');glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 // A live server-rack assembly, continuously driven by page scroll.
 ctx.save();ctx.fillStyle='#32505c17';ctx.beginPath();ctx.ellipse(cx-35*scale,cy+235*scale,175*scale,24*scale,0,0,Math.PI*2);ctx.fill();ctx.restore();
 const edge=spread*115;cube(-137-edge,-220-spread*30,170,12,440,18,'#667f8c');cube(125+edge,-220-spread*30,170,12,440,18,'#667f8c');
 cube(-140,-232-spread*120,0,280,12,190,'#b8c6cd');cube(-140,220+spread*95,0,280,12,190,'#829aa5');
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
 for(let led=0;led<2;led++){const p=project(x+233,y+10+led*9,z-.5);ctx.beginPath();ctx.arc(p[0],p[1],1.7*scale,0,Math.PI*2);ctx.fillStyle=accent;ctx.globalAlpha=.55+.45*Math.sin(t*3+i+led)**2;ctx.shadowBlur=8;ctx.shadowColor=accent;ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1}
 }
 // Data particles stay behind the hardware and never intercept input.
 for(let i=0;i<55;i++){const x=(((Math.sin(i*38.7)*9342)%1+1)%1)*w,y=((((Math.cos(i*72.2)*1837)%1+1)%1)*h+t*(1+i%3)*3)%h;ctx.fillStyle=colors[i%3]+'70';ctx.fillRect(x,y,1.3,1.3)}
 const shade=ctx.createLinearGradient(0,0,w,0);shade.addColorStop(0,'#f4f2ec95');shade.addColorStop(.38,'#f4f2ec15');shade.addColorStop(1,'#f4f2ec00');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 canvas.dataset.explosion=progress.toFixed(3);
}
let lastFrame=0;
function loop(now=0){if(paused||document.hidden)return;if(now-lastFrame>=24){t+=Math.min((now-lastFrame)/1000,.04)*.5;lastFrame=now;draw()}raf=requestAnimationFrame(loop)}
const motion=document.querySelector('#motion');function syncMotion(){document.documentElement.classList.toggle('paused',paused);motion.textContent=paused?'Resume motion':'Pause motion';motion.setAttribute('aria-pressed',String(paused));cancelAnimationFrame(raf);draw();if(!paused){lastFrame=performance.now();raf=requestAnimationFrame(loop)}}
motion.addEventListener('click',()=>{paused=!paused;syncMotion()});reduced.addEventListener('change',e=>{paused=e.matches;syncMotion()});document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);if(!document.hidden&&!paused){lastFrame=performance.now();raf=requestAnimationFrame(loop)}});window.addEventListener('resize',resize);resize();syncMotion();
const portrait=document.querySelector('#portrait'),cursor=document.querySelector('.cursor');window.addEventListener('pointermove',e=>{if(paused)return;mouse.x=e.clientX;mouse.y=e.clientY;cursor.style.left=e.clientX-12+'px';cursor.style.top=e.clientY-12+'px'});document.addEventListener('pointerleave',()=>{mouse.x=-1000;mouse.y=-1000});portrait.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=portrait.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;portrait.style.setProperty('--light-x',((x+.5)*100)+'%');portrait.style.setProperty('--light-y',((y+.5)*100)+'%')});portrait.addEventListener('pointerleave',()=>portrait.style.setProperty('--light-x','50%'));
const quotes=['Every better system starts with a better question.','Find the bottleneck. Challenge the assumption. Keep improving.','Curiosity is the first step. Making it work is the next.','Great ideas become meaningful when they become useful.'];let quoteIndex=0;function nextQuote(){quoteIndex=(quoteIndex+1)%quotes.length;document.querySelector('#quote').textContent=quotes[quoteIndex]}document.querySelector('#next-quote').addEventListener('click',nextQuote);setInterval(()=>{if(!paused&&!document.hidden)nextQuote()},10000);
const projects={ceramic:{type:'SPRING 2026 / MANUFACTURING SIMULATION',title:'Finding flow in manufacturing',description:'A discrete-event simulation of a six-stage ceramic manufacturing process using Simio and FlexSim.',points:['Compared capacity expansion, process acceleration, and pull-based flow control scenarios.','Identified the primary bottleneck and tested optimization strategies in the model.','Simulated production increased from 7 to 18 units (+157%), with waiting time reduced by 86%. These are simulation results, not factory production claims.']},ev:{type:'SPRING 2026 / INFRASTRUCTURE ANALYTICS',title:'Powering the next move',description:'Urban EV charging demand forecasting and infrastructure optimization using DOE datasets.',points:['Analyzed more than 10,000 data points using Python, MATLAB, and Excel Solver.','Improved prediction accuracy by 20% in the project analysis.','Used Minitab and Power BI for scenario analysis, reducing projected wait times by 15%.']},campus:{type:'FALL 2025 / HUMAN-CENTERED DESIGN',title:'Making campus feel connected',description:'Campus Connect: a student networking and navigation platform concept developed with the DEDIPER design-thinking framework.',points:['Conducted 20+ user interviews and AEIOU observations to understand campus engagement.','Used Miro and FigJam for empathy mapping, personas, and stakeholder analysis.','Created 10+ Figma wireframes and interactive flows; used prioritization matrices and feedback grids to evaluate concepts.']}};
const dialog=document.querySelector('#project-dialog');document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>{const p=projects[button.dataset.project];document.querySelector('#dialog-type').textContent=p.type;document.querySelector('#dialog-title').textContent=p.title;document.querySelector('#dialog-description').textContent=p.description;document.querySelector('#dialog-points').replaceChildren(...p.points.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));dialog.setAttribute('aria-labelledby','dialog-title');dialog.showModal()}));document.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.querySelector('#copy-email').addEventListener('click',async()=>{const status=document.querySelector('#copy-status');try{await navigator.clipboard.writeText('ajakhadi@binghamton.edu');status.textContent='Email copied. Let’s start a conversation.'}catch{status.textContent='Email: ajakhadi@binghamton.edu — select and copy this address.'}});

document.querySelector('#atmosphere').addEventListener('click',()=>{atmosphereIndex=(atmosphereIndex+1)%palettes.length;document.documentElement.dataset.atmosphere=atmosphereIndex;draw()});
window.addEventListener('pointerdown',e=>{if(!paused)ripples.push({x:e.clientX,y:e.clientY,born:t})});
const revealTargets=document.querySelectorAll('.section-heading,.project,.journey>div,.tool-columns article,.education,.quote-section,.contact h2');
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target)}})},{threshold:.12});
revealTargets.forEach((el,i)=>{el.classList.add('reveal');el.style.setProperty('--delay',(i%3)*80+'ms');observer.observe(el)});
function scrollEffects(){const amount=scrollY/(document.documentElement.scrollHeight-innerHeight||1);document.querySelector('.scroll-progress').style.transform='scaleX('+amount+')';document.documentElement.style.setProperty('--scroll',Math.min(scrollY,1000)+'px')}
addEventListener('scroll',scrollEffects,{passive:true});scrollEffects();
document.querySelectorAll('.button,.atmosphere,.quote-controls button,.contact h2>a').forEach(el=>{el.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.16}px,${(e.clientY-r.top-r.height/2)*.2}px)`});el.addEventListener('pointerleave',()=>el.style.transform='')});
document.querySelectorAll('.project').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--px',(e.clientX-r.left)+'px');el.style.setProperty('--py',(e.clientY-r.top)+'px')})});
const words=['possibility.','better flow.','what’s next.'];let wi=0;setInterval(()=>{if(paused||document.hidden)return;wi=(wi+1)%words.length;const el=document.querySelector('#changing-word');el.textContent=words[wi];el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,easing:'ease-out'})},4200);
document.querySelectorAll('a,button').forEach(el=>{el.addEventListener('pointerenter',()=>cursor.classList.add('hovering'));el.addEventListener('pointerleave',()=>cursor.classList.remove('hovering'))});

