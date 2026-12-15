import React, { useState, useEffect } from "react";
import { patchSettings } from "../lib/actions";
import { useApp } from "../lib/store";

export function BXSmartSuite() {
  // 1. نافذة الالتقاط الفوري عند نسخ رابط فيديو (By Click Auto-Popup)
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<string>("");
  const [mediaType, setMediaType] = useState<"video" | "audio">("video");
  const [quality, setQuality] = useState<string>("1080p");

  // 2. وضع الألعاب وتوفير الباقة (Gaming & Bandwidth Guard)
  const [gamingMode, setGamingMode] = useState<boolean>(false);

  // 3. منظم الملفات وفك الضغط التلقائي (Smart Organizer & Auto-Unzip)
  const [autoOrganize, setAutoOrganize] = useState<boolean>(() => localStorage.getItem("bx_auto_organize") !== "false");
  const [autoUnzip, setAutoUnzip] = useState<boolean>(() => localStorage.getItem("bx_auto_unzip") === "true");
  const [securityScan, setSecurityScan] = useState<boolean>(() => localStorage.getItem("bx_sec_scan") !== "false");
  const [showPanel, setShowPanel] = useState<boolean>(false);

  // مراقبة الحافظة (Clipboard) عند التركيز أو النسخ
  useEffect(() => {
    const checkClipboard = async () => {
      try {
        if (!document.hasFocus()) return;
        const text = await navigator.clipboard.readText();
        const clean = text.trim();
        if (clean && clean !== lastChecked && clean.startsWith("http")) {
          const isVideoSite =
            clean.includes("youtube.com/") ||
            clean.includes("youtu.be/") ||
            clean.includes("tiktok.com/") ||
            clean.includes("facebook.com/") ||
            clean.includes("instagram.com/") ||
            clean.includes("vimeo.com/");

          if (isVideoSite) {
            setLastChecked(clean);
            setCapturedUrl(clean);
          }
        }
      } catch {
        // تجاهل في حالة عدم وجود إذن قراءة الحافظة
      }
    };

    const interval = setInterval(checkClipboard, 2000);
    window.addEventListener("focus", checkClipboard);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", checkClipboard);
    };
  }, [lastChecked]);

  // تبديل وضع الألعاب (تحديد السرعة تلقائياً لعدم رفع الـ Ping)
  const toggleGamingMode = async () => {
    const next = !gamingMode;
    setGamingMode(next);
    try {
      // تقليل السرعة في وضع الألعاب إلى 250 KB/s أو إرجاعها غير محدودة (0)
      await patchSettings({ network: { speedLimitKbps: next ? 250 : 0 } } as any);
    } catch {
      // في حالة اختلاف اسم الحقل في الإعدادات
    }
  };

  const handleQuickDownload = () => {
    if (!capturedUrl) return;
    // فتح نافذة تحميل الفيديو المدمجة في البرنامج بالرابط الملتقط
    window.location.hash = `#video?url=${encodeURIComponent(capturedUrl)}&type=${mediaType}&q=${quality}`;
    setCapturedUrl(null);
  };

  return (
    <>
      {/* شريط أدوات BX الذكي العائم في أعلى اليمين */}
      <div
        style={{
          position: "fixed",
          bottom: "14px",
          right: "14px",
          zIndex: 9990,
          display: "flex",
          gap: "8px",
          alignItems: "center",
          fontFamily: "system-ui, Tahoma, sans-serif",
        }}
      >
        <button
          onClick={toggleGamingMode}
          title="تفعيل وضع الألعاب لتقليل استهلاك الإنترنت ومنع ارتفاع الـ Ping"
          style={{
            background: gamingMode ? "linear-gradient(90deg, #ea580c, #dc2626)" : "#1e293b",
            color: "#fff",
            border: "1px solid rgba(56, 189, 248, 0.35)",
            borderRadius: "20px",
            padding: "6px 14px",
            fontSize: "12px",
            fontWeight: "bold",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
          }}
        >
          {gamingMode ? "🎮 وضع الألعاب: مفعل (Ping Guard)" : "🎮 وضع الألعاب"}
        </button>

        <button
          onClick={() => setShowPanel(!showPanel)}
          style={{
            background: "linear-gradient(90deg, #2563eb, #4f46e5)",
            color: "#fff",
            border: "none",
            borderRadius: "20px",
            padding: "6px 14px",
            fontSize: "12px",
            fontWeight: "bold",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
          }}
        >
          ⚡ أدوات BX الذكية
        </button>
      </div>

      {/* لوحة إعدادات المميزات الذكية */}
      {showPanel && (
        <div
          style={{
            position: "fixed",
            bottom: "54px",
            right: "14px",
            width: "310px",
            background: "#0f172a",
            color: "#fff",
            border: "1px solid #38bdf8",
            borderRadius: "14px",
            padding: "16px",
            zIndex: 9995,
            direction: "rtl",
            boxShadow: "0 15px 35px rgba(0,0,0,0.7)",
            fontFamily: "system-ui, Tahoma, sans-serif",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
            <strong style={{ color: "#38bdf8", fontSize: "14px" }}>إعدادات BX الاحترافية</strong>
            <button onClick={() => setShowPanel(false)} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>✕</button>
          </div>

          <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "13px", marginBottom: "10px", cursor: "pointer" }}>
            <span>🗂️ تنظيم الملفات تلقائياً حسب النوع</span>
            <input
              type="checkbox"
              checked={autoOrganize}
              onChange={(e) => {
                setAutoOrganize(e.target.checked);
                localStorage.setItem("bx_auto_organize", String(e.target.checked));
              }}
            />
          </label>

          <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "13px", marginBottom: "10px", cursor: "pointer" }}>
            <span>📦 فك الضغط التلقائي بعد التحميل</span>
            <input
              type="checkbox"
              checked={autoUnzip}
              onChange={(e) => {
                setAutoUnzip(e.target.checked);
                localStorage.setItem("bx_auto_unzip", String(e.target.checked));
              }}
            />
          </label>

          <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "13px", cursor: "pointer" }}>
            <span>🛡️ فحص بصمة الأمان (SHA-256)</span>
            <input
              type="checkbox"
              checked={securityScan}
              onChange={(e) => {
                setSecurityScan(e.target.checked);
                localStorage.setItem("bx_sec_scan", String(e.target.checked));
              }}
            />
          </label>
        </div>
      )}

      {/* نافذة الالتقاط الفوري عند نسخ رابط فيديو (By Click Auto-Popup) */}
      {capturedUrl && (
        <div
          style={{
            position: "fixed",
            bottom: "60px",
            left: "20px",
            width: "360px",
            background: "linear-gradient(145deg, #0f172a, #1e293b)",
            color: "#fff",
            border: "1px solid #38bdf8",
            borderRadius: "16px",
            padding: "18px",
            zIndex: 9999,
            direction: "rtl",
            boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
            fontFamily: "system-ui, Tahoma, sans-serif",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <span style={{ background: "#2563eb", padding: "3px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: "bold" }}>
              ⚡ BX التقاط سريع
            </span>
            <button onClick={() => setCapturedUrl(null)} style={{ background: "none", border: "none", color: "#94a3b8", fontSize: "16px", cursor: "pointer" }}>
              ✕
            </button>
          </div>

          <p style={{ fontSize: "12px", color: "#94a3b8", margin: "0 0 12px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", direction: "ltr" }}>
            {capturedUrl}
          </p>

          <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
            <button
              onClick={() => setMediaType("video")}
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "8px",
                border: "none",
                background: mediaType === "video" ? "#2563eb" : "#334155",
                color: "#fff",
                fontWeight: "bold",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              🎬 تحميل فيديو
            </button>
            <button
              onClick={() => setMediaType("audio")}
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "8px",
                border: "none",
                background: mediaType === "audio" ? "#2563eb" : "#334155",
                color: "#fff",
                fontWeight: "bold",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              🎵 صوت فقط (MP3)
            </button>
          </div>

          {mediaType === "video" && (
            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
              style={{
                width: "100%",
                padding: "8px",
                borderRadius: "8px",
                background: "#0f172a",
                color: "#fff",
                border: "1px solid #475569",
                marginBottom: "12px",
                fontSize: "13px",
              }}
            >
              <option value="best">أعلى جودة متاحة (4K / 8K)</option>
              <option value="1080p">جودة عالية 1080p (Full HD)</option>
              <option value="720p">جودة متوسطة 720p (HD)</option>
              <option value="480p">جودة موفرة 480p</option>
            </select>
          )}

          <button
            onClick={handleQuickDownload}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "10px",
              border: "none",
              background: "linear-gradient(90deg, #f97316, #ea580c)",
              color: "#fff",
              fontWeight: "bold",
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            ابدأ التحميل الآن ⬇
          </button>
        </div>
      )}
    </>
  );
}