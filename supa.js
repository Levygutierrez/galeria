// Liga o envio, a edição e a exclusão de fotos ao Supabase
async function ligarSupabase(){
  const {createClient} = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const sb = createClient('https://zecoclyihrlqgkmawwrp.supabase.co', 'sb_publishable_ODipoW4pcTPDCIgejxgvSA_6WyluHw5');
  const ok = r => { if(r.error) throw r.error; return r.data; };
  const ouvintes = {};
  async function carregar(col){
    let linhas = [], de = 0, parte;
    do { // o Supabase devolve no máximo 1000 por vez
      parte = ok(await sb.from('docs').select('id,data').eq('colecao',col).order('id').range(de, de+999));
      linhas = linhas.concat(parte); de += 1000;
    } while(parte.length === 1000);
    if(ouvintes[col]) ouvintes[col]({docs: linhas.map(l => ({id:l.id, data:() => l.data}))});
  }
  const db = { collection: col => ({
    add: async data => { ok(await sb.from('docs').insert({colecao:col, data})); await carregar(col); },
    doc: id => ({
      set: async data => { ok(await sb.from('docs').upsert({colecao:col, id, data})); await carregar(col); },
      delete: async () => { ok(await sb.from('docs').delete().match({colecao:col, id})); await carregar(col); }
    }),
    onSnapshot: (fn, erro) => { ouvintes[col] = fn; carregar(col).catch(erro); }
  })};
  const {data:{session}} = await sb.auth.getSession();
  const admin = session && (await sb.rpc('is_admin')).data === true;
  const assets = admin ? {
    upload: async (blob) => {
      const id = crypto.randomUUID() + '.jpg';
      ok(await sb.storage.from('fotos').upload(id, blob, {contentType:'image/jpeg'}));
      return {id};
    },
    delete: async id => ok(await sb.storage.from('fotos').remove([id]))
  } : null;
  const url = id => sb.storage.from('fotos').getPublicUrl(id).data.publicUrl;
  return {db, assets, url};
}
