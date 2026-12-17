type PageResult = PromiseLike<{
  data: unknown[] | null;
  error: { message: string } | null;
}>;

export async function fetchAll<T>(
  build: (from: number, to: number) => PageResult,
  pageSize = 1000,
  maxPages = 20
): Promise<{ rows: T[]; error: string | null; truncated: boolean }> {
  const rows: T[] = [];

  for (let page = 0; page < maxPages; page++) {
    const from = page * pageSize;
    const { data, error } = await build(from, from + pageSize - 1);
    if (error) return { rows, error: error.message, truncated: false };

    const chunk = (data ?? []) as T[];
    rows.push(...chunk);
    if (chunk.length < pageSize) return { rows, error: null, truncated: false };
  }

  return { rows, error: null, truncated: true };
}