export function elem(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

export function paragraphs(cls, lines) {
  const wrap = elem('div', cls);
  for (const line of Array.isArray(lines) ? lines : [lines]) if (line) wrap.append(elem('p', '', line));
  return wrap;
}
