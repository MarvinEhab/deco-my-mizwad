import { ImageResponse } from "next/og";

export const alt = "Deco My Mizwad Nativity manger";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isArabic = locale === "ar";
  return new ImageResponse(
    (
      <div dir={isArabic ? "rtl" : "ltr"} style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#0F1B3D", color: "#F6EBD4", fontFamily: "serif" }}>
        <div style={{ display: "flex", width: "1080px", height: "510px", alignItems: "center", justifyContent: "center", flexDirection: "column", border: "4px solid #E8B64C", borderRadius: "36px", background: "linear-gradient(160deg, #17264b 0%, #0F1B3D 64%, #6B4226 64%, #3d2b25 100%)" }}>
          <div style={{ color: "#E8B64C", fontSize: "76px", marginBottom: "20px" }}>✦</div>
          <div style={{ fontSize: "64px", fontWeight: 700 }}>{isArabic ? "زيّن مذودي" : "Deco My Mizwad"}</div>
          <div style={{ marginTop: "24px", color: "#D9A75A", fontSize: "34px" }}>{isArabic ? "مذود ميلاد ورسائل تفتح في موعد الكشف" : "A Nativity manger with messages for the reveal"}</div>
        </div>
      </div>
    ),
    size,
  );
}
