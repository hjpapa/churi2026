// Read by tapping, swiping across the paper or scrolling vertically. Ignore
// screen edges, pinch zoom, text selection and gestures begun on controls.
export function paperGesture(stage,forward,previous,canTurn){
  let start=null;
  const cancel=()=>{start=null};
  stage.addEventListener('pointerdown',e=>{
    if(e.isPrimary===false||e.pointerType!=='touch'&&e.pointerType!=='pen'||
      !e.target.closest('.reading')||e.target.closest('button,summary,a,details')||stage.classList.contains('viewArt')||
      e.clientX<24||e.clientX>window.innerWidth-24){cancel();return}
    start={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp};
  },{passive:true});
  stage.addEventListener('pointercancel',cancel);
  stage.addEventListener('pointerup',e=>{
    const from=start;cancel();
    if(!from||from.id!==e.pointerId||e.timeStamp-from.time>950||window.getSelection()?.isCollapsed===false)return;
    const dx=e.clientX-from.x,dy=e.clientY-from.y;
    if(Math.abs(dx)<Math.max(52,Math.min(100,stage.clientWidth*.16))||Math.abs(dx)<Math.abs(dy)*1.85)return;
    if(dx>0)previous?.click();
    else if(canTurn())forward.click();
  },{passive:true});
}

// Remember the approximate reading position through a font or viewport change.
// Ordinary scrolling, including expanding a glossary, still belongs to the reader.
export function keepPlace(area){
  let width=area.clientWidth,height=area.clientHeight,ratio=0;
  return ()=>{
    const limit=Math.max(0,area.scrollHeight-area.clientHeight);
    if(width!==area.clientWidth||height!==area.clientHeight){
      width=area.clientWidth;height=area.clientHeight;
      if(limit)area.scrollTop=Math.round(limit*ratio);
    }
    if(limit)ratio=Math.min(1,Math.max(0,area.scrollTop/limit));
  };
}

// The same tab pages ordinary sheets, and jumps straight to the choices when
// two stacked evidence cards separate them from the reader.
export function turnTarget(area){
  const more=area.scrollHeight-area.clientHeight-area.scrollTop>6;
  const top=area.scrollTop;
  const page=top+Math.max(44,area.clientHeight-36);
  const group=area.querySelector(':scope > .reasoning');
  const clues=area.querySelector(':scope > .evidence');
  if(group&&clues){
    const jump=group.offsetTop-clues.offsetTop;
    const anchor=Math.min(jump,area.scrollHeight-area.clientHeight);
    clues.classList.toggle('stay',jump<=40&&clues.offsetHeight<=area.clientHeight-20);
    if(jump>40&&anchor>6){
      if(top<anchor-6)return {position:anchor,label:'선택지',name:'선택지 쪽으로 읽기'};
      if(!more)return {position:0,label:'단서',name:'두 단서 다시 보기'};
    }
  }
  return more?{position:page,label:'아래로',name:'아래로 더 읽기'}:
    {position:0,label:'위로',name:'맨 위로 돌아가기'};
}

// Use the same image and scroll the enlarged paper with the browser's native
// touch handling. No extra transfer, and pinch zoom remains available.
export function artViewer(stage,zoom){
  const art=stage.querySelector('.illust'),port=art.querySelector('.artViewport');
  const image=port.querySelector('img'),button=art.querySelector('.detail');
  let drag=null;
  function layout(){
    if(!port.classList.contains('enlarged'))return;
    const w=port.clientWidth,h=port.clientHeight;
    const iw=image.naturalWidth,ih=image.naturalHeight;
    if(!iw||!ih||!w||!h)return;
    const factor=2*Math.min(w/iw,h/ih);
    image.style.width=Math.max(w,Math.round(iw*factor))+'px';
    image.style.height=Math.max(h,Math.round(ih*factor))+'px';
    port.scrollLeft=(port.scrollWidth-w)/2;
    port.scrollTop=(port.scrollHeight-h)/2;
  }
  function change(active){
    drag=null;
    port.classList.toggle('enlarged',active);
    button.setAttribute('aria-pressed',String(active));
    button.textContent=active?'전체 보기':'두 배 확대';
    if(active){
      port.tabIndex=0;
      layout();
    }else{
      port.removeAttribute('tabindex');
      image.style.removeProperty('width');
      image.style.removeProperty('height');
      port.scrollTop=port.scrollLeft=0;
    }
  }
  function loaded(){
    if(image.naturalWidth)art.style.setProperty('--art','url("'+image.src+'")');
    layout();
  }
  image.addEventListener('load',loaded);
  if(image.complete)loaded();
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(layout);
  observer?.observe(port);
  port.addEventListener('click',()=>{
    if(!port.classList.contains('enlarged'))zoom.click();
  });
  port.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||!port.classList.contains('enlarged'))return;
    port.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:port.scrollLeft+e.clientX,y:port.scrollTop+e.clientY};
  });
  port.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    port.scrollLeft=drag.x-e.clientX;
    port.scrollTop=drag.y-e.clientY;
  });
  port.addEventListener('lostpointercapture',()=>{drag=null});
  return {
    reset:()=>change(false),
    toggle:()=>change(!port.classList.contains('enlarged')),
    dispose:()=>observer?.disconnect()
  };
}
