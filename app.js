// DEMONSTRAÇÃO: item fictício, só aparece sem banco configurado. Pode apagar.
const DEMO = [{ id:'demo', nome:'Camiseta exemplo', categoria:'Camisetas', subcategoria:'Oversized', preco:59.9, descricao:'Item fictício para visualização.', tamanhos:'P, M, G', cores:'Preta, Branca', estoque:5, imagem:'' }];
let produtos = [], cat = 'Todas', sub = '', cart = [];
try { cart = JSON.parse(localStorage.getItem('jp_cart')) || []; } catch {}

async function carregar() {
  if (!db) produtos = DEMO;
  else {
    const { data, error } = await db.from('produtos').select('*').eq('visivel', true).order('criado_em', { ascending: false });
    if (error) { $('#vitrine').innerHTML = '<p class="vazio">Não foi possível carregar o catálogo. Atualize a página.</p>'; return; }
    produtos = data;
    // remove do carrinho o que saiu do catálogo e atualiza preços
    cart = cart.flatMap(i => { const p = produtos.find(p => p.id === i.id); return p && p.estoque > 0 ? [{ ...i, preco: p.preco, qtd: Math.min(i.qtd, p.estoque) }] : []; });
  }
  filtros(); render(); renderCart();
}
function filtros() {
  const pill = (v, ativo, k) => `<button data-${k}="${v}" aria-pressed="${ativo}">${v || 'Tudo'}</button>`;
  $('#cats').innerHTML = ['Todas', ...Object.keys(CATS)].map(c => pill(c, c === cat, 'cat')).join('');
  $('#subs').innerHTML = cat === 'Todas' ? '' : ['', ...CATS[cat]].map(s => pill(s, s === sub, 'sub')).join('');
}
const select = (nome, ops) => ops.length ? `<select name="${nome}" aria-label="${nome}">${ops.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : '';
function card(p) {
  return `<article data-id="${esc(p.id)}">
  <div class="foto">${p.imagem ? `<img src="${esc(p.imagem)}" alt="${esc(p.nome)}" loading="lazy">` : '<span>Sem foto</span>'}<strong>${brl(p.preco)}</strong></div>
  <h3>${esc(p.nome)}</h3><small>${esc([p.subcategoria, p.tamanhos && 'Tam. ' + p.tamanhos].filter(Boolean).join(' · '))}</small><p>${esc(p.descricao)}</p>
  ${select('tamanho', lista(p.tamanhos))}${select('cor', lista(p.cores))}
  <div class="compra"><div class="qtd"><button data-d="-1" aria-label="Menos">−</button><output>1</output><button data-d="1" aria-label="Mais">+</button></div>
  <button class="btn add" ${p.estoque > 0 ? '' : 'disabled'}>${p.estoque > 0 ? 'Adicionar' : 'Esgotado'}</button></div>
  <input name="obs" placeholder="Observação (opcional)" maxlength="120"></article>`;
}
function render() {
  const norm = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const q = norm($('#busca').value);
  const vis = produtos.filter(p => (cat === 'Todas' || p.categoria === cat) && (!sub || p.subcategoria === sub) && norm(`${p.nome} ${p.descricao} ${p.subcategoria}`).includes(q));
  $('#vitrine').innerHTML = Object.keys(CATS).map(c => {
    const l = vis.filter(p => p.categoria === c);
    const slug = c.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const capa = encodeURI(l.find(p => p.imagem)?.imagem || '').replace(/'/g, '%27');
    const fundo = `url('banners/${slug}.jpg')` + (capa ? `,url('${capa}')` : '');
    return l.length ? `<section><header class="banner" style="--foto:${esc(fundo)}"><div><span>${l.length} ${l.length > 1 ? 'modelos' : 'modelo'}</span><h2>${c}</h2><p>${CATS[c].join(', ')}</p></div></header><div class="grade">${l.map(card).join('')}</div></section>` : '';
  }).join('') || '<p class="vazio">Nenhuma peça aqui ainda. Tente outra categoria ou busca.</p>';
}
const noCarrinho = id => cart.filter(i => i.id === id).reduce((s, i) => s + i.qtd, 0);
const total = () => cart.reduce((s, i) => s + i.preco * i.qtd, 0);
function renderCart() {
  try { localStorage.setItem('jp_cart', JSON.stringify(cart)); } catch {}
  $('#qtd').textContent = cart.reduce((s, i) => s + i.qtd, 0);
  $('#subtotal').textContent = brl(total());
  $('#itens').innerHTML = cart.map((i, n) => `<div class="item"><div><b>${esc(i.nome)}</b><small>${esc([i.tamanho, i.cor, i.obs].filter(Boolean).join(', '))}</small><span>${brl(i.preco * i.qtd)}</span></div>
    <div class="qtd"><button data-n="${n}" data-d="-1">−</button><output>${i.qtd}</output><button data-n="${n}" data-d="1">+</button></div></div>`).join('') || '<p class="vazio">Carrinho vazio. Adicione uma peça do catálogo.</p>';
}
$('nav').onclick = e => {
  const d = e.target.dataset;
  if (d.cat !== undefined) { cat = d.cat; sub = ''; } else if (d.sub !== undefined) sub = d.sub; else return;
  filtros(); render();
};
$('#busca').oninput = render;
$('#vitrine').onclick = e => {
  const el = e.target.closest('article'); if (!el) return;
  const p = produtos.find(p => String(p.id) === el.dataset.id), out = el.querySelector('output');
  if (e.target.dataset.d) out.value = Math.max(1, Math.min(p.estoque || 1, +out.value + +e.target.dataset.d));
  if (!e.target.classList.contains('add')) return;
  const v = n => el.querySelector(`[name=${n}]`)?.value.trim() || '';
  const item = { id: p.id, nome: p.nome, categoria: p.categoria, subcategoria: p.subcategoria, preco: p.preco, tamanho: v('tamanho'), cor: v('cor'), obs: v('obs') };
  const qtd = Math.min(+out.value, p.estoque - noCarrinho(p.id));
  if (qtd < 1) return void (e.target.textContent = 'Limite do estoque no carrinho');
  const igual = cart.find(i => ['id','tamanho','cor','obs'].every(k => i[k] === item[k]));
  if (igual) igual.qtd += qtd; else cart.push({ ...item, qtd });
  renderCart(); e.target.textContent = 'Adicionado';
  setTimeout(() => e.target.textContent = 'Adicionar', 1200);
};
$('#itens').onclick = e => {
  const { n, d } = e.target.dataset; if (n === undefined) return;
  const i = cart[n], p = produtos.find(p => p.id === i.id);
  if (+d > 0 && noCarrinho(i.id) >= p.estoque) return;
  i.qtd += +d; if (i.qtd < 1) cart.splice(n, 1); renderCart();
};
$('#abrir').onclick = () => $('#carrinho').showModal();
$('#fechar').onclick = () => $('#carrinho').close();
$('#pedido').onsubmit = e => {
  e.preventDefault(); if (!cart.length) return;
  const f = e.target.elements;
  const itens = cart.map((i, n) => `${n + 1}. *${i.nome}* (${i.categoria} / ${i.subcategoria})\n` +
    [i.tamanho && `Tamanho: ${i.tamanho}`, i.cor && `Cor: ${i.cor}`, i.obs && `Obs: ${i.obs}`, `Qtd: ${i.qtd} x ${brl(i.preco)} = ${brl(i.qtd * i.preco)}`].filter(Boolean).join('\n')).join('\n\n');
  const msg = `*Pedido Jottapê modas*\nCliente: ${f.nome.value}\nCidade/Bairro: ${f.local.value}\n\n${itens}\n\n*Subtotal estimado: ${brl(total())}*\nFrete: grátis em Araucária; fora, calculado pela distância.`;
  location.href = `https://wa.me/5541996943475?text=${encodeURIComponent(msg)}`;
};
carregar();
