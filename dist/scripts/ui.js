export const $=s=>document.querySelector(s);
export const $$=s=>Array.from(document.querySelectorAll(s));
export const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const symbols={
  sound:'<path d="M3 9v6h4l5 4V5L7 9z"/><path d="M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  mute:'<path d="M3 9v6h4l5 4V5L7 9z"/><path d="m16 10 5 5m0-5-5 5"/>',
  gear:'<circle cx="12" cy="12" r="3.3"/><path d="M10 2h4l.5 2.5 2 .9 2.3-1.2 2.7 3-1.4 2.3.7 2L23 12v3l-2.7.7-1 1.8.8 2.4-3.3 2-1.9-1.6-2 .3L12 23H9l-.6-2.7-2-.9-2.3 1-2.1-3.2 1.7-1.9-.4-2.1-2.1-1.1.7-3.6 2.5-.2 1.2-1.6-.7-2.5L8 2.6l2 1.6z" transform="translate(1 0) scale(.92)"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  star:'<path d="m12 2 3 6.4 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1z" fill="currentColor"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.4"/>',
  chat:'<path d="M20 14a5 5 0 0 1-5 5h-5l-6 3 .8-5A6 6 0 0 1 2 12V9c0-3 2-6 6-6h8c3.7 0 6 2.5 6 6v2q0 2-2 3z"/><path d="M7 10.5h.1m4.9 0h.1m4.9 0h.1" stroke-width="3"/>',
  bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM9 20h6M11 23h2"/>',
  door:'<path d="M3 20V4h18v16M7 20V7h10v13M12 7v13M2 20h20M2 4h20"/><path d="m2 4 10-3 10 3"/>',
  quest:'<path d="m12 2 10 10-10 10L2 12Z" fill="currentColor"/><path d="M12 7v6m0 3h.01" stroke="#3d2107" stroke-width="2.6"/>',
  glass:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6" stroke-width="3.5"/>',
  book:'<path d="M12 6Q7 2 2 5v14q5-3 10 0 5-3 10 0V5q-5-3-10 1v13"/>',
  full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3.2 3.2 0 1 1 5 2.7q-2 1-2 2.8M12 18h.01"/>',
  spark:'<path fill="currentColor" d="M12 1c1.7 8 2 9.3 10 11-8 1.7-8.3 3-10 11-1.7-8-2-9.3-10-11 8-1.7 8.3-3 10-11Z"/>',
  compass:'<circle cx="12" cy="12" r="10"/><path fill="currentColor" d="m6 18 4-8 8-4-4 8z"/>',
  paw:'<g fill="currentColor" stroke="none"><ellipse cx="4.5" cy="9" rx="2.6" ry="3.4"/><ellipse cx="9.5" cy="5.3" rx="2.4" ry="3.4"/><ellipse cx="15" cy="5.3" rx="2.4" ry="3.4"/><ellipse cx="20" cy="9.4" rx="2.4" ry="3.2"/><path d="M5 16C8 13 9 10 12 10S16 13 19 16C23 21 17 23 14 21Q12 20 10 21C6 23 1 20 5 16Z"/></g>',
  walk:'<path d="M11 3c4 0 4 6 2 9l-4-.7c-.5-3-1-8 2-8ZM9 14l4 .7-.6 2.5-3.8-.6ZM19 8c3 .4 2 6 1 8l-4 .2c-1-4 0-9 3-8ZM16 19h4l-.3 2.6H16Z" fill="currentColor" transform="translate(-3) rotate(15 12 12)"/>'
};
export const svg=(name,size=22)=>`<svg class="sym" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]||''}</svg>`;
export const item=(index,cl='item')=>`<img src="world/icons-${index}.webp" alt="" class="${cl}" draggable="false">`;
export const face=(name,frame=0)=>`<img alt="" class="face" draggable="false" src="world/${name}-${frame}.webp">`;
export const btn=(action,content,cl='',attrs='')=>`<button type="button" data-do="${action}" class="${cl}" ${attrs}>${content}</button>`;
export const ico=(action,label,icon,cl='')=>btn(action,svg(icon),cl,`aria-label="${label}" title="${label}"`);
export const p=t=>'<p>'+esc(t)+'</p>';
export const items=lines=>lines.map(p).join('');
