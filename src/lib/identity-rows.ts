type ReadResult<Row> = { data: Row[] | null; error: { message: string } | null }

/** Read a complete tree or index in positive identity-ID order. */
export async function readIdentityRows<Row extends { id: number }>(
  read: (after: number, limit: number) => PromiseLike<ReadResult<Row>>
): Promise<ReadResult<Row>> {
  const limit = 1000
  const rows: Row[] = []
  let after = 0
  for (;;) {
    const { data, error } = await read(after, limit)
    if (!data || error) {
      return { data: null, error: error ?? { message: "missing rows" } }
    }
    rows.push(...data)
    if (data.length < limit) return { data: rows, error: null }
    after = data[data.length - 1].id
  }
}
