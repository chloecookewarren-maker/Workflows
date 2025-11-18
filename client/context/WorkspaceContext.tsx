import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type WorkspaceType = 'data-management' | 'industrial-tools' | 'atlas-ai' | 'admin';
export type IndustrialToolsPageType = 'search' | 'create' | 'generated-dashboard' | 'new-view' | 'charts-list' | 'chart-detail' | 'canvas-list' | 'canvas-detail';
export type DataManagementPageType = 'home' | 'review-approvals' | 'data-workflows';

interface WorkspaceContextType {
  currentWorkspace: WorkspaceType;
  setCurrentWorkspace: (workspace: WorkspaceType) => void;
  industrialToolsPage: IndustrialToolsPageType;
  setIndustrialToolsPage: (page: IndustrialToolsPageType) => void;
  dataManagementPage: DataManagementPageType;
  setDataManagementPage: (page: DataManagementPageType) => void;
  selectedChartId: string | null;
  setSelectedChartId: (chartId: string | null) => void;
  selectedCanvasId: string | null;
  setSelectedCanvasId: (canvasId: string | null) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};

interface WorkspaceProviderProps {
  children: ReactNode;
}

export const WorkspaceProvider: React.FC<WorkspaceProviderProps> = ({ children }) => {
  const STORAGE_KEY = 'fusion:last-nav-state:v1';

  const loadState = () => {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed as Partial<{ currentWorkspace: WorkspaceType; industrialToolsPage: IndustrialToolsPageType; dataManagementPage: DataManagementPageType; selectedChartId: string | null; selectedCanvasId: string | null; }>;
    } catch {
      return null;
    }
  };

  const saved = loadState();

  const [currentWorkspace, setCurrentWorkspace] = useState<WorkspaceType>(() => {
    // Force data-management as default for demo
    return 'data-management';
  });

  // Debug workspace changes
  const setCurrentWorkspaceWithDebug = (workspace: WorkspaceType) => {
    console.log('setCurrentWorkspace called with:', workspace, 'current:', currentWorkspace);
    setCurrentWorkspace(workspace);
    console.log('Workspace state updated to:', workspace);
  };

  const [industrialToolsPage, setIndustrialToolsPage] = useState<IndustrialToolsPageType>(() => {
    const val = saved?.industrialToolsPage;
    return (val === 'search' || val === 'charts-list' || val === 'chart-detail' || val === 'canvas-list' || val === 'canvas-detail') ? val : 'search';
  });

  const [dataManagementPage, setDataManagementPage] = useState<DataManagementPageType>(() => {
    const val = saved?.dataManagementPage;
    return (val === 'home' || val === 'review-approvals' || val === 'data-workflows') ? val : 'home';
  });

  const [selectedChartId, setSelectedChartId] = useState<string | null>(() => {
    const val = saved?.selectedChartId;
    return typeof val === 'string' ? val : null;
  });

  const [selectedCanvasId, setSelectedCanvasId] = useState<string | null>(() => {
    const val = saved?.selectedCanvasId;
    return typeof val === 'string' ? val : null;
  });

  // Track previous workspace to detect changes
  const [prevWorkspace, setPrevWorkspace] = useState<WorkspaceType>(currentWorkspace);

  // Reset to home page when switching to Industrial Tools workspace
  useEffect(() => {
    if (prevWorkspace !== currentWorkspace && currentWorkspace === 'industrial-tools') {
      setIndustrialToolsPage('search');
      setSelectedChartId(null);
      setSelectedCanvasId(null);
    }
    setPrevWorkspace(currentWorkspace);
  }, [currentWorkspace, prevWorkspace]);

  // Normalize invalid state combinations
  useEffect(() => {
    if (currentWorkspace === 'industrial-tools' && industrialToolsPage === 'chart-detail' && !selectedChartId) {
      setIndustrialToolsPage('charts-list');
    }
    if (currentWorkspace === 'industrial-tools' && industrialToolsPage === 'canvas-detail' && !selectedCanvasId) {
      setIndustrialToolsPage('canvas-list');
    }
  }, [currentWorkspace, industrialToolsPage, selectedChartId, selectedCanvasId]);

  // Persist to localStorage on change
  useEffect(() => {
    try {
      const state = { currentWorkspace, industrialToolsPage, dataManagementPage, selectedChartId, selectedCanvasId };
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch {}
  }, [currentWorkspace, industrialToolsPage, dataManagementPage, selectedChartId, selectedCanvasId]);

  return (
    <WorkspaceContext.Provider value={{
      currentWorkspace,
      setCurrentWorkspace: setCurrentWorkspaceWithDebug,
      industrialToolsPage,
      setIndustrialToolsPage,
      dataManagementPage,
      setDataManagementPage,
      selectedChartId,
      setSelectedChartId,
      selectedCanvasId,
      setSelectedCanvasId
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
};
