const SUPABASE_URL='https://ffvdemiorvpdhiujgpja.supabase.co';
const SUPABASE_KEY='sb_publishable_hS4Brphov4CYfU2zGy2T1g_TAqQWd03';
const supabase=window.__ofertasSupabase||(window.supabase?.createClient ? (window.__ofertasSupabase=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:window.localStorage}})) : null);
const grid=document.getElementById('offer-grid'),search=document.getElementById('search'),count=document.getElementById('offer-count'),modal=document.getElementById('admin-modal');
let activeCategory='Todas',offers=[],categories=[],session=null,isAdmin=false;
const $=id=>document.getElementById(id);
function safeUrl(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}}
function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){
 const term=search.value.trim().toLocaleLowerCase('pt-BR');
 const shown=offers.filter(o=>(activeCategory==='Todas'||o.category_name===activeCategory)&&[o.title,o.description,o.category_name].join(' ').toLocaleLowerCase('pt-BR').includes(term));
 count.textContent=shown.length+' '+(shown.length===1?'oferta':'ofertas');
 if(!shown.length){grid.innerHTML='<div class="empty-state"><div>✦</div><h3>'+ (offers.length?'Nenhum resultado por aqui':'Os próximos achados vêm aí!')+'</h3><p>'+(offers.length?'Tente outra busca ou categoria.':'Esta vitrine ainda está vazia. Em breve, novidades por aqui.')+'</p></div>';return}
 grid.innerHTML=shown.map(o=>{const image=safeUrl(o.image_url),product=safeUrl(o.product_url),video=safeUrl(o.tiktok_video_url);return '<article class="offer-card"><div class="offer-image">'+(image?'<img src="'+escapeHtml(image)+'" alt="" loading="lazy">':'<span>🛍️</span>')+'</div><div class="offer-content"><span class="category-label">'+escapeHtml(o.category_name||'Achados')+'</span><h3>'+escapeHtml(o.title)+'</h3><p>'+escapeHtml(o.description||'Confira os detalhes desta oferta.')+'</p>'+(o.price?'<div class="offer-price">'+escapeHtml(o.price)+'</div>':'')+'<div class="offer-actions">'+(video?'<a href="'+escapeHtml(video)+'" target="_blank" rel="noopener noreferrer">Ver vídeo ↗</a>':'')+'<a href="'+escapeHtml(product)+'" target="_blank" rel="noopener noreferrer">Ver produto ↗</a></div></div></article>'}).join('');
}
async function loadPublic(){if(!supabase){grid.innerHTML='<div class="empty-state"><div>!</div><h3>Conexão temporariamente indisponível</h3><p>Recarregue a página e tente novamente.</p></div>';return}const [{data:cats,error:ce},{data:rows,error:oe}]=await Promise.all([supabase.from('categories').select('id,name,slug').order('name'),supabase.from('offers').select('*,categories(name)').eq('status','published').order('published_at',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false})]);if(ce||oe){console.error(ce||oe);return}categories=cats||[];offers=(rows||[]).map(o=>({...o,category_name:o.categories?.name||'Outros'}));render()}
function showMessage(msg){const el=$('auth-message');el.hidden=false;el.textContent=msg}
async function refreshAuth(){if(!supabase){$('auth-area').hidden=false;$('admin-area').hidden=true;showMessage('Não foi possível carregar o serviço de login. Atualize a página e tente novamente.');return}const {data:{session:s}}=await supabase.auth.getSession();session=s;$('auth-area').hidden=!!s;$('admin-area').hidden=!s;if(!s){isAdmin=false;return}const {data:userRow,error}=await supabase.from('admin_users').select('user_id').eq('user_id',s.user.id).maybeSingle();isAdmin=!!userRow;if(!isAdmin){$('admin-status').textContent='Conta criada. Falta autorizar seu usuário como administrador. Seu ID: '+s.user.id;$('offer-form').hidden=true;$('admin-sql-help').hidden=false;$('admin-sql-help').textContent='Copie seu ID e envie nesta conversa. Vou liberar somente esta conta como administradora.';}else{$('admin-status').textContent='Administrador conectado: '+s.user.email;$('offer-form').hidden=false;$('admin-sql-help').hidden=true;await loadAdminOffers()}await loadCategories()}
async function loadCategories(){const {data}=await supabase.from('categories').select('id,name').order('name');const select=$('category-select');select.innerHTML='<option value="">Selecione</option>'+(data||[]).map(c=>'<option value="'+c.id+'">'+escapeHtml(c.name)+'</option>').join('')}
async function loadAdminOffers(){const {data,error}=await supabase.from('offers').select('id,title,status').order('created_at',{ascending:false});if(error){$('admin-list').textContent=error.message;return}$('admin-list').innerHTML=(data||[]).map(o=>'<p>'+escapeHtml(o.title)+' · '+escapeHtml(o.status)+' <button type="button" data-delete="'+o.id+'">Excluir</button></p>').join('')||'<p>Nenhuma oferta cadastrada.</p>'}
window.ofertasRefreshAuth=refreshAuth;
function openModal(){modal.classList.add('open');modal.setAttribute('aria-hidden','false');refreshAuth()}
function closeModal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}
$('open-admin').addEventListener('click',openModal);$('close-admin').addEventListener('click',closeModal);$('close-admin-bg').addEventListener('click',closeModal);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
search.addEventListener('input',render);
$('filters').addEventListener('click',e=>{const b=e.target.closest('button[data-category]');if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));render()});
async function handleAuthSubmit(e,forcedMode){
 if(e?.preventDefault)e.preventDefault();
 const form=$('auth-form');
 const submitter=e?.submitter;
 const mode=forcedMode||submitter?.dataset?.mode||submitter?.value||'login';
 const email=String(new FormData(form).get('email')||'').trim();
 const password=String(new FormData(form).get('password')||'');
 const loginButton=form.querySelector('[data-mode="login"]');
 const signupButton=form.querySelector('[data-mode="signup"]');
 const button=mode==='signup'?signupButton:loginButton;
 if(!supabase){showMessage('O serviço de autenticação não carregou. Atualize a página e tente novamente.');return}
 if(!email){showMessage('Digite seu e-mail.');return}
 if(mode==='signup'&&password.length<8){showMessage('A senha precisa ter pelo menos 8 caracteres.');return}
 if(!password){showMessage('Digite sua senha.');return}
 if(button){button.disabled=true;button.textContent=mode==='signup'?'Criando...':'Entrando...'}
 try{
  if(mode==='signup'){
   const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:'https://bcord63-cloud.github.io/ofertas-do-dia/'}});
   if(error)throw error;
   if(data.session){showMessage('Conta criada! Verificando acesso...');await refreshAuth()}
   else{showMessage('Cadastro enviado. Se a confirmação de e-mail estiver ativada, abra o e-mail recebido e confirme. Depois volte e entre. Se não chegar, confira spam.')}
  }else{
   const {error}=await supabase.auth.signInWithPassword({email,password});
   if(error)throw error;
   await refreshAuth();
  }
 }catch(err){console.error('Falha na autenticação:',err);showMessage((mode==='signup'?'Erro ao criar conta: ':'Erro ao entrar: ')+(err?.message||'falha inesperada'))}
 finally{if(button){button.disabled=false;button.textContent=mode==='signup'?'Criar conta':'Entrar'}}
}
$('auth-form').addEventListener('submit',e=>handleAuthSubmit(e));
window.ofertasAuthAction=(mode)=>handleAuthSubmit(null,mode);
$('logout-btn').addEventListener('click',async()=>{await supabase.auth.signOut();await refreshAuth()});
$('offer-form').addEventListener('submit',async e=>{e.preventDefault();if(!isAdmin){alert('Esta conta ainda não tem permissão administrativa.');return}const f=new FormData(e.currentTarget),product=safeUrl(f.get('product'));if(!product){alert('Informe um link de produto válido.');return}const image=f.get('image')?safeUrl(f.get('image')):null,video=f.get('video')?safeUrl(f.get('video')):null;if(f.get('image')&&!image||f.get('video')&&!video){alert('Confira os links de imagem e TikTok.');return}const status=f.get('status');const payload={title:String(f.get('title')).trim(),description:String(f.get('description')).trim(),category_id:f.get('category')||null,price:String(f.get('price')).trim()||null,image_url:image,tiktok_video_url:video,product_url:product,status,published_at:status==='published'?new Date().toISOString():null};const {error}=await supabase.from('offers').insert(payload);if(error){alert('Não foi possível salvar: '+error.message);return}e.currentTarget.reset();await loadPublic();await loadAdminOffers();alert('Oferta salva na nuvem!')});
$('admin-list').addEventListener('click',async e=>{const b=e.target.closest('[data-delete]');if(!b||!isAdmin)return;if(!confirm('Excluir esta oferta?'))return;const {error}=await supabase.from('offers').delete().eq('id',b.dataset.delete);if(error){alert(error.message);return}await loadPublic();await loadAdminOffers()});
$('year').textContent=new Date().getFullYear();
if(supabase)supabase.auth.onAuthStateChange(()=>{setTimeout(refreshAuth,0)});
loadPublic();