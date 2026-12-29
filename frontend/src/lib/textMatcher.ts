// Case-insensitive search for lists filtered in the browser.
// Same rule as SearchMatcher.java on the server: a value matches if it contains the query, or if
// the query is a valid regular expression that finds something in it (e.g. `^orders\.`, `v[12]$`).
export const textMatcher = (query: string): ((value?: string) => boolean) => {
  const q = query.trim();
  if (!q) return () => true;
  const lower = q.toLowerCase();
  const contains = (value: string) => value.toLowerCase().includes(lower);
  try {
    const re = new RegExp(q, 'i');
    return (value) => !!value && (contains(value) || re.test(value));
  } catch {
    return (value) => !!value && contains(value);
  }
};
