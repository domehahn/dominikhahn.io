/** Estimates reading time in minutes from raw Markdown/MDX source. */
export function readingTime(source: string, wordsPerMinute = 200): number {
  const text = source
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, (block) => block.split('\n').slice(1, -1).join(' ')) // code counts, fences do not
    .replace(/^\s*(import|export)\s.*$/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_>`[\]()!|-]/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / wordsPerMinute));
}
