import {fresh,SLOT,validate} from './game.js';

// One local journey per browser profile. A duplicate tab may resume from a
// snapshot, but must not write over changes made since it took that snapshot.
// No usernames or network. Storage notifications are just a wake-up signal.
export function journey(storage){
  let snapshot=null,data,stale=false;
  try{
    snapshot=storage.getItem(SLOT);
    data=JSON.parse(snapshot);
  }catch{}
  function changed(){
    if(stale)return true;
    try{stale=storage.getItem(SLOT)!==snapshot}catch{}
    return stale;
  }
  function write(state){
    if(changed())return 'stale';
    try{
      const text=JSON.stringify(state);
      if(text!==snapshot)storage.setItem(SLOT,text);
      snapshot=text;
      return 'saved';
    }catch{return 'unavailable'}
  }
  return {state:validate(data)?data:fresh(),write,changed};
}
export function currentStore(){
  try{return window.localStorage}catch{return null}
}

// Retry an interrupted image once, waiting for a connection if needed.
// Never reload a student's page automatically or request an entire chapter.
export function watchImages(root){
  const failed=new Map();
  function retry(img,previous){
    failed.delete(img);
    if(!img.isConnected||img.getAttribute('src')!==previous||img.naturalWidth)return;
    const fallback=previous.replace('world/mobile/','world/');
    img.dataset.retried=fallback;
    img.src=fallback;
  }
  root.addEventListener('error',event=>{
    const img=event.target;
    if(img.tagName!=='IMG')return;
    const src=img.getAttribute('src');
    if(!src||img.dataset.retried===src||failed.get(img)===src)return;
    failed.set(img,src);
    setTimeout(()=>{
      if(!img.isConnected||img.getAttribute('src')!==src){if(failed.get(img)===src)failed.delete(img);return}
      if(window.navigator.onLine!==false&&failed.get(img)===src)retry(img,src);
    },800+Math.random()*900);
  },true);
  window.addEventListener('online',()=>{for(const [img,src] of failed)retry(img,src)});
}
