// One practice game stays mounted when the teacher changes the device or
// orientation. The public QR always points to the normal, independent game.
const $=id=>document.getElementById(id);
const box=document.querySelector('.device'),screenBox=box.querySelector('.demoFrame');
const tools=box.querySelector('.tools'),invite=document.querySelector('.invite');
const sizes={small:[320,568],phone:[390,844],pad:[768,1024]};
const buttons=[...document.querySelectorAll('[data-size]')];
let active=false,size='pad',wide=window.innerWidth>window.innerHeight;
function render(){
  if(!active)return;
  const [w,h]=sizes[size],width=wide?h:w,height=wide?w:h;
  const ratio=Math.min((screenBox.clientWidth-12)/width,(screenBox.clientHeight-12)/height);
  if(ratio<=0)return;
  screenBox.style.setProperty('--w',width+'px');
  screenBox.style.setProperty('--h',height+'px');
  screenBox.style.setProperty('--scale',Math.min(1.35,ratio));
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.size===size));
  const status=(wide?'가로':'세로')+' · '+width+' × '+height+' · 저장 안 됨';
  if($('viewMode').textContent!==status)$('viewMode').textContent=status;
}
function show(value){
  active=value;
  box.classList.toggle('expanded',active);
  document.body.classList.toggle('displaying',active);
  invite.inert=active;tools.hidden=active;
  $('expand').setAttribute('aria-expanded',String(active));
  $('previewBar').hidden=!active;
  if(active){
    box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
    render();
    buttons.find(b=>b.dataset.size===size).focus({preventScroll:true});
  }else{
    box.removeAttribute('role');box.removeAttribute('aria-modal');
    $('expand').focus({preventScroll:true});
  }
}
$('expand').onclick=()=>show(true);
$('restore').onclick=()=>show(false);
$('rotate').onclick=()=>{wide=!wide;render()};
for(const button of buttons)button.onclick=()=>{size=button.dataset.size;render()};
document.addEventListener('keydown',e=>{if(active&&e.key==='Escape')show(false)});
window.addEventListener('resize',render);
if('ResizeObserver' in window)new ResizeObserver(render).observe(screenBox);
