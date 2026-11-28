/* Ms. Addams | Editora das Experiências V6
 * Manuscritos e correspondências preexistentes não são alterados.
 */
(()=>{
'use strict';
const $=id=>document.getElementById(id),cfg=window.ADDAMS_CONFIG||{};
if(!$('v6-exp-form')||!window.supabase||!cfg.supabaseUrl||!cfg.supabasePublishableKey)return;
const db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey);
const el=(tag,cls,content)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=String(content);return n};
const typeNames={mirror:'Espelho das Entrelinhas',drawer:'Gaveta das Palavras Perdidas',aside:'O Outro Lado da História',doors:'Portas do Próximo Capítulo',mural:'Mural dos Ecos',welcome:'Carta para Quem Voltou'};
const explanations={
 mirror:'O leitor escolhe uma resposta e encontra a reflexão correspondente. Esta pergunta aparece dentro de um capítulo.',
 drawer:'O leitor escolhe uma palavra e abre o bilhete correspondente. A gaveta fica no Gabinete Secreto da página inicial.',
 aside:'Um bilhete extra fica escondido na margem de uma página. Use apenas uma opção, com o texto a revelar.',
 doors:'Mostre caminhos diferentes ao final do capítulo. Cada porta pode indicar um capítulo publicado ou escolher uma sugestão automaticamente.',
 mural:'Escolha trechos que os leitores poderão votar anonimamente ao final do capítulo. A contagem pública depende da migração V6.',
 welcome:'Personalize a mensagem mostrada discretamente aos visitantes que retornam após algumas horas. O texto não é exibido na primeira visita.'
};
const maxOptions={mirror:4,drawer:6,aside:1,doors:3,mural:3,welcome:0};
const minOptions={mirror:2,drawer:2,aside:1,doors:2,mural:2,welcome:0};
const examples={
 mirror:[
  {label:'Quero compreender melhor.',response:'Há respostas que chegam tarde demais; ainda assim, aprender a escutar a própria história pode transformar nossa maneira de seguir.'},
  {label:'Prefiro guardar em silêncio.',response:'O silêncio às vezes abriga. Mas nem sempre é nele que encontramos aquilo que precisamos dizer.'},
  {label:'Estou pronta para seguir.',response:'Seguir adiante não exige que esqueçamos. Exige que não entreguemos ao ontem todas as páginas de amanhã.'}
 ],
 drawer:[
  {label:'Saudade',response:'Algumas saudades não pedem retorno; pedem apenas espaço para existir sem nos impedir de viver.'},
  {label:'Coragem',response:'Ser corajosa também é reconhecer quando chegou a hora de mudar de direção.'},
  {label:'Medo',response:'Nem tudo aquilo que tememos está destinado a acontecer.'},
  {label:'Esperança',response:'Há histórias que florescem justamente depois de uma despedida.'}
 ],
 aside:[{label:'Revelação',response:''}],
 doors:[{label:'O que ainda dói',target_slug:''},{label:'O que preciso compreender',target_slug:''},{label:'O que quero deixar para trás',target_slug:''}],
 mural:[{label:''},{label:''},{label:''}],
 welcome:[]
};
const labels={
 mirror:['Escolha do leitor','Reflexão revelada'],drawer:['Palavra da gaveta','Bilhete revelado'],
 aside:['Marcador na margem','Confidência revelada'],doors:['Título da porta','Manuscrito de destino'],
 mural:['Trecho para votação',''],welcome:['','']
};
let chapters=[],items=[],editingVotes=0;
function status(message,bad=false){
 const node=$('v6-exp-feedback');if(!node)return;
 node.textContent=message;node.style.color=bad?'#eda9b4':'#d5bbc8';
}
async function author(){
 const {data:{session},error}=await db.auth.getSession();
 if(error||!session)return false;
 const {data, error:accessError}=await db.from('site_admins').select('user_id')
  .eq('user_id',session.user.id).maybeSingle();
 return !accessError&&Boolean(data);
}
function selectChapter(value){
 const picker=$('v6-exp-chapter');
 const previous=value===undefined?picker.value:value;
 picker.replaceChildren(new Option('Escolha um capítulo',''));
 chapters.forEach(ch=>picker.add(new Option(
   'Capítulo '+String(ch.number).padStart(2,'0')+' — '+ch.title,ch.slug
 )));
 if(chapters.some(ch=>ch.slug===previous))picker.value=previous;
}
function row(entry,index,kind){
 const outer=el('div','v6-exp-entry');outer.dataset.position=String(index);
 const title=el('div','v6-exp-entry-title');
 title.append(el('strong','','Opção '+(index+1)));
 if(index>=minOptions[kind]){
   const remove=el('button','outline-btn','Retirar');
   remove.type='button';
   remove.addEventListener('click',()=>{
     outer.remove();
     renumber();
   });
   title.append(remove);
 }
 outer.append(title);
 const label=el('label','admin-field',labels[kind][0]);
 const input=el('textarea','v6-entry-label');
 input.rows=kind==='mural'?3:2;
 input.maxLength=kind==='mural'?280:140;
 input.value=String(entry.label||'');
 input.placeholder=kind==='mural'?'Copie um trecho curto do manuscrito...':'Escreva aqui a opção...';
 label.append(input);outer.append(label);
 if(kind==='doors'){
   const linkLabel=el('label','admin-field',labels[kind][1]);
   const select=el('select','v6-entry-target');
   select.append(new Option('Sugestão automática, sem capítulo fixo',''));
   chapters.forEach(ch=>select.add(new Option('Capítulo '+ch.number+' — '+ch.title,ch.slug)));
   select.value=chapters.some(ch=>ch.slug===entry.target_slug)?entry.target_slug:'';
   linkLabel.append(select);outer.append(linkLabel);
 }else if(kind!=='mural'){
   const textLabel=el('label','admin-field',labels[kind][1]);
   const response=el('textarea','v6-entry-response');
   response.rows=3;response.maxLength=1200;
   response.placeholder='O que o leitor descobrirá quando escolher esta opção?';
   response.value=String(entry.response||'');
   textLabel.append(response);outer.append(textLabel);
 }
 return outer;
}
function renumber(){
 [...$('v6-exp-entries').children].forEach((node,i)=>{
   node.dataset.position=String(i);
   node.querySelector('strong').textContent='Opção '+(i+1);
 });
 updateAddButton();
}
function updateAddButton(){
 const kind=$('v6-exp-kind').value;
 $('v6-add-choice').hidden=['aside','welcome'].includes(kind);
 $('v6-add-choice').disabled=$('v6-exp-entries').children.length>=maxOptions[kind];
}
function drawEntries(entries){
 const kind=$('v6-exp-kind').value;
 const container=$('v6-exp-entries');
 container.replaceChildren();
 entries.slice(0,maxOptions[kind]).forEach((entry,i)=>container.append(row(entry,i,kind)));
 renumber();
}
function gather(){
 const kind=$('v6-exp-kind').value;
 return [...$('v6-exp-entries').children].map(child=>{
   const entry={label:child.querySelector('.v6-entry-label')?.value.trim()||''};
   if(kind==='doors')entry.target_slug=child.querySelector('.v6-entry-target')?.value||'';
   else if(kind!=='mural')entry.response=child.querySelector('.v6-entry-response')?.value.trim()||'';
   return entry;
 });
}
function setKind(kind,resetChoices=true){
 const chapterPicker=$('v6-exp-chapter');
 chapterPicker.disabled=['drawer','welcome'].includes(kind);
 chapterPicker.required=!['drawer','doors','welcome'].includes(kind);
 if(['drawer','welcome'].includes(kind))chapterPicker.value='';
 document.querySelector('.v6-position-control').hidden=!['mirror','aside'].includes(kind);
 document.querySelector('.v6-answers-title').hidden=kind==='welcome';
 $('v6-exp-entries').hidden=kind==='welcome';
 $('v6-exp-kind-help').textContent=explanations[kind];
 $('v6-answers-heading').textContent=kind==='mural'?'Trechos do mural':kind==='doors'?'Portas e destinos':'Escolhas e reflexões';
 $('v6-exp-choice-help').hidden=kind==='welcome';
 $('v6-exp-choice-help').textContent=kind==='mural'
   ?'Insira de 2 a 3 trechos curtos de um manuscrito. A autora deve verificar a citação exata.'
   :kind==='doors'?'De 2 a 3 portas. Você pode vincular um capítulo ou usar uma sugestão automática.'
   :kind==='aside'?'Escreva uma única confidência inédita para mostrar na margem do capítulo.'
   :'De 2 a '+maxOptions[kind]+' opções. Cada escolha deve ter uma reflexão exclusiva.';
 if(resetChoices){
   $('v6-exp-title').value=typeNames[kind];
   $('v6-exp-prompt').value='';
   drawEntries(examples[kind].map(x=>({...x})));
 }
 updateAddButton();
}
function newItem(){
 $('v6-exp-form').reset();
 $('v6-exp-id').value='';
 $('v6-exp-kind').value='mirror';
 selectChapter('');
 editingVotes=0;
 setKind('mirror');
 status('Novo rascunho. Preencha as escolhas e salve; nada será publicado sem sua confirmação.');
}
function editItem(entry){
 $('v6-exp-id').value=entry.id;
 $('v6-exp-kind').value=entry.kind;
 selectChapter(entry.chapter_slug||'');
 $('v6-exp-title').value=entry.title||'';
 $('v6-exp-prompt').value=entry.prompt||'';
 $('v6-exp-position').value=String([25,50,75].includes(entry.position_pct)?entry.position_pct:50);
 $('v6-exp-published').checked=Boolean(entry.published);
 setKind(entry.kind,false);
 drawEntries(Array.isArray(entry.entries)?entry.entries:[]);
 if(entry.kind==='mural'&&entry.published){
   editingVotes=1;
   status('Atenção: se alterar a ordem das frases de um mural já votado, os votos existentes continuarão associados à posição da opção.');
 }else{editingVotes=0;status('Editando '+typeNames[entry.kind]+'.');}
 $('v6-exp-form').scrollIntoView({block:'start',behavior:'smooth'});
}
function statusChip(item){
 const state=item.published?'Publicado':'Rascunho privado';
 const ch=chapters.find(c=>c.slug===item.chapter_slug);
 return typeNames[item.kind]+' · '+(ch?'Capítulo '+ch.number:['drawer','welcome'].includes(item.kind)?'Página inicial':'Todas as leituras')+' · '+state;
}
function drawList(){
 const root=$('v6-exp-list');root.replaceChildren();
 if(!items.length){root.append(el('p','v6-admin-empty','Nenhuma experiência criada. Comece pelo Espelho ou pela Gaveta.'));return;}
 items.forEach(item=>{
   const article=el('article','v6-admin-item');
   const text=el('div','');
   text.append(el('h4','',item.title),el('p','',statusChip(item)));
   const actions=el('div','v6-admin-actions');
   const edit=el('button','outline-btn','Editar');edit.type='button';
   edit.addEventListener('click',()=>editItem(item));
   const remove=el('button','outline-btn danger','Excluir');remove.type='button';
   remove.addEventListener('click',async()=>{
     if(!await author()){status('Acesso restrito à autora.',true);return;}
     if(!window.confirm('Excluir definitivamente “'+item.title+'”? Não altera os capítulos, mas as votações deste Mural também serão excluídas.'))return;
     const {error}=await db.from('addams_experiences_v6').delete().eq('id',item.id);
     if(error){status('Não foi possível excluir: '+error.message,true);return;}
     if($('v6-exp-id').value===item.id)newItem();
     await load();
     status('Experiência excluída. Manuscritos preservados.');
   });
   actions.append(edit,remove);article.append(text,actions);root.append(article);
 });
}
async function load(){
 if(!await author()){status('Entre com a conta da autora para administrar experiências.',true);return;}
 status('Consultando experiências…');
 const [c,records]=await Promise.all([
   db.from('chapters').select('slug,title,number').order('number',{ascending:true}),
   db.from('addams_experiences_v6')
     .select('id,kind,chapter_slug,title,prompt,entries,position_pct,sort_order,published,created_at')
     .order('created_at',{ascending:false}).limit(200)
 ]);
 if(c.error){status('Não foi possível consultar manuscritos: '+c.error.message,true);return;}
 chapters=c.data||[];
 const previous=$('v6-exp-chapter').value;
 selectChapter(previous);
 if(records.error){
   status('Execute o arquivo db/biblioteca-v6.sql no SQL Editor do Supabase. Detalhe: '+records.error.message,true);
   return;
 }
 items=records.data||[];drawList();
 status(items.length+' experiência(s) no seu Gabinete. Apenas as publicadas aparecem para os leitores.');
}
$('v6-exp-kind').addEventListener('change',()=>{
 const kind=$('v6-exp-kind').value;setKind(kind);
});
$('v6-add-choice').addEventListener('click',()=>{
 const kind=$('v6-exp-kind').value;
 const container=$('v6-exp-entries');
 if(container.children.length>=maxOptions[kind])return;
 container.append(row({},container.children.length,kind));renumber();
});
$('v6-exp-new').addEventListener('click',newItem);
$('v6-refresh').addEventListener('click',load);
$('tab-experiences')?.addEventListener('click',load);
$('v6-exp-form').addEventListener('submit',async event=>{
 event.preventDefault();
 if(!await author()){status('Acesso não autorizado.',true);return;}
 const kind=$('v6-exp-kind').value;
 const chapter_slug=$('v6-exp-chapter').value||null;
 if(kind!=='drawer'&&kind!=='doors'&&!chapter_slug){
   status('Selecione o manuscrito para esta experiência.',true);return;
 }
 if(['drawer','welcome'].includes(kind)&&chapter_slug){status('Esta experiência pertence à página inicial.',true);return;}
 const entries=gather();
 if(entries.length<minOptions[kind]||entries.length>maxOptions[kind]){
   status('Quantidade de opções inválida para este tipo de experiência.',true);return;
 }
 if(entries.some(x=>!x.label||x.label.length>280||
    (kind!=='doors'&&kind!=='mural'&&(!x.response||x.response.length>1200)))){
   status('Preencha as opções e as reflexões. Nenhuma pode ficar vazia.',true);return;
 }
 if(kind==='doors'&&entries.some(x=>x.target_slug&&!chapters.some(ch=>ch.slug===x.target_slug))){
   status('Escolha um capítulo válido para cada porta.',true);return;
 }
 const id=$('v6-exp-id').value;
 const published=$('v6-exp-published').checked;
 if(editingVotes&&kind==='mural'&&!window.confirm(
  'Ao alterar um mural já votado, os votos antigos permanecerão nas posições de escolha. Deseja continuar?'))return;
 if(published&&!window.confirm('Publicar esta experiência para os leitores? Ela ficará visível imediatamente nos locais indicados.'))return;
 const payload={
   kind,chapter_slug:['drawer','welcome'].includes(kind)?null:chapter_slug,
   title:$('v6-exp-title').value.trim(),
   prompt:$('v6-exp-prompt').value.trim(),
   position_pct:Number($('v6-exp-position').value)||50,
   entries,published
 };
 if(payload.title.length<2||payload.title.length>140||payload.prompt.length>650){
   status('Título ou introdução fora do limite.',true);return;
 }
 const button=$('v6-exp-save');button.disabled=true;
 const q=id?db.from('addams_experiences_v6').update(payload).eq('id',id):
    db.from('addams_experiences_v6').insert(payload);
 const {error}=await q;
 button.disabled=false;
 if(error){status('Falha ao salvar: '+error.message,true);return;}
 newItem();await load();
 status(published?'Experiência publicada. Confira no site público.':'Rascunho privado salvo com sucesso.');
});
newItem();
})();
