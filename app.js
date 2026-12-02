const STORAGE_KEY='ofertas-do-dia-v1';
const grid=document.getElementById('offer-grid');
const search=document.getElementById('search');
const count=document.getElementById('offer-count');
const modal=document.getElementById('admin-modal');
let activeCategory='Todas';
let offers=loadOffers();
function loadOffers(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]')}catch{return []}}
function saveOffers(){localStorage.setItem(STORAGE_KEY,JSON.stringify(offers))}
function safeUrl(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}}
function render(){
 const term=search.value.trim().toLocaleLowerCase('pt-BR');
 const shown=offers.filter(o=>(activeCategory==='Todas'||o.category===activeCategory)&&[o.title,o.description,o.category].join(' ').toLocaleLowerCase('pt-BR').includes(term));
 count.textContent=shown.length+' '+(shown.length===1?'oferta':'ofertas');
 if(!shown.length){grid.innerHTML='<div class="empty-state"><div>✦</div><h3>'+ (offers.length?'Nenhum resultado por aqui':'Os próximos achados vêm aí!')+'</h3><p>'+(offers.length?'Tente outra busca ou categoria.':'Esta vitrine ainda está vazia. Em breve, novidades por aqui.')+'</p></div>';return}
 grid.innerHTML=shown.map(o=>{
  const image=safeUrl(o.image),product=safeUrl(o.product),video=safeUrl(o.video);
  return '<article class="offer-card"><div class="offer-image">'+(image?'<img src="'+image+'" alt="" loading="lazy">':'<span>🛍️</span>')+'</div><div class="offer-content"><span class="category-label">'+escapeHtml(o.category)+'</span><h3>'+escapeHtml(o.title)+'</h3><p>'+escapeHtml(o.description||'Confira os detalhes desta oferta.')+'</p>'+(o.price?'<div class="offer-price">'+escapeHtml(o.price)+'</div>':'')+'<div class="offer-actions">'+(video?'<a href="'+video+'" target="_blank" rel="noopener noreferrer">Ver vídeo ↗</a>':'')+'<a href="'+product+'" target="_blank" rel="noopener noreferrer">Ver produto ↗</a></div></div></article>';
 }).join('');
}
function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderAdmin(){const list=document.getElementById('admin-list');list.innerHTML=offers.length?'<p>Ofertas cadastradas neste navegador:</p>'+offers.map(o=>'<p>'+escapeHtml(o.title)+' <button type="button" data-delete="'+o.id+'">Excluir</button></p>').join(''):'<p>Nenhuma oferta cadastrada neste navegador.</p>'}
function openModal(){modal.classList.add('open');modal.setAttribute('aria-hidden','false');renderAdmin()}
function closeModal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}
document.getElementById('open-admin').addEventListener('click',openModal);
document.getElementById('close-admin').addEventListener('click',closeModal);
document.getElementById('close-admin-bg').addEventListener('click',closeModal);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
search.addEventListener('input',render);
document.getElementById('filters').addEventListener('click',e=>{const b=e.target.closest('button[data-category]');if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));render()});
document.getElementById('offer-form').addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.currentTarget);const product=safeUrl(f.get('product'));if(!product){alert('Informe um link de produto válido (http ou https).');return}
 const image=f.get('image')?safeUrl(f.get('image')):'';const video=f.get('video')?safeUrl(f.get('video')):'';
 offers.unshift({id:Date.now().toString(),title:f.get('title').trim(),description:f.get('description').trim(),category:f.get('category'),price:f.get('price').trim(),image,video,product});
 saveOffers();e.currentTarget.reset();render();renderAdmin();alert('Oferta adicionada neste navegador!');
});
document.getElementById('admin-list').addEventListener('click',e=>{const b=e.target.closest('[data-delete]');if(!b)return;offers=offers.filter(o=>o.id!==b.dataset.delete);saveOffers();render();renderAdmin()});
document.getElementById('year').textContent=new Date().getFullYear();
render();