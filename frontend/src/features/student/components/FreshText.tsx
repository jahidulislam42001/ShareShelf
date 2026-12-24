import { useState } from 'react';

interface State { text: string; /** One per character. 0 is a character the text started with. */ ids: number[]; next: number }

/** Gives each added character an id of its own. Characters that were already there keep theirs. */
function update(old: State, text: string, whole: boolean): State {
  const most = whole ? 0 : Math.min(old.text.length, text.length);
  let start = 0, end = 0;
  while (start < most && old.text[start] === text[start]) start++;
  while (end < most - start && old.text.at(-1 - end) === text.at(-1 - end)) end++;
  const added = Array.from({ length: text.length - start - end }, (_, i) => old.next + i);
  return { text, next: old.next + added.length, ids: [...old.ids.slice(0, start), ...added, ...old.ids.slice(old.ids.length - end)] };
}

/** Text whose newly added characters glow for two seconds. What it starts with doesn't glow. With `whole`, any change lights up all of it. */
export function FreshText({ text, whole = false }: { text: string; whole?: boolean }) {
  const [state, setState] = useState<State>(() => ({ text, ids: Array<number>(text.length).fill(0), next: 1 }));
  if (state.text !== text) setState(update(state, text, whole));
  if (state.ids.every((id) => id === 0)) return state.text;
  return state.ids.map((id, i) => id ? <span key={id} className="fresh">{state.text[i]}</span> : state.text[i]);
}
