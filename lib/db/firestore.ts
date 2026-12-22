import "server-only";

/**
 * The few Firestore REST calls this app needs. Each one carries the logged-in
 * person's own token, so firestore.rules decides what it can reach. There is no
 * admin key, and a bug here can't show anyone another person's money.
 */
export type Db = { uid: string; projectId: string; token: string };

type Value =
  | { nullValue: null }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { stringValue: string }
  | { mapValue: { fields?: Fields } };
type Fields = Record<string, Value>;
type RestDocument = { name: string; fields?: Fields; updateTime: string };
export type Data = Record<string, string | number | null | Record<string, number>>;
export type Write = Record<string, unknown>;
export type Saved<T> = T & { updateTime: string };

export class DbError extends Error {
  constructor(
    readonly code: string,
    message = "We couldn't reach your data. Try again in a moment.",
  ) {
    super(message);
  }
}

function encode(value: Data[string]): Value {
  if (value === null) return { nullValue: null };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "number") return { integerValue: String(value) };
  return { mapValue: { fields: encodeFields(value) } };
}
const encodeFields = (data: Data): Fields =>
  Object.fromEntries(Object.entries(data).map(([key, value]) => [key, encode(value)]));

function decode(value: Value): unknown {
  if ("integerValue" in value) return Number(value.integerValue);
  if ("mapValue" in value) return decodeFields(value.mapValue.fields);
  return Object.values(value)[0];
}
const decodeFields = (fields: Fields = {}) =>
  Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));

const decodeDocument = <T>({ name, fields, updateTime }: RestDocument) =>
  ({ ...decodeFields(fields), id: name.split("/").at(-1), updateTime }) as unknown as Saved<T>;

const emulator = process.env.FIRESTORE_EMULATOR_HOST;
const ORIGIN = emulator ? `http://${emulator}` : "https://firestore.googleapis.com";

const root = (db: Db) => `projects/${db.projectId}/databases/(default)/documents`;
const nameOf = (db: Db, path: string) => `${root(db)}/users/${db.uid}${path && `/${path}`}`;

async function request<T>(db: Db, path: string, body?: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${ORIGIN}/v1/${path}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${db.token}`, "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new DbError("UNAVAILABLE");
  }
  const result = await response.json().catch(() => null);
  if (response.ok) return result;

  // Query endpoints wrap their error in a list.
  const error = (Array.isArray(result) ? result[0] : result)?.error;
  const code = String(error?.status ?? response.status);
  if (!["ALREADY_EXISTS", "FAILED_PRECONDITION", "ABORTED"].includes(code)) {
    console.error(`Firestore refused a request: ${code}. Check the database exists and firestore.rules is published.`);
  }
  throw new DbError(code);
}

/** The documents at these paths, in the same order, with null for any that don't exist. */
export async function getMany<T>(db: Db, paths: string[]): Promise<(Saved<T> | null)[]> {
  const names = paths.map((path) => nameOf(db, path));
  const found = await request<{ found?: RestDocument }[]>(db, `${root(db)}:batchGet`, { documents: names });
  const byName = new Map(found.flatMap(({ found }) => (found ? [[found.name, found]] : [])));
  return names.map((name) => (byName.has(name) ? decodeDocument<T>(byName.get(name)!) : null));
}

export const getOne = async <T>(db: Db, path: string) => (await getMany<T>(db, [path]))[0];

export async function list<T>(db: Db, collection: string): Promise<Saved<T>[]> {
  const documents: RestDocument[] = [];
  let pageToken = "";
  do {
    const page = await request<{ documents?: RestDocument[]; nextPageToken?: string }>(
      db,
      `${nameOf(db, collection)}?pageSize=300${pageToken && `&pageToken=${encodeURIComponent(pageToken)}`}`,
    );
    documents.push(...(page.documents ?? []));
    pageToken = page.nextPageToken ?? "";
  } while (pageToken);
  return documents.map((document) => decodeDocument<T>(document));
}

type Where = [field: string, op: "EQUAL" | "GREATER_THAN_OR_EQUAL" | "LESS_THAN_OR_EQUAL", value: string];

/** Filter and sort on one field at a time, and Firestore needs no extra index. */
export async function query<T>(
  db: Db,
  collection: string,
  { where = [], newestBy, limit }: { where?: Where[]; newestBy?: string; limit?: number },
): Promise<Saved<T>[]> {
  const filters = where.map(([fieldPath, op, value]) => ({
    fieldFilter: { field: { fieldPath }, op, value: encode(value) },
  }));
  const rows = await request<{ document?: RestDocument }[]>(db, `${nameOf(db, "")}:runQuery`, {
    structuredQuery: {
      from: [{ collectionId: collection }],
      ...(filters.length && { where: { compositeFilter: { op: "AND", filters } } }),
      ...(newestBy && { orderBy: [{ field: { fieldPath: newestBy }, direction: "DESCENDING" }] }),
      ...(limit && { limit }),
    },
  });
  return rows.flatMap(({ document }) => (document ? [decodeDocument<T>(document)] : []));
}

/** Fails if the document is already there, so sending a form twice can't save twice. */
export const create = (db: Db, path: string, data: Data): Write => ({
  update: { name: nameOf(db, path), fields: encodeFields(data) },
  currentDocument: { exists: false },
});

/** Changes only these fields. With `updateTime`, fails if someone else got there first. */
export const update = (db: Db, path: string, data: Data, updateTime?: string): Write => ({
  update: { name: nameOf(db, path), fields: encodeFields(data) },
  updateMask: { fieldPaths: Object.keys(data) },
  currentDocument: updateTime ? { updateTime } : { exists: true },
});

/** Changes only these fields, creating the document if needed. */
export const upsert = (db: Db, path: string, data: Data): Write => ({
  update: { name: nameOf(db, path), fields: encodeFields(data) },
  updateMask: { fieldPaths: Object.keys(data) },
});

export const remove = (db: Db, path: string, updateTime?: string): Write => ({
  delete: nameOf(db, path),
  ...(updateTime && { currentDocument: { updateTime } }),
});

export const increment = (db: Db, path: string, amounts: Record<string, number>, mustExist = false): Write => ({
  transform: {
    document: nameOf(db, path),
    fieldTransforms: Object.entries(amounts).map(([fieldPath, amount]) => ({ fieldPath, increment: encode(amount) })),
  },
  ...(mustExist && { currentDocument: { exists: true } }),
});

/** All of the writes happen, or none do. */
export const commit = (db: Db, writes: Write[]) => request(db, `${root(db)}:commit`, { writes });

export async function commitInBatches(db: Db, writes: Write[]) {
  for (let start = 0; start < writes.length; start += 400) await commit(db, writes.slice(start, start + 400));
}
