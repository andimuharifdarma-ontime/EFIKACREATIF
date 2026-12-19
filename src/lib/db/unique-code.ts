import { randomBytes } from "crypto";

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "P2002"
  );
}

/**
 * Runs a Prisma create operation with sequential human-friendly code generation,
 * retrying safely on concurrent P2002 unique-code collisions.
 */
export async function createWithUniqueCode<T>(
  prefix: string,
  getStartCount: () => Promise<number>,
  createFn: (code: string) => Promise<T>,
  maxAttempts = 10,
): Promise<T> {
  const base = await getStartCount();
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const seq = base + 1 + attempt;
    const suffix =
      attempt < maxAttempts - 3
        ? String(seq).padStart(3, "0")
        : `${String(seq).padStart(3, "0")}-${randomBytes(2).toString("hex").toUpperCase()}`;
    const code = `${prefix}${suffix}`;
    try {
      return await createFn(code);
    } catch (err) {
      if (!isUniqueConstraintError(err) || attempt === maxAttempts - 1) {
        throw err;
      }
    }
  }
  throw new Error("Failed to allocate unique code");
}
