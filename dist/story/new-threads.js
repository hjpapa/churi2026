// A chapter carries its story, both witnesses and the corresponding art and sources together.
import * as children from './thread-1923.js';
import * as village from './thread-1931.js';
import * as runner from './thread-1936.js';

const threads = [children, village, runner];

export function withNewChapters(earlier, field) {
  return [...earlier, ...threads.map(thread => thread[field])].sort((a, b) => a.year - b.year);
}

export function entriesFor(field) {
  return Object.assign({}, ...threads.map(thread => thread[field]));
}
