import React, { useState } from 'react';
import { ACCENTS } from './data/bentoData';
import { GlowGrid } from './components/GlowGrid';
import { PageBackdrop } from './components/PageBackdrop';
import { StudioHeader } from './components/StudioHeader';
import { Hero } from './components/Hero';
import { SpecGrid } from './components/SpecGrid';
import { Footer } from './components/Footer';
import { BeamsCard } from './components/cards/BeamsCard';
import { GlobeCard } from './components/cards/GlobeCard';
import { PromptCard } from './components/cards/PromptCard';
import { HoloCard } from './components/cards/HoloCard';
import { PresenceCard } from './components/cards/PresenceCard';
import { ChartCard } from './components/cards/ChartCard';
import { PaletteCard } from './components/cards/PaletteCard';
import { TuneCard } from './components/cards/TuneCard';

export function App() {
  const [accentId, setAccentId] = useState('rose');
  const [glowSize, setGlowSize] = useState(520);
  const [autoTour, setAutoTour] = useState(true);
  const [surface, setSurface] = useState(true);

  const accent = ACCENTS.find((a) => a.id === accentId) ?? ACCENTS[0];
  const rootStyle = {
    '--accent-rgb': accent.rgb,
    '--accent2-rgb': accent.second,
  } as React.CSSProperties;

  return (
    <div style={rootStyle} className="relative min-h-screen text-[#F5F2EF]">
      {/* Z-0 — atmospheric base */}
      <PageBackdrop />

      {/* Z-50 — frosted studio bar */}
      <StudioHeader
        accentId={accentId}
        onAccent={setAccentId}
        autoTour={autoTour}
        onAutoTour={setAutoTour}
      />

      <main className="relative z-10">
        <Hero />

        {/* The bento — one shared spotlight spans every card below */}
        <section
          id="grid"
          aria-label="Interactive bento grid"
          className="mx-auto max-w-[1360px] px-4 sm:px-6"
        >
          <GlowGrid
            className="grid-cols-1 sm:auto-rows-[288px] sm:grid-cols-6 xl:grid-cols-12"
            glowSize={glowSize}
            autoTour={autoTour}
            surface={surface}
          >
            <BeamsCard className="sm:col-span-3 sm:row-span-2 xl:col-span-5" />
            <GlobeCard
              accentRgb={accent.rgb}
              className="sm:col-span-3 sm:row-span-2 xl:col-span-4"
            />
            <PromptCard className="sm:col-span-3 xl:col-span-3" />
            <HoloCard className="sm:col-span-3 xl:col-span-3" />
            <PresenceCard className="sm:col-span-3 xl:col-span-3" />
            <ChartCard className="sm:col-span-3 xl:col-span-3" />
            <PaletteCard className="sm:col-span-3 xl:col-span-3" />
            <TuneCard
              className="sm:col-span-3 xl:col-span-3"
              accentId={accentId}
              onAccent={setAccentId}
              glowSize={glowSize}
              onGlowSize={setGlowSize}
              autoTour={autoTour}
              onAutoTour={setAutoTour}
              surface={surface}
              onSurface={setSurface}
            />
          </GlowGrid>
        </section>

        <SpecGrid />
      </main>

      <Footer />
    </div>
  );
}

export default App;
