import type { Message } from './types';

export function mergeMessages(current: Message[], incoming: Message[]): Message[] {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);

  return [...byId.values()].sort(
    (first, second) => Date.parse(first.created_at) - Date.parse(second.created_at)
  );
}
