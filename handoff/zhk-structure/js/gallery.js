/* Isolated project gallery using existing Splide and the page's native image dialog. */
(()=>{
  'use strict';
  const section=document.querySelector('#gallery');
  if(!section)return;
  const buttons=Array.from(section.querySelectorAll('.pg-photo'));
  const previous=section.querySelector('[data-gallery-prev]');
  const next=section.querySelector('[data-gallery-next]');
  const total=buttons.length;
  if(!total){section.hidden=true;return;}
  if(window.BarnSplide){
    const carousel=new window.BarnSplide(section.querySelector('.splide'),{
      type:'slide',perPage:2,perMove:1,gap:'24px',arrows:false,pagination:false,
      drag:true,snap:true,trimSpace:true,
      speed:window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:400,
      breakpoints:{767:{perPage:1,gap:'16px'}},
      i18n:{carousel:'галерея проекта',slide:'фотография',slideLabel:'%s из %s'}
    });
    function sync(){
      previous.disabled=carousel.index===0;
      next.disabled=carousel.index>=carousel.Components.Controller.getEnd();
      previous.hidden=next.hidden=total<=carousel.options.perPage;
    }
    carousel.on('mounted move updated resized',sync);carousel.mount();
    previous.addEventListener('click',()=>carousel.go('<'));
    next.addEventListener('click',()=>carousel.go('>'));
    section.projectGallery=carousel;
  }
  // The existing page controller opens the dialog and restores focus on close.
  const dialog=document.querySelector('#image-dialog');
  const nav=document.createElement('div');
  nav.className='pg-viewer-nav';nav.hidden=true;
  const viewerPrevious=previous.cloneNode(true),viewerNext=next.cloneNode(true);
  viewerPrevious.removeAttribute('data-gallery-prev');viewerNext.removeAttribute('data-gallery-next');
  viewerPrevious.setAttribute('aria-label','Предыдущая фотография');
  viewerNext.setAttribute('aria-label','Следующая фотография');
  nav.append(viewerPrevious,viewerNext);dialog.append(nav);
  let active=-1;
  function show(index){
    active=index;
    const source=buttons[active];
    const image=dialog.querySelector('#image-large');
    image.src=source.dataset.image;image.alt=source.dataset.caption;
    dialog.querySelector('#image-caption').textContent=source.dataset.caption;
    viewerPrevious.hidden=viewerNext.hidden=total<2;
    viewerPrevious.disabled=active===0;viewerNext.disabled=active===total-1;
  }
  buttons.forEach((button,index)=>button.addEventListener('click',()=>{
    dialog.classList.add('pg-viewer');nav.hidden=false;show(index);
  }));
  viewerPrevious.addEventListener('click',()=>{if(active>0)show(active-1);});
  viewerNext.addEventListener('click',()=>{if(active<total-1)show(active+1);});
  dialog.addEventListener('keydown',event=>{
    if(active<0)return;
    if(event.key==='ArrowLeft'){event.preventDefault();if(active>0)show(active-1);}
    if(event.key==='ArrowRight'){event.preventDefault();if(active<total-1)show(active+1);}
  });
  dialog.addEventListener('close',()=>{active=-1;nav.hidden=true;dialog.classList.remove('pg-viewer');});
  section.dataset.galleryReady='true';
})();

/* Hero and gallery use the same ordered photos and native lightbox. */
(()=>{
  const root=document.querySelector('#project');
  const photos=[...root.querySelectorAll('.hero-photos img')];
  const items=[...document.querySelectorAll('#gallery .pg-photo')];
  const controls=root.querySelector('.hero-controls');
  const back=controls.querySelector('[data-back]'),forward=controls.querySelector('[data-forward]');
  const viewer=document.querySelector('#image-dialog');
  let index=0,fromHero=false;
  function select(i){
    index=Math.min(photos.length-1,Math.max(0,i));
    photos.forEach((img,n)=>img.setAttribute('aria-hidden',String(n!==index)));
    back.disabled=index===0;
    forward.disabled=index===photos.length-1;
  }
  document.querySelectorAll('img[data-fallback]').forEach(img=>{
    function recover(){
      const fallback=img.dataset.fallback;
      if(!fallback)return;
      delete img.dataset.fallback;
      img.src=fallback;
      const button=img.closest('.pg-photo')||img.closest('.formats-cover')?.querySelector('[data-image]');
      if(button)button.dataset.image=fallback;
    }
    img.addEventListener('error',recover,{once:true});
    if(img.complete&&!img.naturalWidth)recover();
  });
  if(!photos.length||photos.length!==items.length){controls.hidden=true;return}
  select(0);
  back.hidden=forward.hidden=photos.length<2;
  back.addEventListener('click',()=>select(index-1));
  forward.addEventListener('click',()=>select(index+1));
  controls.querySelector('[data-full]').addEventListener('click',()=>{
    fromHero=true;
    items[index].click();
  });
  viewer.addEventListener('close',()=>{
    if(!fromHero)return;
    fromHero=false;
    const src=viewer.querySelector('img').getAttribute('src');
    const current=items.findIndex(item=>item.dataset.image===src);
    if(current>=0)select(current);
  });
  let start;
  root.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  root.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>48&&Math.abs(dx)>1.5*Math.abs(dy))select(index+(dx<0?1:-1));
    start=null;
  },{passive:true});
})();
