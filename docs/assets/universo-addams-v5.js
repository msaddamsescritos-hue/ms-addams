/* Ms. Addams | Universo literário V5
 * Usa somente a chave pública do Supabase e dados autorizados pelas políticas RLS.
 */
(()=>{
 'use strict';
 if(document.body.dataset.page!=='home')return;
 const cfg=window.ADDAMS_CONFIG||{};
 const db=(cfg.supabaseUrl&&cfg.supabasePublishableKey&&window.supabase)
   ?window.supabase.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey,{
     auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}):null;
 const $=id=>document.getElementById(id);
 const element=(tag,cls,value)=>{
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   if(value!==undefined)node.textContent=String(value);
   return node;
 };
 const moodNames={amor:'amor',amizade:'amizade',desilusoes:'decepções',
   recomecos:'recomeços',autoconhecimento:'autoconhecimento',outros:'outras reflexões'};
 const symbols={selo:'✦',rosa:'❦',chave:'⚿',lua:'☾',pena:'✒'};
 const reduce=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const navigate=id=>{
   const target=$(id);
   if(target)target.scrollIntoView({behavior:reduce()?'instant':'smooth',block:'start'});
 };
 const feelingButtons=[...document.querySelectorAll('[data-enter-feeling]')];
 function chooseFeeling(feeling,scroll=true){
   if(!Object.hasOwn(moodNames,feeling))return;
   document.body.dataset.addamsFeeling=feeling;
   feelingButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.enterFeeling===feeling)));
   if($('v5-feeling-feedback'))$('v5-feeling-feedback').textContent=
     'Você escolheu '+moodNames[feeling]+'. A biblioteca exibirá os manuscritos desse sentimento.';
   document.dispatchEvent(new CustomEvent('msaddams:select-feeling',{detail:{feeling}}));
   if(scroll)navigate('biblioteca');
 }
 feelingButtons.forEach(b=>{
   b.setAttribute('aria-pressed','false');
   b.addEventListener('click',()=>chooseFeeling(b.dataset.enterFeeling));
 });

 // Objetos são portas para conteúdo existente, nunca uma fonte de textos secretos.
 const objects={
   chave:{title:'A chave das entrelinhas',copy:'Nem todos os pensamentos são publicados à primeira vista. Alguns aguardam, selados, até o momento de serem revelados.',target:'cofre',label:'Conhecer o Cofre'},
   rosa:{title:'A rosa dos sentimentos',copy:'Cada desventura tem uma cor. Qual sentimento trouxe você até estas páginas?',target:'sua-historia',label:'Escolher um sentimento'},
   pena:{title:'A pena dos manuscritos',copy:'As palavras sempre encontram um caminho para sair do silêncio. Talvez alguma delas seja sua também.',target:'biblioteca',label:'Descobrir manuscritos'},
   relogio:{title:'O tempo das desventuras',copy:'Algumas histórias só compreendemos depois que o tempo passou. Descubra a sequência dos manuscritos.',target:'arquivo',label:'Explorar o Arquivo'},
   retrato:{title:'Quem é Ms. Addams?',copy:'A personagem é uma presença literária — confiante, misteriosa e sem rosto revelado. Este retrato é simbólico e não representa a identidade real da autora.',target:'autora',label:'Conhecer a autora'}
 };
 // Cada objeto tem uma dica clara, uma reação visual e um destino útil.
 const experiences={
   chave:{hint:'A chave destranca o caminho para o Cofre das Entrelinhas.',
     progress:'A chave está girando para revelar o Cofre...',whisper:'Uma porta se abre.'},
   rosa:{hint:'A rosa leva às histórias organizadas por sentimento.',
     progress:'A rosa está desabrochando...',whisper:'Cada flor guarda um sentimento.'},
   pena:{hint:'A pena conduz à biblioteca de manuscritos.',
     progress:'A pena está escrevendo uma confidência...',whisper:'As palavras permanecem...'},
   relogio:{hint:'O relógio abre a linha do tempo dos capítulos publicados.',
     progress:'Os ponteiros estão avançando pela história...',whisper:'O tempo revela histórias.'},
   retrato:{hint:'O retrato revela a presença simbólica de Ms. Addams.',
     progress:'As cortinas estão revelando um retrato simbólico...',whisper:'Nenhum rosto revelado.'}
 };
 const scene=document.querySelector('.v5-desk-scene');
 const sceneGuide=$('v6-object-guide');
 const ink=$('v6-ink-whisper');
 const dialogNext=$('v6-dialog-next');
 const sceneButtons=[...document.querySelectorAll('[data-cabinet-object]')];
 let activeObjectButton=null;
 let pendingDiscovery=null;
 let discoverySequence=0;
 function stopDiscovery(){
   if(pendingDiscovery!==null){
     window.clearTimeout(pendingDiscovery);
     pendingDiscovery=null;
   }
   if(activeObjectButton)activeObjectButton.classList.remove('v6-activated');
   activeObjectButton=null;
   if(scene)scene.removeAttribute('data-active-object');
   if(ink)ink.textContent='';
 }
 function showObjectHint(button){
   const hint=experiences[button?.dataset.cabinetObject];
   if(sceneGuide && hint && pendingDiscovery===null && !cabinet?.open){
     sceneGuide.textContent=hint.hint+' Toque para descobrir.';
   }
 }
 function defaultObjectHint(){
   if(sceneGuide && pendingDiscovery===null && !cabinet?.open){
     sceneGuide.textContent='Escolha um objeto para descobrir o seu destino.';
   }
 }
 const cabinet=$('v5-cabinet-dialog');
 const cabinetTitle=$('v5-cabinet-dialog-title');
 const cabinetCopy=$('v5-cabinet-dialog-copy');
 const cabinetLink=$('v5-cabinet-dialog-link');
 let opener=null;
 function openDialog(dialog,trigger){
   if(!dialog)return;
   opener=trigger||null;
   if(typeof dialog.showModal==='function')dialog.showModal();
   else dialog.setAttribute('open','');
 }
 function closeDialog(dialog){
   if(!dialog)return;
   if(typeof dialog.close==='function'&&dialog.open)dialog.close();
   else dialog.removeAttribute('open');
   if(opener?.isConnected)opener.focus();
   opener=null;
 }
 sceneButtons.forEach(button=>{
   button.addEventListener('pointerenter',()=>showObjectHint(button));
   button.addEventListener('focus',()=>showObjectHint(button));
   button.addEventListener('pointerleave',defaultObjectHint);
   button.addEventListener('blur',defaultObjectHint);
   button.addEventListener('click',()=>{
     const name=button.dataset.cabinetObject;
     const obj=objects[name],effect=experiences[name];
     if(!obj||!effect||!cabinet)return;
     // Cancela uma descoberta anterior se o visitante tocar rapidamente em outro objeto.
     stopDiscovery();
     const sequence=++discoverySequence;
     activeObjectButton=button;
     button.classList.remove('v6-activated');
     void button.offsetWidth; // reinicia o gesto quando o objeto é tocado novamente
     button.classList.add('v6-activated');
     if(scene){
       scene.removeAttribute('data-active-object');
       void scene.offsetWidth;
       scene.dataset.activeObject=name;
     }
     if(ink)ink.textContent=effect.whisper;
     if(sceneGuide)sceneGuide.textContent=effect.progress;
     const statusNode=$('v5-cabinet-status');
     if(statusNode)statusNode.textContent=effect.progress;
     const reveal=()=>{
       if(sequence!==discoverySequence)return;
       pendingDiscovery=null;
       cabinetTitle.textContent=obj.title;
       cabinetCopy.textContent=obj.copy;
       cabinetLink.textContent=obj.label+' ↗';
       cabinetLink.href='#'+obj.target;
       if(dialogNext)dialogNext.textContent='Continue a descoberta:';
       if(sceneGuide)sceneGuide.textContent='Descoberta: '+obj.title+'. Você pode escolher outro objeto.';
       if(statusNode)statusNode.textContent='Você encontrou: '+obj.title+'.';
       openDialog(cabinet,button);
     };
     if(reduce())reveal();
     else pendingDiscovery=window.setTimeout(reveal,730);
   });
 });
 $('v5-dialog-close')?.addEventListener('click',()=>closeDialog(cabinet));
 cabinetLink?.addEventListener('click',event=>{
   const id=cabinetLink.getAttribute('href')?.replace(/^#/,'');
   if(id&&$(id)){
     event.preventDefault();
     closeDialog(cabinet);
     navigate(id);
   }
 });
 cabinet?.addEventListener('click',event=>{if(event.target===cabinet)closeDialog(cabinet)});
 cabinet?.addEventListener('close',()=>{
   stopDiscovery();
   defaultObjectHint();
   if(opener?.isConnected)opener.focus();opener=null;
 });

 // Arquivo: lê apenas capítulos efetivamente públicos. Sem hardcode de textos.
 const timeline=$('v5-archive-timeline');
 async function loadTimeline(){
   if(!timeline||!db){
     if(timeline)timeline.replaceChildren(element('p','v5-archive-empty','O arquivo está temporariamente indisponível.'));
     return;
   }
   const query=db.from('chapters')
     .select('number,slug,title,epigraph,published_at,feeling_theme,published,scheduled_at')
     .or('and(published.eq.true,scheduled_at.is.null),scheduled_at.lte.'+new Date().toISOString())
     .order('number',{ascending:true});
   const {data,error}=await query;
   timeline.replaceChildren();
   if(error){
     timeline.append(element('p','v5-archive-empty','Não foi possível consultar o arquivo agora. Os manuscritos continuam disponíveis na biblioteca.'));
     return;
   }
   if(!data?.length){
     timeline.append(element('p','v5-archive-empty','O primeiro registro do arquivo ainda está por vir.'));
     return;
   }
   data.forEach(chapter=>{
     const item=element('article','v5-archive-item');
     const sentiment=window.ADDAMS_FEELINGS?.effective(chapter)||chapter.feeling_theme||'outros';
     const published=chapter.published_at?new Date(chapter.published_at):null;
     const date=published&&!Number.isNaN(published.getTime())
       ?' · '+published.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}):'';
     item.append(element('span','v5-archive-meta',
       'MANUSCRITO '+String(chapter.number).padStart(2,'0')+
       ' · '+(moodNames[sentiment]||'outras reflexões')+date));
     item.append(element('h3','',chapter.title));
     if(chapter.epigraph)item.append(element('p','',chapter.epigraph.slice(0,260)));
     const link=element('a','','Ler este manuscrito ↗');
     link.href='capitulo.html?slug='+encodeURIComponent(chapter.slug);
     item.append(link);timeline.append(item);
   });
 }
 loadTimeline();

 // Cofre: somente registros marcados como públicos e já liberados pelo banco.
 const vaultGrid=$('v5-vault-grid');
 const vaultDialog=$('v5-vault-dialog');
 const vaultTitle=$('v5-vault-dialog-title');
 const vaultBody=$('v5-vault-dialog-body');
 const vaultClose=$('v5-vault-dialog-close');
 async function loadVault(){
   if(!vaultGrid)return;
   vaultGrid.replaceChildren();
   if(!db){
     vaultGrid.append(element('p','v5-vault-empty','O Cofre está temporariamente indisponível.'));
     return;
   }
   const {data,error}=await db.from('addams_vault_entries')
     .select('id,title,teaser,body,symbol,created_at,available_at,published')
     .eq('published',true)
     .or('available_at.is.null,available_at.lte.'+new Date().toISOString())
     .order('created_at',{ascending:false}).limit(24);
   if(error){
     vaultGrid.append(element('p','v5-vault-empty',
       'As portas do Cofre estão fechadas por enquanto. Novas cartas serão reveladas em breve.'));
     return;
   }
   if(!data?.length){
     vaultGrid.append(element('p','v5-vault-empty',
       'Ainda não há cartas liberadas neste Cofre. Algumas palavras preferem esperar o momento certo.'));
     return;
   }
   data.forEach(entry=>{
     const card=element('button','v5-vault-card');
     card.type='button';
     card.setAttribute('aria-label','Abrir carta do Cofre: '+entry.title);
     card.append(element('span','v5-vault-seal',symbols[entry.symbol]||'✦'));
     card.append(element('h3','',entry.title));
     card.append(element('p','',entry.teaser||'Uma confidência guardada nas entrelinhas.'));
     card.append(element('span','v5-vault-open','ROMPER O SELO ↗'));
     card.addEventListener('click',()=>{
       vaultTitle.textContent=entry.title;
       vaultBody.textContent=entry.body;
       openDialog(vaultDialog,card);
     });
     vaultGrid.append(card);
   });
 }
 vaultClose?.addEventListener('click',()=>closeDialog(vaultDialog));
 vaultDialog?.addEventListener('click',event=>{if(event.target===vaultDialog)closeDialog(vaultDialog)});
 vaultDialog?.addEventListener('close',()=>{if(opener?.isConnected)opener.focus();opener=null});
 loadVault();
})();
