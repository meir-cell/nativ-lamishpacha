/** Normalize emphasis produced by Word run boundaries, without changing words. */
export function normalizeImportedMarkdown(content: string) {
  return content.split('\n').map(line => {
    const parts = line.split('**');
    if (parts.length < 3 || parts.length % 2 === 0) return line;
    return parts.map((part, i) => {
      if (i % 2 === 0) return part;
      const value = part.trim();
      if (!value) return part;
      const leading = part.match(/^\s*/)?.[0] ?? '';
      const trailing = part.match(/\s*$/)?.[0] ?? '';
      const before = !leading && parts[i - 1] && !/\s$/.test(parts[i - 1]) ? ' ' : '';
      const after = !trailing && parts[i + 1] && !/^\s/.test(parts[i + 1]) ? ' ' : '';
      return `${before}${leading}**${value}**${trailing}${after}`;
    }).join('').replace(/\*\*\*\*/g, '');
  }).join('\n');
}
