const form = $('#produto'), F = form.elements, aviso = t => $('#aviso').textContent = t;
let itens = [];
const opcoes = a => a.map(x => `<option>${x}</option>`).join('');
const subs = () => F.subcategoria.innerHTML = opcoes(CATS[F.categoria.value]);
F.categoria.innerHTML = opcoes(Object.keys(CATS)); F.categoria.onchange = subs; subs();

async function sessao() {
  const { data } = await db.auth.getSession(), ok = !!data.session;
  $('#login').hidden = ok; $('#area').hidden = !ok; if (ok) listar();
}
$('#login').onsubmit = async e => {
  e.preventDefault(); const f = e.target.elements;
  // "admin" vira admin@jottape.app no Supabase Auth; a senha não fica no código
  const { error } = await db.auth.signInWithPassword({ email: `${f.usuario.value.trim()}@jottape.app`, password: f.senha.value });
  aviso(error ? 'Usuário ou senha incorretos.' : ''); e.target.reset(); sessao();
};
$('#sair').onclick = async () => { await db.auth.signOut(); sessao(); };
async function listar() {
  const { data, error } = await db.from('produtos').select('*').order('criado_em', { ascending: false });
  if (error) return aviso('Erro ao carregar: ' + error.message);
  itens = data;
  $('#lista').innerHTML = data.map(p => `<div class="linha" data-id="${p.id}">${p.imagem ? `<img src="${esc(p.imagem)}" alt="">` : ''}<span><b>${esc(p.nome)}</b><br>${brl(p.preco)}, estoque ${p.estoque}${p.visivel ? '' : ' (oculto)'}</span>
  <button data-a="editar">Editar</button><button data-a="ver">${p.visivel ? 'Ocultar' : 'Exibir'}</button><button data-a="excluir">Excluir</button></div>`).join('') || '<p>Nenhum produto. Cadastre o primeiro acima.</p>';
}
form.onreset = () => { F.id.value = ''; $('#titulo').textContent = 'Novo produto'; setTimeout(subs); };
form.onsubmit = async e => {
  e.preventDefault(); aviso('Salvando…');
  const botao = e.submitter; botao.disabled = true;
  try {
    const p = Object.fromEntries(['nome','categoria','subcategoria','descricao','tamanhos','cores'].map(k => [k, F[k].value.trim()]));
    p.preco = +F.preco.value; p.estoque = parseInt(F.estoque.value, 10);
    const foto = F.foto.files[0];
    if (foto) {
      const nome = `${crypto.randomUUID()}.${foto.name.split('.').pop()}`;
      const { error } = await db.storage.from('produtos').upload(nome, foto);
      if (error) throw error;
      p.imagem = db.storage.from('produtos').getPublicUrl(nome).data.publicUrl;
    }
    const t = db.from('produtos');
    const { error } = await (F.id.value ? t.update(p).eq('id', F.id.value) : t.insert(p));
    if (error) throw error;
    form.reset(); aviso('Produto salvo.'); listar();
  } catch (err) { aviso('Não salvou: ' + err.message); }
  botao.disabled = false;
};
$('#lista').onclick = async e => {
  const a = e.target.dataset.a; if (!a) return;
  const p = itens.find(p => p.id === e.target.closest('.linha').dataset.id);
  if (a === 'editar') {
    F.categoria.value = p.categoria; subs();
    ['id','nome','subcategoria','preco','descricao','tamanhos','cores','estoque'].forEach(k => F[k].value = p[k] ?? '');
    F.foto.value = ''; $('#titulo').textContent = 'Editar produto'; return form.scrollIntoView();
  }
  if (a === 'excluir' && e.target.textContent !== 'Confirmar exclusão') return void (e.target.textContent = 'Confirmar exclusão');
  const q = db.from('produtos');
  const { error } = await (a === 'ver' ? q.update({ visivel: !p.visivel }) : q.delete()).eq('id', p.id);
  if (error) return aviso('Erro: ' + error.message);
  if (a === 'excluir' && p.imagem) await db.storage.from('produtos').remove([p.imagem.split('/').pop()]);
  listar();
};
if (db) sessao(); else { aviso('Configure SUPABASE_URL e SUPABASE_ANON_KEY (veja o README).'); $('#login').hidden = true; }
