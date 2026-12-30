import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { MobilePortfolio } from './components/MobilePortfolio';
import { ParticleHero } from './components/ParticleHero';

function matchesQuery(query: string): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(query).matches;
}

export function App() {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    matchesQuery('(prefers-reduced-motion: reduce)')
  );
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    matchesQuery('(max-width: 900px)')
  );

  useEffect(() => {
    if (!window.matchMedia) return;
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMq = window.matchMedia('(max-width: 900px)');
    const onMotion = () => setReducedMotion(motionMq.matches);
    const onMobile = () => setIsMobile(mobileMq.matches);
    motionMq.addEventListener('change', onMotion);
    mobileMq.addEventListener('change', onMobile);
    return () => {
      motionMq.removeEventListener('change', onMotion);
      mobileMq.removeEventListener('change', onMobile);
    };
  }, []);

  return (
    <>
      {isMobile ? <MobilePortfolio /> : <ParticleHero reducedMotion={reducedMotion} />}
      <Analytics />
    </>
  );
}

export default App;
