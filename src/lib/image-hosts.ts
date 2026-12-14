/** Hosts next/image may optimise. Shared by next.config.ts and runtime checks. */
export const IMAGE_HOSTS = [
   "res.cloudinary.com",
   // Open-source photography for blog covers
   "images.unsplash.com",
   "images.pexels.com",
   // Legacy hosts still referenced by older project records
   "img.freepik.com",
   "i.ibb.co",
   "i.ibb.co.com",
   "i.ibb.com",
];

export function isOptimizableImage(url?: string): boolean {
   if (!url) return false;
   if (url.startsWith("/")) return true;
   try {
      const { protocol, hostname } = new URL(url);
      return protocol === "https:" && IMAGE_HOSTS.includes(hostname);
   } catch {
      return false;
   }
}
