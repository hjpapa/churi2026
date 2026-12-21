import { elem } from './elements.js';

function stamp(letter) {
  const icon = elem('span', 'letter-stamp');
  const x = letter.stamp % 4;
  const y = Math.floor(letter.stamp / 4);
  icon.style.backgroundPosition = (x * 100 / 3) + '% ' + (y * 100 / 3) + '%';
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

export function letterSheet(letter) {
  const sheet = elem('article', 'letter-sheet');
  const copy = elem('div', 'letter-copy');
  const sender = letter.year + '년 · ' + letter.from;
  sheet.setAttribute('aria-label', sender + '의 그림 쪽지 · ' + letter.object);
  copy.append(elem('strong', 'letter-to', '여백의 친구에게'), elem('p', 'letter-message', letter.message),
    elem('span', 'letter-from', sender));
  const drawing = elem('div', 'letter-art');
  drawing.append(stamp(letter), elem('span', '', letter.object));
  sheet.append(drawing, copy);
  return sheet;
}

export function letterReward(letter, kept, button, onKeep) {
  const wrap = elem('section', 'letter-reward');
  const memory = elem('details', 'letter-memory');
  memory.append(elem('summary', '', '내가 한 일 · ' + letter.action.label),
    elem('p', 'scene-kept', '내가 남긴 한 줄 · ' + letter.action.memory));
  const row = elem('div', 'letter-tools');
  const tip = elem('span', '');
  tip.setAttribute('role', 'status');
  const toggle = button('keep-letter', 'letter-keep', () => {
    kept = !kept;
    onKeep(kept ? letter.id : null);
    update();
  });
  function update() {
    toggle.setAttribute('aria-pressed', String(kept));
    toggle.textContent = kept ? '책갈피 빼기' : '책갈피로 끼우기';
    tip.textContent = kept ? '이 쪽지가 2026년의 윤슬에게 닿아.' : '마음에 드는 한 장을 2026년에 보낼 수 있어.';
  }
  update();
  row.append(toggle, tip);
  wrap.append(letterSheet(letter), row, memory);
  return wrap;
}

// Use the same discovery in the playable ending and the printed book.
export function discoveredLetter(letter) {
  const wrap = elem('aside', 'letter-discovery');
  wrap.append(elem('p', 'letter-found', '책장을 넘기자 그림 쪽지 한 장이 윤슬의 무릎에 톡 떨어졌다.'),
    letterSheet(letter), elem('p', 'letter-echo', letter.echo));
  return wrap;
}

export function letterPicker(letters, keptId, onKeep) {
  const wrap = elem('section', 'letter-picker');
  const menu = elem('details', 'letter-menu');
  const heading = elem('summary', '');
  const grid = elem('div', 'letter-grid');
  const preview = elem('div', 'letter-preview');
  preview.setAttribute('aria-live', 'polite');
  const buttons = letters.map(letter => {
    const tile = elem('button', 'letter-tile');
    tile.type = 'button';
    tile.append(stamp(letter), elem('strong', '', letter.object), elem('small', '', letter.year + '년'));
    tile.setAttribute('aria-label', letter.year + '년 · ' + letter.from + ' · ' + letter.object + ' 책갈피');
    tile.addEventListener('click', () => {
      keptId = keptId === letter.id ? null : letter.id;
      onKeep(keptId);
      update();
      menu.open = false;
      heading.focus({ preventScroll: true });
      wrap.scrollIntoView?.({ block: 'nearest' });
    });
    return tile;
  });
  function update() {
    const picked = letters.find(letter => letter.id === keptId);
    heading.textContent = picked ? '책갈피 바꾸기 · ' + picked.object : '윤슬에게 남길 책갈피 고르기 · ' + letters.length + '장';
    buttons.forEach((tile, index) => tile.setAttribute('aria-pressed', String(letters[index].id === keptId)));
    preview.replaceChildren();
    if (picked) preview.append(discoveredLetter(picked));
  }
  grid.append(...buttons);
  menu.append(heading, elem('p', '', '그림을 골라 봐. 같은 그림을 다시 누르면 책갈피를 뺄 수 있어.'), grid);
  wrap.append(menu, preview);
  update();
  return wrap;
}

export function letterAlbum(letters) {
  const album = elem('section', 'letter-album');
  if (!letters.length) {
    album.append(elem('p', '', '아직 쪽지가 없어. 사건 이야기에서 그림 속 인물을 도와줘. 그 사건을 풀면 네게 쓴 쪽지가 여기 도착해.'));
    return album;
  }
  album.append(elem('p', '', '모은 그림 쪽지 ' + letters.length + '장 · 다른 행동을 고르면 같은 사람에게서 또 다른 답장이 와.'));
  const groups = new Map();
  for (const letter of letters) {
    if (!groups.has(letter.id)) {
      const group = elem('details', 'letter-bundle');
      const summary = elem('summary', '');
      const text = elem('span', '');
      text.append(elem('strong', '', letter.object), elem('small', '', letter.year + '년 · ' + letter.from));
      summary.append(stamp(letter), text);
      group.append(summary);
      groups.set(letter.id, group);
      album.append(group);
    }
    const group = groups.get(letter.id);
    group.append(elem('strong', 'letter-action', letter.action.label), elem('p', 'letter-message', letter.message));
  }
  return album;
}
