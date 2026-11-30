/**
 * The site's secrets, counted. Finding one makes Zenbot announce it ("Secret 3 of 8: a maple leaf caught"); the tally
 * lives in this browser only.
 */
export const SECRETS = [
  { id: "konami", name: "the Konami code" },
  { id: "sudo", name: "sudo hire ahmed" },
  { id: "lantern", name: "the lantern lit by hand" },
  { id: "maple", name: "a maple leaf caught" },
  { id: "checkmate", name: "the checkmate, watched to the end" },
  { id: "dizzy", name: "a dizzy Zenbot" },
  { id: "pet", name: "a petted Zenbot" },
  { id: "lost", name: "the sheet that was never drawn" },
] as const;

export type SecretId = (typeof SECRETS)[number]["id"];

const KEY = "ahmed-secrets";
// if storage is blocked, the tally still holds for this tab
const memory = new Set<string>();

export function foundSecrets(): string[] {
  let stored: string[] = [];
  try {
    const v: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(v))
      stored = v.filter((x): x is string => typeof x === "string");
  } catch {}
  return [...new Set([...stored, ...memory])];
}

/** Records a secret; the first time, returns the line to announce it with (or null if it was already found). */
export function findSecret(id: SecretId): string | null {
  const have = foundSecrets();
  if (have.includes(id)) return null;
  const next = [...have, id];
  memory.add(id);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  const name = SECRETS.find((s) => s.id === id)?.name ?? id;
  const total = SECRETS.length;
  const n = next.filter((x) => SECRETS.some((s) => s.id === x)).length;
  const text =
    n >= total
      ? `All ${total} secrets found. You're officially one of us. Tell Ahmed I said hi.`
      : `Secret ${n} of ${total}: ${name}.`;
  // Zenbot says it once whatever it's already saying has had a moment
  window.setTimeout(
    () =>
      window.dispatchEvent(
        new CustomEvent("zenbot:say", {
          detail: { text, gesture: n >= total ? "dance" : "love", force: true },
        }),
      ),
    1800,
  );
  return text;
}

/** "You've found 3 of 8 so far." */
export function secretsProgress(): string {
  const n = foundSecrets().filter((x) =>
    SECRETS.some((s) => s.id === x),
  ).length;
  return n === 0
    ? `There are ${SECRETS.length} of them. You haven't found any yet.`
    : n >= SECRETS.length
      ? `You've found all ${SECRETS.length}. Show-off.`
      : `You've found ${n} of ${SECRETS.length} so far.`;
}
