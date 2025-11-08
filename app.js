
const PRODUCTS=[
  {id:'p100',name:'샐러드 키트',price:6900,category:'식품/생필품',options:['일반','대용량']},
  {id:'p101',name:'드립 커피팩',price:11900,category:'식품/생필품',options:['오리지널','디카페인']},
  {id:'p200',name:'코튼 티셔츠',price:14900,category:'패션/뷰티',options:['S','M','L']},
  {id:'p201',name:'스니커즈',price:49900,category:'패션/뷰티',options:['230','240','250','260']},
  {id:'p300',name:'우드 사이드테이블',price:39900,category:'리빙/인테리어',options:['내추럴','월넛']},
  {id:'p400',name:'블루투스 이어버드',price:59900,category:'디지털/가전',options:['화이트','블랙']},
];
function KRW(n){return new Intl.NumberFormat('ko-KR').format(n)+'원'}
function getCart(){try{return JSON.parse(localStorage.getItem('cart')||'[]')}catch(e){return[]}}
function saveCart(items){localStorage.setItem('cart',JSON.stringify(items));updateBadge()}
function updateBadge(){const el=document.querySelector('[data-cart-badge]'); if(el) el.textContent=getCart().reduce((s,i)=>s+i.qty,0)}
function getProduct(id){return PRODUCTS.find(p=>p.id===id)}
function addToCart(id,opt,qty=1){const items=getCart(); const idx=items.findIndex(i=>i.id===id&&i.option===opt); if(idx>-1) items[idx].qty+=qty; else items.push({id,option:opt,qty}); saveCart(items); feedback(`${getProduct(id).name} · ${opt} 담김`)}
function feedback(msg){let f=document.getElementById('fb'); if(!f){f=document.createElement('div'); f.id='fb'; Object.assign(f.style,{position:'fixed',left:'50%',transform:'translateX(-50%)',bottom:'16px',background:'#fff',border:'1px dashed #ddd',borderRadius:'10px',padding:'10px 12px',zIndex:99}); document.body.appendChild(f);} f.textContent=msg; f.style.opacity='1'; clearTimeout(window.__ft); window.__ft=setTimeout(()=>f.style.opacity='0',1500);}

document.addEventListener('DOMContentLoaded',()=>{
  updateBadge();
  const page=document.body.dataset.page;

  if(page==='category'){
    const grid=document.getElementById('category-grid');
    const params=new URLSearchParams(location.search);
    const cat=params.get('cat');
    const list=cat?PRODUCTS.filter(p=>p.category.includes(cat)):PRODUCTS;
    grid.innerHTML=list.map(p=>`<div class="card">
      <div class="img">이미지</div>
      <div class="body">
        <div class="title">${p.name}</div>
        <div class="muted" style="color:#777">${p.category}</div>
        <div class="price">${KRW(p.price)}</div>
        <div class="actions">
          <a class="btn" href="product.html?id=${p.id}">상세보기</a>
          <button class="btn primary" data-quick="${p.id}">즉시 담기</button>
        </div>
      </div>
    </div>`).join('');
    grid.addEventListener('click',(e)=>{const id=e.target?.dataset?.quick; if(!id) return; const p=getProduct(id); addToCart(id, p.options[0], 1)});
  }

  if(page==='product'){
    const id=new URLSearchParams(location.search).get('id')||'p100';
    const p=getProduct(id)||PRODUCTS[0];
    document.getElementById('p-title').textContent=p.name;
    document.getElementById('p-price').textContent=KRW(p.price);
    const sel=document.getElementById('p-option'); sel.innerHTML=p.options.map(o=>`<option>${o}</option>`).join('');
    document.getElementById('add-btn').addEventListener('click',()=>{ addToCart(p.id, sel.value, parseInt(document.getElementById('p-qty').value||'1',10)); });
  }

  if(page==='checkout'){
    renderCart();
    document.getElementById('pay-now').addEventListener('click',()=>{
      const items=getCart(); if(!items.length){alert('장바구니가 비어있습니다.'); return;}
      alert('결제가 완료되었다고 가정합니다 (로우파이 데모).');
      localStorage.removeItem('cart'); updateBadge(); renderCart();
    });
  }
});

function renderCart(){
  const tbody=document.getElementById('cart-body'); if(!tbody) return;
  const empty=document.getElementById('cart-empty'); const totals=document.getElementById('cart-totals');
  const items=getCart(); if(!items.length){ tbody.innerHTML=''; empty.style.display='block'; totals.textContent='총 0원'; return; }
  empty.style.display='none'; let sum=0;
  tbody.innerHTML = items.map(it=>{ const p=getProduct(it.id); const line=p.price*it.qty; sum+=line; return `
    <tr>
      <td>${p.name}<div class="muted" style="color:#777">옵션: ${it.option}</div></td>
      <td>${KRW(p.price)}</td>
      <td><input type="number" min="1" value="${it.qty}" style="width:70px" data-qty="${p.id}::${it.option}"/></td>
      <td>${KRW(line)}</td>
      <td><button class="btn" data-remove="${p.id}::${it.option}">삭제</button></td>
    </tr>`; }).join('');
  totals.textContent='총 '+KRW(sum);
  tbody.onclick=(e)=>{const rem=e.target?.dataset?.remove; if(rem){const [id,opt]=rem.split('::'); const next=getCart().filter(i=>!(i.id===id&&i.option===opt)); saveCart(next); renderCart();}}
  tbody.onchange=(e)=>{const idopt=e.target?.dataset?.qty; if(idopt){ const [id,opt]=idopt.split('::'); const qty=Math.max(1,parseInt(e.target.value||'1',10)); const items=getCart(); const it=items.find(x=>x.id===id&&x.option===opt); if(it){ it.qty=qty; saveCart(items); renderCart(); } } }
}
