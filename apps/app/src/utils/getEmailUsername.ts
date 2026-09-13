export function getEmailUsername(
  email?: string | null,
  maxLength = 15,
): string | null {
  if (typeof email !== "string") return null;

  const normalizedEmail = email.trim();
  const atIndex = normalizedEmail.lastIndexOf("@");

  if (
    atIndex <= 0 ||
    atIndex === normalizedEmail.length - 1 ||
    normalizedEmail.indexOf("@") !== atIndex
  ) {
    return null;
  }

  const username = normalizedEmail.slice(0, atIndex);

  return username.slice(0, Math.max(0, Math.trunc(maxLength)));
}
