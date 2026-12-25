/** POST JSON and always resolve to { data } or { error: <something sayable> }. */
export async function postJson(url, body) {
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return { error: 'That took too long to come back — check your connection and try again.' };
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    return { error: data?.error || 'That did not work — try again in a moment.' };
  }
  return { data };
}
