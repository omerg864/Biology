import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReverseComplementPage } from "@/pages/ReverseComplement";
import { SequenceComparePage } from "@/pages/SequenceCompare";
import { TranscriptionPage } from "@/pages/Transcription";
import { TranslationPage } from "@/pages/Translation";
import { GCContentPage } from "@/pages/GCContent";
import { MotifFinderPage } from "@/pages/MotifFinder";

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
        <div className="mx-auto max-w-5xl px-4 py-4">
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

          <Tabs value={currentTab} onValueChange={(v) => navigate(v)}>
            <TabsList className="w-full h-auto flex-wrap gap-1 bg-muted/50 p-1">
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
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<ReverseComplementPage />} />
          <Route path="/compare" element={<SequenceComparePage />} />
          <Route path="/transcription" element={<TranscriptionPage />} />
          <Route path="/translation" element={<TranslationPage />} />
          <Route path="/gc-content" element={<GCContentPage />} />
          <Route path="/motif-finder" element={<MotifFinderPage />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="border-t mt-12">
        <div className="mx-auto max-w-5xl px-4 py-4 text-center text-xs text-muted-foreground">
          BioLab — Built with React, shadcn/ui, and TanStack Form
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
