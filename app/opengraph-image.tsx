import { ImageResponse } from 'next/og';
import { HERO } from '@/lib/heroFacts';

export const alt = 'Cookspace: cook in the mess kitchen after it closes';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#E4EFE7',
          color: '#123A2C',
          fontFamily: 'sans-serif', fontWeight: 800,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34 }}>
          <div style={{ width: 22, height: 22, borderRadius: 999, background: '#FC8019' }} />
          Cookspace
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 78, lineHeight: 1.02 }}>
          <span>Cook in the mess kitchen</span>
          <span>after it closes.</span>
        </div>
        <div style={{ display: 'flex', gap: 48, fontSize: 28, color: '#2B5243', fontFamily: 'sans-serif' }}>
          <span>Dinner for six: Rs {Math.round(HERO.perPersonPaise / 100)} a head</span>
          <span>Swiggy Food for Thought 2.0 concept</span>
        </div>
      </div>
    ),
    size,
  );
}
