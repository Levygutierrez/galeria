// Troque pelos dados do seu projeto (Supabase > Project Settings > API).
// Use a chave "publishable"/"anon". NUNCA a "secret"/"service_role".
const db = supabase.createClient('https://zecoclyihrlqgkmawwrp.supabase.co', 'sb_publishable_ODipoW4pcTPDCIgejxgvSA_6WyluHw5');

async function curtir(photoId){
  const {error} = await db.from('likes').insert({photo_id:photoId});
  if(error && error.code === '23505'){ // já curtiu: remove
    const {data:{user}} = await db.auth.getUser();
    return db.from('likes').delete().match({photo_id:photoId, user_id:user.id});
  }
  return {error};
}
const comentar = (photoId, texto) => db.from('comments').insert({photo_id:photoId, body:texto});

async function enviarFoto(file, folder){ // só funciona para o admin
  const path = `${crypto.randomUUID()}.${file.name.split('.').pop()}`;
  const {error} = await db.storage.from('fotos').upload(path, file);
  if(error) return {error};
  return db.from('photos').insert({folder, path});
}
