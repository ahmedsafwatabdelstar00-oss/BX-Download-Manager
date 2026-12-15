import React, { useState, useEffect } from 'react';

const SECRET_SALT = "BX_MASTER_2026_SECRET_KEY";
const DEVELOPER_FB_URL = "https://www.facebook.com/Safwat123455";

function verifySerial(serial: string): boolean {
  const clean = serial.trim().toUpperCase();
  const parts = clean.split('-');
  if (parts.length !== 4 || parts[0] !== 'BX') return false;

  const [_, p1, p2, check] = parts;
  if (p1.length !== 4 || p2.length !== 4 || check.length !== 4) return false;

  const raw = p1 + p2 + SECRET_SALT;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) - hash) + raw.charCodeAt(i);
    hash |= 0;
  }
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let abs = Math.abs(hash);
  let expected = "";
  for (let i = 0; i < 4; i++) {
    expected += chars[abs % chars.length];
    abs = Math.floor(abs / 7) + i;
  }
  return check === expected;
}

export function ActivationGate({ children }: { children: React.ReactNode }) {
  const [activated, setActivated] = useState<boolean>(false);
  const [inputKey, setInputKey] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const saved = localStorage.getItem('bx_license_key');
    if (saved && verifySerial(saved)) {
      setActivated(true);
    }
  }, []);

  const handleActivate = () => {
    if (verifySerial(inputKey)) {
      localStorage.setItem('bx_license_key', inputKey.trim().toUpperCase());
      setActivated(true);
      setError('');
    } else {
      setError('❌ السيريال غير صحيح! تواصل مع المطور للحصول على مفتاح التفعيل.');
    }
  };

  if (activated) {
    return <>{children}</>;
  }

  return (
    <div style={{
      height: '100vh', width: '100vw', background: '#0b1120', color: '#fff',
      display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
      fontFamily: 'system-ui, Tahoma, sans-serif', direction: 'rtl'
    }}>
      <div style={{
        background: '#1e293b', padding: '40px', borderRadius: '16px',
        border: '1px solid rgba(56, 189, 248, 0.3)', maxWidth: '450px', width: '90%',
        textAlign: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
      }}>
        <h1 style={{ margin: '0 0 10px', fontSize: '26px', color: '#38bdf8' }}>BX Download Manager</h1>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '25px' }}>
          هذه النسخة محمية. أدخل مفتاح التفعيل (Serial Key) للمتابعة:
        </p>
        <input
          type="text"
          value={inputKey}
          onChange={(e) => setInputKey(e.target.value)}
          placeholder="BX-XXXX-XXXX-XXXX"
          style={{
            width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #334155',
            background: '#0f172a', color: '#fb923c', fontSize: '18px', textAlign: 'center',
            letterSpacing: '2px', fontWeight: 'bold', boxSizing: 'border-box', marginBottom: '15px'
          }}
        />
        {error && <p style={{ color: '#f87171', fontSize: '13px', marginBottom: '15px' }}>{error}</p>}
        <button
          onClick={handleActivate}
          style={{
            width: '100%', padding: '12px', borderRadius: '8px', border: 'none',
            background: 'linear-gradient(90deg, #2563eb, #4f46e5)', color: '#fff',
            fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginBottom: '15px'
          }}
        >
          تفعيل البرنامج الآن
        </button>

        <div style={{ borderTop: '1px solid #334155', paddingTop: '15px', marginTop: '5px' }}>
          <p style={{ color: '#cbd5e1', fontSize: '13px', margin: '0 0 10px' }}>
            ليس لديك مفتاح تفعيل أو واجهت مشكلة؟
          </p>
          <a
            href={DEVELOPER_FB_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block', padding: '10px 20px', borderRadius: '8px',
              background: '#1877F2', color: '#fff', textDecoration: 'none',
              fontSize: '14px', fontWeight: 'bold'
            }}
          >
            تواصل مع المطور عبر فيسبوك 🔵
          </a>
        </div>
      </div>
    </div>
  );
}