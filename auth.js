(()=>{
if(top!==self){document.documentElement.innerHTML='';return}
const $=i=>document.getElementById(i),recover={on:/type=recovery/.test(location.hash)},sb=supabase.createClient(AH_CONFIG.url,AH_CONFIG.key);
const steps=['login','enrol','code','newpw'];
const show=(s,msg='')=>{$('sm').textContent=msg;steps.forEach(x=>$('s-'+x).hidden=x!==s);if(s)$('s-'+s).querySelector('input')?.focus()};
let factor=null;const T='records';
const cb={},all=async k=>{const o=[];for(let i=0;;i+=1000){const{data,error}=await sb.from(T).select('id,data').eq('collection',k).order('id').range(i,i+999);if(error)throw error;o.push(...data);if(data.length<1000)return o}};
const push=async k=>{const r=await all(k);cb[k]?.({docs:r.map(d=>({id:d.id,data:()=>d.data}))})};
const db={collection:k=>({onSnapshot(f,bad){cb[k]=f;push(k).catch(bad)}}),doc:p=>{const i=p.indexOf('/'),k=p.slice(0,i),id=p.slice(i+1),done=async({data,error})=>{if(error)throw error;if(!data?.length)throw Error('not saved');await push(k)};return{
 set:async d=>done(await sb.from(T).upsert({collection:k,id,data:d}).select('id')),delete:async()=>done(await sb.from(T).delete().eq('collection',k).eq('id',id).select('id'))}}};
async function next(){
 const{data:{session}}=await sb.auth.getSession();if(!session)return show('login');
 const{data:l,error:e}=await sb.auth.mfa.getAuthenticatorAssuranceLevel();if(e)return out('Please log in again.');
 if(l.currentLevel!=='aal2'){
  const{data:f,error}=await sb.auth.mfa.listFactors();if(error)return out('Please log in again.');
  if(f.totp.length){factor=f.totp[0].id;return show('code')}
  for(const x of f.all)if(x.status==='unverified')await sb.auth.mfa.unenroll({factorId:x.id});
  const{data:n,error:g}=await sb.auth.mfa.enroll({factorType:'totp',issuer:'Abbey Homes',friendlyName:'Phone'});if(g)return out("Couldn't set up the authenticator. Try again.");
  factor=n.id;const q=n.totp.qr_code;$('qr').src=q.startsWith('data:')?q:'data:image/svg+xml;utf8,'+encodeURIComponent(q);$('secret').textContent=n.totp.secret;return show('enrol')}
 if(recover.on)return show('newpw');
 const{data:role,error:r}=await sb.rpc('my_role');if(r)return show('',"Couldn't reach the database. Reload to try again.");
 if(!role)return out('Please log in again. If this keeps happening, your account has no access.');
 show('');AH.role=role;AH.db=db;document.body.classList.toggle('viewer',role!=='editor');document.body.classList.add('in');history.replaceState(null,'',location.pathname);AH.start();
 setInterval(()=>{if(!document.hidden&&!$('dlg').open)Object.keys(cb).forEach(k=>push(k).catch(()=>{}))},60000)}
async function out(m){await sb.auth.signOut({scope:'local'});show('login',m)}
const form=(id,fn)=>$('s-'+id).addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;$('sm').textContent='';try{await fn()}catch{$('sm').textContent='Something went wrong. Check your connection and try again.'}b.disabled=false});
form('login',async()=>{const{error}=await sb.auth.signInWithPassword({email:$('l-email').value.trim(),password:$('l-pw').value});$('l-pw').value='';if(error){$('sm').textContent=error.status===429?'Too many tries. Wait a few minutes.':'Wrong email or password.';return}await next()});
const verify=i=>async()=>{const{error}=await sb.auth.mfa.challengeAndVerify({factorId:factor,code:$(i).value.replace(/\s/g,'')});$(i).value='';if(error){$('sm').textContent="That code didn't work. Use the newest one in your app.";return}$('qr').removeAttribute('src');$('secret').textContent='';await next()};
form('enrol',verify('e-code'));form('code',verify('c-code'));
form('newpw',async()=>{const p=$('n-pw').value;if(p.length<12){$('sm').textContent='Use at least 12 characters.';return}const{error}=await sb.auth.updateUser({password:p});$('n-pw').value='';if(error){$('sm').textContent=error.message;return}recover.on=false;await next()});
$('forgot').onclick=async()=>{const m=$('l-email').value.trim();if(!m){$('sm').textContent='Type your email first, then tap this again.';return}await sb.auth.resetPasswordForEmail(m,{redirectTo:location.origin+location.pathname});$('sm').textContent="If that email has an account, a reset link is on its way."};
document.querySelectorAll('.back').forEach(b=>b.onclick=()=>out(''));
$('logout').onclick=async()=>{await sb.auth.signOut({scope:'local'});location.reload()};
window.AH={};addEventListener('load',()=>next().catch(()=>show('',"Couldn't connect. Reload to try again.")));
})();
