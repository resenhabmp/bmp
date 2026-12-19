/* RESENHA BMP — autenticação via BMP API */
(function () {
  'use strict';
  var API = 'https://bmp-api.resenhabmp.workers.dev';
  function request(path, data, token) {
    return fetch(API + path, {
      method: data ? 'POST' : 'GET',
      headers: Object.assign({'content-type':'application/json'}, token ? {Authorization:'Bearer '+token} : {}),
      body: data ? JSON.stringify(data) : undefined
    }).then(function(r){return r.json().then(function(v){if(!r.ok)throw new Error(v.error||'Falha na solicitação.');return v;});});
  }
  RB.views.login = function (el) {
    var ui=RB.ui, mode='login';
    var feats=[{illo:'pulse',title:'Parciais ao vivo'},{illo:'trophy',title:'Ligas com amigos'},{illo:'chat',title:'Resenha aberta'}].map(function(f){
      return '<div class="login-feat"><span class="feat-ico">'+ui.illo(f.illo)+'</span><strong>'+f.title+'</strong></div>';
    }).join('');
    function shell(){
      el.innerHTML='<div class="login-top"><div class="login-brand"><span class="brand-mark">'+ui.mark(34)+'</span>RESENHA BMP</div><span class="login-badge">'+ui.icon('spark')+'Beta</span></div>'+
      '<div class="login-hero"><div class="login-mark">'+ui.mark(76)+'</div><h1 class="login-title">O fantasy da <em>resenha</em>.</h1><p class="login-lead">Escale, pontue e zoque a liga toda.</p><div class="login-feats">'+feats+'</div></div>'+
      '<div class="login-actions" id="auth-panel"></div>';
      renderForm();
    }
    function message(text,error){
      var node=el.querySelector('#auth-message');
      if(node){node.textContent=text;node.style.color=error?'#c43b2f':'#26804a';}
    }
    function renderForm(){
      var p=el.querySelector('#auth-panel');
      if(mode==='login'){
        p.innerHTML='<form id="auth-form" style="display:grid;gap:10px"><strong style="font-size:16px">ENTRAR</strong><input name="login" autocomplete="username" placeholder="E-mail ou usuário" required style="padding:14px;border:1px solid #ddd;border-radius:12px"><input name="password" type="password" autocomplete="current-password" placeholder="Senha" required style="padding:14px;border:1px solid #ddd;border-radius:12px"><button class="btn primary block" type="submit">Entrar no Resenha BMP</button><p id="auth-message" role="status" style="font-size:12px;min-height:18px"></p><button type="button" id="show-register" class="btn block">CRIAR CADASTRO</button></form>';
        p.querySelector('#show-register').onclick=function(){mode='register';renderForm();};
        p.querySelector('#auth-form').onsubmit=async function(e){
          e.preventDefault();var f=new FormData(e.currentTarget),btn=e.currentTarget.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='ENTRANDO...';
          try{var result=await request('/auth/login',{login:f.get('login'),password:f.get('password')});localStorage.setItem('bmp_auth_token',result.token);RB.store.login(result.user.first_name);RB.store.updateProfile(result.user.first_name,result.user.team.name);RB.go('escalacao');}
          catch(err){message(err.message,true);btn.disabled=false;btn.textContent='Entrar no Resenha BMP';}
        };
      }else{
        p.innerHTML='<form id="auth-form" style="display:grid;gap:8px"><strong style="font-size:16px">CRIAR CONTA</strong><input name="first_name" placeholder="Nome (uma palavra)" required maxlength="30"><input name="last_name" placeholder="Sobrenome (uma palavra)" required maxlength="40"><input name="username" placeholder="Usuário" required minlength="3" maxlength="24"><input name="email" type="email" placeholder="E-mail" required><input name="phone" inputmode="tel" placeholder="Telefone com DDD" required><input name="team_name" placeholder="Nome do time" required maxlength="40"><div style="font-size:12px;font-weight:700">ESCOLHA 2 OU 3 CORES DO TIME</div><div id="team-colors" style="display:flex;gap:9px;flex-wrap:wrap">'+[['Preto','#171717'],['Branco','#fff'],['Laranja','#f07832'],['Vermelho','#e53935'],['Azul','#1976d2'],['Verde','#26804a'],['Amarelo','#f4c542'],['Roxo','#7b4bb7']].map(function(c){return '<label style="display:flex;align-items:center;gap:4px;font-size:11px"><input type="checkbox" name="colors" value="'+c[0]+'"><i style="width:18px;height:18px;border-radius:50%;border:1px solid #aaa;background:'+c[1]+'"></i>'+c[0]+'</label>';}).join('')+'</div><input name="password" type="password" minlength="10" placeholder="Senha (mínimo 10 caracteres)" required><button class="btn primary block" type="submit">ENVIAR CADASTRO</button><p id="auth-message" role="status" style="font-size:12px;min-height:18px"></p><button type="button" id="show-login" class="btn block">VOLTAR AO LOGIN</button></form>';
        p.querySelector('#show-login').onclick=function(){mode='login';renderForm();};
        p.querySelector('#auth-form').onsubmit=async function(e){
          e.preventDefault();var form=e.currentTarget, f=new FormData(form),colors=f.getAll('colors');
          if(colors.length<2||colors.length>3){message('Selecione exatamente 2 ou 3 cores.',true);return;}
          var btn=form.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='ENVIANDO...';
          try{var result=await request('/auth/register',{first_name:f.get('first_name'),last_name:f.get('last_name'),username:f.get('username'),email:f.get('email'),phone:f.get('phone'),team_name:f.get('team_name'),colors:colors,password:f.get('password')});message(result.message,false);form.reset();btn.textContent='CADASTRO ENVIADO';}
          catch(err){message(err.message,true);btn.disabled=false;btn.textContent='ENVIAR CADASTRO';}
        };
      }
    }
    shell();
  };
})();