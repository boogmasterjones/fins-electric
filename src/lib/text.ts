const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** *word* in a heading becomes the highlighted (current-blue) word. */
export function emHtml(text: string): string { return escape(text).replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
export const plain = (text: string) => text.replace(/\*/g, '');
