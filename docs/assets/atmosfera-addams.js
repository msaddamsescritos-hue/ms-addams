/* Ms. Addams | Atmosfera cinematográfica da página inicial.
 * Apenas apresentação. Sem rede, rastreamento, cookies ou manipulação de manuscritos.
 */
(() => {
  'use strict';
  if (document.body?.dataset.page !== 'home') return;
  const hero = document.querySelector('.hero');
  const content = hero?.querySelector('.hero-content');
  const grid = document.getElementById('chapters');
  if (!hero || !content) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)');
  const create = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = String(value);
    return node;
  };

  // Foco luminotécnico e poeira de papel: elementos exclusivamente decorativos.
  const glow = create('div', 'hero-glow');
  glow.setAttribute('aria-hidden', 'true');
  hero.insertBefore(glow,hero.firstChild);
  const dust = create('div','addams-dust');
  dust.setAttribute('aria-hidden','true');
  if (!reduced.matches) {
    const particles = [
      [12,24,2.3,8,-3],[24,68,1.9,11,-5],[34,18,1.6,10,-1],
      [68,22,2.1,13,-8],[80,62,2.7,9,-3],[89,31,1.5,12,-6],
      [45,82,1.6,10,-2],[57,12,1.9,14,-7]
    ];
    particles.forEach(([x,y,size,duration,delay])=>{
      const mote=create('i','addams-mote');
      for(const [property,value] of [
        ['--dust-x',x+'%'],['--dust-y',y+'%'],
        ['--dust-size',size+'px'],['--dust-duration',duration+'s'],['--dust-delay',delay+'s']
      ]) mote.style.setProperty(property,value);
      dust.append(mote);
    });
  }
  hero.insertBefore(dust,content);

  // Convite interativo: a carta só contém material já público na biblioteca.
  const invitation=create('button','addams-seal-trigger');
  invitation.type='button';
  invitation.setAttribute('aria-haspopup','dialog');
  invitation.setAttribute('aria-controls','addams-secret-letter');
  invitation.setAttribute('aria-label','Abrir uma carta selada de Ms. Addams');
  invitation.append(create('span','addams-seal-stamp','✦'));
  const invitationLabel=create('span','addams-seal-label');
  invitationLabel.append(create('strong','','UMA CARTA PARA VOCÊ'));
  invitationLabel.append(create('span','','Rompa o selo e descubra uma história'));
  invitation.append(invitationLabel);
  content.append(invitation);
  const cue=create('div','addams-scroll-cue','DESLIZE PARA DESCOBRIR');
  cue.setAttribute('aria-hidden','true');
  hero.append(cue);

  const dialog=create('dialog','addams-letter-dialog');
  dialog.id='addams-secret-letter';
  dialog.setAttribute('aria-labelledby','addams-letter-heading');
  dialog.setAttribute('aria-modal','true');
  const inner=create('div','addams-letter-inner');
  const close=create('button','addams-letter-close','×');
  close.type='button';
  close.setAttribute('aria-label','Fechar a carta');
  close.addEventListener('click',()=>dialog.close());
  inner.append(close);
  inner.append(create('span','addams-letter-eyebrow','✧ UMA CARTA ENTRE AS LINHAS ✧'));
  const title=create('h2','','Uma história espera por você');
  title.id='addams-letter-heading';
  inner.append(title);
  inner.append(create('p','addams-letter-copy',
    'Nem toda história precisa de um rosto para ser verdadeira.'));
  const featuredTitle=create('h3','addams-letter-chapter','Um manuscrito ainda por descobrir');
  const featuredExcerpt=create('p','addams-letter-excerpt','Algumas palavras merecem ser encontradas no momento certo.');
  const featuredLink=create('a','addams-letter-link','Descobrir manuscrito ↗');
  featuredLink.href='#biblioteca';
  inner.append(featuredTitle,featuredExcerpt,featuredLink);
  dialog.append(inner);
  document.body.append(dialog);

  function updateInvitation() {
    const cards=grid ? Array.from(grid.querySelectorAll('article.chapter-card')) : [];
    const published=cards.filter(card=>card.querySelector('a[href*="capitulo.html?slug="]'));
    if(!published.length) {
      featuredTitle.textContent='A biblioteca das desventuras';
      featuredExcerpt.textContent='Cada manuscrito guarda uma pergunta que talvez você também tenha feito.';
      featuredLink.href='#biblioteca';
      featuredLink.textContent='Explorar biblioteca ↗';
      return;
    }
    // Seleciona a última publicação exibida, sem consultar rascunhos ou dados privados.
    const latest=published[published.length-1];
    featuredTitle.textContent=(latest.querySelector('h3')?.textContent||'Um manuscrito').trim();
    const summary=Array.from(latest.querySelectorAll('p'))
      .find(p=>!p.classList.contains('reading-time'));
    featuredExcerpt.textContent=(summary?.textContent||'Há uma história esperando por você.').trim().slice(0,220);
    featuredLink.href=latest.querySelector('a[href*="capitulo.html?slug="]').getAttribute('href');
    featuredLink.textContent='Abrir este manuscrito ↗';
  }
  invitation.addEventListener('click',()=>{
    updateInvitation();
    if (typeof dialog.showModal==='function') dialog.showModal();
    else dialog.setAttribute('open','');
    close.focus();
  });
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>invitation.focus());

  // Entradas editoriais reveladas gradualmente; sem esconder conteúdo quando JS falha.
  const seen=new WeakSet();
  const reveals=[
    ...document.querySelectorAll('#biblioteca .section-heading,#biblioteca .v4-feelings,'
      +'#clube .club-intro,#clube .club-panel,#autora .about-visual,#autora .about-copy,'
      +'#cartas .letter-paper,#cartas .letter-copy,.v3-next-reveal'),
  ];
  let intersection=null;
  if (!reduced.matches && 'IntersectionObserver' in window) {
    intersection=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('addams-visible');
          intersection.unobserve(entry.target);
        }
      });
    },{threshold:.08,rootMargin:'0px 0px -25px 0px'});
  }
  function reveal(node,index=0) {
    if (!node || seen.has(node)) return;
    seen.add(node);
    if (intersection && !node.closest('.hero')) {
      node.style.setProperty('--addams-reveal-delay',Math.min(index%4*95,285)+'ms');
      node.classList.add('addams-reveal');
      intersection.observe(node);
    }
  }
  reveals.forEach((item,i)=>reveal(item,i));

  // Os cartões chegam de maneira assíncrona do Supabase; acompanhar só filhos diretos.
  const hoverBound=new WeakSet();
  function configureCards() {
    if(!grid)return;
    Array.from(grid.querySelectorAll('article.chapter-card')).forEach((card,i)=>{
      reveal(card,i);
      if(hoverBound.has(card))return;
      hoverBound.add(card);
      const light=create('span','addams-card-light');
      light.setAttribute('aria-hidden','true');
      card.append(light);
      if (!fine.matches || reduced.matches) return;
      let frame=0;
      card.addEventListener('pointermove',event=>{
        if(event.pointerType!=='mouse')return;
        if(frame)cancelAnimationFrame(frame);
        frame=requestAnimationFrame(()=>{
          const rect=card.getBoundingClientRect();
          if(!rect.width||!rect.height)return;
          const x=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
          const y=Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
          card.style.setProperty('--addams-card-x',(x*100).toFixed(1)+'%');
          card.style.setProperty('--addams-card-y',(y*100).toFixed(1)+'%');
          card.style.setProperty('--addams-tilt-x',((.5-y)*2.7).toFixed(2)+'deg');
          card.style.setProperty('--addams-tilt-y',((x-.5)*4).toFixed(2)+'deg');
        });
      },{passive:true});
      card.addEventListener('pointerleave',()=>{
        if(frame)cancelAnimationFrame(frame);
        card.style.setProperty('--addams-tilt-x','0deg');
        card.style.setProperty('--addams-tilt-y','0deg');
        card.style.setProperty('--addams-card-x','50%');
        card.style.setProperty('--addams-card-y','40%');
      });
    });
  }
  configureCards();
  if(grid){
    const cardsObserver=new MutationObserver(configureCards);
    cardsObserver.observe(grid,{childList:true});
  }

  // Discreto deslocamento da luz ao mover o cursor, restrito à área de abertura.
  if (fine.matches && !reduced.matches) {
    let frame=0;
    hero.addEventListener('pointermove',event=>{
      if(event.pointerType!=='mouse')return;
      if(frame)cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const bounds=hero.getBoundingClientRect();
        const x=Math.max(0,Math.min(1,(event.clientX-bounds.left)/bounds.width));
        const y=Math.max(0,Math.min(1,(event.clientY-bounds.top)/bounds.height));
        hero.style.setProperty('--addams-light-x',(x*100).toFixed(1)+'%');
        hero.style.setProperty('--addams-light-y',(y*100).toFixed(1)+'%');
        hero.style.setProperty('--addams-parallax-x',((x-.5)*15).toFixed(1)+'px');
        hero.style.setProperty('--addams-parallax-y',((y-.5)*11).toFixed(1)+'px');
      });
    },{passive:true});
    hero.addEventListener('pointerleave',()=>{
      if(frame)cancelAnimationFrame(frame);
      hero.style.setProperty('--addams-light-x','50%');
      hero.style.setProperty('--addams-light-y','39%');
      hero.style.setProperty('--addams-parallax-x','0px');
      hero.style.setProperty('--addams-parallax-y','0px');
    });
  }

  // Linha fina no alto da página, sem registrar analytics ou telemetria.
  const progress=create('div','addams-page-progress');
  progress.setAttribute('aria-hidden','true');
  document.body.append(progress);
  let scrollFrame=0;
  function updateScroll(){
    scrollFrame=0;
    const max=document.documentElement.scrollHeight-window.innerHeight;
    const ratio=max>0?Math.max(0,Math.min(1,window.scrollY/max)):0;
    progress.style.setProperty('--addams-page-progress',String(ratio));
  }
  window.addEventListener('scroll',()=>{
    if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll);
  },{passive:true});
  window.addEventListener('resize',()=>{
    if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll);
  },{passive:true});
  updateScroll();
  document.body.classList.add('addams-cinematic');
})();
