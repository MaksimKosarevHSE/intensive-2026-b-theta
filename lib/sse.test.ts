import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeMessages } from './chat-history';
import { formatSse } from './sse';
import type { Message } from './types';

test('формирует SSE-кадр с data и пустой строкой', () => {
  assert.equal(formatSse({ type: 'ready' }), 'data: {"type":"ready"}\n\n');
});

test('сериализует вложенные данные', () => {
  const frame = formatSse({ type: 'message', author: 'A', text: 'hi' });
  assert.ok(frame.startsWith('data: {'));
  assert.ok(frame.endsWith('\n\n'));
  assert.deepEqual(JSON.parse(frame.slice(6, -2)), { type: 'message', author: 'A', text: 'hi' });
});

const first: Message = { id: '1', author: 'Аня', text: 'Привет', created_at: '2026-12-12T08:00:00Z' };
const second: Message = { ...first, id: '2', text: 'Как дела?', created_at: '2026-12-12T08:00:01Z' };
const third: Message = { ...first, id: '3', text: 'Хорошо', created_at: '2026-12-12T08:00:02Z' };

test('история дополняет сообщения, уже полученные по SSE', () => {
  assert.deepEqual(mergeMessages([second, third], [first, second]), [first, second, third]);
});

test('повтор истории и запоздавший SSE-кадр не дублируют сообщения', () => {
  const history = mergeMessages([first, second], [first, second]);
  assert.deepEqual(mergeMessages(history, [first]), [first, second]);
});
