import { useState, useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import {
  Search,
  ChevronDown,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SimpleBarChart, StackedBarChart, LineChart } from "@/components/BarChart";
import { Sidebar } from "@/components/Sidebar";
import { useWorkspace } from "../context/WorkspaceContext";
import ChartsList from './ChartsList';
import ChartDetail from './ChartDetail';
import CanvasList from './CanvasList';
import CanvasDetail from './CanvasDetail';
import CreatePage from './CreatePage';
import GeneratedDashboard from './GeneratedDashboard';
import DataWorkflows from './DataWorkflows';
import ReviewApprovals from './ReviewApprovals';
import IndustrialToolsHome from './IndustrialToolsHome';
import DataManagementHome from './DataManagementHome';

// Chart components
const ProgressRing = ({ percentage, size = 90, strokeWidth = 8 }: { percentage: number; size?: number; strokeWidth?: number }) => {
  const [animationProgress, setAnimationProgress] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = `${circumference} ${circumference}`;
  
  useEffect(() => {
    const startTime = Date.now();
    const duration = 3000; // 3 seconds
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smoother animation
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      
      setAnimationProgress(easedProgress);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    // Small delay to trigger animation after render
    const timeout = setTimeout(() => {
      animate();
    }, 400);
    
    return () => clearTimeout(timeout);
  }, []);
  
  const animatedPercentage = Math.round(percentage * animationProgress);
  const strokeDashoffset = circumference - (animatedPercentage / 100) * circumference;

  return (
    <div className="relative">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(83, 88, 127, 0.08)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#6AD7D6"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-200 ease-out drop-shadow-md"
          style={{
            transition: 'stroke-dashoffset 0.1s ease-out'
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-semibold text-gray-900">{animatedPercentage}%</span>
      </div>
    </div>
  );
};



const ReviewApprovalsPage = ({ highlight }: { highlight?: string }) => <ReviewApprovals highlight={highlight} />;
const DataWorkflowsPage = () => <DataWorkflows />;

export default function Index() {
  const [selectedLocation, setSelectedLocation] = useState("Ivar Aasen");
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const {
    currentWorkspace,
    setCurrentWorkspace,
    industrialToolsPage,
    setIndustrialToolsPage,
    dataManagementPage,
    setDataManagementPage,
    selectedChartId,
    setSelectedChartId,
    selectedCanvasId,
    setSelectedCanvasId
  } = useWorkspace();

  // Handle direct navigation to /review-approvals
  useEffect(() => {
    if (location.pathname === '/review-approvals') {
      setCurrentWorkspace('data-management');
      setDataManagementPage('review-approvals');
    }
  }, [location.pathname, setCurrentWorkspace, setDataManagementPage]);


  // Handle chart selection
  const handleSelectChart = (chartId: string) => {
    setSelectedChartId(chartId);
    setIndustrialToolsPage('chart-detail');
  };

  const handleBackToChartsList = () => {
    setSelectedChartId(null);
    setIndustrialToolsPage('charts-list');
  };

  // Handle canvas selection
  const handleSelectCanvas = (canvasId: string) => {
    setSelectedCanvasId(canvasId);
    setIndustrialToolsPage('canvas-detail');
  };

  const handleBackToCanvasList = () => {
    setSelectedCanvasId(null);
    setIndustrialToolsPage('canvas-list');
  };

  // Debug workspace changes
  console.log('Index page - currentWorkspace:', currentWorkspace, 'URL:', window.location.pathname);

  // If in Data Management workspace, show the appropriate page
  if (currentWorkspace === 'data-management') {
    return (
      <div className="min-h-screen bg-[#18191F] flex">
        <Sidebar />
        <div className="flex-1 flex min-h-0 flex-col overflow-hidden sidebar-content sidebar-transition">
          {dataManagementPage === 'home' && <DataManagementHome />}
          {dataManagementPage === 'review-approvals' && <ReviewApprovalsPage highlight={searchParams.get('highlight') || undefined} />}
          {dataManagementPage === 'data-workflows' && <DataWorkflowsPage />}
        </div>
      </div>
    );
  }

  // If in Industrial Tools workspace, show the appropriate page
  if (currentWorkspace === 'industrial-tools') {
    return (
      <div className="min-h-screen bg-[#18191F] flex">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0">
          {industrialToolsPage === 'search' && <IndustrialToolsHome />}
          {industrialToolsPage === 'create' && <CreatePage />}
          {industrialToolsPage === 'generated-dashboard' && <GeneratedDashboard />}
          {industrialToolsPage === 'new-view' && <GeneratedDashboard />}
          {industrialToolsPage === 'charts-list' && (
            <ChartsList onSelectChart={handleSelectChart} />
          )}
          {industrialToolsPage === 'chart-detail' && selectedChartId && (
            <ChartDetail chartId={selectedChartId} onBack={handleBackToChartsList} />
          )}
          {industrialToolsPage === 'canvas-list' && (
            <CanvasList onSelectCanvas={handleSelectCanvas} />
          )}
          {industrialToolsPage === 'canvas-detail' && selectedCanvasId && (
            <CanvasDetail canvasId={selectedCanvasId} onBack={handleBackToCanvasList} />
          )}
        </div>
      </div>
    );
  }

  // If in Data Management workspace, show the appropriate page
  if (currentWorkspace === 'data-management') {
    return (
      <div className="min-h-screen bg-[#18191F] flex">
        <Sidebar />
        <div className="flex-1 flex min-h-0 flex-col overflow-hidden sidebar-content sidebar-transition">
          {dataManagementPage === 'home' && <DataManagementHome />}
          {dataManagementPage === 'review-approvals' && <ReviewApprovalsPage highlight={searchParams.get('highlight') || undefined} />}
          {dataManagementPage === 'data-workflows' && <DataWorkflowsPage />}
        </div>
      </div>
    );
  }

  return null;
}
