// Curtidas e comentários na foto ampliada
(async () => {
  const {createClient} = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const sb = createClient('https://zecoclyihrlqgkmawwrp.supabase.co', 'sb_publishable_ODipoW4pcTPDCIgejxgvSA_6WyluHw5');
  const T = {
    es:['Comentar','Escribe un comentario','Borrar','Inicia sesión para dar me gusta y comentar','No se pudo completar'],
    pt:['Comentar','Escreva um comentário','Apagar','Entre para curtir e comentar','Não foi possível concluir'],
    en:['Comment','Write a comment','Delete','Sign in to like and comment','Something went wrong'],
    it:['Commenta','Scrivi un commento','Elimina','Accedi per mettere mi piace e commentare','Operazione non riuscita']
  };
  const t = i => (T[localStorage.getItem('lang')] || T.es)[i];
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

  const box = el('div');
  box.style.cssText = 'width:min(520px,100%);margin-top:12px;font-family:system-ui,sans-serif;color:#fff';
  const like = el('button', {className:'btn', type:'button'});
  const list = el('div');
  const form = el('form');
  const input = el('input', {maxLength:1000, required:true});
  input.style.cssText = 'width:100%;margin:8px 0;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--fg);font:inherit';
  const send = el('button', {className:'btn'});
  const note = el('p');
  form.append(input, send);
  box.append(like, list, form, note);
  const lb = document.getElementById('lb');
  lb.append(box);
  box.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); });

  let foto = null, user = null, admin = false, mine = false;
  const fail = e => { console.error(e); note.textContent = t(4); };

  async function load() {
    const id = foto;
    const [l, c] = await Promise.all([
      sb.from('curtidas').select('user_id').eq('foto', id),
      sb.from('comentarios').select('id,user_id,body,profiles(username)').eq('foto', id).order('id')
    ]);
    if (id !== foto) return; // já passou para outra foto
    if (l.error || c.error) return fail(l.error || c.error);
    mine = !!user && l.data.some(x => x.user_id === user.id);
    like.textContent = (mine ? '♥ ' : '♡ ') + l.data.length;
    like.setAttribute('aria-pressed', mine);
    list.replaceChildren(...c.data.map(x => {
      const p = el('p');
      p.append(el('b', {textContent: (x.profiles?.username || 'fan') + ': '}), x.body);
      if (user && (admin || x.user_id === user.id)) {
        const del = el('button', {className:'btn', type:'button', textContent:t(2)});
        del.style.marginLeft = '8px';
        del.onclick = async () => {
          const {error} = await sb.from('comentarios').delete().eq('id', x.id);
          error ? fail(error) : load();
        };
        p.append(del);
      }
      return p;
    }));
  }

  async function change() {
    if (!lb.classList.contains('open')) { foto = null; return; }
    const f = state.list && state.list[cur];
    if (!f || String(f.id) === foto) return;
    foto = String(f.id);
    like.textContent = '♡'; list.replaceChildren(); input.value = '';
    const {data:{session}} = await sb.auth.getSession();
    user = session?.user || null;
    admin = !!user && (await sb.rpc('is_admin')).data === true;
    form.hidden = !user;
    like.disabled = !user;
    send.textContent = t(0); input.placeholder = t(1);
    note.textContent = user ? '' : t(3);
    load();
  }

  like.onclick = async () => {
    like.disabled = true;
    const {error} = mine
      ? await sb.from('curtidas').delete().match({foto, user_id:user.id})
      : await sb.from('curtidas').insert({foto});
    like.disabled = false;
    error ? fail(error) : load();
  };
  form.onsubmit = async e => {
    e.preventDefault();
    const body = input.value.trim();
    if (!body) return;
    send.disabled = true;
    const {error} = await sb.from('comentarios').insert({foto, body});
    send.disabled = false;
    if (error) return fail(error);
    input.value = ''; load();
  };

  new MutationObserver(change).observe(lb, {attributes:true, subtree:true, attributeFilter:['class','src']});
  change();
})();
