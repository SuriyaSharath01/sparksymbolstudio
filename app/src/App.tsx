import { useState } from 'react';
import { hasValidInviteSession } from './utils/inviteGate';
import { InviteAccessGate } from './components/common/InviteAccessGate';
import React, { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AudienceProvider } from "./context/AudienceLensContext";
import { PersonaProvider } from "./context/PersonaContext";
import { CalmStateProvider, useCalmState } from "./context/CalmStateContext";
import { LandingPage } from "./components/public/LandingPage";
import { CalmRoutineComposer } from "./components/care/CalmRoutineComposer";

const StudioWorkspace = lazy(() => import("./StudioWorkspace"));
const AboutSymbolsPage = lazy(() =>
  import("./components/public/PublicPages").then((m) => ({ default: m.AboutSymbolsPage })),
);
const KioskPage = lazy(() =>
  import("./components/public/PublicPages").then((m) => ({ default: m.KioskPage })),
);
const ResourcesPage = lazy(() =>
  import("./components/public/PublicPages").then((m) => ({ default: m.ResourcesPage })),
);
const SectorPage = lazy(() =>
  import("./components/public/PublicPages").then((m) => ({ default: m.SectorPage })),
);
const TrustPage = lazy(() =>
  import("./components/public/PublicPages").then((m) => ({ default: m.TrustPage })),
);
const ServicesPage = lazy(() =>
  import("./components/public/EcosystemPages").then((m) => ({ default: m.ServicesPage })),
);
const SymbolFriendlyPage = lazy(() =>
  import("./components/public/EcosystemPages").then((m) => ({ default: m.SymbolFriendlyPage })),
);
const CharitiesPage = lazy(() =>
  import("./components/public/EcosystemPages").then((m) => ({ default: m.CharitiesPage })),
);
const TrainingPage = lazy(() =>
  import("./components/public/EcosystemPages").then((m) => ({ default: m.TrainingPage })),
);
const ReaderPage = lazy(() =>
  import("./components/public/EcosystemPages").then((m) => ({ default: m.ReaderPage })),
);
const ExtendedSectorPage = lazy(() =>
  import("./components/public/EcosystemPages").then((m) => ({ default: m.ExtendedSectorPage })),
);
const PricingPage = lazy(() =>
  import("./components/public/SeoLandingPages").then((m) => ({ default: m.PricingPage })),
);
const SeoLandingPage = lazy(() =>
  import("./components/public/SeoLandingPages").then((m) => ({ default: m.SeoLandingPage })),
);

export type { QuickCard, AppTab } from "./StudioWorkspace";

const CalmLoader: React.FC = () => (
  <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 p-6">
    <div className="w-12 h-12 rounded-full bg-teal-200/80 animate-pulse mb-3" />
    <p className="text-xs font-bold text-slate-500 tracking-widest uppercase">
      Loading Rupam…
    </p>
  </div>
);

const GlobalThemeBinder: React.FC = () => {
  const { lowArousal } = useCalmState();

  useEffect(() => {
    document.body.classList.toggle("low-arousal", lowArousal);
    if (lowArousal) {
      document.documentElement.dataset.lowArousal = "true";
    } else {
      delete document.documentElement.dataset.lowArousal;
    }

    return () => {
      document.body.classList.remove("low-arousal");
      delete document.documentElement.dataset.lowArousal;
    };
  }, [lowArousal]);

  return null;
};

export default function App() {
  const [inviteUnlocked, setInviteUnlocked] = useState<boolean>(() => hasValidInviteSession());
  if (!inviteUnlocked) {
    return <InviteAccessGate onUnlocked={() => setInviteUnlocked(true)} />;
  }

  return (
    <AudienceProvider>
      <PersonaProvider>
        <CalmStateProvider>
          <GlobalThemeBinder />
          <Suspense fallback={<CalmLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about-symbols" element={<AboutSymbolsPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/symbol-friendly" element={<SymbolFriendlyPage />} />
              <Route path="/charities" element={<CharitiesPage />} />
              <Route path="/training" element={<TrainingPage />} />
              <Route path="/read" element={<ReaderPage />} />
              <Route path="/international" element={<ExtendedSectorPage sectorKey="international" />} />
              <Route path="/sectors/adult-social-care" element={<SectorPage sectorKey="adult-social-care" />} />
              <Route path="/sectors/nhs-health" element={<SectorPage sectorKey="nhs-health" />} />
              <Route path="/sectors/send-education" element={<SectorPage sectorKey="send-education" />} />
              <Route path="/sectors/families-carers" element={<SectorPage sectorKey="families-carers" />} />
              <Route path="/sectors/local-authorities" element={<ExtendedSectorPage sectorKey="local-authorities" />} />
              <Route path="/sectors/charities-community" element={<ExtendedSectorPage sectorKey="charities-community" />} />
              <Route path="/sectors/venues-transport" element={<ExtendedSectorPage sectorKey="venues-transport" />} />
              <Route path="/sectors/architects-signage" element={<ExtendedSectorPage sectorKey="architects-signage" />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/easy-read-maker-uk" element={<SeoLandingPage pageKey="easy-read-maker-uk" />} />
              <Route path="/visual-timetable-generator" element={<SeoLandingPage pageKey="visual-timetable-generator" />} />
              <Route path="/cqc-communication-boards" element={<SeoLandingPage pageKey="cqc-communication-boards" />} />
              <Route path="/hospital-passport-template" element={<SeoLandingPage pageKey="hospital-passport-template" />} />
              <Route path="/SEND Symbol Boards-online-alternative" element={<SeoLandingPage pageKey="SEND Symbol Boards-online-alternative" />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/trust" element={<TrustPage />} />
              <Route path="/kiosk" element={<KioskPage />} />
              <Route path="/calm" element={<CalmRoutineComposer />} />
              <Route path="/studio" element={<StudioWorkspace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </CalmStateProvider>
      </PersonaProvider>
    </AudienceProvider>
  );
}
