import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ReverseComplementPage = lazy(() => import("@/pages/ReverseComplement").then(m => ({ default: m.ReverseComplementPage })));
const SequenceComparePage = lazy(() => import("@/pages/SequenceCompare").then(m => ({ default: m.SequenceComparePage })));
const TranscriptionPage = lazy(() => import("@/pages/Transcription").then(m => ({ default: m.TranscriptionPage })));
const TranslationPage = lazy(() => import("@/pages/Translation").then(m => ({ default: m.TranslationPage })));
const GCContentPage = lazy(() => import("@/pages/GCContent").then(m => ({ default: m.GCContentPage })));
const MotifFinderPage = lazy(() => import("@/pages/MotifFinder").then(m => ({ default: m.MotifFinderPage })));

const TAB_ROUTES = [
  { value: "/", label: "Reverse Complement", icon: "🧬" },
  { value: "/compare", label: "Compare", icon: "⚖️" },
  { value: "/transcription", label: "Transcription", icon: "📝" },
  { value: "/translation", label: "Translation", icon: "🔤" },
  { value: "/gc-content", label: "GC Content", icon: "📊" },
  { value: "/motif-finder", label: "Motif Finder", icon: "🔍" },
] as const;

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();

  const currentTab = TAB_ROUTES.find((t) => t.value === location.pathname)?.value || "/";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-lg">
              🧬
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">BioLab</h1>
              <p className="text-xs text-muted-foreground">
                Sequence Analysis Toolkit
              </p>
            </div>
          </div>

          <Tabs value={currentTab} onValueChange={(v) => navigate(v)} className="w-full">
            <TabsList className="flex w-full h-auto items-center justify-start overflow-x-auto overflow-y-hidden bg-muted/50 p-1 no-scrollbar">
              {TAB_ROUTES.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="text-xs px-3 py-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                >
                  <span className="mr-1.5">{tab.icon}</span>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Suspense fallback={
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-pulse text-emerald-500 font-medium">Loading analysis tools...</div>
          </div>
        }>
          <Routes>
            <Route path="/" element={<ReverseComplementPage />} />
            <Route path="/compare" element={<SequenceComparePage />} />
            <Route path="/transcription" element={<TranscriptionPage />} />
            <Route path="/translation" element={<TranslationPage />} />
            <Route path="/gc-content" element={<GCContentPage />} />
            <Route path="/motif-finder" element={<MotifFinderPage />} />
          </Routes>
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="border-t mt-12">
        <div className="mx-auto max-w-7xl px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>BioLab — Sequence Analysis Toolkit</span>
          <span>
            Built by{" "}
            <a
              href="https://github.com/omerg864"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              Omer Gaizinger
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
