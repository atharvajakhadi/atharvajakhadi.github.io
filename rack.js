(()=>{
const root=document.querySelector('#rack-lab');if(!root)return;
const svg=root.querySelector('.rack-scene'),scene=root.querySelector('#rack-geometry'),spread=root.querySelector('#rack-spread'),view=root.querySelector('#rack-view'),toggle=root.querySelector('#rack-toggle'),reset=root.querySelector('#rack-reset'),amount=root.querySelector('#rack-amount'),status=root.querySelector('#rack-state');
const parts=[
 {name:'Network switch',short:'Network',kind:'CONNECTIVITY',desc:'Connects the servers to each other and to the network. Front-facing ports make cabling and link status easy to inspect.',color:'#7edbdf',y:38,h:36,type:'switch'},
 {name:'Compute server',short:'Compute',kind:'PROCESSING',desc:'A removable server chassis houses processing and memory. Sliding it out illustrates how a modular layout creates room for inspection and service.',color:'#a7baff',y:93,h:52,type:'server'},
 {name:'Storage server',short:'Storage',kind:'DATA STORAGE',desc:'Front-access drive bays organize storage into serviceable modules. The exploded view separates the chassis from the rack so the bay layout is easier to see.',color:'#b4a0f4',y:164,h:52,type:'storage'},
 {name:'Cooling fan tray',short:'Cooling',kind:'THERMAL MANAGEMENT',desc:'A fan tray helps move air through the equipment. Its placement, service access, and airflow path are important considerations when arranging a rack.',color:'#79c8fb',y:235,h:43,type:'fans'},
 {name:'Power module',short:'Power',kind:'POWER DISTRIBUTION',desc:'Power equipment supplies the rack’s systems. This conceptual module shows separate power bays and front-access status indicators.',color:'#ffb48b',y:297,h:50,type:'power'}];
let e=0,selected=1,yaw=35,animation=0,drag=null;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('paused');
const el=(tag,attrs={},text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;return n};
function point(x,y,z){const a=yaw*Math.PI/180;return[300+x*Math.cos(a)-z*Math.sin(a),115+y-x*Math.sin(a)*.22-z*Math.cos(a)*.22]}
function poly(parent,points,fill,stroke='#7c96c460',extra={}){parent.append(el('polygon',{points:points.map(p=>point(...p).join(',')).join(' '),fill,stroke,'stroke-width':1,'stroke-linejoin':'round',...extra}))}
function box(parent,x,y,z,w,h,d,color,active=false){poly(parent,[[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]],'#0c1423');poly(parent,[[x,y,z],[x,y,z+d],[x+w,y,z+d],[x+w,y,z]],'#27394f');poly(parent,[[x+w,y,z],[x+w,y,z+d],[x+w,y+h,z+d],[x+w,y+h,z]],'#17273a');poly(parent,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],color,active?'#ffd0a4':'#91a9ca80',{'class':'module-front','stroke-width':active?2:1})}
function line(parent,a,b,color,width=1,dashed=false){const p=point(...a),q=point(...b);parent.append(el('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:color,'stroke-width':width,...(dashed?{'stroke-dasharray':'4 6'}:{})}))}
function frontRect(g,x,y,z,w,h,fill){poly(g,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],fill,'#a5c3e035')}
function draw(){
 scene.replaceChildren();
 const ground=el('ellipse',{cx:335,cy:525,rx:190+e*70,ry:35,fill:'#7197ef0d',stroke:'#8eafff20'});scene.append(ground);
 // Fixed rack frame: open construction keeps every removable module visible.
 for(const x of[-12,192])box(scene,x,8,142,10,365,12,'#273449');
 box(scene,-15,370,-8,222,12,174,'#18253a');box(scene,-15,-2,-8,222,12,174,'#29394d');
 for(const x of[-12,192]){box(scene,x,8,0,10,362,12,'#33445b');for(let y=20;y<365;y+=14)frontRect(scene,x+3,y,-1,4,4,'#0b1120')}
 // Guide rails stay in place when the modules separate.
 parts.forEach(p=>{for(const x of[0,182])line(scene,[x,p.y+p.h+3,0],[x,p.y+p.h+3,145],'#8299c64d',2)});
 const ordering=[...parts.keys()].reverse();
 ordering.forEach(i=>{const p=parts[i],x=e*((i%2===0)?48:-22),y=p.y+e*(i-2)*21,z=-e*(155+i*26),g=el('g',{'class':'rack-module','data-part':i,role:'button',tabindex:'0','aria-label':p.name,'aria-pressed':String(selected===i)});if(e>.04){line(scene,[0,p.y,0],[x,y,z],p.color+'55',1,true);line(scene,[180,p.y,0],[x+180,y,z],p.color+'33',1,true)}
 box(g,x,y,z,180,p.h,135,selected===i?'#334761':'#203249',selected===i);
 // Lid perforations and service panel seams.
 for(let k=0;k<8;k++)line(g,[x+20+k*18,y-.1,z+18],[x+20+k*18,y-.1,z+108],p.color+'38',1);
 if(p.type==='switch'){for(let k=0;k<12;k++){frontRect(g,x+13+k*12.6,y+10,z-.2,9,12,'#080f1b');frontRect(g,x+14+k*12.6,y+12,z-.4,6,2,p.color)}}
 if(p.type==='server'||p.type==='storage'){const n=p.type==='server'?4:8;for(let k=0;k<n;k++){const w=142/n-4;frontRect(g,x+12+k*142/n,y+9,z-.2,w,p.h-19,'#101c2d');frontRect(g,x+14+k*142/n,y+12,z-.4,2,p.h-25,p.color+'aa');for(let r=0;r<3;r++)frontRect(g,x+19+k*142/n,y+15+r*7,z-.4,Math.max(3,w-12),2,'#50647e')}}
 if(p.type==='fans'){for(let k=0;k<4;k++){const center=point(x+27+k*41,y+22,z-.5);g.append(el('ellipse',{cx:center[0],cy:center[1],rx:12,ry:13,fill:'#0a1222',stroke:p.color+'aa'}));g.append(el('circle',{cx:center[0],cy:center[1],r:3,fill:p.color}));for(let a=0;a<4;a++){const angle=a*Math.PI/2+.4;g.append(el('line',{x1:center[0]+Math.cos(angle)*4,y1:center[1]+Math.sin(angle)*4,x2:center[0]+Math.cos(angle+.7)*10,y2:center[1]+Math.sin(angle+.7)*10,stroke:'#8da9c7','stroke-width':3}))}}}
 if(p.type==='power'){for(let k=0;k<3;k++){frontRect(g,x+12+k*51,y+9,z-.2,42,30,'#101b2b');frontRect(g,x+21+k*51,y+17,z-.4,21,13,'#030a14');frontRect(g,x+27+k*51,y+20,z-.6,3,6,p.color);frontRect(g,x+34+k*51,y+20,z-.6,3,6,p.color)}}
 const led=point(x+169,y+12,z-.6);g.append(el('circle',{cx:led[0],cy:led[1],r:2.5,fill:p.color,'class':'rack-led'}));
 g.addEventListener('click',()=>select(i));g.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select(i);root.querySelector(`[data-part="${i}"]`)?.focus()}});g.addEventListener('pointerenter',()=>showInfo(i));g.addEventListener('pointerleave',()=>showInfo(selected));scene.append(g);
 });
 amount.value=Math.round(e*100)+'%';spread.value=Math.round(e*100);status.textContent=e<.01?'ASSEMBLED':e>.99?'EXPLODED VIEW':'EXPLORING';toggle.textContent=e>.5?'Reassemble rack':'Explode rack';toggle.setAttribute('aria-pressed',String(e>.5));
}
function showInfo(i){root.querySelector('#rack-part-title').textContent=parts[i].name;root.querySelector('#rack-part-kind').textContent=parts[i].kind;root.querySelector('#rack-part-description').textContent=parts[i].desc}
function select(i){selected=i;root.querySelectorAll('.rack-parts button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));showInfo(i);draw()}
function animate(target){cancelAnimationFrame(animation);if(reduced()){e=target;draw();return}const from=e,start=performance.now();function tick(now){const u=Math.min(1,(now-start)/1050),ease=1-Math.pow(1-u,4);e=from+(target-from)*ease;draw();if(u<1)animation=requestAnimationFrame(tick)}animation=requestAnimationFrame(tick)}
parts.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.textContent=p.short;b.setAttribute('aria-pressed',String(i===selected));b.addEventListener('click',()=>select(i));root.querySelector('.rack-parts').append(b)});
toggle.addEventListener('click',()=>animate(e>.5?0:1));reset.addEventListener('click',()=>{yaw=35;view.value=35;root.querySelector('#rack-angle').value='35°';select(1);animate(0)});
spread.addEventListener('input',()=>{cancelAnimationFrame(animation);e=Number(spread.value)/100;draw()});
view.addEventListener('input',()=>{yaw=Number(view.value);root.querySelector('#rack-angle').value=yaw+'°';draw()});
svg.addEventListener('pointerdown',event=>{if(event.target.closest('.rack-module'))return;drag={x:event.clientX,yaw};svg.setPointerCapture(event.pointerId)});
svg.addEventListener('pointermove',event=>{if(!drag)return;yaw=Math.max(15,Math.min(65,drag.yaw+(event.clientX-drag.x)*.15));view.value=Math.round(yaw);root.querySelector('#rack-angle').value=Math.round(yaw)+'°';draw()});
svg.addEventListener('pointerup',()=>drag=null);svg.addEventListener('pointercancel',()=>drag=null);
new MutationObserver(()=>{if(reduced()&&animation){cancelAnimationFrame(animation);animation=0}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
showInfo(selected);draw();
})();
