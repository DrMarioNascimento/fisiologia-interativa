/* Tela cheia do simulador, sem exigir instalação nem bloquear a orientação. */
(function(){
  'use strict';
  const root=document.documentElement;
  const script=document.currentScript;
  const touchPhone=window.matchMedia?.('(any-pointer: coarse)').matches &&
    Math.min(screen.width,screen.height)<=700;
  if(touchPhone&&script){
    if(!window.__fiMobileFocusLoading){
      window.__fiMobileFocusLoading=true;
      const mobile=document.createElement('script');
      mobile.src=new URL('tela-cheia-movel.js?v=20261207b',script.src);
      document.head.append(mobile);
    }
    return;
  }
  const nativeElement=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
  const icon=(active)=>active
    ? '<path d="M21 3l-7 7m0-6v6h6M3 21l7-7m0 6v-6H4"/>'
    : '<path d="M15 3h6v6m-12 12H3v-6M21 3l-7 7M3 21l7-7"/>';
  function mount(){
    if(!document.body||document.querySelector('[data-fi-fullscreen-ready]'))return;
    const existing=document.querySelector('[data-fi-fullscreen-control]');
    const button=existing||document.createElement('button');
    button.type='button';
    button.setAttribute('data-fi-fullscreen-ready','');
    if(!existing)button.className='fi-full-control';
    const style=document.createElement('style');
    style.textContent=`
    .fi-full-control{position:fixed;top:max(8px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));z-index:2147483000;min-width:44px;min-height:44px;display:grid;place-items:center;padding:8px;border:1px solid #85b3c7;border-radius:13px;background:linear-gradient(#37596a,#112735);color:#effaff;box-shadow:inset 0 1px 0 #ffffff36,0 4px 10px #0005;cursor:pointer;touch-action:manipulation}
    .fi-full-control:focus-visible,[data-fi-fullscreen-control]:focus-visible{outline:3px solid #a7deff;outline-offset:3px}
    [data-fi-fullscreen-control] svg{vertical-align:middle}
    html.fi-full-focus .fi-ef-brand{visibility:hidden}
    html.fi-full-focus{min-height:100vh;min-height:100dvh;overscroll-behavior:none}
    html.fi-full-focus iframe[data-fi-screen-frame]{height:100vh!important;height:100dvh!important}
    html.fi-full-focus [data-fi-fullscreen-control]{position:fixed;z-index:2147483000;top:max(8px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right))}
    `;
    document.head.append(style);
    // Same-origin wrappers may fill the viewport without recreating their simulation.
    if(document.body.children.length<=6){
      const child=document.querySelector('iframe#simulator,iframe[src*="mecanotransducao-lei-de-wolff-loader"]');
      if(child)child.setAttribute('data-fi-screen-frame','');
    }
    if(!existing)document.body.append(button);
    let active=false,native=false;
    function set(next){
      active=next;root.classList.toggle('fi-full-focus',next);
      const label=next?'Sair da tela cheia':'Tela cheia';
      button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(next));
      button.innerHTML='<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icon(next)+'</svg>'+(existing?' <span>'+label+'</span>':'');
    }
    async function leave(){
      set(false);
      if(nativeElement()!==root)return;
      const exit=document.exitFullscreen||document.webkitExitFullscreen;
      try{if(exit)await exit.call(document);}catch(_){}
    }
    button.addEventListener('click',async()=>{
      if(active){await leave();return;}
      set(true);
      const request=root.requestFullscreen||root.webkitRequestFullscreen;
      try{if(request)await request.call(root);}catch(_){/* Preserve expanded view in the page. */}
    });
    function update(){
      if(nativeElement()===root){
        native=true;
        if(!active)void leave();
      }else if(native){
        native=false;set(false);
      }
    }
    for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,update);
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&active&&!nativeElement()&&!event.defaultPrevented){event.preventDefault();void leave();}
    });
    set(false);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
