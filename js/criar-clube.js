import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const CLUB_KEY='resenha-bmp:club:v1',STORE_KEY='resenha-bmp:v1', $=s=>document.querySelector(s);
const s={name:'RESENHA FC',shortName:'RFC',primary:'#D71920',secondary:'#172B4D',detail:'#FFFFFF',crestStyle:'classic',crestSymbol:'ball',pattern:'vertical',collar:'v',trim:'#FFFFFF',shorts:'#17191E',socks:'#172B4D',coachName:'Técnico'};
let scene,camera,renderer,controls,avatar,shirtMat,shortMat,sockMat,trimMat;
function note(t){let e=$('#toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2200)}
function safe(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function crest(){
 const a=s.primary,b=s.secondary,w=s.detail;
 let f=s.crestStyle==='round'?'<circle cx="60" cy="60" r="48" fill="'+a+'" stroke="'+w+'" stroke-width="5"/>':
 s.crestStyle==='diamond'?'<path d="M60 5 111 60 60 115 9 60Z" fill="'+a+'" stroke="'+w+'" stroke-width="5"/>':
 s.crestStyle==='modern'?'<path d="M13 12h94l-5 60c-3 24-18 38-42 48-24-10-39-24-42-48Z" fill="'+a+'" stroke="'+w+'" stroke-width="5"/>':
 '<path d="M12 10h96v51c0 31-18 49-48 59C30 110 12 92 12 61Z" fill="'+a+'" stroke="'+w+'" stroke-width="5"/><path d="M22 20h76v41c0 25-14 39-38 49-24-10-38-24-38-49Z" fill="none" stroke="'+b+'" stroke-width="4"/>';
 let icons={ball:'<circle cx="60" cy="54" r="17" fill="'+w+'"/><path d="m60 41 10 7-4 12H54l-4-12Z" fill="none" stroke="'+b+'" stroke-width="3"/>',star:'<path d="m60 31 9 18 19 3-14 13 3 20-17-10-17 10 3-20-14-13 19-3Z" fill="'+w+'"/>',crown:'<path d="m31 44 19 14 10-28 10 28 19-14-7 40H38Z" fill="'+w+'"/>',lion:'<circle cx="60" cy="55" r="22" fill="'+w+'"/><path d="M48 50h5m14 0h5m-21 15q9 8 18 0" stroke="'+b+'" stroke-width="3" fill="none"/>',bolt:'<path d="m68 30-30 39h22l-7 30 31-47H62Z" fill="'+w+'"/>'};
 return '<svg viewBox="0 0 120 130">'+f+icons[s.crestSymbol]+'<path d="M25 91h70v17H25Z" fill="'+b+'"/><text x="60" y="104" text-anchor="middle" fill="'+w+'" font-size="12" font-weight="900">'+safe(s.shortName)+'</text></svg>';
}
function showCrest(){$('#crest-preview').innerHTML=crest();document.querySelectorAll('[data-crest]').forEach(b=>b.classList.toggle('selected',b.dataset.crest===s.crestStyle));document.querySelectorAll('[data-symbol]').forEach(b=>b.classList.toggle('selected',b.dataset.symbol===s.crestSymbol))}
function texture(){
 let c=document.createElement('canvas');c.width=c.height=512;let x=c.getContext('2d');x.fillStyle=s.primary;x.fillRect(0,0,512,512);
 if(s.pattern==='vertical'){x.fillStyle=s.secondary;for(let i=0;i<512;i+=128)x.fillRect(i,0,62,512)}
 if(s.pattern==='half'){x.fillStyle=s.secondary;x.fillRect(256,0,256,512)}
 if(s.pattern==='diagonal'){x.fillStyle=s.secondary;x.beginPath();x.moveTo(315,0);x.lineTo(430,0);x.lineTo(195,512);x.lineTo(80,512);x.closePath();x.fill()}
 if(s.pattern==='horizontal'){x.fillStyle=s.secondary;for(let i=0;i<512;i+=128)x.fillRect(0,i,512,60)}
 x.fillStyle=s.trim;x.fillRect(0,0,512,14);x.fillRect(0,498,512,14);x.strokeStyle=s.collar==='v'?s.trim:s.secondary;x.lineWidth=12;x.beginPath();if(s.collar==='v'){x.moveTo(145,8);x.lineTo(256,105);x.lineTo(367,8)}else{x.moveTo(155,8);x.quadraticCurveTo(256,105,357,8)}x.stroke();return new THREE.CanvasTexture(c);
}
function material(c,r=.72){return new THREE.MeshStandardMaterial({color:c,roughness:r})}
function add(g,m,p,sc){let o=new THREE.Mesh(g,m);o.position.set(...p);if(sc)o.scale.set(...sc);o.castShadow=true;avatar.add(o);return o}
function ball(p,sc,m){return add(new THREE.SphereGeometry(1,24,18),m,p,sc)}
function stick(a,b,rt,rb,m){let p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),d=q.clone().sub(p),o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,d.length(),18),m);o.position.copy(p.add(q).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());o.castShadow=true;avatar.add(o);return o}
function torso(){
 let rings=[[1.18,.29,.18],[1.34,.34,.205],[1.75,.39,.225],[1.98,.34,.19],[2.07,.24,.16]],n=32,v=[],uv=[],id=[];
 rings.forEach(([y,rx,rz],j)=>{for(let i=0;i<=n;i++){let a=i/n*Math.PI*2;v.push(Math.sin(a)*rx,y,Math.cos(a)*rz);uv.push(i/n,j/(rings.length-1))}});
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+n+1;id.push(a,b,a+1,b,b+1,a+1)}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();return g;
}
function buildAvatar(){
 avatar=new THREE.Group();let skin=material('#C98765'),hair=material('#39231C',.5),white=material('#fff',.35),iris=material('#39251d',.25),pupil=material('#111',.2),shoe=material('#F2F3F2',.35),sole=material('#252A2E');
 shirtMat=new THREE.MeshStandardMaterial({map:texture(),roughness:.68});shortMat=material(s.shorts);sockMat=material(s.socks);trimMat=material(s.trim);
 let t=add(torso(),shirtMat,[0,0,0]);t.material.side=THREE.DoubleSide;
 add(new THREE.CylinderGeometry(.36,.31,.43,24),shortMat,[0,1.1,0]);
 [-1,1].forEach(side=>{let x=side*.16;stick([x,1,0],[x,.48,0],.105,.08,skin);stick([x,.55,0],[x,.12,.01],.09,.073,sockMat);add(new THREE.BoxGeometry(.23,.11,.36),shoe,[x,.07,.12]);add(new THREE.BoxGeometry(.23,.028,.36),sole,[x,.012,.12]);stick([side*.30,1.91,0],[side*.57,1.58,.02],.16,.12,shirtMat);stick([side*.57,1.58,.02],[side*.49,1.2,.10],.10,.073,skin);ball([side*.49,1.13,.11],[.08,.11,.07],skin)});
 add(new THREE.CylinderGeometry(.115,.13,.25,24),skin,[0,2.14,0]);ball([0,2.69,0],[.405,.47,.345],skin);[-1,1].forEach(side=>ball([side*.39,2.68,0],[.085,.12,.07],skin));
 ball([0,3.02,-.01],[.39,.23,.34],hair);for(let i=0;i<7;i++)ball([-.29+i*.095,3.08+Math.sin(i/6*Math.PI)*.09,.09],[.13,.15,.19],hair);
 [-1,1].forEach(side=>{ball([side*.15,2.73,.306],[.095,.13,.045],white);ball([side*.15,2.73,.345],[.058,.082,.022],iris);ball([side*.15,2.73,.364],[.03,.05,.012],pupil);ball([side*.13,2.76,.375],[.012,.018,.007],white);ball([side*.15,2.88,.31],[.105,.023,.022],hair)});
 ball([0,2.62,.36],[.065,.05,.06],skin);let smile=new THREE.CatmullRomCurve3([new THREE.Vector3(-.1,2.55,.34),new THREE.Vector3(0,2.52,.37),new THREE.Vector3(.1,2.55,.34)]);add(new THREE.TubeGeometry(smile,16,.009,6,false),material('#5c3128'),[0,0,0]);
}
function render(){if(renderer&&scene&&camera)renderer.render(scene,camera)}
function updateUniform(){if(!shirtMat)return;let old=shirtMat.map;shirtMat.map=texture();shirtMat.needsUpdate=true;if(old)old.dispose();shortMat.color.set(s.shorts);sockMat.color.set(s.socks);trimMat.color.set(s.trim);render()}
function setup3D(){
 let c=$('#kit-canvas');try{renderer=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(34,c.clientWidth/c.clientHeight,.1,30);camera.position.set(0,2.15,7.2);scene.add(new THREE.HemisphereLight(0xdbeeff,0x263d30,2));let k=new THREE.DirectionalLight(0xffffff,2.2);k.position.set(-3,6,5);scene.add(k);let r=new THREE.DirectionalLight(0xf2a06d,1.1);r.position.set(3,3,-3);scene.add(r);let floor=new THREE.Mesh(new THREE.CircleGeometry(1.25,48),material('#174332'));floor.rotation.x=-Math.PI/2;floor.position.y=.005;floor.scale.set(1.7,1,1);scene.add(floor);scene.add(buildAvatar());controls=new OrbitControls(camera,c);controls.target.set(0,1.65,0);controls.enablePan=false;controls.enableZoom=false;controls.minPolarAngle=1.15;controls.maxPolarAngle=1.85;controls.enableDamping=true;controls.addEventListener('change',render);new ResizeObserver(()=>{let w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render()}).observe(c);renderer.setSize(c.clientWidth,c.clientHeight,false);render()}catch(e){$('#avatar-fallback').hidden=false;console.error(e)}
}
function sync(){
 s.name=$('#club-name').value.trim().toUpperCase()||'MEU CLUBE';s.shortName=$('#club-short').value.trim().toUpperCase().slice(0,3)||'FC';
 s.primary=$('#color-primary').value;s.secondary=$('#color-secondary').value;s.detail=$('#color-detail').value;s.pattern=$('#kit-pattern').value;s.collar=$('#kit-collar').value;s.trim=$('#kit-trim').value;s.shorts=$('#kit-shorts').value;s.socks=$('#kit-socks').value;
 [['#color-primary','#color-primary-text'],['#color-secondary','#color-secondary-text'],['#color-detail','#color-detail-text'],['#kit-trim','#kit-trim-text'],['#kit-shorts','#kit-shorts-text'],['#kit-socks','#kit-socks-text']].forEach(([a,b])=>$(b).textContent=$(a).value.toUpperCase());showCrest();updateUniform();
}
function goStep(n){document.querySelectorAll('.step-panel').forEach((p,i)=>p.classList.toggle('active',i===n));document.querySelectorAll('.step').forEach((p,i)=>{p.classList.toggle('active',i===n);p.classList.toggle('done',i<n)});if(n===2)setTimeout(()=>{if(renderer){renderer.setSize($('#kit-canvas').clientWidth,$('#kit-canvas').clientHeight,false);camera.aspect=$('#kit-canvas').clientWidth/$('#kit-canvas').clientHeight;camera.updateProjectionMatrix();render()}},70);scrollTo({top:0,behavior:'smooth'})}
function valid(){if($('#club-name').value.trim().length<3){note('Informe um nome com pelo menos 3 letras.');goStep(0);return false}if($('#club-short').value.trim().length<2){note('A sigla precisa ter pelo menos 2 letras.');goStep(0);return false}return true}
function finish(){if(!valid())return;sync();let club={...s,createdAt:new Date().toISOString(),version:1};try{localStorage.setItem(CLUB_KEY,JSON.stringify(club));let app={};try{app=JSON.parse(localStorage.getItem(STORE_KEY)||'{}')}catch(e){}app.session=app.session||{};app.session.logged=true;app.session.nome='Técnico';app.session.timeNome=club.name;app.club=club;localStorage.setItem(STORE_KEY,JSON.stringify(app));note('Clube criado! Abrindo o jogo...');setTimeout(()=>location.replace('./index.html#/escalacao'),450)}catch(e){note('Não foi possível salvar neste navegador.')}}
function init(){
 let c=null;try{c=JSON.parse(localStorage.getItem(CLUB_KEY)||'null')}catch(e){}
 if(c){Object.keys(s).forEach(k=>{if(c[k]!=null)s[k]=c[k]});$('#club-name').value=s.name;$('#club-short').value=s.shortName;$('#color-primary').value=s.primary;$('#color-secondary').value=s.secondary;$('#color-detail').value=s.detail;$('#kit-pattern').value=s.pattern;$('#kit-collar').value=s.collar;$('#kit-trim').value=s.trim;$('#kit-shorts').value=s.shorts;$('#kit-socks').value=s.socks}
 sync();setup3D();
 document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>{if(valid())goStep(Number(b.dataset.next))}));document.querySelectorAll('[data-prev]').forEach(b=>b.addEventListener('click',()=>goStep(Number(b.dataset.prev))));
 document.querySelectorAll('.step').forEach(b=>b.addEventListener('click',()=>{let n=Number(b.dataset.step);if(n<=document.querySelectorAll('.step.done').length+1&&valid())goStep(n)}));
 ['#club-name','#club-short','#color-primary','#color-secondary','#color-detail','#kit-pattern','#kit-collar','#kit-trim','#kit-shorts','#kit-socks'].forEach(sel=>$(sel).addEventListener('input',sync));
 document.querySelectorAll('[data-crest]').forEach(b=>b.addEventListener('click',()=>{s.crestStyle=b.dataset.crest;showCrest()}));document.querySelectorAll('[data-symbol]').forEach(b=>b.addEventListener('click',()=>{s.crestSymbol=b.dataset.symbol;showCrest()}));
 let palettes={red:['#D71920','#172B4D','#FFFFFF'],green:['#087A43','#FFFFFF','#F4C430'],blue:['#064A9B','#FFFFFF','#D6A72C'],dark:['#17191E','#F07832','#FFFFFF']};
 document.querySelectorAll('[data-palette]').forEach(b=>b.addEventListener('click',()=>{['#color-primary','#color-secondary','#color-detail'].forEach((x,i)=>$(x).value=palettes[b.dataset.palette][i]);sync()}));document.querySelectorAll('[data-kit]').forEach(b=>b.addEventListener('click',()=>{$('#kit-pattern').value=b.dataset.kit;sync()}));
 $('#reset-view').addEventListener('click',()=>{if(controls){controls.reset();camera.position.set(0,2.15,7.2);controls.target.set(0,1.65,0);controls.update()}});$('#finish-club').addEventListener('click',finish);
}
init();
