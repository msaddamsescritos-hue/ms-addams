/* Ms. Addams | Segredos nas margens do livro V5
 * Revela somente notas publicadas em capítulos liberados. Não modifica os parágrafos.
 */
(()=>{
 'use strict';
 if(document.body.dataset.page!=='chapter')return;
 const cfg=window.ADDAMS_CONFIG||{};
 const root=document.getElementById('chapter-content');
 const slug=new URLSearchParams(location.search).get('slug')||'';
 if(!root||!/^[a-z0-9-]{1,140}$/.test(slug)||!cfg.supabaseUrl||
     !cfg.supabasePublishableKey||!window.supabase)return;
 const db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey,{
   auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const create=(tag,cls,value)=>{
   const n=document.createElement(tag);
   if(cls)n.className=cls;
   if(value!==undefined)n.textContent=String(value);
   return n;
 };
 let loaded=false,opener=null;
 const dialog=create('dialog','v5-margin-dialog');
 dialog.setAttribute('aria-labelledby','v5-margin-dialog-heading');
 const sheet=create('div','v5-margin-sheet');
 const close=create('button','v5-margin-close','×');
 close.type='button';close.setAttribute('aria-label','Fechar segredo marginal');
 const overline=create('span','v5-margin-overline','✧ UMA ANOTAÇÃO ENTRE AS MARGENS');
 const title=create('h2','','Um segredo entre as linhas');
 title.id='v5-margin-dialog-heading';
 const body=create('p','v5-margin-content','');
 sheet.append(close,overline,title,body);dialog.append(sheet);
 document.body.append(dialog);
 function closeDialog(){
   if(typeof dialog.close==='function'&&dialog.open)dialog.close();
   else dialog.removeAttribute('open');
   opener?.focus();opener=null;
 }
 close.addEventListener('click',closeDialog);
 dialog.addEventListener('click',event=>{if(event.target===dialog)closeDialog()});
 dialog.addEventListener('close',()=>{opener?.focus();opener=null});
 function reveal(note,trigger){
   opener=trigger;
   title.textContent=note.title;
   body.textContent=note.body;
   if(typeof dialog.showModal==='function')dialog.showModal();
   else dialog.setAttribute('open','');
   close.focus();
 }
 async function decorate(paper){
   if(loaded)return;loaded=true;
   const leaves=[...paper.querySelectorAll(':scope > .reader-leaf')]
     .filter(leaf=>!leaf.classList.contains('cover-page')&&!leaf.classList.contains('reader-ending-page'));
   if(!leaves.length)return;
   const {data,error}=await db.from('addams_margin_secrets')
     .select('id,after_percent,title,body').eq('chapter_slug',slug)
     .eq('published',true).order('after_percent',{ascending:true});
   // Nenhum marcador se o SQL ainda não tiver sido executado.
   if(error||!data?.length)return;
   const total=leaves.length;
   data.forEach((note,index)=>{
     const pct=Math.max(10,Math.min(90,Number(note.after_percent)||50));
     const position=Math.max(0,Math.min(total-1,Math.round((pct/100)*(total-1))));
     const leaf=leaves[position];
     let tray=leaf.querySelector('.v5-margin-markers');
     if(!tray){
       tray=create('div','v5-margin-markers');
       tray.setAttribute('aria-label','Segredos da autora nesta página');
       leaf.insertBefore(tray,leaf.firstChild);
     }
     const button=create('button','v5-margin-marker','✧ Nota secreta '+(index+1));
     button.type='button';
     button.setAttribute('aria-label','Revelar nota da autora: '+note.title);
     button.addEventListener('click',()=>reveal(note,button));
     tray.append(button);
   });
 }
 const now=root.querySelector('.reading-paper.real-page-turn');
 if(now){decorate(now);return}
 const observer=new MutationObserver(()=>{
   const paper=root.querySelector('.reading-paper.real-page-turn');
   if(paper){observer.disconnect();decorate(paper)}
 });
 observer.observe(root,{childList:true,subtree:true});
})();
