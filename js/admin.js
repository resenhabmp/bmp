(function(){
  'use strict';
  var API='https://bmp-api.resenhabmp.workers.dev';
  var token=localStorage.getItem('bmp_auth_token')||'';
  var usersEl=document.getElementById('users');
  var messageEl=document.getElementById('message');
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  async function request(path,method,data){
    var options={method:method||'GET',headers:{'content-type':'text/plain;charset=UTF-8','authorization':'Bearer '+token}};
    if(data)options.body=JSON.stringify(data);
    var response=await fetch(API+path,options);
    var raw=await response.text(),value={};
    try{value=raw?JSON.parse(raw):{};}catch(e){throw new Error('Resposta inválida da API (HTTP '+response.status+').');}
    if(!response.ok)throw new Error(value.error||'Falha na API (HTTP '+response.status+').');
    return value;
  }
  function showMessage(text){messageEl.textContent=text;messageEl.hidden=false;}
  function statusLabel(status){return ({PENDENTE:'AGUARDANDO APROVAÇÃO',APROVADO:'APROVADO',REJEITADO:'REJEITADO',BLOQUEADO:'BLOQUEADO'})[status]||status;}
  function actions(u){
    if(u.status==='PENDENTE')return '<button class="admin-btn approve" data-action="approve" data-id="'+esc(u.id)+'">APROVAR</button><button class="admin-btn reject" data-action="reject" data-id="'+esc(u.id)+'">REJEITAR</button>';
    if(u.status==='APROVADO')return '<button class="admin-btn block" data-action="block" data-id="'+esc(u.id)+'">BLOQUEAR</button>';
    if(u.status==='BLOQUEADO')return '<button class="admin-btn approve" data-action="unblock" data-id="'+esc(u.id)+'">REATIVAR</button>';
    return '';
  }
  function render(list){
    var pending=list.filter(function(x){return x.status==='PENDENTE';}).length;
    var approved=list.filter(function(x){return x.status==='APROVADO';}).length;
    var blocked=list.filter(function(x){return x.status==='BLOQUEADO';}).length;
    document.getElementById('count-pending').textContent=pending;
    document.getElementById('count-approved').textContent=approved;
    document.getElementById('count-blocked').textContent=blocked;
    if(!list.length){usersEl.innerHTML='<div class="admin-empty">Nenhum cadastro encontrado.</div>';return;}
    usersEl.innerHTML=list.map(function(u){
      var colors=Array.isArray(u.colors)?u.colors.join(' / '):'';
      var date=u.created_at?new Date(String(u.created_at).replace(' ','T')+'Z').toLocaleString('pt-BR'):'';
      return '<article class="admin-user"><div><strong>'+esc(u.first_name)+' '+esc(u.last_name)+' · '+esc(u.team_name||'Sem time')+'</strong><div class="admin-meta">@'+esc(u.username)+'<br>'+esc(u.email)+' · '+esc(u.phone||'Telefone não informado')+'<br>CORES: '+esc(colors)+' · '+esc(date)+'</div><span class="admin-status">'+esc(statusLabel(u.status))+'</span></div><div class="admin-actions">'+actions(u)+'</div></article>';
    }).join('');
  }
  async function load(){
    usersEl.innerHTML='<div class="admin-empty">Carregando...</div>';
    try{var result=await request('/admin/users');render(result.users||[]);messageEl.hidden=true;}
    catch(e){usersEl.innerHTML='<div class="admin-empty">Acesso administrativo não autorizado.</div>';showMessage(e.message);if(/negado|inválida|expirada/i.test(e.message)){localStorage.removeItem('bmp_auth_token');}}
  }
  usersEl.addEventListener('click',async function(event){
    var button=event.target.closest('[data-action]');
    if(!button)return;
    var action=button.dataset.action,id=button.dataset.id;
    button.disabled=true;button.textContent='AGUARDE...';
    try{await request('/admin/users/'+encodeURIComponent(id)+'/'+action,'POST',{});await load();}
    catch(e){showMessage(e.message);button.disabled=false;button.textContent='TENTAR NOVAMENTE';}
  });
  document.getElementById('refresh').addEventListener('click',load);
  var passwordForm=document.getElementById('password-form');
  var passwordMessage=document.getElementById('password-message');
  passwordForm.addEventListener('submit',async function(event){
    event.preventDefault();
    var values=new FormData(passwordForm);
    var currentPassword=String(values.get('current_password')||'');
    var newPassword=String(values.get('new_password')||'');
    var confirmPassword=String(values.get('confirm_password')||'');
    var button=document.getElementById('change-password-button');
    passwordMessage.textContent='';
    passwordMessage.className='';
    if(newPassword.length<6){passwordMessage.textContent='A nova senha deve ter pelo menos 6 caracteres.';passwordMessage.style.color='#a33';return;}
    if(newPassword!==confirmPassword){passwordMessage.textContent='A confirmação não confere.';passwordMessage.style.color='#a33';return;}
    button.disabled=true;button.textContent='SALVANDO...';
    try{
      var result=await request('/auth/change-password','POST',{current_password:currentPassword,new_password:newPassword});
      passwordForm.reset();
      passwordMessage.textContent=result.message||'Senha alterada com sucesso.';
      passwordMessage.style.color='#287448';
    }catch(error){
      passwordMessage.textContent=error.message;
      passwordMessage.style.color='#a33';
    }finally{
      button.disabled=false;button.textContent='SALVAR NOVA SENHA';
    }
  });
  document.getElementById('logout').addEventListener('click',async function(){
    try{if(token)await request('/auth/logout','POST',{});}catch(e){}
    localStorage.removeItem('bmp_auth_token');location.replace('./index.html');
  });
  if(!token){location.replace('./index.html');return;}
  load();
})();