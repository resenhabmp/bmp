(function(){
'use strict';
var CLUB_KEY='resenha-bmp:club:v1', STORE_KEY='resenha-bmp:v1';
var $=function(s){return document.querySelector(s);};
var state={name:'RESENHA FC',shortName:'RFC',primary:'#D62828',secondary:'#062D4F',detail:'#FFFFFF',crestStyle:'classic',crestSymbol:'ball',pattern:'vertical',collar:'v',trim:'#FFFFFF',shorts:'#062D4F',socks:'#FFFFFF',coachName:'Técnico'};
var COLORS=[
 {name:'Vermelho',hex:'#D62828'},{name:'Vinho',hex:'#7C2438'},{name:'Laranja',hex:'#F07832'},
 {name:'Amarelo',hex:'#F2C230'},{name:'Dourado',hex:'#C5A044'},{name:'Verde',hex:'#11804A'},
 {name:'Verde-escuro',hex:'#075D3B'},{name:'Turquesa',hex:'#0E8F90'},{name:'Azul',hex:'#1766B1'},
 {name:'Azul-marinho',hex:'#062D4F'},{name:'Roxo',hex:'#673AB7'},{name:'Preto',hex:'#1B1D22'},
 {name:'Cinza',hex:'#7A858F'},{name:'Prata',hex:'#B9C0C7'},{name:'Branco',hex:'#FFFFFF'}
];
var toastTimer=null;
function toast(message){var el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.classList.remove('show');},2300);}
function colorName(hex){var c=COLORS.find(function(x){return x.hex===hex;});return c?c.name:'Personalizada';}
function esc(value){return String(value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function renderPalettes(){
 document.querySelectorAll('[data-palette]').forEach(function(container){
  var role=container.getAttribute('data-palette');
  var html=COLORS.map(function(c){
   var selected=state[role]===c.hex;
   var check=(c.hex==='#FFFFFF'||c.hex==='#F2C230'||c.hex==='#B9C0C7')?'#333':'#fff';
   return '<button type="button" class="swatch'+(selected?' selected':'')+'" data-role="'+role+'" data-color="'+c.hex+'" style="--swatch:'+c.hex+';--check-color:'+check+'" aria-label="'+c.name+'" title="'+c.name+'"></button>';
  }).join('');
  container.innerHTML=html;
 });
 var ids={primary:'primary-name',secondary:'secondary-name',detail:'detail-name',trim:'trim-name',shorts:'',socks:''};
 Object.keys(ids).forEach(function(role){if(ids[role]){var e=$('#'+ids[role]);if(e)e.textContent=colorName(state[role]);}});
 if($('#primary-kit-name'))$('#primary-kit-name').textContent=colorName(state.primary);
 if($('#secondary-kit-name'))$('#secondary-kit-name').textContent=colorName(state.secondary);
}
function crestFrame(){
 var a=state.primary,b=state.secondary,w=state.detail;
 if(state.crestStyle==='round')return '<circle cx="70" cy="72" r="58" fill="'+a+'" stroke="'+w+'" stroke-width="6"/><circle cx="70" cy="72" r="48" fill="none" stroke="'+b+'" stroke-width="5"/>';
 if(state.crestStyle==='diamond')return '<path d="M70 5 132 72 70 139 8 72Z" fill="'+a+'" stroke="'+w+'" stroke-width="6"/><path d="M70 16 120 72 70 128 20 72Z" fill="none" stroke="'+b+'" stroke-width="4"/>';
 if(state.crestStyle==='modern')return '<path d="M14 12h112l-6 72c-4 29-23 47-50 61-27-14-46-32-50-61Z" fill="'+a+'" stroke="'+w+'" stroke-width="6"/><path d="M25 23h90l-5 59c-3 23-18 37-40 49-22-12-37-26-40-49Z" fill="none" stroke="'+b+'" stroke-width="4"/>';
 if(state.crestStyle==='pointed')return '<path d="M9 12h122v58c0 33-23 57-61 70C32 127 9 103 9 70Z" fill="'+a+'" stroke="'+w+'" stroke-width="6"/><path d="M20 22h100v48c0 27-18 46-50 59-32-13-50-32-50-59Z" fill="none" stroke="'+b+'" stroke-width="4"/>';
 if(state.crestStyle==='badge')return '<path d="M15 12h110v77q0 33-55 53Q15 122 15 89Z" fill="'+a+'" stroke="'+w+'" stroke-width="6"/><path d="M25 22h90v65q0 25-45 43Q25 112 25 87Z" fill="none" stroke="'+b+'" stroke-width="4"/>';
 return '<path d="M12 12h116v57q0 44-58 65Q12 113 12 69Z" fill="'+a+'" stroke="'+w+'" stroke-width="6"/><path d="M23 23h94v46q0 35-47 53Q23 104 23 69Z" fill="none" stroke="'+b+'" stroke-width="4"/>';
}
function crestSymbolSvg(){
 var w=state.detail,b=state.secondary;
 if(state.crestSymbol==='star')return '<path d="m70 34 12 25 28 4-20 19 5 28-25-13-25 13 5-28-20-19 28-4Z" fill="'+w+'" stroke="'+b+'" stroke-width="2"/>';
 if(state.crestSymbol==='crown')return '<path d="m34 53 23 16 13-34 13 34 23-16-9 49H43Z" fill="'+w+'" stroke="'+b+'" stroke-width="3" stroke-linejoin="round"/>';
 if(state.crestSymbol==='lion')return '<circle cx="70" cy="69" r="27" fill="'+w+'" stroke="'+b+'" stroke-width="3"/><path d="M55 62h7m16 0h7M59 80q11 9 22 0m-11-20v14" fill="none" stroke="'+b+'" stroke-width="3" stroke-linecap="round"/>';
 if(state.crestSymbol==='bolt')return '<path d="m82 34-37 48h25l-8 34 41-56H77Z" fill="'+w+'" stroke="'+b+'" stroke-width="2"/>';
 if(state.crestSymbol==='eagle')return '<path d="M70 40 56 57 26 49 44 72 27 89 57 83 70 105 83 83 113 89 96 72 114 49 84 57Z" fill="'+w+'" stroke="'+b+'" stroke-width="2" stroke-linejoin="round"/><circle cx="70" cy="68" r="6" fill="'+b+'"/>';
 return '<circle cx="70" cy="68" r="22" fill="'+w+'" stroke="'+b+'" stroke-width="3"/><path d="m70 49 12 8-5 15H63l-5-15Zm-12 8-12 7 5 16m31-23 12 7-5 16M63 72l-5 14m24-14 5 14" fill="none" stroke="'+b+'" stroke-width="3" stroke-linejoin="round"/>';
}
function crestSvg(){
 var short=esc((state.shortName||'FC').slice(0,3).toUpperCase());
 return '<svg viewBox="0 0 140 160" role="img" aria-label="Escudo '+short+'"><defs><linearGradient id="crestGlow" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient></defs>'+crestFrame()+crestSymbolSvg()+'<path d="M29 113h82v17H29Z" fill="'+state.secondary+'" opacity=".95"/><text x="70" y="126" text-anchor="middle" font-size="12" font-weight="900" fill="'+state.detail+'">'+short+'</text><path d="M15 14h110v12H15Z" fill="url(#crestGlow)" opacity=".55"/></svg>';
}
function renderCrest(){
 var preview=$('#crest-preview'),mini=$('#mini-crest');
 if(preview)preview.innerHTML=crestSvg();
 if(mini)mini.innerHTML=crestSvg();
 document.querySelectorAll('[data-crest]').forEach(function(b){b.classList.toggle('selected',b.dataset.crest===state.crestStyle);});
 document.querySelectorAll('[data-symbol]').forEach(function(b){b.classList.toggle('selected',b.dataset.symbol===state.crestSymbol);});
}
function patternDef(){
 var p=state.primary,q=state.secondary;
 if(state.pattern==='vertical')return '<pattern id="shirtPattern" patternUnits="userSpaceOnUse" width="78" height="100"><rect width="78" height="100" fill="'+p+'"/><rect width="26" height="100" fill="'+q+'"/></pattern>';
 if(state.pattern==='half')return '<pattern id="shirtPattern" patternUnits="userSpaceOnUse" width="180" height="100"><rect width="180" height="100" fill="'+p+'"/><rect x="90" width="90" height="100" fill="'+q+'"/></pattern>';
 if(state.pattern==='diagonal')return '<pattern id="shirtPattern" patternUnits="userSpaceOnUse" width="120" height="100"><rect width="120" height="100" fill="'+p+'"/><path d="M68 0h34L34 100H0Z" fill="'+q+'"/></pattern>';
 if(state.pattern==='horizontal')return '<pattern id="shirtPattern" patternUnits="userSpaceOnUse" width="100" height="72"><rect width="100" height="72" fill="'+p+'"/><rect y="0" width="100" height="22" fill="'+q+'"/></pattern>';
 if(state.pattern==='sash')return '<pattern id="shirtPattern" patternUnits="userSpaceOnUse" width="180" height="180"><rect width="180" height="180" fill="'+p+'"/><path d="M-30 25 15 -10 210 155 175 190Z" fill="'+q+'"/></pattern>';
 return '<pattern id="shirtPattern" patternUnits="userSpaceOnUse" width="100" height="100"><rect width="100" height="100" fill="'+p+'"/></pattern>';
}
function collarSvg(){
 var c=state.trim;
 if(state.collar==='round')return '<path d="M157 139q33 34 66 0" fill="none" stroke="'+c+'" stroke-width="10" stroke-linecap="round"/><path d="M161 137q29 26 58 0" fill="none" stroke="#202A33" stroke-opacity=".45" stroke-width="2"/>';
 if(state.collar==='polo')return '<path d="m157 132 18 8 14 18 14-18 18-8-13 29h-38Z" fill="'+c+'" stroke="#26333F" stroke-opacity=".25" stroke-width="2"/><path d="m189 154 0 32" stroke="#27323D" stroke-width="3" opacity=".45"/>';
 return '<path d="m158 136 31 36 33-36" fill="none" stroke="'+c+'" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="m158 135 31 36 33-36" fill="none" stroke="#26323D" stroke-opacity=".4" stroke-width="2"/>';
}
function uniformSvg(){
 var p=state.primary,q=state.secondary,t=state.trim,shorts=state.shorts,socks=state.socks;
 var shirt='M143 143Q158 119 180 119L207 121Q231 119 252 143L278 162 258 214 242 203 251 307Q196 329 130 307L142 203 125 215 105 162Z';
 var leftSleeve='M143 143 125 151 105 162 125 215 145 205 162 171Z';
 var rightSleeve='M252 143 270 153 278 162 258 214 240 204 231 170Z';
 var symbol=crestSvg().replace('viewBox="0 0 140 160"','viewBox="0 0 140 160"');
 return '<svg viewBox="0 0 380 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Avatar em perspectiva com uniforme '+esc(state.name)+'"><defs>'+
 '<linearGradient id="skin" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#8B5C48"/><stop offset=".42" stop-color="#D9A17E"/><stop offset=".76" stop-color="#E9B895"/><stop offset="1" stop-color="#98634D"/></linearGradient>'+
 '<linearGradient id="skinFace" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#9C6A53"/><stop offset=".55" stop-color="#E1AD8D"/><stop offset="1" stop-color="#B87F65"/></linearGradient>'+
 '<linearGradient id="shortShade" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+shorts+'"/><stop offset=".55" stop-color="'+shorts+'"/><stop offset="1" stop-color="#121820"/></linearGradient>'+
 '<linearGradient id="shirtShade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#000" stop-opacity=".28"/><stop offset=".24" stop-color="#fff" stop-opacity=".14"/><stop offset=".62" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#000" stop-opacity=".23"/></linearGradient>'+
 '<linearGradient id="shirtTop" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>'+
 '<linearGradient id="hair" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#49352D"/><stop offset="1" stop-color="#161B20"/></linearGradient>'+
 '<filter id="avatarShadow" x="-30%" y="-20%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>'+
 patternDef()+
 '<clipPath id="torsoClip"><path d="'+shirt+'"/></clipPath>'+
 '<clipPath id="leftSleeveClip"><path d="'+leftSleeve+'"/></clipPath><clipPath id="rightSleeveClip"><path d="'+rightSleeve+'"/></clipPath>'+
 '</defs>'+
 '<ellipse cx="193" cy="469" rx="93" ry="13" fill="#263849" opacity=".14" filter="url(#avatarShadow)"/>'+
 '<g transform="rotate(-2 190 250)">'+
 // Legs and shoes, placed behind the shorts.
 '<path d="M151 351Q169 355 190 355L184 433Q183 447 173 455L140 455Q136 445 140 429Z" fill="url(#skin)"/>'+
 '<path d="M211 353Q231 350 250 345L251 425Q252 442 262 451L226 460Q215 450 214 434Z" fill="url(#skin)"/>'+
 '<path d="M143 405Q163 416 182 407L179 442Q178 451 170 458L140 458Q136 446 140 431Z" fill="'+socks+'"/>'+
 '<path d="M218 406Q237 412 251 401L255 439Q257 448 266 455L228 462Q217 453 216 439Z" fill="'+socks+'"/>'+
 '<path d="M142 434Q161 447 179 438L177 451Q169 466 134 468L118 463Q121 449 142 434Z" fill="#252A30"/>'+
 '<path d="M225 440Q247 447 264 438L282 458Q277 472 240 472L219 462Z" fill="#252A30"/>'+
 '<path d="M126 459q28 7 51-5l-2 9q-26 16-61 5Z" fill="#ECEFF1"/><path d="M224 461q31 8 58-3l4 9q-27 15-59 7Z" fill="#ECEFF1"/>'+
 // Arms behind jersey, with asymmetry to create three-quarter perspective.
 '<path d="M122 163Q105 165 99 188L84 251Q80 268 91 278L105 275Q116 266 119 248L140 194Z" fill="url(#skin)"/>'+
 '<path d="M268 163Q287 164 294 190L313 244Q319 262 307 278L293 277Q282 267 278 250L252 197Z" fill="url(#skinFace)"/>'+
 '<path d="M87 261Q80 275 88 290Q96 301 106 289L111 277Z" fill="url(#skin)"/><path d="M295 262Q302 278 313 289Q320 300 329 289L320 269Z" fill="url(#skinFace)"/>'+
 // Neck and head, face turned subtly to one side.
 '<path d="M164 103 163 141Q188 162 213 139L210 104Z" fill="url(#skinFace)"/>'+
 '<path d="M149 62Q151 19 194 19Q237 22 236 68L226 108Q215 132 188 133Q160 124 151 98Z" fill="url(#skinFace)"/>'+
 '<path d="M150 76Q136 55 149 31Q162 5 200 12Q237 16 241 48Q244 67 231 84L223 56Q206 63 181 49Q171 66 153 71Z" fill="url(#hair)"/>'+
 '<path d="M149 70Q143 85 154 101L149 103Q135 92 139 73Q141 61 149 60Z" fill="#3A2A24"/>'+
 '<path d="M231 63Q244 66 242 82Q239 97 229 101L226 91Q237 82 231 63Z" fill="#5B3B31"/>'+
 '<path d="M164 78q8-5 17 0" stroke="#3C2922" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M202 77q8-4 16 1" stroke="#3C2922" stroke-width="4" fill="none" stroke-linecap="round"/>'+
 '<ellipse cx="174" cy="86" rx="3.8" ry="4.2" fill="#252A2D"/><ellipse cx="211" cy="86" rx="3.5" ry="4.1" fill="#252A2D"/>'+
 '<path d="M192 88Q188 101 192 104" stroke="#9B6B56" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M179 116Q194 122 207 113" stroke="#7E443B" stroke-width="3" fill="none" stroke-linecap="round"/>'+
 // Shirt sleeves and central torso, patterned independently but aligned.
 '<path d="'+leftSleeve+'" fill="url(#shirtPattern)" stroke="'+p+'" stroke-width="2"/>'+
 '<path d="'+rightSleeve+'" fill="url(#shirtPattern)" stroke="'+p+'" stroke-width="2"/>'+
 '<path d="'+shirt+'" fill="url(#shirtPattern)" stroke="'+p+'" stroke-width="2"/>'+
 '<g clip-path="url(#torsoClip)"><path d="M125 118H280V320H125Z" fill="url(#shirtShade)"/><path d="M146 150Q158 205 145 288" stroke="#fff" stroke-opacity=".20" stroke-width="8" fill="none"/><path d="M229 155Q240 204 234 294" stroke="#000" stroke-opacity=".13" stroke-width="9" fill="none"/><path d="M153 245Q192 260 244 239" stroke="#fff" stroke-opacity=".13" stroke-width="2" fill="none"/></g>'+
 '<g clip-path="url(#leftSleeveClip)"><path d="M100 150h70v80h-70Z" fill="url(#shirtShade)"/></g><g clip-path="url(#rightSleeveClip)"><path d="M225 145h65v85h-65Z" fill="url(#shirtShade)"/></g>'+
 // Sleeve cuffs and stitching.
 '<path d="M108 203 128 214 136 204" stroke="'+t+'" stroke-width="6" fill="none"/><path d="M249 204 265 215 276 203" stroke="'+t+'" stroke-width="6" fill="none"/>'+
 collarSvg()+
 '<path d="M151 296Q190 309 248 296" stroke="'+t+'" stroke-opacity=".55" stroke-width="3" fill="none"/>'+
 // Club crest on the chest.
 '<g transform="translate(218 176) scale(.22)">'+crestSvg().replace('<svg viewBox="0 0 140 160" role="img" aria-label="Escudo '+esc((state.shortName||'FC').slice(0,3).toUpperCase())+'">','').replace('</svg>','')+'</g>'+
 // Shorts with dimensional side panels.
 '<path d="M132 300Q190 317 253 296L270 360Q249 380 211 379L194 347 180 379Q144 381 123 361Z" fill="url(#shortShade)" stroke="#101820" stroke-opacity=".25" stroke-width="2"/>'+
 '<path d="M132 302Q153 313 187 315L181 375Q149 381 123 361Z" fill="#fff" opacity=".06"/>'+
 '<path d="M197 316Q227 310 253 298L270 360Q250 380 211 379L194 347Z" fill="#000" opacity=".12"/>'+
 '<path d="M190 319 194 350" stroke="'+t+'" stroke-opacity=".8" stroke-width="3"/>'+
 '<path d="M133 306Q185 324 251 303" stroke="'+t+'" stroke-width="3" fill="none"/>'+
 // Fold shadows and soft highlights.
 '<path d="M153 315q13 7 20 2m52-1q-10 8-17 5" stroke="#fff" stroke-opacity=".22" stroke-width="2" fill="none"/>'+
 '</g></svg>';
}
function renderUniform(){
 var node=$('#uniform-avatar');if(node)node.innerHTML=uniformSvg();
 var n=$('#kit-name-preview');if(n)n.textContent=state.name;
}
function renderAll(){renderPalettes();renderCrest();renderUniform();document.querySelectorAll('[data-pattern]').forEach(function(b){b.classList.toggle('selected',b.dataset.pattern===state.pattern);});document.querySelectorAll('[data-collar]').forEach(function(b){b.classList.toggle('selected',b.dataset.collar===state.collar);});if($('#identity-preview'))$('#identity-preview').textContent=state.name;if($('#identity-short'))$('#identity-short').textContent=state.shortName;}
function setStep(n){
 document.querySelectorAll('.step-panel').forEach(function(p,i){p.classList.toggle('active',i===n);});
 document.querySelectorAll('.step').forEach(function(b,i){b.classList.toggle('active',i===n);b.classList.toggle('done',i<n);});
 window.scrollTo({top:0,behavior:'smooth'});
}
function validIdentity(){
 var name=$('#club-name').value.trim(),short=$('#club-short').value.trim();
 if(name.length<3){toast('Informe um nome com pelo menos 3 letras.');$('#club-name').focus();return false;}
 if(short.length<2){toast('A sigla precisa ter pelo menos 2 letras.');$('#club-short').focus();return false;}
 return true;
}
function readControls(){
 state.name=$('#club-name').value.trim().toUpperCase()||'MEU CLUBE';
 state.shortName=$('#club-short').value.trim().toUpperCase().slice(0,3)||'FC';
}
function saveClub(){
 readControls();if(!validIdentity()){setStep(0);return;}
 var club={name:state.name,shortName:state.shortName,primary:state.primary,secondary:state.secondary,detail:state.detail,crestStyle:state.crestStyle,crestSymbol:state.crestSymbol,pattern:state.pattern,collar:state.collar,trim:state.trim,shorts:state.shorts,socks:state.socks,coachName:'Técnico',createdAt:new Date().toISOString(),version:2};
 try{
  localStorage.setItem(CLUB_KEY,JSON.stringify(club));
  var app={};try{app=JSON.parse(localStorage.getItem(STORE_KEY)||'{}');}catch(e){}
  app.session=app.session||{};app.session.logged=true;app.session.nome='Técnico';app.session.timeNome=club.name;app.club=club;
  localStorage.setItem(STORE_KEY,JSON.stringify(app));
  toast('Clube criado! Abrindo o Resenha BMP...');
  setTimeout(function(){location.replace('./index.html#/escalacao');},450);
 }catch(e){toast('Não foi possível salvar neste navegador.');}
}
function loadSaved(){
 var saved=null;try{saved=JSON.parse(localStorage.getItem(CLUB_KEY)||'null');}catch(e){}
 if(!saved)return;
 Object.keys(state).forEach(function(k){if(saved[k]!=null)state[k]=saved[k];});
 $('#club-name').value=state.name;$('#club-short').value=state.shortName;
}
function init(){
 loadSaved();
 document.querySelectorAll('[data-palette]').forEach(function(p){p.addEventListener('click',function(e){var b=e.target.closest('[data-role]');if(!b)return;var role=b.dataset.role;state[role]=b.dataset.color;renderAll();});});
 document.querySelectorAll('[data-crest]').forEach(function(b){b.addEventListener('click',function(){state.crestStyle=b.dataset.crest;renderAll();});});
 document.querySelectorAll('[data-symbol]').forEach(function(b){b.addEventListener('click',function(){state.crestSymbol=b.dataset.symbol;renderAll();});});
 document.querySelectorAll('[data-pattern]').forEach(function(b){b.addEventListener('click',function(){state.pattern=b.dataset.pattern;renderAll();});});
 document.querySelectorAll('[data-collar]').forEach(function(b){b.addEventListener('click',function(){state.collar=b.dataset.collar;renderAll();});});
 $('#club-name').addEventListener('input',function(){readControls();renderAll();});
 $('#club-short').addEventListener('input',function(){readControls();renderAll();});
 document.querySelectorAll('[data-next]').forEach(function(b){b.addEventListener('click',function(){if(validIdentity())setStep(Number(b.dataset.next));});});
 document.querySelectorAll('[data-prev]').forEach(function(b){b.addEventListener('click',function(){setStep(Number(b.dataset.prev));});});
 document.querySelectorAll('.step[data-step]').forEach(function(b){b.addEventListener('click',function(){var n=Number(b.dataset.step);if(n<=document.querySelectorAll('.step.done').length+1&&validIdentity())setStep(n);});});
 $('#finish-club').addEventListener('click',saveClub);
 renderAll();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();