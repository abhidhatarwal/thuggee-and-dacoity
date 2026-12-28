import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";

export const CMS_CACHE_TAG = "tdd-cms";
export const PROFILE_CACHE_TAG = "tdd-profiles";

/**
 * Wraps a Supabase read operation in Next.js Data Cache (`unstable_cache`)
 * and falls back cleanly when executed outside a Next.js runtime (e.g. Vitest/CLI).
 */
export async function cachedCmsQuery<T>(
  keyParts: string[],
  fn: () => Promise<T>,
  revalidateSeconds = 120,
  tags: string[] = [CMS_CACHE_TAG]
): Promise<T> {
  try {
    const cachedFn = unstable_cache(fn, keyParts, {
      revalidate: revalidateSeconds,
      tags,
    });
    return await cachedFn();
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes("incrementalCache") ||
        err.message.includes("headers") ||
        err.message.includes("static generation store"))
    ) {
      return fn();
    }
    throw err;
  }
}

/**
 * Immediately invalidates cached CMS queries and public layout routes after mutations.
 */
export function invalidateCmsCache(tags: string[] = [CMS_CACHE_TAG]): void {
  try {
    for (const tag of tags) {
      revalidateTag(tag);
    }
    revalidatePath("/", "layout");
  } catch {
    // Safe no-op outside Next.js server request context (e.g. Vitest)
  }
}
