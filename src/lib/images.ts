import "server-only";

const CLOUDINARY = /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//;

/**
 * Tiny blurred preview for remote images, used as next/image `blurDataURL`.
 * Cloudinary can render one for us; other hosts fall back to a flat tone.
 */
export async function blurDataURL(url?: string): Promise<string | undefined> {
   if (!url || !CLOUDINARY.test(url)) return undefined;
   const tiny = url.replace("/image/upload/", "/image/upload/w_16,q_30,e_blur:200,f_jpg/");
   try {
      const res = await fetch(tiny, {
         next: { revalidate: 86400 },
         signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) return undefined;
      const buf = Buffer.from(await res.arrayBuffer());
      return `data:image/jpeg;base64,${buf.toString("base64")}`;
   } catch {
      return undefined;
   }
}

export async function withBlur<T extends { image: string[] }>(
   items: T[]
): Promise<(T & { blur?: string })[]> {
   return Promise.all(items.map(async (item) => ({ ...item, blur: await blurDataURL(item.image?.[0]) })));
}
