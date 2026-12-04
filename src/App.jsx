import React from 'react';
import { Sparkles } from 'lucide-react';
import { CareerOSProvider, useCareerOS } from './context/CareerOSContext';
import TopOSBar from './components/TopOSBar';
import LeftDock from './components/LeftDock';
import AgentDrawer from './components/AgentDrawer';
import DiscoverModule from './modules/DiscoverModule';
import RoadmapModule from './modules/RoadmapModule';
import LearnModule from './modules/LearnModule';
import BuildModule from './modules/BuildModule';
import OpportunitiesModule from './modules/OpportunitiesModule';
import IdentityModule from './modules/IdentityModule';
import InternshipsModule from './modules/InternshipsModule';

function CareerOSShell() {
  const { activeModule, systemToast } = useCareerOS();

  const renderModule = () => {
    switch (activeModule) {
      case 'discover':
        return <DiscoverModule />;
      case 'roadmap':
        return <RoadmapModule />;
      case 'learn':
        return <LearnModule />;
      case 'build':
        return <BuildModule />;
      case 'opportunities':
        return <OpportunitiesModule />;
      case 'identity':
        return <IdentityModule />;
      case 'internships':
        return <InternshipsModule />;
      default:
        return <DiscoverModule />;
    }
  };

  return (
    <div className="min-h-screen os-canvas-bg text-slate-100 flex flex-col">
      <TopOSBar />

      <div className="flex-1 flex flex-col md:flex-row gap-3 lg:gap-4 p-2.5 sm:p-3 lg:p-4 min-h-0">
        <LeftDock />

        <div className="flex-1 flex flex-col lg:flex-row gap-3 lg:gap-4 min-w-0">
          <main className="flex-1 min-w-0 px-1 sm:px-3 lg:px-4 py-2">
            <div className="max-w-5xl mx-auto">{renderModule()}</div>
          </main>

          <AgentDrawer />
        </div>
      </div>

      {/* Live Reactive iOS Dynamic Toast */}
      {systemToast && (
        <div
          data-testid="os-sync-toast"
          className="no-print fixed bottom-5 left-6 z-50 flex items-center gap-2 rounded-full ios-dynamic-island px-4 py-2.5 text-xs font-semibold text-emerald-300 animate-slide-up max-w-[90vw]"
        >
          <Sparkles className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
          <span className="truncate">{systemToast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <CareerOSProvider>
      <CareerOSShell />
    </CareerOSProvider>
  );
}
