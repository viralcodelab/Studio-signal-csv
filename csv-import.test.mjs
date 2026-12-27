import test from 'node:test';
import assert from 'node:assert/strict';
import { csvPosts, parseCsv } from './csv-import.mjs';

test('CSV supports quoted text, line breaks and duplicate posts', () => {
  const csv = '\uFEFFpost_code,post_text,comment_text\r\nABC,"Наша новинка, сегодня\nв продаже","Привет"\r\nABC,Повтор,Текст';
  const posts = csvPosts(csv);
  assert.equal(posts.length, 1);
  assert.equal(posts[0].text, 'Наша новинка, сегодня\nв продаже');
  assert.equal(posts[0].permalink, 'https://www.threads.com/t/ABC');
});
test('CSV rejects missing columns and incomplete quotes', () => {
  assert.throws(() => parseCsv('foo,bar\na,b'));
  assert.throws(() => parseCsv('post_code,post_text\nABC,"oops'));
});
