const ORIGIN = "https://resenhabmp.github.io";
const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };
// Cloudflare Workers WebCrypto rejeita PBKDF2 acima de 100.000 iterações.
const PBKDF2_ITERATIONS = 100000;
const SESSION_DAYS = 14;

function response(data, status=200, origin=ORIGIN) {
  return new Response(JSON.stringify(data), { status, headers: {
    ...JSON_HEADERS, "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
    "access-control-allow-headers": "content-type,authorization",
    "access-control-max-age": "86400", "vary": "Origin"
  }});
}
function fail(message,status=400){return response({error:message},status);}
function allowedOrigin(request) {
  const origin=request.headers.get("Origin") || "";
  return origin===ORIGIN || /^http:\/\/localhost(:\d+)?$/.test(origin) ? origin : "";
}
function b64(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes)));}
function fromB64(value){return Uint8Array.from(atob(value),c=>c.charCodeAt(0));}
async function digest(value){
  const data=new TextEncoder().encode(value);
  return b64(await crypto.subtle.digest("SHA-256",data));
}
async function passwordHash(password,salt){
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:fromB64(salt),iterations:PBKDF2_ITERATIONS,hash:"SHA-256"},key,256);
  return b64(bits);
}
async function makePassword(password){
  const salt=b64(crypto.getRandomValues(new Uint8Array(16)));
  return {salt,hash:await passwordHash(password,salt)};
}
function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}
function validPhone(v){return /^\d{2}\s?9?\d{8}$/.test(v.replace(/\D/g,""));}
async function body(request){try{return await request.json();}catch{return null;}}
async function currentUser(request,env){
  const header=request.headers.get("Authorization")||"";
  const token=header.startsWith("Bearer ")?header.slice(7):"";
  if(!token || token.length<40)return null;
  const tokenHash=await digest(token);
  return await env.DB.prepare(`
    SELECT u.id,u.username,u.first_name,u.last_name,u.email,u.phone,u.status,u.role,
           t.name AS team_name,t.colors_json,t.visual_profile
    FROM sessions s JOIN users u ON u.id=s.user_id
    LEFT JOIN teams t ON t.user_id=u.id
    WHERE s.token_hash=? AND s.expires_at>datetime('now') AND u.status='APROVADO'
  `).bind(tokenHash).first();
}
function publicUser(u){
  return {id:u.id,username:u.username,first_name:u.first_name,last_name:u.last_name,email:u.email,
    phone:u.phone,status:u.status,role:u.role,team:{name:u.team_name,colors:JSON.parse(u.colors_json||"[]"),visual_profile:u.visual_profile}};
}
async function createSession(userId,env){
  const token=b64(crypto.getRandomValues(new Uint8Array(48))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  const tokenHash=await digest(token);
  await env.DB.prepare("INSERT INTO sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,datetime('now',?))")
    .bind(crypto.randomUUID(),userId,tokenHash,"+"+SESSION_DAYS+" days").run();
  return token;
}
export default {
 async fetch(request,env){
  let stage="request";
  try {
  const origin=allowedOrigin(request);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:{
    "access-control-allow-origin":origin||ORIGIN,"access-control-allow-methods":"GET,POST,DELETE,OPTIONS",
    "access-control-allow-headers":"content-type,authorization","access-control-max-age":"86400","vary":"Origin"
  }});
  if(!origin && request.headers.has("Origin")) return fail("Origem não autorizada.",403);
  const url=new URL(request.url), path=url.pathname;
  if(request.method==="GET"&&path==="/")return response({name:"BMP API",status:"online",environment:"test"},200,origin||ORIGIN);
  if(request.method==="GET"&&path==="/health"){
    const db=!!env.DB;
    let tables=false;
    if(db){try{const r=await env.DB.prepare("SELECT COUNT(*) AS total FROM sqlite_master WHERE type='table' AND name IN ('users','teams','sessions')").first();tables=r.total===3;}catch{}}
    return response({status:db&&tables?"ok":"degraded",database_binding:db,schema_ready:tables},db&&tables?200:503,origin||ORIGIN);
  }
  if(!env.DB)return fail("Banco de dados indisponível.",503);
  if(request.method==="POST"&&path==="/auth/register"){
    stage="register:parse";
    const data=await body(request);
    if(!data)return fail("Dados inválidos.");
    const first=String(data.first_name||"").trim(), last=String(data.last_name||"").trim();
    const username=String(data.username||"").trim().toLowerCase();
    const email=String(data.email||"").trim().toLowerCase();
    if(email==="resenhabmp@gmail.com")return fail("Este e-mail é reservado à administração.",403);
    const phone=String(data.phone||"").replace(/\D/g,"");
    const team=String(data.team_name||"").trim();
    const colors=Array.isArray(data.colors)?[...new Set(data.colors.map(String))]:[];
    const password=String(data.password||"");
    if(!/^[\p{L}]{2,30}$/u.test(first)||!/^[\p{L}]{2,40}$/u.test(last))return fail("Nome e sobrenome devem ter uma palavra cada.");
    if(!/^[a-z0-9_]{3,24}$/.test(username))return fail("Usuário: use 3 a 24 caracteres, letras, números ou _.");
    if(!validEmail(email))return fail("Informe um e-mail válido.");
    if(!/^\d{10,11}$/.test(phone))return fail("Informe o telefone com DDD.");
    if(team.length<2||team.length>40)return fail("Nome do time deve ter de 2 a 40 caracteres.");
    if(colors.length<2||colors.length>3)return fail("Escolha exatamente 2 ou 3 cores.");
    if(password.length<6||password.length>128)return fail("A senha deve ter no mínimo 6 caracteres.");
    stage="register:lookup";
    const exists=await env.DB.prepare("SELECT id FROM users WHERE username=? OR email=?").bind(username,email).first();
    if(exists)return fail("Usuário ou e-mail já cadastrado.",409);
    stage="register:password-hash";
    const id=crypto.randomUUID(), teamId=crypto.randomUUID(), pw=await makePassword(password);
    try{
      stage="register:database-write";
      await env.DB.batch([
        env.DB.prepare("INSERT INTO users(id,username,first_name,last_name,email,phone,password_hash,password_salt,status) VALUES(?,?,?,?,?,?,?,?, 'PENDENTE')")
          .bind(id,username,first,last,email,phone,pw.hash,pw.salt),
        env.DB.prepare("INSERT INTO teams(id,user_id,name,colors_json) VALUES(?,?,?,?)")
          .bind(teamId,id,team,JSON.stringify(colors))
      ]);
    }catch(e){return fail("Não foi possível concluir o cadastro. Verifique os dados.",409);}
    return response({status:"PENDENTE",message:"Cadastro recebido. Aguarde a aprovação da administração."},201,origin||ORIGIN);
  }
  if(request.method==="POST"&&path==="/auth/login"){
    const data=await body(request);if(!data)return fail("Dados inválidos.");
    const login=String(data.login||"").trim().toLowerCase(), password=String(data.password||"");
    const u=await env.DB.prepare("SELECT id,username,email,password_hash,password_salt,status FROM users WHERE username=? OR email=?").bind(login,login).first();
    if(!u)return fail("Usuário/e-mail ou senha inválidos.",401);
    if(u.status==="PENDENTE")return fail("Cadastro aguardando aprovação.",403);
    if(u.status!=="APROVADO")return fail("Acesso indisponível. Entre em contato com a administração.",403);
    const hash=await passwordHash(password,u.password_salt);
    if(hash!==u.password_hash)return fail("Usuário/e-mail ou senha inválidos.",401);
    const token=await createSession(u.id,env);
    const full=await env.DB.prepare("SELECT u.*,t.name AS team_name,t.colors_json,t.visual_profile FROM users u LEFT JOIN teams t ON t.user_id=u.id WHERE u.id=?").bind(u.id).first();
    return response({token,user:publicUser(full)},200,origin||ORIGIN);
  }
  if(path==="/auth/me"&&request.method==="GET"){
    const u=await currentUser(request,env);return u?response({user:publicUser(u)},200,origin||ORIGIN):fail("Sessão inválida ou expirada.",401);
  }
  if(path==="/auth/change-password"&&request.method==="POST"){
    stage="change-password:authentication";
    const account=await currentUser(request,env);
    if(!account)return fail("Sessão inválida ou expirada.",401);
    const data=await body(request);
    if(!data)return fail("Dados inválidos.");
    const currentPassword=String(data.current_password||"");
    const newPassword=String(data.new_password||"");
    if(newPassword.length<6||newPassword.length>128)return fail("A nova senha deve ter entre 6 e 128 caracteres.");
    stage="change-password:verify-current";
    const credentials=await env.DB.prepare("SELECT password_hash,password_salt FROM users WHERE id=?").bind(account.id).first();
    if(!credentials || await passwordHash(currentPassword,credentials.password_salt)!==credentials.password_hash)
      return fail("A senha atual está incorreta.",401);
    stage="change-password:save";
    const password=await makePassword(newPassword);
    const token=(request.headers.get("Authorization")||"").replace(/^Bearer /,"");
    const currentTokenHash=await digest(token);
    await env.DB.batch([
      env.DB.prepare("UPDATE users SET password_hash=?,password_salt=?,updated_at=datetime('now') WHERE id=?")
        .bind(password.hash,password.salt,account.id),
      env.DB.prepare("DELETE FROM sessions WHERE user_id=? AND token_hash<>?")
        .bind(account.id,currentTokenHash),
      env.DB.prepare("INSERT INTO audit_log(id,actor_user_id,target_user_id,action) VALUES(?,?,?,?)")
        .bind(crypto.randomUUID(),account.id,account.id,"PASSWORD_CHANGED")
    ]);
    return response({ok:true,message:"Senha alterada com sucesso."},200,origin||ORIGIN);
  }
  if(path==="/auth/logout"&&request.method==="POST"){
    const token=(request.headers.get("Authorization")||"").replace(/^Bearer /,"");
    if(token)await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await digest(token)).run();
    return response({ok:true},200,origin||ORIGIN);
  }
  if(path==="/admin/users"&&request.method==="GET"){
    const admin=await currentUser(request,env);if(!admin||admin.role!=="ADMIN")return fail("Acesso administrativo negado.",403);
    const {results}=await env.DB.prepare("SELECT u.id,u.username,u.first_name,u.last_name,u.email,u.phone,u.status,u.created_at,t.name AS team_name,t.colors_json FROM users u LEFT JOIN teams t ON t.user_id=u.id WHERE u.role='USER' ORDER BY CASE u.status WHEN 'PENDENTE' THEN 0 ELSE 1 END,u.created_at DESC").all();
    return response({users:results.map(u=>({...u,colors:JSON.parse(u.colors_json||"[]")}))},200,origin||ORIGIN);
  }
  const approval=path.match(/^\/admin\/users\/([a-f0-9-]+)\/(approve|reject|block|unblock)$/);
  if(approval&&request.method==="POST"){
    const admin=await currentUser(request,env);if(!admin||admin.role!=="ADMIN")return fail("Acesso administrativo negado.",403);
    const [,userId,action]=approval;
    const status={approve:"APROVADO",reject:"REJEITADO",block:"BLOQUEADO",unblock:"APROVADO"}[action];
    const result=await env.DB.prepare("UPDATE users SET status=?,approved_at=CASE WHEN ?='APROVADO' THEN datetime('now') ELSE approved_at END,approved_by=? ,updated_at=datetime('now') WHERE id=? AND role='USER'")
      .bind(status,status,admin.id,userId).run();
    if(!result.meta.changes)return fail("Usuário não encontrado.",404);
    await env.DB.prepare("INSERT INTO audit_log(id,actor_user_id,target_user_id,action) VALUES(?,?,?,?)")
      .bind(crypto.randomUUID(),admin.id,userId,"USER_"+action.toUpperCase()).run();
    return response({ok:true,status},200,origin||ORIGIN);
  }
  return fail("Endpoint não encontrado.",404);
  } catch (error) {
    console.error("BMP API internal error at "+stage+":", error);
    return response({error:"Falha interna na etapa "+stage+"."},500,allowedOrigin(request)||ORIGIN);
  }
 }
};
