import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WorkspaceProvider } from "./context/WorkspaceContext";
import { useZoomControl } from "./hooks/useZoomControl";
import Index from "./pages/Index";
import DataWorkflows from "./pages/DataWorkflows";
import WorkflowEditor from "./pages/WorkflowEditor";
import WorkflowResults from "./pages/WorkflowResults";
import EntityMatchingResults from "./pages/EntityMatchingResults";
import ReviewApprovals from "./pages/ReviewApprovals";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  // Enable global zoom control
  useZoomControl();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WorkspaceProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/data-workflows" element={<DataWorkflows />} />
              <Route path="/data-workflows/:workflowId/results/:resultId" element={<EntityMatchingResults />} />
              <Route path="/data-workflows/:id/results" element={<WorkflowResults />} />
              <Route path="/data-workflows/:id" element={<WorkflowEditor />} />
              <Route path="/review-approvals/:resultId" element={<EntityMatchingResults />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </WorkspaceProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

createRoot(document.getElementById("root")!).render(<App />);