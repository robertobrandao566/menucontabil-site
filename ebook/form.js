/* Formulário do e-book: grava o contato e só então libera o PDF */
(function(){
  const API='https://script.google.com/macros/s/AKfycbwl_DbKYgCw8atep7-X-LMIe4qe6t5TgzhsVusMZkmU-olWhtLuXst9HWcVM8nOHMRg/exec';
  const g=id=>document.getElementById(id), f=g('ef'); if(!f) return;
  const btn=g('e-send'), aviso=g('e-aviso'), fone=g('e-fone');
  const origem=(new URLSearchParams(location.search).get('origem')||f.dataset.origem||'Site').slice(0,40);
  const num=()=>{let d=fone.value.replace(/\D/g,''); return d.length>11&&d.startsWith('55')?d.slice(2):d;};
  fone.addEventListener('input',()=>{ const d=num().slice(0,11);
    fone.value=d.length>7?'('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7):d.length>2?'('+d.slice(0,2)+') '+d.slice(2):d; });
  function falha(campo,msg){ aviso.textContent=msg; aviso.hidden=false; if(campo) campo.focus(); }
  function reserva(){
    const msg=['Olá! Quero receber o e-book gratuito "Do MEI à ME".','Nome: '+g('e-nome').value.trim(),'E-mail: '+g('e-mail').value.trim(),'Segmento: '+g('e-seg').value,'Situação: '+g('e-sit').value].join('\n');
    aviso.textContent='Não conseguimos liberar o download agora. ';
    const a=document.createElement('a'); a.href='https://wa.me/5585996441632?text='+encodeURIComponent(msg); a.target='_blank'; a.rel='noopener'; a.textContent='Peça o e-book pelo WhatsApp';
    aviso.append(a,'.'); aviso.hidden=false;
  }
  f.addEventListener('submit',async e=>{
    e.preventDefault(); aviso.hidden=true;
    const nome=g('e-nome').value.trim(), email=g('e-mail').value.trim();
    if(nome.length<2) return falha(g('e-nome'),'Informe o seu nome.');
    if(!/^[1-9]{2}9\d{8}$/.test(num())) return falha(fone,'Confira o WhatsApp: DDD e número com 9 dígitos.');
    if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return falha(g('e-mail'),'Confira o e-mail digitado.');
    if(!g('e-ok').checked) return falha(g('e-ok'),'Marque a caixa de concordância para liberar o download.');
    const rotulo=btn.textContent; btn.disabled=true; btn.textContent='Liberando o download…';
    let j;
    try{
      const r=await fetch(API,{method:'POST',body:JSON.stringify({acao:'registrarLead',args:[{ebook:'mei-me',nome,whatsapp:num(),email,segmento:g('e-seg').value,situacao:g('e-sit').value,origem,aceita:true,site:g('e-site').value}]})});
      j=await r.json();
    }catch(_){ j=null; }
    btn.disabled=false; btn.textContent=rotulo;
    if(j&&!j.ok&&/^(Confira|Informe)/.test(j.erro||'')) return falha(null,j.erro);
    const url=j&&j.ok&&j.dados&&j.dados.url;
    if(!url||!url.startsWith('https://menucontabil.net.br/ebook/')) return reserva();
    f.innerHTML='<h3 tabindex="-1">Pronto! Seu e-book está liberado</h3><p class="full">Toque no botão para baixar o PDF. Se quiser, já fale com a gente sobre o seu caso.</p>';
    const a=document.createElement('a'); a.className='btn'; a.href=url; a.setAttribute('download','Do MEI a ME - Menu Contabil.pdf'); a.target='_blank'; a.rel='noopener'; a.textContent='Baixar o e-book (PDF)';
    const w=document.createElement('a'); w.className='btn out'; w.href='https://wa.me/5585996441632?text='+encodeURIComponent('Olá! Baixei o e-book "Do MEI à ME" e quero tirar uma dúvida.'); w.target='_blank'; w.rel='noopener'; w.textContent='Tirar uma dúvida no WhatsApp';
    f.append(a,w); f.querySelector('h3').focus();
  });
})();
