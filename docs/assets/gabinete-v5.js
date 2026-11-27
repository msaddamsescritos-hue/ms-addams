/* Ms. Addams | Gabinete 5.0 — editor privado, com RLS e publicação deliberada. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),cfg=window.ADDAMS_CONFIG||{};
 if(!window.supabase||!cfg.supabaseUrl||!cfg.supabasePublishableKey)return;
 const db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey);
 const el=(tag,cls,text)=>{
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   if(text!==undefined)node.textContent=String(text);
   return node;
 };
 const status=(id,msg,bad=false)=>{
   const p=$(id);if(!p)return;
   p.textContent=msg;p.style.color=bad?'#e6a0ad':'#e0c8d1';
 };
 const clean=id=>String($(id)?.value||'').trim();
 const owner=async()=>{
   const {data:{session}}=await db.auth.getSession();
   if(!session)return false;
   const {data,error}=await db.from('site_admins').select('user_id')
    .eq('user_id',session.user.id).maybeSingle();
   return !error && Boolean(data);
 };
 const dateInput=ts=>{
   if(!ts)return'';
   const d=new Date(ts);
   if(Number.isNaN(d.getTime()))return'';
   const digits=x=>String(x).padStart(2,'0');
   return d.getFullYear()+'-'+digits(d.getMonth()+1)+'-'+digits(d.getDate())+'T'+digits(d.getHours())+':'+digits(d.getMinutes());
 };
 const readable=ts=>ts?new Date(ts).toLocaleString('pt-BR'):'';
 let vault=[],notes=[],chapters=[];
 const heading=(title,extra)=>{
   const holder=el('div','v5-admin-item-copy');
   holder.append(el('h4','',title));
   holder.append(el('p','',extra));
   return holder;
 };
 const buttons=(onEdit,onDelete)=>{
   const group=el('div','v5-admin-actions');
   const edit=el('button','outline-btn','Editar');edit.type='button';
   edit.addEventListener('click',onEdit);
   const del=el('button','outline-btn danger','Excluir');del.type='button';
   del.addEventListener('click',onDelete);
   group.append(edit,del);return group;
 };
 const unavailable=(id)=>{
   status(id,'Este recurso precisa da atualização db/biblioteca-v5.sql no SQL Editor do Supabase. Seus textos existentes não serão alterados.',true);
 };
 const ensureOwner=async id=>{
   if(await owner())return true;
   status(id,'Faça login com a conta da autora no Gabinete para editar estes registros.',true);
   return false;
 };
 function clearVault(){
   $('v5-vault-form')?.reset();
   $('v5-vault-id').value='';
   $('v5-vault-title').focus();
 }
 function fillVault(v){
   $('v5-vault-id').value=v.id;
   $('v5-vault-title').value=v.title||'';
   $('v5-vault-teaser').value=v.teaser||'';
   $('v5-vault-body').value=v.body||'';
   $('v5-vault-symbol').value=v.symbol||'selo';
   $('v5-vault-published').checked=Boolean(v.published);
   $('v5-vault-available').value=dateInput(v.available_at);
   $('v5-vault-form').scrollIntoView({behavior:'smooth',block:'start'});
 }
 function renderVault(){
   const list=$('v5-vault-list');if(!list)return;
   list.replaceChildren();
   if(!vault.length){list.append(el('p','v5-admin-empty','Ainda não há cartas no Cofre. Crie a primeira e salve como rascunho.'));return;}
   for(const entry of vault){
     const row=el('article','v5-admin-item');
     const scheduled=entry.published&&entry.available_at&&new Date(entry.available_at)>new Date();
     const state=entry.published?(scheduled?'Agendada para '+readable(entry.available_at):'Publicada'):'Rascunho privado';
     row.append(heading(entry.title,state+' · '+(entry.teaser||'Sem chamada')));
     row.append(buttons(()=>fillVault(entry),async()=>{
       if(!window.confirm('Excluir definitivamente esta carta do Cofre?'))return;
       if(!await ensureOwner('v5-vault-feedback'))return;
       const {error}=await db.from('addams_vault_entries').delete().eq('id',entry.id);
       if(error){status('v5-vault-feedback','Não foi possível excluir: '+error.message,true);return;}
       if($('v5-vault-id').value===entry.id)clearVault();
       await loadVault();
       status('v5-vault-feedback','Carta excluída. As demais foram preservadas.');
     }));
     list.append(row);
   }
 }
 async function loadVault(){
   if(!await ensureOwner('v5-vault-feedback'))return;
   status('v5-vault-feedback','Consultando cartas do Cofre...');
   const {data,error}=await db.from('addams_vault_entries')
     .select('id,title,teaser,body,symbol,published,available_at,created_at')
     .order('created_at',{ascending:false}).limit(100);
   if(error){unavailable('v5-vault-feedback');return;}
   vault=data||[];renderVault();
   status('v5-vault-feedback',vault.length+' carta(s) disponíveis no seu Gabinete. Rascunhos não são públicos.');
 }
 $('v5-vault-form')?.addEventListener('submit',async e=>{
   e.preventDefault();
   if(!await ensureOwner('v5-vault-feedback'))return;
   const id=clean('v5-vault-id');
   const title=clean('v5-vault-title'),body=clean('v5-vault-body');
   const teaser=clean('v5-vault-teaser'),symbol=clean('v5-vault-symbol');
   const published=$('v5-vault-published').checked;
   const rawTime=clean('v5-vault-available');
   const time=rawTime?new Date(rawTime):null;
   if(!title||!body||title.length>140||body.length>4000){
     status('v5-vault-feedback','Preencha título e carta nos limites indicados.',true);return;
   }
   if(rawTime && (!time||Number.isNaN(time.getTime()))){
     status('v5-vault-feedback','A data de liberação é inválida.',true);return;
   }
   if(published&&!window.confirm('Confirmar a publicação desta carta no Cofre?'+
      (time&&time>new Date()?' Ela só ficará visível a partir da data escolhida.':' Ela ficará visível aos leitores imediatamente.'))){
      return;
   }
   const values={title,teaser,body,symbol,published,available_at:time?time.toISOString():null};
   const btn=$('v5-vault-save');btn.disabled=true;
   const query=id?db.from('addams_vault_entries').update(values).eq('id',id):
     db.from('addams_vault_entries').insert(values);
   const {error}=await query;
   btn.disabled=false;
   if(error){status('v5-vault-feedback','Não foi possível salvar: '+error.message,true);return;}
   clearVault();await loadVault();
   status('v5-vault-feedback',published?'Carta publicada conforme as condições escolhidas.':'Rascunho privado salvo.');
 });
 $('v5-vault-new')?.addEventListener('click',clearVault);
 $('v5-vault-refresh')?.addEventListener('click',loadVault);

 // Segredos marginais: pertencem ao capítulo, mas nunca modificam o manuscrito.
 function clearNote(){
   $('v5-margin-form')?.reset();
   $('v5-margin-id').value='';
   $('v5-margin-chapter').value='';
   $('v5-margin-position').value='50';
   $('v5-margin-title').focus();
 }
 function fillNote(v){
   $('v5-margin-id').value=v.id;
   $('v5-margin-chapter').value=v.chapter_slug;
   $('v5-margin-title').value=v.title;
   $('v5-margin-body').value=v.body;
   $('v5-margin-position').value=String([15,30,50,70,85].includes(v.after_percent)?v.after_percent:50);
   $('v5-margin-published').checked=Boolean(v.published);
   $('v5-margin-form').scrollIntoView({behavior:'smooth',block:'start'});
 }
 function updateChapters(){
   const select=$('v5-margin-chapter');
   if(!select)return;
   const previous=select.value;
   select.replaceChildren(new Option('Escolha um capítulo',''));
   chapters.forEach(ch=>select.add(new Option(
      'Capítulo '+String(ch.number).padStart(2,'0')+' — '+ch.title,ch.slug)));
   if(chapters.some(c=>c.slug===previous))select.value=previous;
 }
 function renderNotes(){
   const list=$('v5-margin-list');if(!list)return;
   list.replaceChildren();
   if(!notes.length){list.append(el('p','v5-admin-empty','Nenhuma confidência marginal criada ainda.'));return;}
   for(const note of notes){
     const chapter=chapters.find(c=>c.slug===note.chapter_slug);
     const row=el('article','v5-admin-item');
     const state=note.published?'Marcada para exibição no capítulo':'Rascunho privado';
     row.append(heading(note.title,
       (chapter?'Capítulo '+chapter.number+' — '+chapter.title:note.chapter_slug)+
       ' · '+note.after_percent+'% · '+state));
     row.append(buttons(()=>fillNote(note),async()=>{
       if(!window.confirm('Excluir definitivamente este segredo marginal?'))return;
       if(!await ensureOwner('v5-margin-feedback'))return;
       const {error}=await db.from('addams_margin_secrets').delete().eq('id',note.id);
       if(error){status('v5-margin-feedback','Não foi possível excluir: '+error.message,true);return;}
       if($('v5-margin-id').value===note.id)clearNote();
       await loadNotes();
       status('v5-margin-feedback','Segredo excluído. O texto do capítulo continua intacto.');
     }));
     list.append(row);
   }
 }
 async function loadNotes(){
   if(!await ensureOwner('v5-margin-feedback'))return;
   status('v5-margin-feedback','Consultando os segredos marginais...');
   const [chaptersRes,notesRes]=await Promise.all([
     db.from('chapters').select('number,slug,title').order('number',{ascending:true}),
     db.from('addams_margin_secrets')
       .select('id,chapter_slug,after_percent,title,body,published,created_at')
       .order('created_at',{ascending:false}).limit(200)
   ]);
   if(notesRes.error){unavailable('v5-margin-feedback');return;}
   if(chaptersRes.error){status('v5-margin-feedback','Não foi possível consultar capítulos.',true);return;}
   chapters=chaptersRes.data||[];notes=notesRes.data||[];
   updateChapters();renderNotes();
   status('v5-margin-feedback',notes.length+' segredo(s) guardado(s). Somente os publicados aparecem nas páginas liberadas.');
 }
 $('v5-margin-form')?.addEventListener('submit',async e=>{
   e.preventDefault();
   if(!await ensureOwner('v5-margin-feedback'))return;
   const id=clean('v5-margin-id'),chapter_slug=clean('v5-margin-chapter');
   const title=clean('v5-margin-title'),body=clean('v5-margin-body');
   const after_percent=Number(clean('v5-margin-position'));
   const published=$('v5-margin-published').checked;
   if(!chapters.some(c=>c.slug===chapter_slug)||!title||!body||
       title.length>140||body.length>1200||!Number.isInteger(after_percent)){
     status('v5-margin-feedback','Selecione o manuscrito e preencha o segredo corretamente.',true);return;
   }
   if(published&&!window.confirm('Revelar este segredo aos leitores do capítulo assim que o manuscrito estiver liberado?'))return;
   const payload={chapter_slug,title,body,after_percent,published};
   const button=$('v5-margin-save');button.disabled=true;
   const query=id?db.from('addams_margin_secrets').update(payload).eq('id',id):
     db.from('addams_margin_secrets').insert(payload);
   const {error}=await query;
   button.disabled=false;
   if(error){status('v5-margin-feedback','Não foi possível salvar: '+error.message,true);return;}
   clearNote();await loadNotes();
   status('v5-margin-feedback',published?'Segredo publicado; ficará visível somente no capítulo liberado.':'Segredo salvo como rascunho privado.');
 });
 $('v5-margin-new')?.addEventListener('click',clearNote);
 $('v5-margin-refresh')?.addEventListener('click',loadNotes);
 $('tab-vault')?.addEventListener('click',loadVault);
 $('tab-marginalia')?.addEventListener('click',loadNotes);
})();
