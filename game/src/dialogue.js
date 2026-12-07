// Dialogue: a small queue of spoken lines. The renderer reads the current
// line; a click (or Enter) advances it. While lines remain, walking waits —
// conversation is never walked away from mid-sentence.

export function createDialogue() {
  const queue = [];
  let current = null;

  function say(speaker, text) {
    queue.push({ speaker, text });
    if (current === null) current = queue.shift();
  }

  function sayAll(lines) {
    for (const [speaker, text] of lines) say(speaker, text);
  }

  function advance() {
    current = queue.length > 0 ? queue.shift() : null;
    return current !== null;
  }

  return {
    say,
    sayAll,
    advance,
    get current() { return current; },
    get busy() { return current !== null; },
    get queued() { return queue.length; },
    clear() { queue.length = 0; current = null; },
    /** Stage one exact line (used by the screenshot scenes). */
    stage(speaker, text) { queue.length = 0; current = { speaker, text }; },
  };
}
