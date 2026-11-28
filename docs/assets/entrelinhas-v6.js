/* Ms. Addams · Universo Literário V6
 * Controles de leitura; somente conteúdo publicável conforme políticas RLS do Supabase.
 * Não coleta nomes, e-mails, IPs, perfil de leitor ou localização.
 */
(()=>{
'use strict';
const page=document.body?.dataset.page;
if(page!=='home'&&page!=='chapter')return;
const config=window.ADDAMS_CONFIG||{};
const db=config.supabaseUrl&&config.supabasePublishableKey&&window.supabase
 ?window.supabase.createClient(config.supabaseUrl,config.supabasePublishableKey,
  {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}):null;
const $=id=>document.getElementById(id);
const el=(tag,cls,content)=>{
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(content!==undefined)node.textContent=String(content);
 return node;
};
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const readLocal=key=>{try{return localStorage.getItem(key)}catch{return null}};
const saveLocal=(key,val)=>{try{localStorage.setItem(key,String(val))}catch(_){}};
const mood=x=>window.ADDAMS_FEELINGS?.effective(x)||x.feeling_theme||'outros';
const safeSlug=x=>/^[a-z0-9-]{1,140}$/.test(String(x||''))?x:'';
const defaultDrawer=[
 {label:'Saudade',response:'Há ausências que já não pedem um reencontro. Pedem apenas que aprendamos a guardar a lembrança sem habitar nela.'},
 {label:'Coragem',response:'Às vezes, a coragem não faz barulho. É simplesmente a decisão silenciosa de não abandonar a nós mesmos.'},
 {label:'Medo',response:'Nem todo receio é uma previsão. Algumas sombras pertencem a histórias que já terminaram.'},
 {label:'Esperança',response:'Recomeçar não exige que o ontem desapareça; exige apenas que ele deixe de decidir por nós.'}
];
const defaultMirror={
 title:'O Espelho das Entrelinhas',
 prompt:'Quando uma história parece falar da sua vida, o que você faz com aquilo que sente?',
 entries:[
  {label:'Procuro compreender o que aconteceu.',response:'Buscar respostas pode nos trazer clareza. Mas nem toda história encontrará uma explicação, e ainda assim podemos encontrar paz.'},
  {label:'Guardo tudo em silêncio.',response:'O silêncio às vezes protege. Outras vezes, nos impede de descobrir que não precisamos atravessar tudo sozinhos.'},
  {label:'Tento encontrar um novo caminho.',response:'Seguir em frente não significa fingir que nada doeu. Significa reconhecer que ainda há páginas por escrever.'}
 ]
};
const defaultDoors=[
 {label:'O que ainda dói',feeling:'desilusoes'},
 {label:'O que preciso compreender',feeling:'autoconhecimento'},
 {label:'O que quero deixar para trás',feeling:'recomecos'}
];
function opts(item){return Array.isArray(item?.entries)?item.entries.filter(x=>x&&typeof x==='object').slice(0,8):[];}
function publishedQuery(q){return q.or('and(published.eq.true,scheduled_at.is.null),scheduled_at.lte.'+new Date().toISOString());}
async function readChapters(){
 if(!db)return [];
 const {data,error}=await publishedQuery(
   db.from('chapters').select('number,title,slug,feeling_theme,published_at,published,scheduled_at')
 ).order('number',{ascending:true});
 return error?[]:(data||[]).filter(x=>safeSlug(x.slug));
}
async function experiences(chapterSlug){
 if(!db)return [];
 let q=db.from('addams_experiences_v6')
   .select('id,kind,chapter_slug,title,prompt,entries,position_pct,sort_order')
   .eq('published',true).order('sort_order',{ascending:true});
 if(chapterSlug)q=q.or('chapter_slug.eq.'+chapterSlug+',chapter_slug.is.null');
 else q=q.is('chapter_slug',null);
 const {data,error}=await q;
 return error?[]:(data||[]);
}
function modal(){
 const d=el('dialog','v6-literary-dialog');
 d.setAttribute('aria-labelledby','v6-literary-title');
 const sheet=el('div','v6-dialog-paper');
 const close=el('button','v6-dialog-close','×');
 close.type='button';close.setAttribute('aria-label','Fechar reflexão');
 const kicker=el('span','v6-kicker','✧ UMA DESCOBERTA ENTRE AS LINHAS');
 const title=el('h2','','Uma pergunta');title.id='v6-literary-title';
 const prompt=el('p','','');
 const controls=el('div','v6-dialog-choices');
 const response=el('div','v6-dialog-response');response.hidden=true;
 sheet.append(close,kicker,title,prompt,controls,response);d.append(sheet);document.body.append(d);
 let opener=null;
 function hide(){
   if(d.open&&typeof d.close==='function')d.close();
   else d.removeAttribute('open');
   if(opener?.isConnected)opener.focus();
   opener=null;
 }
 close.addEventListener('click',hide);
 d.addEventListener('click',ev=>{if(ev.target===d)hide()});
 d.addEventListener('close',()=>{if(opener?.isConnected)opener.focus();opener=null});
 return {
  show({heading,description,entries,trigger,oneNote=false}){
   opener=trigger;
   title.textContent=heading;
   prompt.textContent=description||'Uma anotação guardada nas entrelinhas.';
   controls.replaceChildren();response.replaceChildren();response.hidden=true;
   if(oneNote){
     response.append(el('span','','✧ UMA CONFIDÊNCIA'));
     response.append(el('p','',entries[0]?.response||''));
     response.hidden=false;
   }else entries.forEach((choice,index)=>{
     const b=el('button','',choice.label||'Escolha '+(index+1));
     b.type='button';b.setAttribute('aria-pressed','false');
     b.addEventListener('click',()=>{
       controls.querySelectorAll('button').forEach(node=>node.setAttribute('aria-pressed',String(node===b)));
       response.replaceChildren(el('span','','✧ UMA REFLEXÃO DE MS. ADDAMS'),
         el('p','',choice.response||'Há sempre mais de uma maneira de atravessar uma história.'));
       response.hidden=false;
     });
     controls.append(b);
   });
   if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');
   if(oneNote)close.focus();
   else controls.querySelector('button')?.focus();
  }
 };
}
function addReturnLetter(chapters,custom){
 const holder=$('v6-return-letter');
 if(!holder)return;
 const storage='msaddams_last_visit_v6';
 const current=Date.now(),previous=Number(readLocal(storage)||0);
 saveLocal(storage,current);
 if(!previous||!Number.isFinite(previous)||current-previous<6*3600000||
     current-previous>360*24*3600000)return;
 try{if(sessionStorage.getItem('msaddams_return_hidden_v6')==='1')return}catch(_){}
 const recent=[...chapters].sort((a,b)=>{
   const ax=Date.parse(a.published_at||'')||0,bx=Date.parse(b.published_at||'')||0;
   return bx-ax;
 })[0];
 const publishedAt=Date.parse(recent?.published_at||'');
 const fresh=Number.isFinite(publishedAt)&&publishedAt>previous;
 const inner=el('div','v6-return-inner'),copy=el('div','v6-return-copy');
 copy.append(el('span','v6-kicker','✧ UMA CARTA PARA QUEM VOLTOU'));
 copy.append(el('strong','',custom?.title||'Há histórias que reconhecem seu retorno.'));
 copy.append(el('p','',custom?.prompt||(fresh&&recent
   ?'Um novo manuscrito encontrou seu lugar na biblioteca desde sua última visita.'
   :'O mundo das entrelinhas continua aqui. Talvez hoje você encontre algo diferente.')));
 const actions=el('div','v6-return-actions');
 const link=el('a','',fresh&&recent?'Descobrir o novo manuscrito ↗':'Revisitar os manuscritos ↗');
 link.href=fresh&&recent?'capitulo.html?slug='+encodeURIComponent(recent.slug):'#biblioteca';
 const close=el('button','v6-return-close','×');
 close.type='button';close.setAttribute('aria-label','Ocultar carta de boas-vindas');
 close.addEventListener('click',()=>{holder.hidden=true;try{sessionStorage.setItem('msaddams_return_hidden_v6','1')}catch(_){}});
 actions.append(link,close);inner.append(copy,actions);holder.append(inner);holder.hidden=false;
}
function renderDrawer(configured){
 const controls=$('v6-drawer-choices'),reveal=$('v6-drawer-reveal');
 if(!controls||!reveal)return;
 const choices=opts(configured).filter(c=>c.label&&c.response);
 const items=choices.length?choices:defaultDrawer;
 controls.replaceChildren();reveal.replaceChildren();reveal.hidden=true;
 const top=$('v6-drawer-heading');
 if(top&&configured?.title)top.textContent=configured.title;
 const intro=$('v6-drawer-widget')?.querySelector('.v6-drawer-top p');
 if(intro&&configured?.prompt)intro.textContent=configured.prompt;
 items.slice(0,6).forEach(item=>{
   const button=el('button','',item.label);
   button.type='button';button.setAttribute('aria-pressed','false');
   button.addEventListener('click',()=>{
     controls.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===button)));
     reveal.replaceChildren(el('p','',item.response),el('small','','— Entre as linhas'));
     reveal.hidden=false;
   });
   controls.append(button);
 });
}
async function home(){
 const [chapters,records]=await Promise.all([readChapters(),experiences()]);
 renderDrawer(records.find(x=>x.kind==='drawer'));
 addReturnLetter(chapters,records.find(x=>x.kind==='welcome'));
}
if(page==='home'){home();return;}

const slug=safeSlug(new URLSearchParams(location.search).get('slug'));
const root=$('chapter-content');
if(!slug||!root)return;
const dialog=modal();
function placeReveal(leaf,name,handler){
 const panel=el('div','v6-reader-edge');
 const b=el('button','',name);b.type='button';
 b.addEventListener('click',()=>handler(b));
 panel.append(b);
 leaf.insertBefore(panel,leaf.firstChild);
}
function previewExcerpts(leaves){
 const candidates=[];
 const seen=new Set();
 leaves.forEach(leaf=>{
   const paragraphs=[...leaf.querySelectorAll(':scope > p')];
   for(const p of paragraphs){
     let text=String(p.textContent||'').replace(/\s+/g,' ').trim();
     if(text.length<65||text.length>500)continue;
     const cut=text.search(/[.!?](?:\s|$)/);
     if(cut>55)text=text.slice(0,cut+1);
     if(text.length>160)text=text.slice(0,157).trimEnd()+'…';
     if(text.length<55||seen.has(text))continue;
     seen.add(text);candidates.push(text);break;
   }
 });
 if(candidates.length<3)return [];
 return [candidates[0],candidates[Math.floor(candidates.length/2)],candidates[candidates.length-1]]
  .filter((x,i,a)=>a.indexOf(x)===i).slice(0,3);
}
function selectLeaf(leaves,pct){
 const n=Math.max(0,Math.min(leaves.length-1,Math.round((pct/100)*(leaves.length-1))));
 return leaves[n];
}
function sectionTitle(cls,kicker,title,prompt){
 const box=el('section','v6-finish-block '+cls);
 box.append(el('span','v6-kicker',kicker),el('h2','',title),el('p','',prompt));
 return box;
}
function renderDoors(rail,record,chapters){
 const filtered=chapters.filter(c=>c.slug!==slug);
 if(!filtered.length)return;
 const choices=opts(record).filter(c=>c.label).slice(0,3);
 const doors=choices.length?choices:defaultDoors;
 const block=sectionTitle('v6-doors-block','✧ UM CONVITE PARA CONTINUAR',
   record?.title||'As Portas do Próximo Capítulo',
   record?.prompt||'Qual caminho sua próxima leitura deveria seguir?');
 const grid=el('div','v6-door-grid');
 const used=new Set();
 doors.forEach((choice,index)=>{
   const candidate=filtered.find(c=>c.slug===safeSlug(choice.target_slug))||
     filtered.find(c=>mood(c)===(choice.feeling||['desilusoes','autoconhecimento','recomecos'][index])&&!used.has(c.slug))||
     filtered.find(c=>!used.has(c.slug))||filtered[index%filtered.length];
   if(!candidate)return;
   used.add(candidate.slug);
   const link=el('a','v6-door-card');
   link.href='capitulo.html?slug='+encodeURIComponent(candidate.slug);
   link.setAttribute('aria-label',(choice.label||'Próxima história')+': '+candidate.title);
   link.append(el('i','','⚿'),el('span','',choice.label||'Outra história'),
     el('small','',candidate.title));
   grid.append(link);
 });
 if(!grid.children.length)return;
 block.append(grid);rail.append(block);
}
async function renderMural(rail,record,leaves){
 const curated=opts(record).filter(x=>x.label).slice(0,3);
 const candidateTexts=previewExcerpts(leaves);
 const options=curated.length>=2?curated.map(x=>x.label)
   :candidateTexts;
 if(options.length<2)return;
 const server=Boolean(record?.id&&curated.length>=2&&db);
 const block=sectionTitle('v6-mural-block','✧ UM ECO ENTRE LEITORES',
   record?.title||'O Mural dos Ecos',
   record?.prompt||'Qual trecho ficou com você depois desta leitura?');
 const controls=el('div','v6-mural-choices');
 const feedback=el('p','v6-mural-feedback',
   server?'Uma escolha anônima por navegador. Você pode mudar sua opção.':
   'Guarde a frase que mais lhe marcou neste navegador. A contagem coletiva será ativada quando a autora configurar o Mural.');
 let totals=null;
 const localKey='msaddams_mural_choice_v6:'+(record?.id||slug);
 let current=Number(readLocal(localKey));
 if(![0,1,2].includes(current)||!readLocal(localKey))current=-1;
 const render=()=>{
   controls.replaceChildren();
   options.forEach((quote,i)=>{
     const b=el('button','',quote);b.type='button';
     b.setAttribute('aria-pressed',String(i===current));
     if(totals){
       const counts=Array.isArray(totals.counts)?totals.counts:[];
       const count=Number(counts[i])||0,total=Number(totals.total)||0;
       const pct=total?Math.round(count/total*100):0;
       const meter=el('div','v6-mural-result'),bar=el('i');
       bar.style.width=pct+'%';meter.append(bar);
       b.append(el('small','',count+' eco(s) · '+pct+'%'),meter);
     }else if(i===current){b.append(el('small','','♡ Sua escolha'));}
     b.addEventListener('click',async()=>{
       current=i;saveLocal(localKey,String(i));render();
       if(server){
         try{
           const tokenKey='msaddams_mural_token_v6:'+record.id;
           let token=readLocal(tokenKey);
           if(!/^[0-9a-f-]{36}$/i.test(token||'')){
             token=crypto.randomUUID();saveLocal(tokenKey,token);
           }
           const result=await db.rpc('addams_mural_vote_v6',{
             p_experience:record.id,p_token:token,p_choice:i
           });
           if(result.error)throw result.error;
           totals=result.data;
           feedback.textContent='Obrigada por deixar seu eco nas entrelinhas. Os percentuais mostram escolhas de navegadores, não pessoas únicas.';
         }catch(_){feedback.textContent='Sua escolha ficou guardada neste navegador. Não foi possível atualizar os totais agora.';}
       }else feedback.textContent='Sua escolha foi guardada neste navegador, sem cadastro.';
       render();
     });
     controls.append(b);
   });
 };
 render();
 if(server){
   try{
     const {data,error}=await db.rpc('addams_mural_totals_v6',{p_experience:record.id});
     if(!error&&data){totals=data;render();}
   }catch(_){}
 }
 block.append(controls,feedback);rail.append(block);
}
async function chapter(){
 const [records,chapters]=await Promise.all([experiences(slug),readChapters()]);
 const choose=(kind)=>records.find(r=>r.kind===kind&&r.chapter_slug===slug)||
   records.find(r=>r.kind===kind&&!r.chapter_slug);
 const mirror=choose('mirror')||defaultMirror;
 const authoredAsides=records.filter(r=>r.kind==='aside'&&r.chapter_slug===slug);
 const chapterTitle=(chapters.find(x=>x.slug===slug)?.title||'').toLowerCase();
 const exampleAside=chapterTitle.includes('amizade')
  ?'Reconhecer que uma amizade se tornou conveniência não significa deixar de desejar o bem ao outro. Significa aprender que amor e disponibilidade não são a mesma coisa.'
  :chapterTitle.includes('medo')
  ?'Às vezes o medo toma emprestada a voz da intuição. A diferença aparece quando conseguimos perguntar se estamos reagindo ao presente ou apenas a uma lembrança.'
  :chapterTitle.includes('coração')
  ?'Nem todo coração ferido deseja deixar de amar. Às vezes, tudo o que procura é uma maneira de continuar sensível sem permitir que o machuquem da mesma forma.'
  :chapterTitle.includes('desventura')
  ?'Algumas desventuras não começam quando algo dá errado, mas no instante em que percebemos quanto tempo passamos tentando não enxergar aquilo que já estava diante de nós.'
  :'Algumas histórias terminam em palavras. Outras continuam como perguntas que ainda não aprendemos a responder.';
 const aside=authoredAsides.length?authoredAsides:[{
   kind:'aside',title:'O Outro Lado da História',
   prompt:'Uma reflexão complementar — não é um trecho do manuscrito original.',
   position_pct:68,entries:[{label:'Entrelinhas',response:exampleAside}]
 }];
 let configured=false;
 async function setup(paper){
   if(configured)return;
   const leaves=[...paper.querySelectorAll(':scope > .reader-leaf')]
     .filter(x=>!x.classList.contains('cover-page')&&!x.classList.contains('reader-ending-page'));
   if(!leaves.length)return;
   configured=true;
   const mirrorEntries=opts(mirror).filter(x=>x.label&&x.response);
   const answers=mirrorEntries.length?mirrorEntries:defaultMirror.entries;
   const mirrorLeaf=selectLeaf(leaves,Number(mirror.position_pct)||50);
   placeReveal(mirrorLeaf,'✧ Olhe no Espelho das Entrelinhas',trigger=>dialog.show({
     heading:mirror.title||defaultMirror.title,description:mirror.prompt||defaultMirror.prompt,
     entries:answers,trigger
   }));
   aside.slice(0,4).forEach(note=>{
     const entry=opts(note)[0];
     if(!entry?.response)return;
     const leaf=selectLeaf(leaves,Number(note.position_pct)||60);
     placeReveal(leaf,'✧ Mas existe algo que não contei…',trigger=>dialog.show({
       heading:note.title||'O Outro Lado da História',description:note.prompt||'Uma anotação reservada da autora.',
       entries:[entry],trigger,oneNote:true
     }));
   });
   const rail=el('div','v6-finish-rail');rail.hidden=true;
   rail.setAttribute('aria-label','Experiências após a leitura');
   root.append(rail);
   renderDoors(rail,choose('doors'),chapters);
   await renderMural(rail,choose('mural'),leaves);
   const refresh=state=>{
     if(!state||state.slug!==slug)return;
     const visible=Boolean(state.completed);
     rail.hidden=!visible;
   };
   document.addEventListener('msaddams:reader-page',ev=>refresh(ev.detail));
   refresh(window.ADDAMS_READER_STATE);
 }
 const existing=root.querySelector('.reading-paper.real-page-turn');
 if(existing){setup(existing);return;}
 const observer=new MutationObserver(()=>{
   const paper=root.querySelector('.reading-paper.real-page-turn');
   if(paper){observer.disconnect();setup(paper);}
 });
 observer.observe(root,{childList:true,subtree:true});
}
chapter();
})();
