// Esconde a página até confirmar que a conta está aprovada
document.documentElement.style.visibility = 'hidden';
(async () => {
  try {
    const {createClient} = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    const sb = createClient('https://zecoclyihrlqgkmawwrp.supabase.co', 'sb_publishable_ODipoW4pcTPDCIgejxgvSA_6WyluHw5');
    const {data:{session}} = await sb.auth.getSession();
    if (!session) return location.replace('login.html');
    const {data, error} = await sb.rpc('is_approved');
    if (error) throw error;
    if (data !== true) {
      document.body.innerHTML = '<div style="max-width:24rem;margin:4rem auto;padding:0 1rem;font:16px system-ui;text-align:center"><h1>Cuenta pendiente</h1><p>Un administrador debe aprobar tu cuenta.<br>Sua conta aguarda a aprovação do admin.</p><button id="sair" style="padding:12px 20px">Salir / Sair</button></div>';
      document.body.style.cssText = 'background:#162231;color:#E6EFF1';
      document.getElementById('sair').onclick = async () => { await sb.auth.signOut(); location.replace('login.html'); };
    }
    document.documentElement.style.visibility = '';
  } catch (e) {
    console.error(e);
    document.body.textContent = 'Erro ao verificar a conta: ' + (e.message || e);
    document.body.style.cssText = 'background:#162231;color:#E6EFF1;font:16px system-ui;padding:2rem';
    document.documentElement.style.visibility = '';
  }
})();
