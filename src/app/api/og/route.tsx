import { ImageResponse } from "next/og";

export const runtime = "edge";

export function GET(req: Request) {
   const { searchParams } = new URL(req.url);
   const title = (searchParams.get("title") || "Sohag Sheik").slice(0, 140);
   const category = (searchParams.get("category") || "Writing").slice(0, 40);

   return new ImageResponse(
      (
         <div
            style={{
               width: "100%",
               height: "100%",
               display: "flex",
               flexDirection: "column",
               justifyContent: "space-between",
               padding: "72px 80px",
               background: "#0a0a0b",
               backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
               backgroundSize: "60px 60px",
               color: "#f4f4f5",
            }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, color: "#a1a1aa" }}>
               <div style={{ width: 10, height: 10, borderRadius: 999, background: "#6ea6f7" }} />
               <span style={{ letterSpacing: 3, textTransform: "uppercase" }}>{category}</span>
            </div>
            <div
               style={{
                  display: "flex",
                  fontSize: title.length > 70 ? 56 : 68,
                  lineHeight: 1.08,
                  letterSpacing: -2,
                  fontWeight: 600,
                  maxWidth: 1000,
               }}>
               {title}
            </div>
            <div
               style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderTop: "1px solid rgba(255,255,255,0.1)",
                  paddingTop: 28,
                  fontSize: 22,
                  color: "#a1a1aa",
               }}>
               <span>Sohag Sheik · Full Stack Engineer</span>
               <span>sohagsheik.com</span>
            </div>
         </div>
      ),
      {
         width: 1200,
         height: 630,
         headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable" },
      }
   );
}
