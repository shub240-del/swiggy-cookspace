import { ImageResponse } from 'next/og';
import { HERO } from '@/lib/heroFacts';

export const alt = 'Cookspace — cook together in kitchens that sit idle after service';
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
          background: 'radial-gradient(circle at 15% 20%, #5a3414 0%, #1C1A17 55%)',
          color: '#FFF8F0',
          fontFamily: 'serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34 }}>
          <div style={{ width: 22, height: 22, borderRadius: 999, background: '#FC8019' }} />
          Cookspace
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 78, lineHeight: 1.02 }}>
          <span>The mess kitchen goes quiet</span>
          <span>
            after dinner. <span style={{ color: '#FC8019', fontStyle: 'italic', marginLeft: 18 }}>Cook there.</span>
          </span>
        </div>
        <div style={{ display: 'flex', gap: 48, fontSize: 28, color: 'rgba(255,248,240,0.75)', fontFamily: 'sans-serif' }}>
          <span>Dinner for six · Rs {Math.round(HERO.perPersonPaise / 100)} a head</span>
          <span>Swiggy Food for Thought 2.0 concept</span>
        </div>
      </div>
    ),
    size,
  );
}
