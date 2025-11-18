import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { useWorkspace } from '../context/WorkspaceContext';
import { CustomDropdown } from '../components/ui/custom-dropdown';
import TaskMenuPopup from '../components/TaskMenuPopup';
import { ChevronDown, Plus, X, Edit, History, EllipsisVertical, Copy, Search, Filter, Database, Settings, ToggleLeft, ToggleRight, ChevronRight, Info, Maximize2, Minimize2, ArrowLeft, Trash2, Play } from 'lucide-react';
import { WorkflowState } from '@shared/api';
// Use API calls instead of localStorage to avoid module issues

// Simple localStorage helpers (inline to avoid module issues)
function getWorkflowState(id: string): WorkflowState | null {
  try {
    const stored = localStorage.getItem(`workflow-state:${id}`);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function saveWorkflowState(state: WorkflowState): boolean {
  try {
    localStorage.setItem(`workflow-state:${state.id}`, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Error saving workflow state:', error);
    return false;
  }
}

function updateWorkflowInList(workflowId: string, updates: Partial<{ name: string; lastEdited: string }>): void {
  try {
    const stored = localStorage.getItem('workflows');
    if (stored) {
      const workflows = JSON.parse(stored);
      const workflowIndex = workflows.findIndex((w: any) => w.id === workflowId);
      if (workflowIndex !== -1) {
        workflows[workflowIndex] = { ...workflows[workflowIndex], ...updates };
        localStorage.setItem('workflows', JSON.stringify(workflows));
        
        // Dispatch custom event to notify other components
        window.dispatchEvent(new CustomEvent('workflowUpdated', { 
          detail: { workflowId, updates } 
        }));
      }
    }
  } catch (error) {
    console.error('Error updating workflow in list:', error);
  }
}

// API helper functions
async function loadWorkflowState(id: string): Promise<WorkflowState | null> {
  try {
    // First try localStorage
    const localData = getWorkflowState(id);
    if (localData) {
      return localData;
    }
    
    // Fallback to API for templates
    const response = await fetch(`/api/workflows/${id}`);
    if (response.ok) {
      return await response.json();
    }
    return null;
  } catch (error) {
    console.error('Error loading workflow state:', error);
    return null;
  }
}

// Quick action task types with dark styling
const quickActionTaskTypes = [
  {
    id: 'quick-action-trigger',
    name: 'Trigger',
    description: 'Set up workflow triggers',
    icon: 'lightning',
    bgColor: '#2A2B32',
    borderColor: '#3A3B47',
    textColor: '#FFFFFF'
  },
  {
    id: 'quick-action-data-input-output',
    name: 'Data input/output',
    description: 'Configure data connections',
    icon: 'data-models',
    bgColor: '#2A2B32',
    borderColor: '#3A3B47',
    textColor: '#FFFFFF'
  },
  {
    id: 'quick-action-review-card',
    name: 'Review card',
    description: 'Add review and approval steps',
    icon: 'workflows',
    bgColor: '#2A2B32',
    borderColor: '#3A3B47',
    textColor: '#FFFFFF'
  }
];

// Task types that can be added to the workflow
const taskTypes = [
  {
    id: 'transformation',
    name: 'Transformation',
    description: 'Execute a SQL query',
    icon: 'data-models',
    bgColor: '#D9FBFB',
    borderColor: '#BBEBEB',
    textColor: '#007D7C'
  },
  {
    id: 'function',
    name: 'Function',
    description: 'Execute a Cognite function',
    icon: 'functions',
    bgColor: '#E5F6FF',
    borderColor: '#BAE6FF',
    textColor: '#00539A'
  },
  {
    id: 'dynamic',
    name: 'Dynamic',
    description: 'Execute a dynamic task',
    icon: 'dynamic',
    bgColor: '#FFF3D5',
    borderColor: '#FFDC7F',
    textColor: '#AA5B00'
  },
  {
    id: 'subworkflow',
    name: 'Subworkflow',
    description: 'Execute a subworkflow',
    icon: 'workflows',
    bgColor: '#F6F2FF',
    borderColor: '#D4BBFF',
    textColor: '#6929C4'
  },
  {
    id: 'cdf-request',
    name: 'CDF request',
    description: 'Execute a SQL query',
    icon: 'cognite',
    bgColor: '#FDF1EF',
    borderColor: '#FFD7CF',
    textColor: '#8D3800'
  },
  {
    id: 'simulation',
    name: 'Simulation',
    description: 'Execute a simulation',
    icon: 'simulators',
    bgColor: '#BAE6FF',
    borderColor: '#82CFFF',
    textColor: '#003A6D'
  },
  {
    id: 'diagram-detect',
    name: 'Diagram detect',
    description: 'Find asset links in diagrams',
    icon: 'diagram-parsing',
    bgColor: '#6929C4',
    borderColor: '#6929C4',
    textColor: '#6929C4'
  },
  {
    id: 'diagram-parsing',
    name: 'Diagram parsing',
    description: 'Parse vectors in diagrams',
    icon: 'diagram-parsing',
    bgColor: '#6929C4',
    borderColor: '#6929C4',
    textColor: '#6929C4'
  },
  {
    id: 'entity-matching-rules',
    name: 'Entity matching (rules)',
    description: 'Match entities using rule-based logic',
    icon: 'entity-matching',
    bgColor: '#F0F4FF',
    borderColor: '#C7D2FE',
    textColor: '#4338CA'
  },
  {
    id: 'entity-matching-ml-train',
    name: 'Entity matching (ML - train)',
    description: 'Train ML models for entity matching',
    icon: 'entity-matching',
    bgColor: '#F0F4FF',
    borderColor: '#C7D2FE',
    textColor: '#4338CA'
  },
  {
    id: 'entity-matching-ml-predict',
    name: 'Entity matching (ML - predict)',
    description: 'Use trained ML models for entity matching',
    icon: 'entity-matching',
    bgColor: '#F0F4FF',
    borderColor: '#C7D2FE',
    textColor: '#4338CA'
  },
  {
    id: 'entity-matching-llm',
    name: 'Entity matching (LLM)',
    description: 'Match entities using large language models',
    icon: 'entity-matching',
    bgColor: '#F0F4FF',
    borderColor: '#C7D2FE',
    textColor: '#4338CA'
  }
];

interface CanvasNode {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  data: {
    label: string;
    taskType: any;
    title: string;
    uuid: string;
    skipOnFail: boolean;
    subText?: string;
    config?: {
      transformation?: string;
      function?: string;
      taskReference?: string;
      resourcePath?: string;
      workflow?: string;
      [key: string]: any;
    };
  };
}

interface DataCard {
  id: string;
  type: 'input' | 'output';
  parentNodeId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  data: {
    label: string;
    dataType: string;
    subText?: string;
  };
}

export default function WorkflowEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setDataManagementPage } = useWorkspace();
  const [activeTab, setActiveTab] = useState('edit');
  const [showFloatingTaskPanel, setShowFloatingTaskPanel] = useState(false);
  const [canvasView, setCanvasView] = useState<'graph' | 'code'>('graph');
  const [showTaskMenuPopup, setShowTaskMenuPopup] = useState(false);
  const [taskMenuPosition, setTaskMenuPosition] = useState({ x: 0, y: 0 });
  const floatingTaskPanelRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const [floatingPanelPosition, setFloatingPanelPosition] = useState({ x: 0, y: 0 });
  
  // Code view state
  const [codeViewJson, setCodeViewJson] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [isCodeViewDirty, setIsCodeViewDirty] = useState(false);

  const initialState = React.useMemo(() => {
    if (!id) return null;
    try {
      const raw = localStorage.getItem(lsKey(id));
      return raw ? (JSON.parse(raw) as WorkflowState) : null;
    } catch {
      return null;
    }
  }, [id]);

  const [nodes, setNodes] = useState<CanvasNode[]>(
    (initialState?.nodes ?? []).map(node => ({
      ...node,
      data: {
        ...node.data,
        subText: node.data.subText ?? (node.data.taskType?.id === 'quick-action-data-input-output' ? '90 files' : '827 assets')
      }
    }))
  );
  const [dataCards, setDataCards] = useState<DataCard[]>(
    (initialState?.dataCards ?? []).map(card => ({
      ...card,
      data: {
        ...card.data,
        subText: card.data.subText ?? '90 files'
      }
    }))
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [draggedNode, setDraggedNode] = useState<CanvasNode | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });

  type Side = 'left' | 'right';
  interface Connection { id: string; sourceId: string; targetId: string; sourceSide: Side; targetSide: Side; }
  const [connections, setConnections] = useState<Connection[]>(initialState?.connections ?? []);
  const [isConnecting, setIsConnecting] = useState(false);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);
  const [connectStart, setConnectStart] = useState<{ nodeId: string; side: Side } | null>(null);
  const [tempEnd, setTempEnd] = useState<{ x: number; y: number } | null>(null);
  const [hoveredTargetNodeId, setHoveredTargetNodeId] = useState<string | null>(null);
  const [showConfigPanel, setShowConfigPanel] = useState(false);
  const [selectedDataCard, setSelectedDataCard] = useState<DataCard | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [configStep, setConfigStep] = useState<'basic' | 'filters'>('basic');
  const [basicConfigLocked, setBasicConfigLocked] = useState(false);
  const [miscSettingsExpanded, setMiscSettingsExpanded] = useState(true);
  const [openMenuNodeId, setOpenMenuNodeId] = useState<string | null>(null);
  
  // Entity Matching Configuration Panel
  const [showEntityMatchingPanel, setShowEntityMatchingPanel] = useState(false);
  const [selectedEntityMatchingNode, setSelectedEntityMatchingNode] = useState<CanvasNode | null>(null);
  const [entityMatchingConfig, setEntityMatchingConfig] = useState({
    name: '',
    matchingModel: '',
    sourceView: '',
    sourceProperty: '',
    storageProperty: '',
    targetView: '',
    targetProperty: '',
    writeToDataModelling: false,
    threshold: 1,
    miscExpanded: false,
    subText: ''
  });

  // Generic Task Configuration Panel
  const [showTaskPanel, setShowTaskPanel] = useState(false);
  const [selectedTaskNode, setSelectedTaskNode] = useState<CanvasNode | null>(null);
  const [taskConfig, setTaskConfig] = useState({
    name: '',
    subText: ''
  });

  // Transformation Node Configuration Panel
  const [transformationConfig, setTransformationConfig] = useState({
    name: '',
    transformation: '',
    concurrencyPolicy: '',
    description: '',
    timeout: '3600 sec',
    retries: '',
    failureMode: 'Skip task',
    taskExternalId: 'Auto-assigned-ID-101',
    subText: '',
    miscExpanded: false
  });

  // Function Node Configuration Panel
  const [functionConfig, setFunctionConfig] = useState({
    name: '',
    function: '',
    asynchronousCompletion: false,
    data: '',
    description: '',
    timeout: '3600 sec',
    retries: '',
    failureMode: 'Skip task',
    taskExternalId: 'Auto-assigned-ID-101',
    subText: '',
    miscExpanded: false
  });

  // Dynamic Node Configuration Panel
  const [dynamicConfig, setDynamicConfig] = useState({
    name: '',
    taskReference: '',
    description: '',
    timeout: '3600 sec',
    retries: '',
    failureMode: 'Skip task',
    taskExternalId: 'Auto-assigned-ID-101',
    subText: '',
    miscExpanded: false
  });

  // Subworkflow Node Configuration Panel
  const [subworkflowConfig, setSubworkflowConfig] = useState({
    name: '',
    workflow: '',
    version: '',
    description: '',
    timeout: '3600 sec',
    retries: '3',
    failureMode: 'Skip task',
    taskExternalId: 'Auto-assigned-ID-101',
    subText: '',
    miscExpanded: false
  });

  // CDF Request Node Configuration Panel
  const [cdfRequestConfig, setCdfRequestConfig] = useState({
    name: '',
    resourcePath: '',
    queryParameters: '',
    method: 'Default: GET',
    body: '',
    description: '',
    timeout: '3600 sec',
    retries: '',
    failureMode: 'Skip task',
    taskExternalId: 'Auto-assigned-ID-101',
    subText: '',
    miscExpanded: false
  });

  // Data Card Configuration Panel
  const [showDataCardPanel, setShowDataCardPanel] = useState(false);
  const [selectedDataCardForConfig, setSelectedDataCardForConfig] = useState<DataCard | null>(null);
  const [dataCardConfig, setDataCardConfig] = useState({
    label: '',
    dataType: '',
    subText: ''
  });

  // Trigger Configuration Panel
  const [showTriggerPanel, setShowTriggerPanel] = useState(false);
  const [selectedTriggerNode, setSelectedTriggerNode] = useState<CanvasNode | null>(null);
  const [triggerConfig, setTriggerConfig] = useState({
    name: '',
    triggerType: '',
    schedule: '',
    enabled: true,
    subText: ''
  });

  // Run Panel
  const [showRunPanel, setShowRunPanel] = useState(false);
  const [runStatus, setRunStatus] = useState<'idle' | 'running' | 'completed' | 'failed'>('idle');
  const [runLogs, setRunLogs] = useState<Array<{
    id: string;
    nodeId: string;
    nodeName: string;
    status: 'queued' | 'running' | 'completed' | 'failed';
    message: string;
    timestamp: Date;
    duration?: number;
  }>>([]);
  const [runStartTime, setRunStartTime] = useState<Date | null>(null);
  const [totalRunTime, setTotalRunTime] = useState<number>(0);

  // Run History State
  type NodeRunStatus = 'timed-out' | 'cancelled' | 'failed' | 'skipped' | 'terminal-error' | 'some-errors' | 'completed' | 'in-progress' | 'not-run';
  
  interface NodeExecutionDetails {
    nodeId: string;
    nodeName: string;
    status: NodeRunStatus;
    startTime: Date;
    endTime?: Date;
    duration?: number;
    retries: number;
    input?: any;
    output?: any;
    errorMessage?: string;
  }

  interface RunHistoryEntry {
    id: string;
    timestamp: Date;
    status: 'completed' | 'failed' | 'running';
    duration: number;
    nodeStatuses: Record<string, NodeRunStatus>;
    nodeExecutions: Record<string, NodeExecutionDetails>;
  }

  const [runHistory, setRunHistory] = useState<RunHistoryEntry[]>([]);
  const [currentRunId, setCurrentRunId] = useState<string | null>(null);

  // Run History Panel State
  const [showRunHistoryPanel, setShowRunHistoryPanel] = useState(false);
  const [selectedHistoryNode, setSelectedHistoryNode] = useState<CanvasNode | null>(null);
  const [expandedRuns, setExpandedRuns] = useState<Set<string>>(new Set());

  // Run History Menu State
  const [isRunHistoryMenuExpanded, setIsRunHistoryMenuExpanded] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  // Version Management State
  const [currentVersion, setCurrentVersion] = useState(1);
  const [versions, setVersions] = useState([
    { id: 1, number: 1, publishedAt: new Date(), isDraft: false }
  ]);
  const [hasDraftChanges, setHasDraftChanges] = useState(false);
  const [showVersionDropdown, setShowVersionDropdown] = useState(false);
  const [isVersionMenuExpanded, setIsVersionMenuExpanded] = useState(false);
  const [filterOptions, setFilterOptions] = useState({
    runStatus: {
      failed: true,
      terminated: true,
      success: true
    },
    duration: {
      expanded: false,
      // Add duration filter options here later
    },
    version: {
      expanded: false,
      // Add version filter options here later
    },
    dateRun: {
      expanded: false,
      // Add date filter options here later
    }
  });

  // Function to get run status icon and styling
  const getRunStatusIcon = useCallback((status: 'completed' | 'failed' | 'running') => {
    switch (status) {
      case 'completed':
        return {
          icon: (
            <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M13.5 4.5L6 12L2.5 8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          ),
          label: 'Succeeded',
          bgColor: '#F0FDF4',
          textColor: '#16A34A'
        };
      case 'failed':
        return {
          icon: (
            <div className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          ),
          label: 'Failed',
          bgColor: '#FEF2F2',
          textColor: '#DC2626'
        };
      case 'running':
        return {
          icon: (
            <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center animate-pulse">
              <div className="w-2 h-2 rounded-full bg-white"></div>
            </div>
          ),
          label: 'In progress',
          bgColor: '#EFF6FF',
          textColor: '#2563EB'
        };
      default:
        return {
          icon: (
            <div className="w-4 h-4 rounded-full bg-gray-500 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-white"></div>
            </div>
          ),
          label: 'Unknown',
          bgColor: '#F9FAFB',
          textColor: '#6B7280'
        };
    }
  }, []);

  // Function to filter runs based on selected filters
  const getFilteredRuns = useCallback(() => {
    return runHistory.filter(run => {
      // Filter by run status
      const statusMatch = 
        (run.status === 'completed' && filterOptions.runStatus.success) ||
        (run.status === 'failed' && (filterOptions.runStatus.failed || filterOptions.runStatus.terminated)) ||
        (run.status === 'running' && filterOptions.runStatus.success); // Treat running as success for now
      
      return statusMatch;
    });
  }, [runHistory, filterOptions]);

  // Close filter dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showFilterDropdown && !target.closest('.filter-dropdown-container')) {
        setShowFilterDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showFilterDropdown]);

  // Version management functions
  const handlePublishVersion = useCallback(() => {
    const newVersionNumber = Math.max(...versions.map(v => v.number)) + 1;
    const newVersion = {
      id: Date.now(),
      number: newVersionNumber,
      publishedAt: new Date(),
      isDraft: false
    };
    
    setVersions(prev => [newVersion, ...prev]);
    setCurrentVersion(newVersionNumber);
    setHasDraftChanges(false);
  }, [versions]);

  const handleVersionSelect = useCallback((versionNumber: number) => {
    setCurrentVersion(versionNumber);
    setShowVersionDropdown(false);
    // Here you would load the version data
  }, []);

  // Track changes to detect draft state
  useEffect(() => {
    // Simple change detection - in a real app, you'd compare with saved state
    const hasChanges = nodes.length > 0 || dataCards.length > 0 || connections.length > 0;
    setHasDraftChanges(hasChanges);
  }, [nodes, dataCards, connections]);

  // Close version dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showVersionDropdown && !target.closest('.version-dropdown-container')) {
        setShowVersionDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showVersionDropdown]);

  // Function to get status styling for run history mode
  const getNodeStatusStyling = useCallback((status: NodeRunStatus) => {
    switch (status) {
      case 'timed-out':
      case 'cancelled':
      case 'failed':
      case 'skipped':
        return { barColor: '#EF4444', bgColor: 'white', label: status.replace('-', ' ') };
      case 'terminal-error':
        return { barColor: '#EF4444', bgColor: '#FEF2F2', label: 'Terminal error' };
      case 'some-errors':
        return { barColor: '#F59E0B', bgColor: 'white', label: 'Some errors' };
      case 'completed':
        return { barColor: '#10B981', bgColor: 'white', label: 'Completed' };
      case 'in-progress':
        return { barColor: '#3B82F6', bgColor: 'white', label: 'In progress' };
      case 'not-run':
      default:
        return { barColor: '#6B7280', bgColor: 'white', label: 'Not run' };
    }
  }, []);

  // Function to get connection point for a node
  const getConnectionPoint = useCallback((node: CanvasNode, side: Side) => {
    const centerX = node.x + node.width / 2;
    const centerY = node.y + node.height / 2;
    
    switch (side) {
      case 'top':
        return { x: centerX, y: node.y };
      case 'bottom':
        return { x: centerX, y: node.y + node.height };
      case 'left':
        return { x: node.x, y: centerY };
      case 'right':
        return { x: node.x + node.width, y: centerY };
      default:
        return { x: centerX, y: centerY };
    }
  }, []);
  const [configPanelData, setConfigPanelData] = useState({
    name: '',
    transformation: '',
    concurrencyPolicy: '',
    description: '',
    timeout: '3600',
    retries: '',
    failureMode: 'Skip task',
    taskExternalId: 'Auto-assigned-ID-101',
    dmView: '',
    loadingMode: 'static', // 'static' | 'dynamic'
    filters: {
      location: '',
      type: '',
      space: '',
      tags: []
    },
    staticInstances: [],
    dynamicFilters: []
  });
  const canvasRef = useRef<HTMLDivElement>(null);
  const lightningButtonRef = useRef<HTMLButtonElement>(null);
  const [zoom, setZoom] = useState(initialState?.zoom ?? 1);
  const minZoom = 0.5;
  const maxZoom = 2;
  const zoomStep = 0.05;
  const [pan, setPan] = useState(initialState?.pan ?? { x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [spacePressed, setSpacePressed] = useState(false);
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const didLoadRef = useRef(!!initialState);
  const apiBaseRef = useRef<string | null>(null);
  const getApiBases = () => ['', '/.netlify/functions/api'];
  const apiFetch = async (path: string, init?: RequestInit) => {
    const bases = apiBaseRef.current ? [apiBaseRef.current] : getApiBases();
    for (const base of bases) {
      try {
        const res = await fetch(`${base}${path}`, init);
        if (res.ok || res.status === 204) {
          apiBaseRef.current = base;
          return res;
        }
      } catch {
        continue;
      }
    }
    throw new Error('No API base available');
  };
  const lsKey = (wid: string) => `workflow-state:${wid}`;

  // Generate sample data based on card type
  const generateSampleData = useCallback((dataCard: DataCard) => {
    const subText = dataCard.data.subText?.toLowerCase() || '';
    
    if (subText.includes('timeseries')) {
      // Generate timeseries data
      const timeseriesNames = [
        '21PT1019.ProcessValue', '21PT1020.ProcessValue', '21PT1021.ProcessValue',
        '21PT1022.ProcessValue', '21PT1023.ProcessValue', '21PT1024.ProcessValue',
        '21PT1019.Temperature', '21PT1020.Temperature', '21PT1021.Temperature',
        '21PT1019.Pressure', '21PT1020.Pressure', '21PT1021.Pressure',
        '21PT1019.FlowRate', '21PT1020.FlowRate', '21PT1021.FlowRate',
        '21PT1019.Level', '21PT1020.Level', '21PT1021.Level',
        '21PT1019.Vibration', '21PT1020.Vibration', '21PT1021.Vibration',
        '21PT1019.Power', '21PT1020.Power', '21PT1021.Power',
        '21PT1019.Speed', '21PT1020.Speed', '21PT1021.Speed',
        '21PT1019.Voltage', '21PT1020.Voltage', '21PT1021.Voltage'
      ];
      
      const descriptions = [
        'Upstream pressure from tank 12', 'Downstream pressure from tank 12', 'Process pressure from tank 13',
        'Temperature reading from heat exchanger', 'Flow rate from pump station', 'Level measurement from separator',
        'Vibration data from compressor', 'Power consumption from motor', 'Speed reading from turbine',
        'Voltage reading from generator', 'Current reading from motor', 'Frequency from inverter',
        'Pressure drop across filter', 'Temperature rise in heat exchanger', 'Flow velocity in pipeline',
        'Level in storage tank', 'Density measurement', 'Viscosity reading',
        'pH level in process stream', 'Conductivity measurement', 'Turbidity reading',
        'Oxygen content in gas stream', 'CO2 concentration', 'Moisture content',
        'Flow direction indicator', 'Valve position feedback', 'Pump status indicator',
        'Alarm status', 'Maintenance flag', 'Calibration status'
      ];
      
      const units = ['psi', 'bar', '°C', '°F', 'm/s', 'ft/s', 'm³/h', 'gal/min', 'rpm', 'Hz', 'V', 'A', 'W', 'kW', 'mg/L', 'ppm', '%', 'm', 'ft', 'in', 'Pa', 'kPa', 'MPa'];
      
      return Array.from({ length: 30 }, (_, i) => {
        const now = new Date();
        const randomMinutes = Math.floor(Math.random() * 60);
        const randomSeconds = Math.floor(Math.random() * 60);
        const randomMilliseconds = Math.floor(Math.random() * 1000);
        const lastDataPoint = new Date(now.getTime() - randomMinutes * 60000 - randomSeconds * 1000 - randomMilliseconds);
        
        return {
          name: timeseriesNames[i % timeseriesNames.length],
          description: descriptions[i % descriptions.length],
          lastDataPoint: lastDataPoint.toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'UTC',
            hour12: false
          }).replace(',', '') + ' UTC',
          lastValue: (Math.random() * 200 + 10).toFixed(1),
          unit: units[i % units.length]
        };
      });
    } else if (subText.includes('file')) {
      // Generate file data
      const fileTypes = ['PDF', 'DOCX', 'XLSX', 'TXT', 'CSV', 'JSON', 'XML', 'PNG', 'JPG'];
      const descriptions = [
        'Equipment manual', 'Process diagram', 'Data sheet', 'Technical specification',
        'Maintenance log', 'Safety procedure', 'Quality report', 'Test results',
        'Configuration file', 'Backup data', 'Archive document', 'Reference material'
      ];
      
      return Array.from({ length: 30 }, (_, i) => ({
        fileName: `document_${String(i + 1).padStart(3, '0')}.${fileTypes[i % fileTypes.length].toLowerCase()}`,
        fileId: `FILE-${String(i + 1).padStart(6, '0')}`,
        description: descriptions[i % descriptions.length],
        fileSize: `${Math.floor(Math.random() * 5000) + 100} KB`,
        version: `${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 10)}`,
        createdDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        modifiedDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        status: ['Active', 'Archived', 'Draft'][Math.floor(Math.random() * 3)]
      }));
    } else {
      // Generate asset data
      const assetTypes = ['21PT1019', '21PT1020', '21PT1021', '21PT1022', '21PT1023', '21PT1024'];
      const descriptions = [
        'Upstream oil pump', 'Pressure transmitter', 'Temperature sensor', 'Flow meter',
        'Control valve', 'Safety valve', 'Heat exchanger', 'Compressor',
        'Turbine', 'Generator', 'Motor', 'Fan'
      ];
      const systems = ['21', '22', '23', '24', '25', '26'];
      const categories = [
        'Pressure transmitter', 'Temperature sensor', 'Flow meter', 'Control valve',
        'Safety valve', 'Pump', 'Compressor', 'Heat exchanger', 'Turbine', 'Motor'
      ];
      
      return Array.from({ length: 30 }, (_, i) => ({
        assetId: `${assetTypes[i % assetTypes.length]}-${String(i + 1).padStart(3, '0')}`,
        description: descriptions[i % descriptions.length],
        system: systems[i % systems.length],
        category: categories[i % categories.length],
        location: `Area ${String.fromCharCode(65 + (i % 6))}-${Math.floor(i / 6) + 1}`,
        status: ['Active', 'Maintenance', 'Offline', 'Testing'][Math.floor(Math.random() * 4)],
        lastInspection: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        nextMaintenance: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()
      }));
    }
  }, []);

  // Handle opening data preview panel
  const handleOpenDataPreview = useCallback((dataCard: DataCard) => {
    const sampleData = generateSampleData(dataCard);
    setPreviewData(sampleData);
    setPreviewDataCard(dataCard);
    setShowDataPreviewPanel(true);
  }, [generateSampleData]);

  // Handle closing data preview panel
  const handleCloseDataPreview = useCallback(() => {
    setShowDataPreviewPanel(false);
    setPreviewDataCard(null);
    setPreviewData([]);
  }, []);

  // Workflow name from API - will be fetched with workflow state
  const [workflowName, setWorkflowName] = useState<string>('Workflow');
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [editingNameValue, setEditingNameValue] = useState<string>('');
  const breadcrumbName = workflowName;

  // Code view functions
  // Convert current workflow state to JSON format (like the server files)
  const currentStateToJson = useCallback(() => {
    return JSON.stringify({
      id: id || 'unknown',
      name: workflowName,
      nodes: nodes.map(node => ({
        id: node.id,
        type: node.type,
        x: node.x,
        y: node.y,
        width: node.width,
        height: node.height,
        data: {
          label: node.data.label,
          taskType: node.data.taskType,
          title: node.data.title,
          uuid: node.data.uuid,
          skipOnFail: node.data.skipOnFail,
          subText: node.data.subText
        }
      })),
      dataCards: dataCards || [],
      connections: connections || [],
      pan: pan || { x: 0, y: 0 },
      zoom: zoom || 1,
      updatedAt: new Date().toISOString()
    }, null, 2);
  }, [id, workflowName, nodes, dataCards, connections, pan, zoom]);

  // Convert JSON format back to workflow state and apply it
  const applyJsonToState = useCallback((jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      
      // Update all state variables
      if (parsed.name) setWorkflowName(parsed.name);
      if (parsed.nodes) {
        setNodes(parsed.nodes.map((node: any) => ({
          ...node,
          data: {
            ...node.data,
            // Ensure all required fields exist
            label: node.data.label || '',
            taskType: node.data.taskType || { id: 'unknown', name: 'Unknown', description: '', icon: 'unknown', bgColor: '#f0f0f0', borderColor: '#d0d0d0', textColor: '#333' },
            title: node.data.title || '',
            uuid: node.data.uuid || `uuid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            skipOnFail: node.data.skipOnFail || false,
            subText: node.data.subText || ''
          }
        })));
      }
      if (parsed.dataCards) setDataCards(parsed.dataCards);
      if (parsed.connections) setConnections(parsed.connections);
      if (parsed.pan) setPan(parsed.pan);
      if (typeof parsed.zoom === 'number') setZoom(parsed.zoom);
      
      setJsonError(null);
      return true;
    } catch (error) {
      setJsonError(`Invalid JSON: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }, [setWorkflowName, setNodes, setDataCards, setConnections, setPan, setZoom]);

  // Update code view when canvas view changes to code
  useEffect(() => {
    if (canvasView === 'code' && !isCodeViewDirty) {
      setCodeViewJson(currentStateToJson());
      setJsonError(null);
    }
  }, [canvasView, currentStateToJson, isCodeViewDirty]);

  // Handle code view changes
  const handleCodeViewChange = useCallback((value: string) => {
    setCodeViewJson(value);
    setIsCodeViewDirty(true);
    setJsonError(null);
  }, []);

  // Apply code view changes to workflow
  const applyCodeViewChanges = useCallback(() => {
    if (applyJsonToState(codeViewJson)) {
      setIsCodeViewDirty(false);
    }
  }, [codeViewJson, applyJsonToState]);

  // Reset code view to current workflow state
  const resetCodeView = useCallback(() => {
    setCodeViewJson(currentStateToJson());
    setIsCodeViewDirty(false);
    setJsonError(null);
  }, [currentStateToJson]);

  // Data preview panel state
  const [showDataPreviewPanel, setShowDataPreviewPanel] = useState(false);
  const [previewDataCard, setPreviewDataCard] = useState<DataCard | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);

  // Handle workflow name editing
  const handleStartEditingName = useCallback(() => {
    setEditingNameValue(workflowName);
    setIsEditingName(true);
  }, [workflowName]);

  const handleSaveWorkflowName = useCallback(() => {
    if (editingNameValue.trim()) {
      const newName = editingNameValue.trim();
      setWorkflowName(newName);
      
      // Update the workflow name in the workflows list
      if (id) {
        updateWorkflowInList(id, { 
          name: newName, 
          lastEdited: new Date().toISOString() 
        });
      }
    }
    setIsEditingName(false);
  }, [editingNameValue, id]);

  const handleCancelEditingName = useCallback(() => {
    setIsEditingName(false);
    setEditingNameValue('');
  }, []);

  const handleNameKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveWorkflowName();
    } else if (e.key === 'Escape') {
      handleCancelEditingName();
    }
  }, [handleSaveWorkflowName, handleCancelEditingName]);

  const TaskIcon = ({ type, className = "w-4 h-4" }: { type: string; className?: string }) => {
    switch (type) {
      case 'lightning':
        return (
          <svg className={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M9.39174 1.99995C9.39174 1.68593 9.18957 1.4076 8.89094 1.31049C8.5923 1.21338 8.2651 1.31956 8.0804 1.57353L2.74707 8.90686C2.58668 9.1274 2.5636 9.41928 2.68734 9.66227C2.81108 9.90527 3.06071 10.0583 3.3334 10.0583H6.6084V14C6.6084 14.314 6.81057 14.5923 7.1092 14.6894C7.40783 14.7865 7.73503 14.6803 7.91974 14.4264L13.2531 7.09304C13.4135 6.87251 13.4365 6.58063 13.3128 6.33763C13.1891 6.09463 12.9394 5.94162 12.6667 5.94162H9.39174V1.99995Z" fill="#FBBF24"/>
          </svg>
        );
      case 'data-models':
        return (
          <svg className={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="7.66683" cy="5.00033" rx="4.33333" ry="4.33333" fill="#022B30"/>
            <ellipse opacity="0.8" cx="10.9998" cy="8.33333" rx="4.33333" ry="4.33333" fill="#6AD7D6"/>
            <ellipse cx="7.66683" cy="11.0003" rx="4.33333" ry="4.33333" fill="#007D7C"/>
            <ellipse opacity="0.8" cx="4.99984" cy="8.33333" rx="4.33333" ry="4.33333" fill="#6AD7D6"/>
          </svg>
        );
      case 'functions':
        return (
          <svg className={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M5.56016 7.76529L7.75151 5.57382C8.98467 4.34078 10.9839 4.34078 12.2168 5.57382L14.4082 7.76529C14.4879 7.84482 14.5619 7.92781 14.6312 8.01331C15.636 6.77324 15.5621 4.94954 14.4084 3.79588L12.217 1.60453C10.9839 0.371408 8.98467 0.371408 7.75163 1.60453L5.56036 3.79588C4.40673 4.9495 4.33282 6.77316 5.33751 8.01323C5.40672 7.92781 5.48047 7.84482 5.56016 7.76529Z" fill="#00539A"/>
            <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M3.79542 10.4398L6.33341 13.0003L7.98739 14.6319C9.22722 15.6365 11.0511 15.5627 12.2047 14.4089L14.3961 12.2177C15.6292 10.9845 15.6292 8.98554 14.3961 7.75226L8.01079 1.37034L8.01277 1.36873L7.99438 1.35394L7.98742 1.34699L7.98663 1.34778C6.74719 0.365236 4.94097 0.445988 3.79542 1.59161L1.60407 3.78296C0.37091 5.01604 0.37091 7.0151 1.60407 8.24846L3.79542 10.4398ZM8.00008 10.667L5.57336 8.24857C4.34016 7.01534 4.34016 5.01628 5.57336 3.78316L6.01146 3.34502L10.6667 8.00033L8.00008 10.667Z" fill="#82CFFF"/>
          </svg>
        );
      case 'cognite':
        return (
          <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M15.0474 9.11207V8.24628C15.0474 7.82796 14.7017 7.48885 14.2753 7.48885C13.8488 7.48885 13.5031 7.82796 13.5031 8.24628V9.34961C13.0582 9.44988 12.5442 9.55051 12.0298 9.65114V5.73593C12.0206 5.32136 11.6711 4.99229 11.2485 5.00014H11.2448C10.8302 5.00149 10.4935 5.32921 10.4889 5.73593V10.019C10.4409 10.0174 10.3934 10.0291 10.3517 10.0526C9.8793 10.1517 9.43741 10.2508 8.99551 10.3499L8.9799 10.3534V7.0416C8.96719 6.64223 8.63347 6.32494 8.22615 6.32494C7.81883 6.32494 7.48512 6.64223 7.4724 7.0416V10.6863C7.32829 10.7128 7.18879 10.7393 7.05277 10.7651C6.67145 10.8375 6.31716 10.9048 5.9649 10.9539V9.24826C5.94708 8.85259 5.61489 8.54081 5.21115 8.54081C4.80741 8.54081 4.47522 8.85259 4.4574 9.24826V11.1548C2.744 11.3557 1.75089 11.289 1.6472 10.9867C1.43572 10.5428 2.64149 9.94212 3.23237 9.64775C3.31027 9.60894 3.37749 9.57545 3.42936 9.54835V9.51516H3.39517C2.9499 9.68216 1.0306 10.4529 1.27069 11.1202C1.51006 11.8567 4.4574 12.058 10.5922 10.5853C15.7313 9.34745 18.0959 9.11192 18.336 9.58081C18.5073 9.98189 17.2388 10.7516 16.0056 11.2868C15.9792 11.3132 15.9666 11.3501 15.9714 11.3867C16.0054 11.4201 16.0396 11.4537 16.0743 11.4203C16.5192 11.2522 18.85 10.2834 18.7467 9.48018C18.6445 8.9454 17.411 8.778 15.0474 9.11207Z" fill="#8D3800"/>
          </svg>
        );
      case 'workflows':
        return (
          <svg className={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M13.0213 12.283C12.6721 12.9298 11.9963 13.333 11.2613 13.333L6.34499 13.333C4.75955 13.333 3.80444 11.5764 4.66636 10.2457L5.41691 9.08697C5.84541 8.42543 5.84541 7.57392 5.41691 6.91238L4.66636 5.75364C3.80445 4.42296 4.75955 2.66634 6.34499 2.66634L11.2613 2.66634C11.9963 2.66634 12.6721 3.06953 13.0213 3.71636L14.8205 7.04969C15.1406 7.64258 15.1406 8.35677 14.8205 8.94966L13.0213 12.283Z" fill="#491D8B"/>
            <path opacity="0.8" d="M9.16306 12.2436C8.82112 12.9123 8.1334 13.333 7.38237 13.333L2.90704 13.333C1.34354 13.333 0.384656 11.6196 1.20239 10.287L1.96408 9.04571C2.35789 8.40395 2.35789 7.5954 1.96408 6.95364L1.2024 5.71238C0.384658 4.37977 1.34354 2.66634 2.90704 2.66634L7.38237 2.66634C8.1334 2.66634 8.82112 3.08709 9.16306 3.75576L10.8676 7.0891C11.16 7.66093 11.16 8.33842 10.8676 8.91025L9.16306 12.2436Z" fill="#D4BBFF"/>
          </svg>
        );
      case 'simulators':
        return (
          <svg className={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6.66645 1.43637C7.49152 0.960013 8.50804 0.960013 9.33311 1.43637L13.0173 3.56343C13.8424 4.03979 14.3506 4.92013 14.3506 5.87283V10.127C14.3506 11.0797 13.8424 11.96 13.0173 12.4364L9.33311 14.5634C8.50804 15.0398 7.49152 15.0398 6.66645 14.5634L2.98226 12.4364C2.15719 11.96 1.64893 11.0797 1.64893 10.127V5.87283C1.64893 4.92013 2.15719 4.03979 2.98226 3.56343L6.66645 1.43637Z" fill="#003A6D"/>
            <path opacity="0.8" d="M12.6668 7.99967C12.6668 10.577 10.5775 12.6663 8.00016 12.6663C5.42283 12.6663 3.3335 10.577 3.3335 7.99967C3.3335 5.42235 5.42283 3.33301 8.00016 3.33301C10.5775 3.33301 12.6668 5.42235 12.6668 7.99967Z" fill="#82CFFF"/>
          </svg>
        );
      case 'diagram-parsing':
        return (
          <svg className={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4.6665 6C4.6665 4.89543 5.56193 4 6.6665 4H13.3332C14.4377 4 15.3332 4.89543 15.3332 6V10C15.3332 11.1046 14.4377 12 13.3332 12H6.6665C5.56193 12 4.6665 11.1046 4.6665 10V6Z" fill="#E8DAFF"/>
            <g opacity="0.8">
              <path d="M0.666504 10.6663C0.666504 9.92996 1.26346 9.33301 1.99984 9.33301H9.99984C10.7362 9.33301 11.3332 9.92996 11.3332 10.6663V13.333C11.3332 14.0694 10.7362 14.6663 9.99984 14.6663H1.99984C1.26346 14.6663 0.666504 14.0694 0.666504 13.333V10.6663Z" fill="#BE95FF"/>
              <path d="M0.666504 2.66634C0.666504 1.92996 1.26346 1.33301 1.99984 1.33301H9.99984C10.7362 1.33301 11.3332 1.92996 11.3332 2.66634V5.33301C11.3332 6.06939 10.7362 6.66634 9.99984 6.66634H1.99984C1.26346 6.66634 0.666504 6.06939 0.666504 5.33301V2.66634Z" fill="#BE95FF"/>
            </g>
          </svg>
        );
      case 'entity-matching':
        return (
          <svg className={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="4" cy="4" r="2.5" fill="#4338CA"/>
            <circle cx="12" cy="4" r="2.5" fill="#4338CA" opacity="0.7"/>
            <circle cx="4" cy="12" r="2.5" fill="#4338CA" opacity="0.7"/>
            <circle cx="12" cy="12" r="2.5" fill="#4338CA"/>
            <path d="M6.5 4L9.5 4" stroke="#4338CA" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M6.5 12L9.5 12" stroke="#4338CA" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M4 6.5L4 9.5" stroke="#4338CA" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
            <path d="M12 6.5L12 9.5" stroke="#4338CA" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
          </svg>
        );
      default:
        return <div className={`${className} bg-gray-300 rounded`} />;
    }
  };

  const DragHandle = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5.5 11.5C6.32843 11.5 7 12.1716 7 13C7 13.8284 6.32843 14.5 5.5 14.5C4.67157 14.5 4 13.8284 4 13C4 12.1716 4.67157 11.5 5.5 11.5Z" fill="black" fillOpacity="0.7"/>
      <path d="M5.5 6.5C6.32843 6.5 7 7.17157 7 8C7 8.82843 6.32843 9.5 5.5 9.5C4.67157 9.5 4 8.82843 4 8C4 7.17157 4.67157 6.5 5.5 6.5Z" fill="black" fillOpacity="0.7"/>
      <path d="M5.5 1.5C6.32843 1.5 7 2.17157 7 3C7 3.82843 6.32843 4.5 5.5 4.5C4.67157 4.5 4 3.82843 4 3C4 2.17157 4.67157 1.5 5.5 1.5Z" fill="black" fillOpacity="0.7"/>
      <path d="M10.5 11.5C11.3284 11.5 12 12.1716 12 13C12 13.8284 11.3284 14.5 10.5 14.5C9.67157 14.5 9 13.8284 9 13C9 12.1716 9.67157 11.5 10.5 11.5Z" fill="black" fillOpacity="0.7"/>
      <path d="M10.5 6.5C11.3284 6.5 12 7.17157 12 8C12 8.82843 11.3284 9.5 10.5 9.5C9.67157 9.5 9 8.82843 9 8C9 7.17157 9.67157 6.5 10.5 6.5Z" fill="black" fillOpacity="0.7"/>
      <path d="M10.5 1.5C11.3284 1.5 12 2.17157 12 3C12 3.82843 11.3284 4.5 10.5 4.5C9.67157 4.5 9 3.82843 9 3C9 2.17157 9.67157 1.5 10.5 1.5Z" fill="black" fillOpacity="0.7"/>
    </svg>
  );

  const handleCanvasDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const taskTypeId = e.dataTransfer.getData('application/reactflow');

    // Check if it's a quick action task
    let taskType = quickActionTaskTypes.find(t => t.id === taskTypeId);
    if (!taskType) {
      // Fall back to regular task types
      taskType = taskTypes.find(t => t.id === taskTypeId);
    }

    if (taskType && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;

      // Generate a realistic UUID
      const generateUUID = () => {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
          const r = Math.random() * 16 | 0;
          const v = c == 'x' ? r : (r & 0x3 | 0x8);
          return v.toString(16);
        });
      };

      // Create a shorter label for canvas display
      const getCanvasLabel = (name: string) => {
        if (name.startsWith('Entity matching')) {
          return name.replace('Entity matching', 'EM');
        }
        return name;
      };

      const newNode: CanvasNode = {
        id: `${taskTypeId}-${Date.now()}`,
        type: taskTypeId,
        x: x - 150, // Center the node on drop
        y: y - 57,
        width: 300,
        height: 113,
        data: {
          label: getCanvasLabel(taskType.name),
          taskType: taskType,
          title: `Demo-12345.....lorem-ABC123456789`,
          uuid: generateUUID(),
          subText: taskType.id === 'quick-action-data-input-output' ? '90 files' : '827 assets',
          skipOnFail: true
        }
      };

      setNodes(prev => [...prev, newNode]);
    }
  }, []);

  const handleCanvasDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleCanvasWheel = useCallback((e: React.WheelEvent) => {
    if (!canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Check if this is a zoom gesture (same detection as global control)
    const isZoomGesture = e.ctrlKey || e.metaKey || 
      (Math.abs(e.deltaY) > 10 && e.deltaMode === 0) ||
      (Math.abs(e.deltaX) > 0 && Math.abs(e.deltaY) > 0 && e.deltaMode === 0);
    
    if (isZoomGesture) {
      // Handle canvas zoom (global control already prevented browser zoom)
      const factor = Math.pow(1.002, -e.deltaY);
      setZoom(prev => {
        const next = Math.min(maxZoom, Math.max(minZoom, prev * factor));
        const s = next / prev;
        setPan(p => ({ x: p.x + (1 - s) * (mouseX - p.x), y: p.y + (1 - s) * (mouseY - p.y) }));
        return next;
      });
    } else {
      // Pan with trackpad scrolling (two-finger scroll without modifiers)
      const deltaX = e.deltaX;
      const deltaY = e.deltaY;
      
      // Apply trackpad scrolling for smooth panning
      setPan(prev => ({
        x: prev.x - deltaX,
        y: prev.y - deltaY
      }));
    }
  }, []);

  const handleNodeMouseDown = useCallback((e: React.MouseEvent, node: CanvasNode) => {
    if (spacePressed) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    
    // Record the initial mouse position for drag detection
    setDragStartPos({ x: e.clientX, y: e.clientY });
    setIsDragging(false);
    
    // Don't prevent default for clicks - let onClick handle selection
    // Only set up drag state for potential dragging
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const localX = (e.clientX - rect.left - pan.x) / zoom;
      const localY = (e.clientY - rect.top - pan.y) / zoom;
      setDraggedNode(node);
      setDragOffset({
        x: localX - node.x,
        y: localY - node.y
      });
    }
  }, [zoom, pan, spacePressed, setDraggedNode, setDragOffset, setDragStartPos, setIsDragging]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();

      // Check if we've moved enough to consider this a drag
      if (draggedNode && !isDragging) {
        const deltaX = Math.abs(e.clientX - dragStartPos.x);
        const deltaY = Math.abs(e.clientY - dragStartPos.y);
        const dragThreshold = 5; // pixels
        
        if (deltaX > dragThreshold || deltaY > dragThreshold) {
          setIsDragging(true);
        }
      }

      if (isPanning) {
        const x = (e.clientX - rect.left) - panStartRef.current.x;
        const y = (e.clientY - rect.top) - panStartRef.current.y;
        setPan({ x, y });
        return;
      }

      const mouseX = (e.clientX - rect.left - pan.x) / zoom;
      const mouseY = (e.clientY - rect.top - pan.y) / zoom;

      if (draggedNode) {
        const newX = mouseX - dragOffset.x;
        const newY = mouseY - dragOffset.y;
        setNodes(prev => prev.map(node =>
          node.id === draggedNode.id
            ? { ...node, x: newX, y: newY }
            : node
        ));
      }

      if (isConnecting) {
        setTempEnd({ x: mouseX, y: mouseY });
        const target = nodes.find(n => mouseX >= n.x && mouseX <= n.x + n.width && mouseY >= n.y && mouseY <= n.y + n.height);
        setHoveredTargetNodeId(target ? target.id : null);
      }
    }
  }, [draggedNode, dragOffset, isConnecting, nodes, zoom, isPanning, pan, setNodes, setTempEnd, setHoveredTargetNodeId, isDragging, dragStartPos, setIsDragging]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setIsPanning(false);
    }
    if (isConnecting && connectStart && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const mouseX = (e.clientX - rect.left - pan.x) / zoom;
      const mouseY = (e.clientY - rect.top - pan.y) / zoom;
      const target = nodes.find(n => mouseX >= n.x && mouseX <= n.x + n.width && mouseY >= n.y && mouseY <= n.y + n.height);
      if (target && target.id !== connectStart.nodeId) {
        const newConn: Connection = {
          id: `${connectStart.nodeId}-${connectStart.side}->${target.id}-${connectStart.side === 'right' ? 'left' : 'right'}-${Date.now()}`,
          sourceId: connectStart.nodeId,
          targetId: target.id,
          sourceSide: connectStart.side,
          targetSide: connectStart.side === 'right' ? 'left' : 'right'
        };
        setConnections(prev => {
          const exists = prev.some(c => c.sourceId === newConn.sourceId && c.targetId === newConn.targetId && c.sourceSide === newConn.sourceSide && c.targetSide === newConn.targetSide);
          return exists ? prev : [...prev, newConn];
        });
      }
      setIsConnecting(false);
      setConnectStart(null);
      setTempEnd(null);
      setHoveredTargetNodeId(null);
    }

    setDraggedNode(null);
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
  }, [isPanning, isConnecting, connectStart, nodes, zoom, pan, setIsPanning, setConnections, setIsConnecting, setConnectStart, setTempEnd, setHoveredTargetNodeId, setDraggedNode, setDragOffset, setIsDragging]);

  React.useEffect(() => {
    if (!didLoadRef.current) return;
    if (id === '3' && nodes.length === 0) {
      const getTaskType = (taskId: string) => taskTypes.find(t => t.id === taskId)!;
      const generateUUID = () => {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
          const r = Math.random() * 16 | 0;
          const v = c === 'x' ? r : (r & 0x3 | 0x8);
          return v.toString(16);
        });
      };

      const functionType = getTaskType('function');
      const detectType = getTaskType('diagram-detect');

      const baseX = 200;
      const baseY = 150;
      const gapX = 340;
      const gapY = 160;

      const presetNodes: CanvasNode[] = [
        {
          id: `fn-aliasing-${Date.now()}`,
          type: 'function',
          x: baseX,
          y: baseY,
          width: 300,
          height: 113,
          data: {
            label: functionType.name,
            taskType: functionType,
            title: 'aliasing',
            uuid: generateUUID(),
            skipOnFail: true,
            subText: '827 assets'
          }
        },
        {
          id: `fn-completeness-${Date.now()+1}`,
          type: 'function',
          x: baseX + gapX,
          y: baseY,
          width: 300,
          height: 113,
          data: {
            label: functionType.name,
            taskType: functionType,
            title: 'completeness_calculation',
            uuid: generateUUID(),
            skipOnFail: true,
            subText: '827 assets'
          }
        },
        {
          id: `fn-pattern-completeness-${Date.now()+2}`,
          type: 'function',
          x: baseX + gapX * 2,
          y: baseY,
          width: 300,
          height: 113,
          data: {
            label: functionType.name,
            taskType: functionType,
            title: 'pattern completeness calculation',
            uuid: generateUUID(),
            skipOnFail: true,
            subText: '827 assets'
          }
        },
        {
          id: `dd-pattern-mode-${Date.now()+3}`,
          type: 'diagram-detect',
          x: baseX,
          y: baseY + gapY,
          width: 300,
          height: 113,
          data: {
            label: detectType.name,
            taskType: detectType,
            title: 'Parsing_pattern_mode',
            uuid: generateUUID(),
            skipOnFail: true,
            subText: '827 assets'
          }
        },
        {
          id: `dd-detect-mode-${Date.now()+4}`,
          type: 'diagram-detect',
          x: baseX + gapX,
          y: baseY + gapY,
          width: 300,
          height: 113,
          data: {
            label: detectType.name,
            taskType: detectType,
            title: 'Parsing_detect_mode',
            uuid: generateUUID(),
            skipOnFail: true,
            subText: '827 assets'
          }
        }
      ];

      setNodes(presetNodes);
    }
  }, [id, nodes.length]);

  React.useEffect(() => {
    // Load from API
    async function loadWorkflow() {
        if (!id) return;
      try {
        const data = await loadWorkflowState(id);
        if (data) {
          setWorkflowName(data.name || `Workflow ${data.id}`);
          setNodes((data.nodes || []).map(node => ({
            ...node,
            data: {
              ...node.data,
              subText: node.data.subText ?? (node.data.taskType?.id === 'quick-action-data-input-output' ? '90 files' : '827 assets')
            }
          })));
          setDataCards((data.dataCards || []).map(card => ({
            ...card,
            data: {
              ...card.data,
              subText: card.data.subText ?? '90 files'
            }
          })));
          setConnections(data.connections || []);
          if (typeof data.zoom === 'number') setZoom(data.zoom);
          if (data.pan) setPan(data.pan);
        }
          didLoadRef.current = true;
      } catch (error) {
        console.error('Error loading workflow from API:', error);
        didLoadRef.current = true;
      }
    }
    loadWorkflow();
  }, [id]);

  React.useEffect(() => {
    if (!id) return;
    const payload: WorkflowState = {
      id,
      name: workflowName,
      nodes,
      dataCards,
      connections,
      pan,
      zoom,
    };
    
    const t = setTimeout(() => {
      try {
        saveWorkflowState(payload);
      } catch (error) {
        console.error('Failed to save workflow:', error);
      }
    }, 400);
    
    return () => clearTimeout(t);
  }, [id, workflowName, nodes, dataCards, connections, pan, zoom]);

  const handleNodeClick = useCallback((nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Don't open panels if this was a drag operation
    if (isDragging) {
      return;
    }
    
    // Find the clicked node
    const clickedNode = nodes.find(n => n.id === nodeId);
    
    if (clickedNode) {
      // Check if it's an entity matching node
      if (clickedNode.type.startsWith('entity-matching')) {
        // Close other panels
        setShowTaskPanel(false);
        setSelectedTaskNode(null);
        setShowDataCardPanel(false);
        setSelectedDataCardForConfig(null);
        setShowTriggerPanel(false);
        setSelectedTriggerNode(null);
        
        setSelectedEntityMatchingNode(clickedNode);
        setEntityMatchingConfig(prev => ({
          ...prev,
          name: clickedNode.data.title || '',
          subText: clickedNode.data.subText || (clickedNode.data.taskType.id === 'quick-action-data-input-output' ? '90 files' : '827 assets')
        }));
        setShowEntityMatchingPanel(true);
        setSelectedNodeId(nodeId);
      }
      // Check if it's a trigger node
      else if (clickedNode.type === 'quick-action-trigger') {
        // Close other panels
        setShowEntityMatchingPanel(false);
        setSelectedEntityMatchingNode(null);
        setShowTaskPanel(false);
        setSelectedTaskNode(null);
        setShowDataCardPanel(false);
        setSelectedDataCardForConfig(null);
        
        setSelectedTriggerNode(clickedNode);
        setTriggerConfig(prev => ({
          ...prev,
          name: clickedNode.data.title || '',
          subText: clickedNode.data.subText || (clickedNode.data.taskType.id === 'quick-action-data-input-output' ? '90 files' : '827 assets')
        }));
        setShowTriggerPanel(true);
        setSelectedNodeId(nodeId);
      }
      // Check if it's a data input/output node
      else if (clickedNode.type === 'quick-action-data-input-output') {
        // Close other panels
        setShowEntityMatchingPanel(false);
        setSelectedEntityMatchingNode(null);
        setShowTaskPanel(false);
        setSelectedTaskNode(null);
        setShowTriggerPanel(false);
        setSelectedTriggerNode(null);
        
        setSelectedDataCardForConfig({
          id: clickedNode.id,
          type: 'input', // Default type for workflow nodes
          parentNodeId: clickedNode.id, // Use own ID as parent for workflow nodes
          x: clickedNode.x,
          y: clickedNode.y,
          width: clickedNode.width,
          height: clickedNode.height,
          data: {
            label: clickedNode.data.label || 'Data Input/Output',
            dataType: 'Dataset',
            subText: clickedNode.data.subText || '90 files'
          }
        });
        setDataCardConfig({
          label: clickedNode.data.title || 'Demo-12345.....lorem-ABC123456789',
          dataType: 'Dataset',
          subText: clickedNode.data.subText || (clickedNode.data.taskType.id === 'quick-action-data-input-output' ? '90 files' : '827 assets')
        });
        setShowDataCardPanel(true);
        setSelectedNodeId(nodeId);
      }
      // Check if it's a transformation node
      else if (clickedNode.type === 'transformation') {
        // Close other panels
        setShowEntityMatchingPanel(false);
        setSelectedEntityMatchingNode(null);
        setShowDataCardPanel(false);
        setSelectedDataCardForConfig(null);
        setShowTriggerPanel(false);
        setSelectedTriggerNode(null);
        setShowTaskPanel(false);
        setSelectedTaskNode(null);
        
        setSelectedTaskNode(clickedNode);
        setTransformationConfig(prev => ({
          ...prev,
          name: clickedNode.data.title || '',
          subText: clickedNode.data.subText || '827 assets',
          transformation: clickedNode.data.config?.transformation || ''
        }));
        setShowTaskPanel(true);
        setSelectedNodeId(nodeId);
      }
      // Check if it's a function node
      else if (clickedNode.type === 'function') {
        // Close other panels
        setShowEntityMatchingPanel(false);
        setSelectedEntityMatchingNode(null);
        setShowDataCardPanel(false);
        setSelectedDataCardForConfig(null);
        setShowTriggerPanel(false);
        setSelectedTriggerNode(null);
        setShowTaskPanel(false);
        setSelectedTaskNode(null);
        
        setSelectedTaskNode(clickedNode);
        setFunctionConfig(prev => ({
          ...prev,
          name: clickedNode.data.title || '',
          subText: clickedNode.data.subText || '827 assets',
          function: clickedNode.data.config?.function || ''
        }));
        setShowTaskPanel(true);
        setSelectedNodeId(nodeId);
      }
      // Check if it's a dynamic node
      else if (clickedNode.type === 'dynamic') {
        // Close other panels
        setShowEntityMatchingPanel(false);
        setSelectedEntityMatchingNode(null);
        setShowDataCardPanel(false);
        setSelectedDataCardForConfig(null);
        setShowTriggerPanel(false);
        setSelectedTriggerNode(null);
        setShowTaskPanel(false);
        setSelectedTaskNode(null);
        
        setSelectedTaskNode(clickedNode);
        setDynamicConfig(prev => ({
          ...prev,
          name: clickedNode.data.title || '',
          subText: clickedNode.data.subText || '827 assets',
          taskReference: clickedNode.data.config?.taskReference || ''
        }));
        setShowTaskPanel(true);
        setSelectedNodeId(nodeId);
      }
      // Check if it's a subworkflow node
      else if (clickedNode.type === 'subworkflow') {
        // Close other panels
        setShowEntityMatchingPanel(false);
        setSelectedEntityMatchingNode(null);
        setShowDataCardPanel(false);
        setSelectedDataCardForConfig(null);
        setShowTriggerPanel(false);
        setSelectedTriggerNode(null);
        setShowTaskPanel(false);
        setSelectedTaskNode(null);
        
        setSelectedTaskNode(clickedNode);
        setSubworkflowConfig(prev => ({
          ...prev,
          name: clickedNode.data.title || '',
          subText: clickedNode.data.subText || '827 assets',
          workflow: clickedNode.data.config?.workflow || ''
        }));
        setShowTaskPanel(true);
        setSelectedNodeId(nodeId);
      }
      // Check if it's a CDF request node
      else if (clickedNode.type === 'cdf-request') {
        // Close other panels
        setShowEntityMatchingPanel(false);
        setSelectedEntityMatchingNode(null);
        setShowDataCardPanel(false);
        setSelectedDataCardForConfig(null);
        setShowTriggerPanel(false);
        setSelectedTriggerNode(null);
        setShowTaskPanel(false);
        setSelectedTaskNode(null);
        
        setSelectedTaskNode(clickedNode);
        setCdfRequestConfig(prev => ({
          ...prev,
          name: clickedNode.data.title || '',
          subText: clickedNode.data.subText || '827 assets',
          resourcePath: clickedNode.data.config?.resourcePath || ''
        }));
        setShowTaskPanel(true);
        setSelectedNodeId(nodeId);
      }
      // Check if it's any other task type
      else if (clickedNode.type !== 'quick-action-trigger' && clickedNode.type !== 'quick-action-data-input-output' && !clickedNode.type.startsWith('entity-matching') && !['transformation', 'function', 'dynamic', 'subworkflow', 'cdf-request'].includes(clickedNode.type)) {
        // Close other panels
        setShowEntityMatchingPanel(false);
        setSelectedEntityMatchingNode(null);
        setShowDataCardPanel(false);
        setSelectedDataCardForConfig(null);
        setShowTriggerPanel(false);
        setSelectedTriggerNode(null);
        
        setSelectedTaskNode(clickedNode);
        setTaskConfig({
          name: clickedNode.data.title || '',
          subText: clickedNode.data.subText || (clickedNode.data.taskType.id === 'quick-action-data-input-output' ? '90 files' : '827 assets')
        });
        setShowTaskPanel(true);
        setSelectedNodeId(nodeId);
      }
      else {
        setSelectedNodeId(selectedNodeId === nodeId ? null : nodeId);
      }
    } else {
      setSelectedNodeId(selectedNodeId === nodeId ? null : nodeId);
    }
  }, [selectedNodeId, setSelectedNodeId, nodes, setSelectedEntityMatchingNode, setEntityMatchingConfig, setShowEntityMatchingPanel, setSelectedTriggerNode, setTriggerConfig, setShowTriggerPanel, setSelectedDataCardForConfig, setDataCardConfig, setShowDataCardPanel, setSelectedTaskNode, setTaskConfig, setShowTaskPanel, isDragging]);

  const handleCanvasClick = useCallback(() => {
    setSelectedNodeId(null);
    setOpenMenuNodeId(null);
    setSelectedConnectionId(null);
    setSelectedDataCard(null);
    setShowEntityMatchingPanel(false);
    setSelectedEntityMatchingNode(null);
    setShowDataCardPanel(false);
    setSelectedDataCardForConfig(null);
    setShowTriggerPanel(false);
    setSelectedTriggerNode(null);
    setShowTaskPanel(false);
    setSelectedTaskNode(null);
  }, [setSelectedNodeId, setOpenMenuNodeId, setSelectedConnectionId]);

  const handleCloseEntityMatchingPanel = useCallback(() => {
    setShowEntityMatchingPanel(false);
    setSelectedEntityMatchingNode(null);
  }, []);

  const handleCloseTaskPanel = useCallback(() => {
    setShowTaskPanel(false);
    setSelectedTaskNode(null);
  }, []);

  const handleEntityMatchingNameChange = useCallback((newName: string) => {
    if (selectedEntityMatchingNode) {
      // Update the node's title
      setNodes(prev => prev.map(node => 
        node.id === selectedEntityMatchingNode.id 
          ? { ...node, data: { ...node.data, title: newName } }
          : node
      ));
      
      // Update the config state
      setEntityMatchingConfig(prev => ({ ...prev, name: newName }));
    }
  }, [selectedEntityMatchingNode]);

  const handleEntityMatchingSubTextChange = useCallback((newSubText: string) => {
    if (selectedEntityMatchingNode) {
      // Update the node's subText
      setNodes(prev => prev.map(node => 
        node.id === selectedEntityMatchingNode.id 
          ? { ...node, data: { ...node.data, subText: newSubText } }
          : node
      ));
      
      // Update the config state
      setEntityMatchingConfig(prev => ({ ...prev, subText: newSubText }));
    }
  }, [selectedEntityMatchingNode, setNodes, setEntityMatchingConfig]);

  const handleTaskNameChange = useCallback((newName: string) => {
    if (selectedTaskNode) {
      // Update the node's title
      setNodes(prev => prev.map(node => 
        node.id === selectedTaskNode.id 
          ? { ...node, data: { ...node.data, title: newName } }
          : node
      ));
      
      // Update the config state
      setTaskConfig(prev => ({ ...prev, name: newName }));
    }
  }, [selectedTaskNode]);

  const handleTaskSubTextChange = useCallback((newSubText: string) => {
    if (selectedTaskNode) {
      // Update the node's subText
      setNodes(prev => prev.map(node => 
        node.id === selectedTaskNode.id 
          ? { ...node, data: { ...node.data, subText: newSubText } }
          : node
      ));
      
      // Update the config state
      setTaskConfig(prev => ({ ...prev, subText: newSubText }));
    }
  }, [selectedTaskNode, setNodes, setTaskConfig]);

  // Transformation configuration handlers
  const handleTransformationNameChange = useCallback((newName: string) => {
    if (selectedTaskNode) {
      // Update the node's title
      setNodes(prev => prev.map(node => 
        node.id === selectedTaskNode.id 
          ? { ...node, data: { ...node.data, title: newName } }
          : node
      ));
      
      // Update the config state
      setTransformationConfig(prev => ({ ...prev, name: newName }));
    }
  }, [selectedTaskNode, setNodes]);

  const handleTransformationSubTextChange = useCallback((newSubText: string) => {
    if (selectedTaskNode) {
      // Update the node's subText
      setNodes(prev => prev.map(node => 
        node.id === selectedTaskNode.id 
          ? { ...node, data: { ...node.data, subText: newSubText } }
          : node
      ));
      
      // Update the config state
      setTransformationConfig(prev => ({ ...prev, subText: newSubText }));
    }
  }, [selectedTaskNode, setNodes]);

  // Function configuration handlers
  const handleFunctionNameChange = useCallback((newName: string) => {
    if (selectedTaskNode) {
      setNodes(prev => prev.map(node => 
        node.id === selectedTaskNode.id 
          ? { ...node, data: { ...node.data, title: newName } }
          : node
      ));
      setFunctionConfig(prev => ({ ...prev, name: newName }));
    }
  }, [selectedTaskNode, setNodes]);

  // Dynamic configuration handlers
  const handleDynamicNameChange = useCallback((newName: string) => {
    if (selectedTaskNode) {
      setNodes(prev => prev.map(node => 
        node.id === selectedTaskNode.id 
          ? { ...node, data: { ...node.data, title: newName } }
          : node
      ));
      setDynamicConfig(prev => ({ ...prev, name: newName }));
    }
  }, [selectedTaskNode, setNodes]);

  // Subworkflow configuration handlers
  const handleSubworkflowNameChange = useCallback((newName: string) => {
    if (selectedTaskNode) {
      setNodes(prev => prev.map(node => 
        node.id === selectedTaskNode.id 
          ? { ...node, data: { ...node.data, title: newName } }
          : node
      ));
      setSubworkflowConfig(prev => ({ ...prev, name: newName }));
    }
  }, [selectedTaskNode, setNodes]);

  // CDF Request configuration handlers
  const handleCdfRequestNameChange = useCallback((newName: string) => {
    if (selectedTaskNode) {
      setNodes(prev => prev.map(node => 
        node.id === selectedTaskNode.id 
          ? { ...node, data: { ...node.data, title: newName } }
          : node
      ));
      setCdfRequestConfig(prev => ({ ...prev, name: newName }));
    }
  }, [selectedTaskNode, setNodes]);

  // Function to get the display title for a node based on its type and configuration
  const getNodeDisplayTitle = useCallback((node: CanvasNode) => {
    // If user has specified a custom name, use that
    if (node.data.title && node.data.title.trim() !== '') {
      return node.data.title;
    }

    // Otherwise, use the appropriate field based on node type and stored configuration
    switch (node.type) {
      case 'transformation':
        // Use transformation field value from node data
        const transformationValue = node.data.config?.transformation;
        return transformationValue || '[None selected]';
      
      case 'function':
        // Use function field value from node data
        const functionValue = node.data.config?.function;
        return functionValue || '[None selected]';
      
      case 'dynamic':
        // Use task reference field value from node data
        const taskReferenceValue = node.data.config?.taskReference;
        return taskReferenceValue || '[None selected]';
      
      case 'cdf-request':
        // Use resource path field value from node data
        const resourcePathValue = node.data.config?.resourcePath;
        return resourcePathValue || '[None selected]';
      
      case 'subworkflow':
        // Use workflow field value from node data
        const workflowValue = node.data.config?.workflow;
        return workflowValue || '[None selected]';
      
      default:
        // For other node types, use the task type name or fallback
        return node.data.taskType?.name || '[None selected]';
    }
  }, []);

  const handleCloseDataCardPanel = useCallback(() => {
    setShowDataCardPanel(false);
    setSelectedDataCardForConfig(null);
    setSelectedDataCard(null);
  }, []);

  const handleDataCardLabelChange = useCallback((newLabel: string) => {
    if (selectedDataCardForConfig) {
      // Check if this is a workflow node (by checking if it exists in nodes array)
      const isWorkflowNode = nodes.find(n => n.id === selectedDataCardForConfig.id);
      
      if (isWorkflowNode) {
        // Update the workflow node's title
        setNodes(prev => prev.map(node => 
          node.id === selectedDataCardForConfig.id 
            ? { ...node, data: { ...node.data, title: newLabel } }
            : node
        ));
      } else {
        // Update the data card's label
        setDataCards(prev => prev.map(card => 
          card.id === selectedDataCardForConfig.id 
            ? { ...card, data: { ...card.data, label: newLabel } }
            : card
        ));
      }
      
      // Update the config state
      setDataCardConfig(prev => ({ ...prev, label: newLabel }));
    }
  }, [selectedDataCardForConfig, setDataCards, setDataCardConfig, nodes, setNodes]);

  const handleDataCardTypeChange = useCallback((newType: string) => {
    if (selectedDataCardForConfig) {
      // Update the data card's type
      setDataCards(prev => prev.map(card => 
        card.id === selectedDataCardForConfig.id 
          ? { ...card, data: { ...card.data, dataType: newType } }
          : card
      ));
      
      // Update the config state
      setDataCardConfig(prev => ({ ...prev, dataType: newType }));
    }
  }, [selectedDataCardForConfig, setDataCards, setDataCardConfig]);

  const handleDataCardSubTextChange = useCallback((newSubText: string) => {
    if (selectedDataCardForConfig) {
      // Check if this is a workflow node (by checking if it exists in nodes array)
      const isWorkflowNode = nodes.find(n => n.id === selectedDataCardForConfig.id);
      
      if (isWorkflowNode) {
        // Update the workflow node's subText
        setNodes(prev => prev.map(node => 
          node.id === selectedDataCardForConfig.id 
            ? { ...node, data: { ...node.data, subText: newSubText } }
            : node
        ));
      } else {
        // Update the data card's subText (if data cards ever have subText in the future)
        setDataCards(prev => prev.map(card => 
          card.id === selectedDataCardForConfig.id 
            ? { ...card, data: { ...card.data, subText: newSubText } }
            : card
        ));
      }
      
      // Update the config state
      setDataCardConfig(prev => ({ ...prev, subText: newSubText }));
    }
  }, [selectedDataCardForConfig, nodes, setNodes, setDataCards, setDataCardConfig]);

  const handleCloseTriggerPanel = useCallback(() => {
    setShowTriggerPanel(false);
    setSelectedTriggerNode(null);
  }, []);

  const handleTriggerNameChange = useCallback((newName: string) => {
    if (selectedTriggerNode) {
      // Update the node's title
      setNodes(prev => prev.map(node => 
        node.id === selectedTriggerNode.id 
          ? { ...node, data: { ...node.data, title: newName } }
          : node
      ));
      
      // Update the config state
      setTriggerConfig(prev => ({ ...prev, name: newName }));
    }
  }, [selectedTriggerNode]);

  const handleTriggerSubTextChange = useCallback((newSubText: string) => {
    if (selectedTriggerNode) {
      // Update the node's subText
      setNodes(prev => prev.map(node => 
        node.id === selectedTriggerNode.id 
          ? { ...node, data: { ...node.data, subText: newSubText } }
          : node
      ));
      
      // Update the config state
      setTriggerConfig(prev => ({ ...prev, subText: newSubText }));
    }
  }, [selectedTriggerNode, setNodes, setTriggerConfig]);

  const handleRunWorkflow = useCallback(async () => {
    if (runStatus === 'running') return;
    
    // Create new run ID
    const runId = `run-${Date.now()}`;
    setCurrentRunId(runId);
    
    // Reset and start run
    setShowRunPanel(true);
    setRunStatus('running');
    setRunLogs([]);
    setRunStartTime(new Date());
    setTotalRunTime(0);

    // Get all workflow nodes (exclude triggers and data input/output)
    const workflowNodes = nodes.filter(node => 
      ['transformation', 'function', 'dynamic', 'subworkflow', 'cdf-request'].includes(node.type) ||
      node.type.startsWith('entity-matching') || 
      (node.type.startsWith('quick-action-') && !node.type.includes('trigger') && !node.type.includes('data-input-output'))
    );
    
    // Sort nodes by x position (left to right execution)
    const sortedNodes = [...workflowNodes].sort((a, b) => a.x - b.x);
    
    const nodeStatuses: Record<string, NodeRunStatus> = {};
    const nodeExecutions: Record<string, NodeExecutionDetails> = {};
    
    try {
      let logId = 1;
      
      // Initialize all nodes as not-run
      sortedNodes.forEach(node => {
        nodeStatuses[node.id] = 'not-run';
      });
      
      for (const node of sortedNodes) {
        const nodeName = getNodeDisplayTitle(node);
        const startTime = Date.now();
        const startDate = new Date();
        
        // Set node to in-progress
        nodeStatuses[node.id] = 'in-progress';
        
        // Generate sample input data based on node type
        const generateSampleInput = (nodeType: string) => {
          switch (nodeType) {
            case 'function':
              return {
                asyncComplete: false,
                function: node.data.config?.function || 'default_function',
                data: {},
                externalId: node.data.config?.taskExternalId || 'auto-generated'
              };
            case 'transformation':
              return {
                transformation: node.data.config?.transformation || 'default_transformation',
                concurrencyPolicy: node.data.config?.concurrencyPolicy || 'sequential'
              };
            case 'cdf-request':
              return {
                resourcePath: node.data.config?.resourcePath || '/api/v1/assets',
                method: 'GET',
                queryParameters: {},
                body: {}
              };
            default:
              return { nodeType, config: node.data.config || {} };
          }
        };
        
        // Simulate retries (0-3 retries)
        const retries = Math.floor(Math.random() * 4);
        
        // Initialize execution details
        nodeExecutions[node.id] = {
          nodeId: node.id,
          nodeName,
          status: 'in-progress',
          startTime: startDate,
          retries,
          input: generateSampleInput(node.type)
        };
        
        // Add "started" log
        setRunLogs(prev => [...prev, {
          id: `log-${logId++}`,
          nodeId: node.id,
          nodeName,
          status: 'running',
          message: `${nodeName} started`,
          timestamp: startDate,
        }]);
        
        // Simulate execution time (0.5-2 seconds per task)
        const executionTime = Math.random() * 1500 + 500;
        await new Promise(resolve => setTimeout(resolve, executionTime));
        
        const endTime = Date.now();
        const endDate = new Date();
        const duration = endTime - startTime;
        
        // Simulate different outcomes with realistic probabilities
        const outcome = Math.random();
        let finalStatus: NodeRunStatus;
        let logStatus: 'completed' | 'failed';
        let logMessage: string;
        let errorMessage: string | undefined;
        
        if (outcome < 0.7) {
          // 70% success rate
          finalStatus = 'completed';
          logStatus = 'completed';
          logMessage = `${nodeName} completed successfully`;
        } else if (outcome < 0.85) {
          // 15% some errors but completed
          finalStatus = 'some-errors';
          logStatus = 'completed';
          logMessage = `${nodeName} completed with warnings`;
          errorMessage = 'Some data validation warnings occurred';
        } else if (outcome < 0.92) {
          // 7% failed
          finalStatus = 'failed';
          logStatus = 'failed';
          logMessage = `${nodeName} failed`;
          errorMessage = 'Task execution failed due to invalid input parameters';
        } else if (outcome < 0.96) {
          // 4% timed out
          finalStatus = 'timed-out';
          logStatus = 'failed';
          logMessage = `${nodeName} timed out`;
          errorMessage = 'Task exceeded maximum execution time of 3600 seconds';
        } else if (outcome < 0.98) {
          // 2% skipped
          finalStatus = 'skipped';
          logStatus = 'completed';
          logMessage = `${nodeName} was skipped`;
          errorMessage = 'Task was skipped due to conditional logic';
        } else {
          // 2% terminal error
          finalStatus = 'terminal-error';
          logStatus = 'failed';
          logMessage = `${nodeName} encountered a terminal error`;
          errorMessage = 'Critical system error - workflow execution halted';
        }
        
        nodeStatuses[node.id] = finalStatus;
        
        // Generate sample output data
        const generateSampleOutput = (nodeType: string, status: NodeRunStatus) => {
          if (['failed', 'timed-out', 'terminal-error'].includes(status)) {
            return { error: errorMessage, status: 'error' };
          }
          
          switch (nodeType) {
            case 'function':
              return {
                asyncComplete: false,
                function: node.data.config?.function || 'default_function',
                data: { processedRecords: Math.floor(Math.random() * 1000) + 100 },
                externalId: node.data.config?.taskExternalId || 'auto-generated'
              };
            case 'transformation':
              return {
                rowsProcessed: Math.floor(Math.random() * 5000) + 1000,
                outputTable: 'transformed_data_' + Date.now()
              };
            case 'cdf-request':
              return {
                statusCode: 200,
                data: { items: Math.floor(Math.random() * 100) + 10 },
                headers: { 'content-type': 'application/json' }
              };
            default:
              return { status: 'completed', timestamp: new Date().toISOString() };
          }
        };
        
        // Update execution details
        nodeExecutions[node.id] = {
          ...nodeExecutions[node.id],
          status: finalStatus,
          endTime: endDate,
          duration,
          output: generateSampleOutput(node.type, finalStatus),
          errorMessage
        };
        
        // Add completion log
        setRunLogs(prev => [...prev, {
          id: `log-${logId++}`,
          nodeId: node.id,
          nodeName,
          status: logStatus,
          message: logMessage,
          timestamp: endDate,
          duration
        }]);
        
        // If terminal error, stop execution
        if (finalStatus === 'terminal-error') {
          // Mark remaining nodes as not-run
          const remainingNodes = sortedNodes.slice(sortedNodes.indexOf(node) + 1);
          remainingNodes.forEach(remainingNode => {
            nodeStatuses[remainingNode.id] = 'not-run';
            nodeExecutions[remainingNode.id] = {
              nodeId: remainingNode.id,
              nodeName: getNodeDisplayTitle(remainingNode),
              status: 'not-run',
              startTime: new Date(),
              retries: 0
            };
          });
          break;
        }
      }
      
      // Determine overall run status
      const hasTerminalError = Object.values(nodeStatuses).includes('terminal-error');
      const hasFailed = Object.values(nodeStatuses).some(status => ['failed', 'timed-out', 'cancelled'].includes(status));
      
      const overallStatus = hasTerminalError || hasFailed ? 'failed' : 'completed';
      setRunStatus(overallStatus);
      
      const endTime = Date.now();
      const totalTime = runStartTime ? endTime - runStartTime.getTime() : 0;
      setTotalRunTime(totalTime);
      
      // Add to run history
      const runHistoryEntry: RunHistoryEntry = {
        id: runId,
        timestamp: new Date(),
        status: overallStatus,
        duration: totalTime,
        nodeStatuses: { ...nodeStatuses },
        nodeExecutions: { ...nodeExecutions }
      };
      
      setRunHistory(prev => [runHistoryEntry, ...prev]);
      
      // Auto-switch to history tab after completion
      setTimeout(() => {
        setActiveTab('history');
      }, 1000);
      
    } catch (error) {
      setRunStatus('failed');
      setRunLogs(prev => [...prev, {
        id: `log-error`,
        nodeId: 'system',
        nodeName: 'System',
        status: 'failed',
        message: 'Workflow execution failed',
        timestamp: new Date(),
      }]);
    }
  }, [nodes, runStatus, runStartTime, getNodeDisplayTitle]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        // Only prevent default if not typing in an input field
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || (target as HTMLElement | null)?.isContentEditable;
        
        if (!isTyping) {
          e.preventDefault();
          setSpacePressed(true);
        }
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || (target as HTMLElement | null)?.isContentEditable;
        if (isTyping) return;
        if (selectedNodeId) {
          e.preventDefault();
          // delete selected node and related
          setNodes(prev => prev.filter(n => n.id !== selectedNodeId));
          setConnections(prev => prev.filter(c => c.sourceId !== selectedNodeId && c.targetId !== selectedNodeId));
          setDataCards(prev => prev.filter(dc => dc.parentNodeId !== selectedNodeId));
          setSelectedNodeId(null);
          setIsConnecting(false);
          setConnectStart(null);
          setTempEnd(null);
          setOpenMenuNodeId(null);
          return;
        }
        if (selectedDataCard) {
          e.preventDefault();
          setDataCards(prev => prev.filter(dc => dc.id !== selectedDataCard.id));
          if (selectedDataCard.type === 'input') {
            setShowConfigPanel(false);
          }
          setSelectedDataCard(null);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        setSpacePressed(false);
        setIsPanning(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [selectedNodeId, selectedDataCard]);

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (!spacePressed || !canvasRef.current) return;
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    panStartRef.current = { x: (e.clientX - rect.left) - pan.x, y: (e.clientY - rect.top) - pan.y };
    setIsPanning(true);
  }, [spacePressed, pan]);

  const handleAddDataCard = useCallback((nodeId: string, type: 'input' | 'output', e: React.MouseEvent) => {
    e.stopPropagation();

    const parentNode = nodes.find(n => n.id === nodeId);
    if (!parentNode) return;

    // Count existing cards of the same type for this node
    const existingCards = dataCards.filter(card =>
      card.parentNodeId === nodeId && card.type === type
    );
    const cardNumber = existingCards.length + 1;

    // Calculate position based on existing cards
    const baseOffset = type === 'input' ? -180 : 180;
    const verticalOffset = existingCards.length * 100; // Stack vertically with 100px spacing

    const newDataCard: DataCard = {
      id: `${nodeId}-${type}-${Date.now()}`,
      type,
      parentNodeId: nodeId,
      x: parentNode.x + baseOffset,
      y: parentNode.y + 25 + verticalOffset,
      width: 150,
      height: 80,
      data: {
        label: `${type === 'input' ? 'Data Input' : 'Data Output'} ${cardNumber}`,
        dataType: 'Dataset',
        subText: '90 files'
      }
    };

    setDataCards(prev => [...prev, newDataCard]);
    setSelectedNodeId(nodeId);
  }, [nodes, dataCards]);

  const handleDataCardClick = useCallback((dataCard: DataCard, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Don't open panels if this was a drag operation
    if (isDragging) {
      return;
    }
    
    // Set the data card as selected to show connection handles
    setSelectedDataCard(dataCard);
    
    // Also show data card config panel for both input and output cards
    setSelectedDataCardForConfig(dataCard);
    setDataCardConfig({
      label: dataCard.data.label,
      dataType: dataCard.data.dataType,
      subText: dataCard.data.subText || ''
    });
    setShowDataCardPanel(true);
  }, [setSelectedDataCard, setSelectedDataCardForConfig, setDataCardConfig, setShowDataCardPanel, isDragging]);

  const getAnchorPoint = (node: CanvasNode, side: Side) => {
    return side === 'left'
      ? { x: node.x, y: node.y + node.height / 2 }
      : { x: node.x + node.width, y: node.y + node.height / 2 };
  };

  const getBezierPath = (sx: number, sy: number, tx: number, ty: number, sourceSide: Side, targetSide: Side) => {
    const dx = Math.max(40, Math.abs(tx - sx) * 0.3);
    const c1x = sourceSide === 'right' ? sx + dx : sx - dx;
    const c1y = sy;
    const c2x = targetSide === 'left' ? tx - dx : tx + dx;
    const c2y = ty;
    return `M ${sx},${sy} C ${c1x},${c1y} ${c2x},${c2y} ${tx},${ty}`;
  };

  const handleCloseConfigPanel = useCallback(() => {
    setShowConfigPanel(false);
    setSelectedDataCard(null);
    setIsFullScreen(false);
    setConfigStep('basic');
    setBasicConfigLocked(false);
  }, []);

  const deleteNode = useCallback((nodeId: string) => {
    setNodes(prev => prev.filter(n => n.id !== nodeId));
    setConnections(prev => prev.filter(c => c.sourceId !== nodeId && c.targetId !== nodeId));
    setDataCards(prev => prev.filter(dc => dc.parentNodeId !== nodeId));
    if (selectedNodeId === nodeId) setSelectedNodeId(null);
    setIsConnecting(false);
    setConnectStart(null);
    setTempEnd(null);
    setOpenMenuNodeId(prev => (prev === nodeId ? null : prev));
  }, [selectedNodeId]);

  const toggleFullScreen = useCallback(() => {
    setIsFullScreen(prev => !prev);
  }, []);

  const proceedToFilters = useCallback(() => {
    if (configPanelData.dmView && configPanelData.loadingMode) {
      setBasicConfigLocked(true);
      setConfigStep('filters');
    }
  }, [configPanelData.dmView, configPanelData.loadingMode]);

  const editBasicConfig = useCallback(() => {
    setBasicConfigLocked(false);
    setConfigStep('basic');
  }, []);

  const handleLightningButtonClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightningButtonRef.current) {
      const rect = lightningButtonRef.current.getBoundingClientRect();
      setTaskMenuPosition({
        x: rect.left + rect.width / 2,
        y: rect.top
      });
      setShowTaskMenuPopup(true);
    }
  }, []);

  const handleTaskMenuSelect = useCallback((taskType: string) => {
    console.log('Selected task type:', taskType);
    
    if (taskType === 'data-input-output') {
      // Create a data input/output card at a default position
      const newDataCard: DataCard = {
        id: `data-io-${Date.now()}`,
        type: 'input', // Default to input, user can change via panel
        parentNodeId: '', // Not connected to any node initially
        x: 300, // Default position
        y: 200,
        width: 150,
        height: 80,
        data: {
          label: 'Data Input/Output',
          dataType: 'Dataset',
          subText: '90 files'
        }
      };
      
      setDataCards(prev => [...prev, newDataCard]);
    }
  }, []);

  const handleCloseTaskMenu = useCallback(() => {
    setShowTaskMenuPopup(false);
  }, []);

  // Click outside to close floating task panel
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (floatingTaskPanelRef.current && !floatingTaskPanelRef.current.contains(event.target as Node)) {
        setShowFloatingTaskPanel(false);
      }
    };

    if (showFloatingTaskPanel) {
      // Add a small delay to prevent immediate closing when the button is clicked
      const timeoutId = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 100);

      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showFloatingTaskPanel]);

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Sidebar />
      
      <div className="flex-1 flex min-h-0 flex-col overflow-hidden sidebar-content sidebar-transition">
        {/* Header */}
        <div className="border-b border-[#E3E4EB] bg-white h-12">
          <div className="flex items-center gap-4 px-6 h-full">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#F3F3F3] flex items-center justify-center p-1">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13.0213 12.283C12.6721 12.9298 11.9963 13.333 11.2613 13.333L6.34499 13.333C4.75955 13.333 3.80444 11.5764 4.66636 10.2457L5.41691 9.08697C5.84541 8.42543 5.84541 7.57392 5.41691 6.91238L4.66636 5.75364C3.80445 4.42296 4.75955 2.66634 6.34499 2.66634L11.2613 2.66634C11.9963 2.66634 12.6721 3.06953 13.0213 3.71636L14.8205 7.04969C15.1406 7.64258 15.1406 8.35677 14.8205 8.94966L13.0213 12.283Z" fill="#007D7C"/>
                  <path opacity="0.8" d="M9.16306 12.2436C8.82112 12.9123 8.1334 13.333 7.38237 13.333L2.90704 13.333C1.34354 13.333 0.384656 11.6196 1.20239 10.287L1.96408 9.04571C2.35789 8.40395 2.35789 7.5954 1.96408 6.95364L1.2024 5.71238C0.384658 4.37977 1.34354 2.66634 2.90704 2.66634L7.38237 2.66634C8.1334 2.66634 8.82112 3.08709 9.16306 3.75576L10.8676 7.0891C11.16 7.66093 11.16 8.33842 10.8676 8.91025L9.16306 12.2436Z" fill="#6AD7D6"/>
                </svg>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => navigate('/data-workflows')}
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
                >
                  Workflows
                </button>
                <span className="text-sm text-[#E3E4EB]">/</span>
                <div className="flex items-center gap-1">
                  {isEditingName ? (
                    <input
                      type="text"
                      value={editingNameValue}
                      onChange={(e) => setEditingNameValue(e.target.value)}
                      onKeyDown={handleNameKeyDown}
                      onBlur={handleSaveWorkflowName}
                      className="text-sm text-gray-900 bg-white border border-blue-500 rounded px-1 py-0.5 max-w-[220px] focus:outline-none focus:ring-1 focus:ring-blue-500"
                      autoFocus
                    />
                  ) : (
                    <button
                      onClick={handleStartEditingName}
                      className="text-sm text-gray-900 max-w-[220px] truncate hover:bg-gray-100 px-1 py-0.5 rounded transition-colors"
                    >
                      {breadcrumbName}
                    </button>
                  )}
                  <ChevronDown className="w-4 h-4 text-gray-900" />
                </div>
              </div>
            </div>

            <div className="flex-1" />

            {/* Tabs */}
            <div className="flex items-end h-full">
              <button
                onClick={() => setActiveTab('edit')}
                className={`flex items-center gap-2 px-0 py-2 border-b-2 transition-colors ${
                  activeTab === 'edit'
                    ? 'border-[#18191F] text-gray-900'
                    : 'border-transparent text-gray-600'
                }`}
              >
                <Edit className="w-4 h-4" />
                <span className="text-sm font-medium">Edit workflows</span>
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-2 px-0 py-2 ml-8 border-b-2 transition-colors ${
                  activeTab === 'history'
                    ? 'border-[#18191F] text-gray-900'
                    : 'border-transparent text-gray-600'
                }`}
              >
                <History className="w-4 h-4" />
                <span className="text-sm font-medium">Run history</span>
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 rounded">
                <EllipsisVertical className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex min-h-0 relative">
          {activeTab === 'edit' ? (
            /* Edit Mode */
            canvasView === 'graph' ? (
              /* Graph View - Canvas */
            <div className="flex-1 relative">
            <div
              ref={canvasRef}
              className="w-full h-full bg-gray-50 relative overflow-hidden cursor-default workflow-canvas"
              onDrop={handleCanvasDrop}
              onDragOver={handleCanvasDragOver}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onClick={handleCanvasClick}
              onWheel={handleCanvasWheel}
              style={{
                backgroundImage: `
                  radial-gradient(circle, #d1d5db 1px, transparent 1px)
                `,
                backgroundSize: '20px 20px'
              }}
            >
              {/* Scaled Content Wrapper */}
              <div className="absolute inset-0 origin-top-left" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, width: '100%', height: '100%' }}>
              {/* Canvas Grid */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ overflow: 'visible' }}>
                <defs>
                  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>

              {/* Workflow Nodes */}
              {nodes.map((node) => {
                const isSelected = selectedNodeId === node.id;
                return (
                  <div key={`node-${node.id}`}>
                    <div
                      key={node.id}
                      className={`absolute rounded-md shadow-[0_1px_8px_0_rgba(79,82,104,0.10),0_1px_1px_0_rgba(79,82,104,0.10)] cursor-move hover:shadow-lg transition-shadow ${
                    node.data.taskType.bgColor === '#2A2B32' ? 'bg-[#2A2B32]' : 'bg-white'
                  } ${
                        isSelected
                          ? 'border-2 border-blue-400 shadow-lg'
                          : hoveredTargetNodeId === node.id && isConnecting
                            ? 'border-2 border-blue-300'
                            : 'border-2 border-[rgba(83,88,127,0.16)]'
                      }`}
                      style={{
                        left: node.x,
                        top: node.y,
                        width: node.width,
                        height: node.height,
                        zIndex: 10
                      }}
                      onMouseDown={(e) => handleNodeMouseDown(e, node)}
                      onClick={(e) => handleNodeClick(node.id, e)}
                    >
                  {/* Header Background */}
                  <div className={`absolute top-0 left-0 right-0 h-[37px] rounded-t-md ${
                    node.data.taskType.bgColor === '#2A2B32' ? 'bg-[#1F2026]' : 'bg-[#F5F5F5]'
                  }`} style={{ left: '2px', right: '2px' }}></div>

                  {/* Title */}
                  <div className="absolute left-[19px] top-[11px] w-[316px] h-5">
                    <span className={`text-sm font-semibold leading-5 -tracking-[0.084px] ${
                      node.data.taskType.bgColor === '#2A2B32' ? 'text-white/90' : 'text-black/90'
                    }`}>
                      {getNodeDisplayTitle(node)}
                    </span>
                  </div>

                  {/* UUID and Copy Button */}
                  <div className="absolute left-[19px] top-[46px] w-[251px] h-[25px] flex items-center gap-2">
                    <span className={`text-xs font-medium leading-4 truncate flex-1 ${
                      node.data.taskType.bgColor === '#2A2B32' ? 'text-white/70' : 'text-black/70'
                    }`}>
                      {node.data.subText || (node.data.taskType.id === 'quick-action-data-input-output' ? '90 files' : '827 assets')}
                    </span>
                    <button
                      className={`w-3 h-3 flex items-center justify-center rounded transition-colors ${
                        node.data.taskType.bgColor === '#2A2B32' ? 'hover:bg-white/10' : 'hover:bg-black/5'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        const textToCopy = node.data.subText || (node.data.taskType.id === 'quick-action-data-input-output' ? '90 files' : '827 assets');
                        navigator.clipboard.writeText(textToCopy);
                      }}
                    >
                      <Copy className={`w-3 h-3 ${
                        node.data.taskType.bgColor === '#2A2B32' ? 'text-white/70' : 'text-black/70'
                      }`} />
                    </button>
                  </div>

                  {/* Divider Line */}
                  <div className="absolute left-0.5 top-[71px] w-[299px] h-px bg-[#E3E4EB]"></div>

                  {/* Bottom Section */}
                  <div className="absolute left-[17px] top-[79px] w-[266px] h-[25px] flex items-center">
                    {/* Task Icon */}
                    <div
                      className="w-[25px] h-[25px] rounded-md flex items-center justify-center flex-shrink-0 border"
                      style={{
                        backgroundColor: node.data.taskType.bgColor,
                        borderColor: node.data.taskType.borderColor
                      }}
                    >
                      <TaskIcon type={node.data.taskType.icon} className="w-4 h-4" />
                    </div>

                    {/* Task Type Name */}
                    <div className="ml-[10px] flex-1 min-w-0">
                      <span className="text-sm font-medium leading-5 -tracking-[0.084px] truncate block" style={{ color: node.data.taskType.textColor }}>
                        {node.data.label}
                      </span>
                    </div>

                    {/* Skip on Fail */}
                    <div className="mr-4">
                      <span className={`text-[13px] ${
                        node.data.taskType.bgColor === '#2A2B32' ? 'text-white/90' : 'text-black/90'
                      }`}>Skip</span>
                      <span className={`text-xs ${
                        node.data.taskType.bgColor === '#2A2B32' ? 'text-white/55' : 'text-black/55'
                      }`}> on fail</span>
                    </div>

                    {/* Menu Button */}
                    <button
                      className={`w-4 h-4 flex items-center justify-center rounded transition-colors ${
                        node.data.taskType.bgColor === '#2A2B32' ? 'hover:bg-white/10' : 'hover:bg-black/5'
                      }`}
                      onClick={(e) => { e.stopPropagation(); setOpenMenuNodeId(prev => prev === node.id ? null : node.id); }}
                    >
                      <EllipsisVertical className={`w-4 h-4 ${
                        node.data.taskType.bgColor === '#2A2B32' ? 'text-white/90' : 'text-black/90'
                      }`} />
                    </button>
                    {openMenuNodeId === node.id && (
                      <div className="absolute right-1 top-8 z-20 bg-white border border-gray-200 rounded shadow-lg min-w-[120px]" onClick={(e) => e.stopPropagation()}>
                        {node.type === 'quick-action-data-input-output' && (
                          <button 
                            className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center gap-2" 
                            onClick={() => {
                              setOpenMenuNodeId(null);
                              handleOpenDataPreview({
                                id: node.id,
                                type: 'input',
                                parentNodeId: node.id,
                                x: node.x,
                                y: node.y,
                                width: node.width,
                                height: node.height,
                                data: {
                                  label: node.data.title || 'Demo-12345.....lorem-ABC123456789',
                                  dataType: 'Dataset',
                                  subText: node.data.subText || '90 files'
                                }
                              });
                            }}
                          >
                            <svg className="w-4 h-4 text-gray-500" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M8 2C4.5 2 1.73 4.11 1 7c.73 2.89 3.5 5 7 5s6.27-2.11 7-5c-.73-2.89-3.5-5-7-5zM8 9.5c-1.38 0-2.5-1.12-2.5-2.5S6.62 4.5 8 4.5s2.5 1.12 2.5 2.5S9.38 9.5 8 9.5z" fill="currentColor"/>
                            </svg>
                            Preview data
                          </button>
                        )}
                        <button className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100" onClick={() => deleteNode(node.id)}>Delete</button>
                      </div>
                    )}
                  </div>

                  {/* Connection Handles (visible when selected) */}
                  {isSelected && (
                    <>
                      {/* Left Handle */}
                      <button
                        className="absolute left-[-8px] top-[50%] transform -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-md hover:bg-blue-600 transition-colors z-10"
                        onMouseDown={(e) => { e.stopPropagation(); setIsConnecting(true); setConnectStart({ nodeId: node.id, side: 'left' }); }}
                        title="Start connection"
                      >
                        <div className="w-2 h-2 bg-white rounded-full mx-auto"></div>
                      </button>

                      {/* Right Handle */}
                      <button
                        className="absolute right-[-8px] top-[50%] transform -translate-y-1/2 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-md hover:bg-green-600 transition-colors z-10"
                        onMouseDown={(e) => { e.stopPropagation(); setIsConnecting(true); setConnectStart({ nodeId: node.id, side: 'right' }); }}
                        title="Start connection"
                      >
                        <div className="w-2 h-2 bg-white rounded-full mx-auto"></div>
                      </button>
                    </>
                  )}
                </div>
              </div>
                );
              })}

              {/* Data Card Connection Lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1, overflow: 'visible' }}>
                {dataCards.map((dataCard) => {
                  const parentNode = nodes.find(n => n.id === dataCard.parentNodeId);
                  if (!parentNode) return null;

                  const startX = dataCard.type === 'input'
                    ? dataCard.x + dataCard.width
                    : parentNode.x + parentNode.width;
                  const startY = dataCard.y + dataCard.height / 2;
                  const endX = dataCard.type === 'input'
                    ? parentNode.x
                    : dataCard.x;
                  const endY = parentNode.y + parentNode.height / 2;

                  return (
                    <line
                      key={`connection-${dataCard.id}`}
                      x1={startX}
                      y1={startY}
                      x2={endX}
                      y2={endY}
                      stroke={dataCard.type === 'input' ? '#3B82F6' : '#10B981'}
                      strokeWidth="2"
                      strokeDasharray="5,5"
                      opacity="0.6"
                    />
                  );
                })}
              </svg>

              {/* Workflow Node Connections */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 2, overflow: 'visible' }}>
                {connections.map((conn) => {
                  const source = nodes.find(n => n.id === conn.sourceId);
                  const target = nodes.find(n => n.id === conn.targetId);
                  if (!source || !target) return null;
                  const s = getAnchorPoint(source, conn.sourceSide);
                  const t = getAnchorPoint(target, conn.targetSide);
                  const d = getBezierPath(s.x, s.y, t.x, t.y, conn.sourceSide, conn.targetSide);
                  const mx = (s.x + t.x) / 2;
                  const my = (s.y + t.y) / 2;
                  const isSelected = selectedConnectionId === conn.id;
                  
                  // Check if either source or target is a data input/output node
                  const isDataConnection = source.type === 'quick-action-data-input-output' || target.type === 'quick-action-data-input-output';
                  
                  return (
                    <g key={conn.id}>
                      {/* hit area */}
                      <path d={d} stroke="transparent" strokeWidth="12" fill="none" style={{ cursor: 'pointer', pointerEvents: 'auto' }} onClick={(e) => { e.stopPropagation(); setSelectedConnectionId(conn.id); }} />
                      {/* visible stroke */}
                      <path 
                        d={d} 
                        stroke={isSelected ? '#2563EB' : '#4B5563'} 
                        strokeWidth="2" 
                        fill="none"
                        strokeDasharray={isDataConnection ? "5,5" : "none"}
                      />
                      {isSelected && (
                        <foreignObject x={mx - 12} y={my - 12} width="24" height="24" pointerEvents="none">
                          <div style={{ width: 24, height: 24, pointerEvents: 'auto' }}>
                            <button
                              onClick={(e) => { e.stopPropagation(); setConnections(prev => prev.filter(c => c.id !== conn.id)); setSelectedConnectionId(null); }}
                              className="w-6 h-6 rounded-full bg-white shadow border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                              title="Delete connection"
                              style={{ pointerEvents: 'auto' }}
                            >
                              <Trash2 className="w-3.5 h-3.5 text-gray-700" />
                            </button>
                          </div>
                        </foreignObject>
                      )}
                    </g>
                  );
                })}

                {/* Temporary connection while dragging */}
                {isConnecting && connectStart && (function() {
                  const source = nodes.find(n => n.id === connectStart.nodeId);
                  if (!source) return null;
                  const s = getAnchorPoint(source, connectStart.side);
                  const end = tempEnd || s;
                  const targetSide: Side = connectStart.side === 'right' ? 'left' : 'right';
                  const d = getBezierPath(s.x, s.y, end.x, end.y, connectStart.side, targetSide);
                  return <path d={d} stroke="#3B82F6" strokeWidth="2" fill="none" strokeDasharray="4 2"/>;
                })()}
              </svg>

              {/* Data Cards */}
              {dataCards.map((dataCard) => (
                <div
                  key={dataCard.id}
                  className={`absolute bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-dashed rounded-lg shadow-sm transition-all cursor-pointer hover:shadow-md hover:border-blue-400 ${
                    selectedDataCard?.id === dataCard.id ? 'border-blue-500 shadow-lg' : 'border-gray-300'
                  }`}
                  style={{
                    left: dataCard.x,
                    top: dataCard.y,
                    width: dataCard.width,
                    height: dataCard.height,
                    zIndex: 15
                  }}
                  onClick={(e) => handleDataCardClick(dataCard, e)}
                >
                  {/* Data Card Header */}
                  <div className="p-3 border-b border-gray-200 bg-gray-100/50 rounded-t-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${dataCard.type === 'input' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                        <span className="text-xs font-medium text-gray-700 uppercase tracking-wide">
                          {dataCard.type}
                        </span>
                        {dataCard.type === 'input' && (
                          <Settings className="w-3 h-3 text-gray-500" />
                        )}
                      </div>
                      <button
                        className="w-4 h-4 flex items-center justify-center hover:bg-gray-200 rounded transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDataCards(prev => prev.filter(dc => dc.id !== dataCard.id));
                          if (selectedDataCard?.id === dataCard.id) {
                            handleCloseConfigPanel();
                          }
                        }}
                      >
                        <X className="w-3 h-3 text-gray-500" />
                      </button>
                    </div>
                  </div>

                  {/* Data Card Content */}
                  <div className="p-3">
                    <div className="text-sm font-medium text-gray-900 mb-1">
                      {dataCard.data.label}
                    </div>
                    <div className="text-xs text-gray-500">
                      {dataCard.data.dataType}
                    </div>
                  </div>

                  {/* Connection Handles (visible when selected) */}
                  {selectedDataCard?.id === dataCard.id && (
                    <>
                      {/* Left Handle */}
                      <button
                        className="absolute left-[-8px] top-[50%] transform -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-md hover:bg-blue-600 transition-colors z-10"
                        onMouseDown={(e) => { e.stopPropagation(); setIsConnecting(true); setConnectStart({ nodeId: dataCard.id, side: 'left' }); }}
                        title="Start connection"
                      >
                        <div className="w-2 h-2 bg-white rounded-full mx-auto"></div>
                      </button>

                      {/* Right Handle */}
                      <button
                        className="absolute right-[-8px] top-[50%] transform -translate-y-1/2 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-md hover:bg-green-600 transition-colors z-10"
                        onMouseDown={(e) => { e.stopPropagation(); setIsConnecting(true); setConnectStart({ nodeId: dataCard.id, side: 'right' }); }}
                        title="Start connection"
                      >
                        <div className="w-2 h-2 bg-white rounded-full mx-auto"></div>
                      </button>
                    </>
                  )}
                </div>
              ))}

              {/* Empty State */}
              {nodes.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <div className="text-lg font-medium mb-2">Start building your workflow</div>
                    <div className="text-sm">Drag tasks from the left panel onto this canvas</div>
                  </div>
                </div>
              )}
            </div>
            {/* Close scaled wrapper */}
            </div>

            {/* Floating Version Button (Edit Mode Only) */}
            {activeTab === 'edit' && (
              <div className="absolute top-4 left-4 select-none version-dropdown-container">
              <button
                onClick={() => setShowVersionDropdown(!showVersionDropdown)}
                className="flex items-center gap-2 h-9 px-3 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 transition-colors"
              >
                <svg className="w-4 h-4 text-gray-600" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2 4h12v8H2V4z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  <path d="M6 7h4M6 9h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <span className="text-sm font-medium text-gray-700">
                  Version {currentVersion}
                  {hasDraftChanges && <span className="ml-1 text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">Draft</span>}
                </span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {/* Version Dropdown */}
              {showVersionDropdown && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  {/* Header */}
                  <div className="flex items-center justify-between p-3 border-b border-gray-200">
                    <h3 className="text-sm font-medium text-gray-900">Version history</h3>
                    <button
                      onClick={() => setIsVersionMenuExpanded(!isVersionMenuExpanded)}
                      className="text-xs text-gray-500 hover:text-gray-700"
                    >
                      {isVersionMenuExpanded ? 'Collapse' : 'Expand all'}
                    </button>
                  </div>

                  {/* Version List */}
                  <div className="max-h-64 overflow-y-auto">
                    {/* Draft Version (if exists) */}
                    {hasDraftChanges && (
                      <div className="p-3 border-b border-gray-100 bg-orange-50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                            <span className="text-sm font-medium text-gray-900">Version {currentVersion}</span>
                            <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">Draft</span>
                          </div>
                          <span className="text-xs text-gray-500">Current</span>
                        </div>
                        <div className="text-xs text-gray-600 mt-1">Unsaved changes</div>
                      </div>
                    )}

                    {/* Published Versions */}
                    {versions.map((version, index) => (
                      <button
                        key={version.id}
                        onClick={() => handleVersionSelect(version.number)}
                        className={`w-full p-3 text-left hover:bg-gray-50 transition-colors ${
                          index < versions.length - 1 ? 'border-b border-gray-100' : ''
                        } ${currentVersion === version.number && !hasDraftChanges ? 'bg-blue-50' : ''}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${
                              currentVersion === version.number && !hasDraftChanges ? 'bg-blue-500' : 'bg-green-500'
                            }`}></div>
                            <span className="text-sm font-medium text-gray-900">Version {version.number}</span>
                          </div>
                          {currentVersion === version.number && !hasDraftChanges && (
                            <span className="text-xs text-blue-600">Current</span>
                          )}
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          Published {version.publishedAt.toLocaleDateString()} at {version.publishedAt.toLocaleTimeString()}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            )}

            {/* Publish and Run Buttons (Edit Mode Only) */}
            {activeTab === 'edit' && (
              <div className="absolute top-4 right-4 flex items-center gap-2 select-none">
              {/* Publish Button */}
              <button
                onClick={handlePublishVersion}
                disabled={!hasDraftChanges}
                className={`flex items-center gap-2 h-9 px-4 text-sm font-medium rounded-md transition-colors shadow-sm border ${
                  hasDraftChanges
                    ? 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                }`}
              >
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M8 1v6m0 0L5 4m3 3l3-3M3 9v4a2 2 0 002 2h6a2 2 0 002-2V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Publish
              </button>

              {/* Run Button */}
              <button
                onClick={handleRunWorkflow}
                disabled={runStatus === 'running' || hasDraftChanges}
                className={`flex items-center gap-2 h-9 px-4 text-white text-sm font-medium rounded-md transition-colors shadow-sm ${
                  runStatus === 'running' || hasDraftChanges
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-[#4A67FB] hover:bg-[#3B56E8]'
                }`}
                title={hasDraftChanges ? 'Publish your changes before running' : ''}
              >
                <Play className="w-4 h-4" />
                {runStatus === 'running' ? 'Running...' : 'Run'}
              </button>
            </div>
            )}

            {/* Zoom Controls */}
            <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-white/90 border border-gray-200 rounded-md shadow p-1 select-none">
              <button
                onClick={() => {
                  if (!canvasRef.current) return;
                  const rect = canvasRef.current.getBoundingClientRect();
                  const cx = rect.width / 2;
                  const cy = rect.height / 2;
                  setZoom(prev => {
                    const next = Math.max(minZoom, parseFloat((prev - zoomStep).toFixed(2)));
                    const s = next / prev;
                    setPan(p => ({ x: p.x + (1 - s) * (cx - p.x), y: p.y + (1 - s) * (cy - p.y) }));
                    return next;
                  });
                }}
                className="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-100"
                title="Zoom out (Ctrl/Cmd + Wheel)"
              >
                -
              </button>
              <div className="px-2 text-sm text-gray-700 min-w-[48px] text-center">{Math.round(zoom * 100)}%</div>
              <button
                onClick={() => {
                  if (!canvasRef.current) return;
                  const rect = canvasRef.current.getBoundingClientRect();
                  const cx = rect.width / 2;
                  const cy = rect.height / 2;
                  setZoom(prev => {
                    const next = Math.min(maxZoom, parseFloat((prev + zoomStep).toFixed(2)));
                    const s = next / prev;
                    setPan(p => ({ x: p.x + (1 - s) * (cx - p.x), y: p.y + (1 - s) * (cy - p.y) }));
                    return next;
                  });
                }}
                className="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-100"
                title="Zoom in (Ctrl/Cmd + Wheel)"
              >
                +
              </button>
            </div>
          </div>
          ) : (
            /* Code View */
            <div className="flex-1 flex flex-col min-h-0 bg-white">
              {/* Code View Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M6 4L10 4M6 8L10 8M6 12L10 12M4 4L4 12" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Workflow JSON</h2>
                    <p className="text-sm text-gray-500">Edit the workflow configuration directly</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {isCodeViewDirty && (
                    <button
                      onClick={resetCodeView}
                      className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Reset
                    </button>
                  )}
                  <button
                    onClick={applyCodeViewChanges}
                    disabled={!isCodeViewDirty || !!jsonError}
                    className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    Apply Changes
                  </button>
                </div>
              </div>

              {/* JSON Editor */}
              <div className="flex-1 flex flex-col min-h-0">
                {jsonError && (
                  <div className="px-4 py-3 bg-red-50 border-b border-red-200">
                    <div className="text-sm text-red-600 font-medium">JSON Error</div>
                    <div className="text-sm text-red-500 mt-1">{jsonError}</div>
                  </div>
                )}
                <textarea
                  value={codeViewJson}
                  onChange={(e) => handleCodeViewChange(e.target.value)}
                  className="flex-1 w-full p-4 text-sm font-mono bg-white border-0 resize-none focus:outline-none"
                  placeholder="Workflow JSON will appear here..."
                  style={{ 
                    fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                    lineHeight: '1.5'
                  }}
                />
              </div>

              {/* Code View Footer */}
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    {isCodeViewDirty ? '• Unsaved changes' : '• Synced with graph view'}
                  </div>
                  <div className="text-xs text-gray-400">
                    Share this JSON to recreate the workflow on another instance
                  </div>
                </div>
              </div>
            </div>
          )
          ) : (
            /* Run History Mode */
            <div className="flex-1 relative">
              <div className="w-full h-full bg-gray-50 relative overflow-hidden">
                {/* Scaled Content Wrapper */}
                <div className="absolute inset-0 origin-top-left" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, width: '100%', height: '100%' }}>
                  {/* Canvas Grid */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ overflow: 'visible' }}>
                    <defs>
                      <pattern id="grid-history" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid-history)" />
                  </svg>

                  {/* Run History Nodes */}
                  {runHistory.length > 0 && runHistory[0] && nodes.map(node => {
                    // Check if this is a trigger node - if so, render it with original styling
                    const isTrigger = node.type.includes('trigger');
                    
                    if (isTrigger) {
                      // Render trigger with exact same styling as edit mode
                      return (
                        <div key={`node-${node.id}`}>
                          <div
                            key={node.id}
                            className={`absolute rounded-md shadow-[0_1px_8px_0_rgba(79,82,104,0.10),0_1px_1px_0_rgba(79,82,104,0.10)] ${
                              node.data.taskType.bgColor === '#2A2B32' ? 'bg-[#2A2B32]' : 'bg-white'
                            } border-2 border-[rgba(83,88,127,0.16)]`}
                            style={{
                              left: node.x,
                              top: node.y,
                              width: node.width,
                              height: node.height,
                              zIndex: 10
                            }}
                          >
                            {/* Header Background */}
                            <div className={`absolute top-0 left-0 right-0 h-[37px] rounded-t-md ${
                              node.data.taskType.bgColor === '#2A2B32' ? 'bg-[#1F2026]' : 'bg-[#F5F5F5]'
                            }`} style={{ left: '2px', right: '2px' }}></div>

                            {/* Title */}
                            <div className="absolute left-[19px] top-[11px] w-[316px] h-5">
                              <span className={`text-sm font-semibold leading-5 -tracking-[0.084px] ${
                                node.data.taskType.bgColor === '#2A2B32' ? 'text-white/90' : 'text-black/90'
                              }`}>
                                {getNodeDisplayTitle(node)}
                              </span>
                            </div>

                            {/* UUID and Copy Button */}
                            <div className="absolute left-[19px] top-[46px] w-[251px] h-[25px] flex items-center gap-2">
                              <span className={`text-xs font-medium leading-4 truncate flex-1 ${
                                node.data.taskType.bgColor === '#2A2B32' ? 'text-white/70' : 'text-black/70'
                              }`}>
                                {node.data.uuid}
                              </span>
                            </div>

                            {/* Task Type Section */}
                            <div className="absolute left-[19px] top-[78px] w-[316px] h-[25px] flex items-center">
                              {/* Task Type Icon */}
                              <div 
                                className="w-6 h-6 border rounded-md flex items-center justify-center"
                                style={{ 
                                  backgroundColor: node.data.taskType.bgColor,
                                  borderColor: node.data.taskType.borderColor
                                }}
                              >
                                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <circle cx="4" cy="4" r="2.5" fill={node.data.taskType.textColor}/>
                                  <circle cx="12" cy="4" r="2.5" fill={node.data.taskType.textColor} opacity="0.7"/>
                                  <path d="M4 6.5L4 9.5" stroke={node.data.taskType.textColor} strokeWidth="1.5" strokeLinecap="round"/>
                                  <path d="M12 6.5L12 9.5" stroke={node.data.taskType.textColor} strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
                                </svg>
                              </div>

                              {/* Task Type Name */}
                              <div className="ml-[10px] flex-1 min-w-0">
                                <span className="text-sm font-medium leading-5 -tracking-[0.084px] truncate block" style={{ color: node.data.taskType.textColor }}>
                                  {node.data.label}
                                </span>
                              </div>
                            </div>

                          </div>
                        </div>
                      );
                    }

                    // For non-trigger nodes, apply run history styling
                    const nodeStatus = runHistory[0].nodeStatuses[node.id] || 'not-run';
                    const statusStyling = getNodeStatusStyling(nodeStatus);
                    
                    return (
                      <div
                        key={node.id}
                        className="absolute select-none cursor-pointer"
                        style={{
                          left: node.x,
                          top: node.y,
                          width: node.width,
                          height: node.height,
                          zIndex: 10
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedHistoryNode(node);
                          setShowRunHistoryPanel(true);
                          // Close other panels
                          setShowTaskPanel(false);
                          setShowConfigPanel(false);
                          setShowDataPreviewPanel(false);
                        }}
                      >
                        {/* Node Background with Status Color */}
                        <div 
                          className="w-full h-full rounded-md border shadow-sm relative"
                          style={{ 
                            backgroundColor: statusStyling.bgColor,
                            borderColor: node.data.taskType.borderColor
                          }}
                        >
                          {/* Status Bar */}
                          <div 
                            className="absolute left-0 top-0 bottom-0 w-1 rounded-l-md"
                            style={{ backgroundColor: statusStyling.barColor }}
                          />

                          {/* Header Background - starts after status bar */}
                          <div className={`absolute top-0 right-0 h-[37px] rounded-tr-md ${
                            node.data.taskType.bgColor === '#2A2B32' ? 'bg-[#1F2026]' : 'bg-[#F5F5F5]'
                          }`} style={{ left: '4px', right: '2px' }}></div>

                          {/* Title */}
                          <div className="absolute left-[19px] top-[11px] w-[316px] h-5">
                            <span className={`text-sm font-semibold leading-5 -tracking-[0.084px] ${
                              node.data.taskType.bgColor === '#2A2B32' ? 'text-white/90' : 'text-black/90'
                            }`}>
                              {getNodeDisplayTitle(node)}
                            </span>
                          </div>

                          {/* UUID and Copy Button */}
                          <div className="absolute left-[19px] top-[46px] w-[251px] h-[25px] flex items-center gap-2">
                            <span className={`text-xs font-medium leading-4 truncate flex-1 ${
                              node.data.taskType.bgColor === '#2A2B32' ? 'text-white/70' : 'text-black/70'
                            }`}>
                              {node.data.uuid}
                            </span>
                          </div>

                          {/* Task Type Section */}
                          <div className="absolute left-[19px] top-[78px] w-[316px] h-[25px] flex items-center">
                            {/* Task Type Icon */}
                            <div 
                              className="w-6 h-6 border rounded-md flex items-center justify-center"
                              style={{ 
                                backgroundColor: node.data.taskType.bgColor,
                                borderColor: node.data.taskType.borderColor
                              }}
                            >
                              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="4" cy="4" r="2.5" fill={node.data.taskType.textColor}/>
                                <circle cx="12" cy="4" r="2.5" fill={node.data.taskType.textColor} opacity="0.7"/>
                                <path d="M4 6.5L4 9.5" stroke={node.data.taskType.textColor} strokeWidth="1.5" strokeLinecap="round"/>
                                <path d="M12 6.5L12 9.5" stroke={node.data.taskType.textColor} strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
                              </svg>
                            </div>

                            {/* Task Type Name */}
                            <div className="ml-[10px] flex-1 min-w-0">
                              <span className="text-sm font-medium leading-5 -tracking-[0.084px] truncate block" style={{ color: node.data.taskType.textColor }}>
                                {node.data.label}
                              </span>
                            </div>
                          </div>


                          {/* Status Label */}
                          <div className="absolute bottom-2 right-2">
                            <span 
                              className="text-xs font-medium px-2 py-1 rounded"
                              style={{ 
                                backgroundColor: `${statusStyling.barColor}20`,
                                color: statusStyling.barColor
                              }}
                            >
                              {statusStyling.label}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Data Cards in History Mode - Only show if there's run history */}
                  {runHistory.length > 0 && dataCards.map(card => (
                    <div
                      key={card.id}
                      className="absolute select-none pointer-events-none"
                      style={{
                        left: card.x,
                        top: card.y,
                        width: card.width,
                        height: card.height,
                        zIndex: 5
                      }}
                    >
                      <div className="w-full h-full bg-white border-2 border-dashed border-gray-300 rounded-md flex flex-col items-center justify-center gap-2">
                        <div className={`w-4 h-4 rounded-full ${
                          card.type === 'input' ? 'bg-blue-500' : 'bg-green-500'
                        }`}></div>
                        <div className="text-center">
                          <div className="text-sm font-medium text-gray-700">{card.data.label}</div>
                          <div className="text-xs text-gray-500">{card.data.dataType}</div>
                          <div className="text-xs text-gray-400">{card.data.subText}</div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Connections in History Mode - Only show if there's run history */}
                  {runHistory.length > 0 && (
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ overflow: 'visible' }}>
                      {connections.map(connection => {
                        const sourceNode = nodes.find(n => n.id === connection.sourceId);
                        const targetNode = nodes.find(n => n.id === connection.targetId);
                        
                        if (!sourceNode || !targetNode) return null;
                        
                        const sourcePoint = getConnectionPoint(sourceNode, connection.sourceSide);
                        const targetPoint = getConnectionPoint(targetNode, connection.targetSide);
                        
                        return (
                          <g key={connection.id}>
                            <path
                              d={`M ${sourcePoint.x} ${sourcePoint.y} C ${sourcePoint.x + 50} ${sourcePoint.y} ${targetPoint.x - 50} ${targetPoint.y} ${targetPoint.x} ${targetPoint.y}`}
                              stroke="#9CA3AF"
                              strokeWidth="2"
                              fill="none"
                              className="opacity-60"
                            />
                          </g>
                        );
                      })}
                    </svg>
                  )}
                </div>

                {/* Run History Menu */}
                {runHistory.length > 0 && (
                  <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg border border-gray-200 min-w-[280px]">
                    {/* Header */}
                    <div className="flex items-center justify-between p-3 border-b border-gray-200">
                      <h3 className="text-sm font-medium text-gray-900">Run history</h3>
                      <div className="relative filter-dropdown-container">
                        <button 
                          onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                          className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:bg-gray-50 rounded border border-gray-300"
                        >
                          <svg className="w-3 h-3" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                          </svg>
                          Filter
                          <ChevronDown className="w-3 h-3" />
                        </button>

                        {/* Filter Dropdown */}
                        {showFilterDropdown && (
                          <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                            {/* Run Status Section */}
                            <div className="p-3">
                              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Run status</h4>
                              <div className="space-y-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={filterOptions.runStatus.failed}
                                    onChange={(e) => setFilterOptions(prev => ({
                                      ...prev,
                                      runStatus: { ...prev.runStatus, failed: e.target.checked }
                                    }))}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                  />
                                  <span className="text-sm text-gray-700">Failed</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={filterOptions.runStatus.terminated}
                                    onChange={(e) => setFilterOptions(prev => ({
                                      ...prev,
                                      runStatus: { ...prev.runStatus, terminated: e.target.checked }
                                    }))}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                  />
                                  <span className="text-sm text-gray-700">Terminated</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={filterOptions.runStatus.success}
                                    onChange={(e) => setFilterOptions(prev => ({
                                      ...prev,
                                      runStatus: { ...prev.runStatus, success: e.target.checked }
                                    }))}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                  />
                                  <span className="text-sm text-gray-700">Success</span>
                                </label>
                              </div>
                            </div>

                            {/* Duration Section */}
                            <div className="border-t border-gray-100">
                              <button
                                onClick={() => setFilterOptions(prev => ({
                                  ...prev,
                                  duration: { ...prev.duration, expanded: !prev.duration.expanded }
                                }))}
                                className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50"
                              >
                                <div className="flex items-center gap-2">
                                  <svg className="w-4 h-4 text-gray-400" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
                                    <path d="M8 4v4l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                                  </svg>
                                  <span className="text-sm text-gray-700">Duration</span>
                                </div>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${
                                  filterOptions.duration.expanded ? 'rotate-180' : ''
                                }`} />
                              </button>
                              {filterOptions.duration.expanded && (
                                <div className="px-3 pb-3">
                                  <div className="text-xs text-gray-500">Duration filters coming soon...</div>
                                </div>
                              )}
                            </div>

                            {/* Version Section */}
                            <div className="border-t border-gray-100">
                              <button
                                onClick={() => setFilterOptions(prev => ({
                                  ...prev,
                                  version: { ...prev.version, expanded: !prev.version.expanded }
                                }))}
                                className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50"
                              >
                                <div className="flex items-center gap-2">
                                  <svg className="w-4 h-4 text-gray-400" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M2 4h12v8H2V4z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                                    <path d="M6 7h4M6 9h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                                  </svg>
                                  <span className="text-sm text-gray-700">Version</span>
                                </div>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${
                                  filterOptions.version.expanded ? 'rotate-180' : ''
                                }`} />
                              </button>
                              {filterOptions.version.expanded && (
                                <div className="px-3 pb-3">
                                  <div className="text-xs text-gray-500">Version filters coming soon...</div>
                                </div>
                              )}
                            </div>

                            {/* Date Run Section */}
                            <div className="border-t border-gray-100">
                              <button
                                onClick={() => setFilterOptions(prev => ({
                                  ...prev,
                                  dateRun: { ...prev.dateRun, expanded: !prev.dateRun.expanded }
                                }))}
                                className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50"
                              >
                                <div className="flex items-center gap-2">
                                  <svg className="w-4 h-4 text-gray-400" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <rect x="2" y="3" width="12" height="10" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                                    <path d="M5 1v4M11 1v4M2 7h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                                  </svg>
                                  <span className="text-sm text-gray-700">Date run</span>
                                </div>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${
                                  filterOptions.dateRun.expanded ? 'rotate-180' : ''
                                }`} />
                              </button>
                              {filterOptions.dateRun.expanded && (
                                <div className="px-3 pb-3">
                                  <div className="text-xs text-gray-500">Date filters coming soon...</div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Latest Run (Always Visible) */}
                    <div className="p-3">
                      {(() => {
                        const filteredRuns = getFilteredRuns();
                        if (filteredRuns.length === 0) {
                          return (
                            <div className="text-center py-4">
                              <div className="text-sm text-gray-500">No runs match the selected filters</div>
                            </div>
                          );
                        }

                        return (
                          <>
                            <button
                              onClick={() => setIsRunHistoryMenuExpanded(!isRunHistoryMenuExpanded)}
                              className="w-full flex items-center justify-between hover:bg-gray-50 rounded p-2 -m-2"
                            >
                              <div className="flex items-center gap-3">
                                {getRunStatusIcon(filteredRuns[0].status).icon}
                                <div className="text-left">
                                  <div className="text-sm font-medium text-gray-900">
                                    {new Date(filteredRuns[0].timestamp).toLocaleDateString('en-US', { 
                                      month: 'short', 
                                      day: 'numeric', 
                                      year: 'numeric' 
                                    })} {new Date(filteredRuns[0].timestamp).toLocaleTimeString('en-US', { 
                                      hour: 'numeric', 
                                      minute: '2-digit', 
                                      hour12: true 
                                    })}
                                  </div>
                                  <div className="text-xs" style={{ color: getRunStatusIcon(filteredRuns[0].status).textColor }}>
                                    {getRunStatusIcon(filteredRuns[0].status).label} after {Math.floor(filteredRuns[0].duration / 60000)}m {Math.floor((filteredRuns[0].duration % 60000) / 1000)}s
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">Version 7</span>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${
                                  isRunHistoryMenuExpanded ? 'rotate-180' : ''
                                }`} />
                              </div>
                            </button>

                            {/* Expanded Run History */}
                            {isRunHistoryMenuExpanded && filteredRuns.length > 1 && (
                              <div className="mt-2 pt-2 border-t border-gray-100">
                                {filteredRuns.slice(1).map((run, index) => (
                                  <div key={run.id} className="flex items-center justify-between py-2 hover:bg-gray-50 rounded px-2 -mx-2">
                                    <div className="flex items-center gap-3">
                                      {getRunStatusIcon(run.status).icon}
                                      <div className="text-left">
                                        <div className="text-sm font-medium text-gray-900">
                                          {new Date(run.timestamp).toLocaleDateString('en-US', { 
                                            month: 'short', 
                                            day: 'numeric', 
                                            year: 'numeric' 
                                          })} {new Date(run.timestamp).toLocaleTimeString('en-US', { 
                                            hour: 'numeric', 
                                            minute: '2-digit', 
                                            hour12: true 
                                          })}
                                        </div>
                                        <div className="text-xs" style={{ color: getRunStatusIcon(run.status).textColor }}>
                                          {getRunStatusIcon(run.status).label} after {Math.floor(run.duration / 60000)}m {Math.floor((run.duration % 60000) / 1000)}s
                                        </div>
                                      </div>
                                    </div>
                                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">Version 7</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* No History Message */}
                {runHistory.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-gray-400 mb-2">
                        <History className="w-12 h-12 mx-auto" />
                      </div>
                      <div className="text-lg font-medium text-gray-600 mb-1">No run history</div>
                      <div className="text-sm text-gray-500">Run the workflow to see execution history</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Configuration Panel */}
      {showConfigPanel && selectedDataCard && (
        <div className={`fixed ${isFullScreen ? 'inset-0 z-50' : 'right-0 w-96 z-40'} bg-white border-l border-[rgba(83,88,127,0.16)] shadow-[0_1px_1px_1px_rgba(79,82,104,0.06),0_1px_2px_1px_rgba(79,82,104,0.04)] flex flex-col`} style={{ top: '48px', height: 'calc(100vh - 48px)' }}>
          {/* Panel Header */}
          <div className="flex h-11 px-2.5 py-2 flex-col justify-center items-start gap-2 flex-shrink-0 border-b border-[#E3E4EB]">
            <div className="flex w-full h-7 items-start gap-0.5">
              <div className="flex items-center gap-2 flex-1">
                {/* Back Button for Filter Step */}
                {configStep === 'filters' && (
                  <button
                    onClick={() => setConfigStep('basic')}
                    className="flex w-7 h-7 p-1.5 justify-center items-center hover:bg-gray-100 rounded transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 text-black/90" />
                  </button>
                )}
                
                {/* Icon */}
                <div className="flex w-6 h-6 justify-center items-center">
                  <div className="flex w-6 h-6 p-2.5 justify-center items-center flex-shrink-0 rounded-md border border-[#BBEBEB] bg-[#D9FBFB]">
                    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <ellipse cx="8.16659" cy="5.49996" rx="4.33333" ry="4.33333" fill="#022B30"/>
                      <ellipse opacity="0.8" cx="11.5001" cy="8.83333" rx="4.33333" ry="4.33333" fill="#6AD7D6"/>
                      <ellipse cx="8.16659" cy="11.5" rx="4.33333" ry="4.33333" fill="#007D7C"/>
                      <ellipse opacity="0.8" cx="5.50008" cy="8.83333" rx="4.33333" ry="4.33333" fill="#6AD7D6"/>
                    </svg>
                  </div>
                </div>
                
                <div className="flex items-center gap-1.5">
                  <div className="flex justify-center items-center gap-2.5">
                    <div className="text-[#007D7C] font-medium text-sm leading-5 tracking-[-0.084px]">
                      {configStep === 'basic' ? 'Data Input Configuration' : 'Property Filters'}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                <button
                  onClick={toggleFullScreen}
                  className="flex w-7 h-7 p-1.5 justify-center items-center hover:bg-gray-100 rounded transition-colors"
                >
                  {isFullScreen ? (
                    <Minimize2 className="w-4 h-4 text-black/90" />
                  ) : (
                    <Maximize2 className="w-4 h-4 text-black/90" />
                  )}
                </button>
                <button
                  onClick={handleCloseConfigPanel}
                  className="flex w-7 h-7 p-1.5 justify-center items-center hover:bg-gray-100 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-black/90" />
                </button>
              </div>
            </div>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto">
            {basicConfigLocked && configStep === 'filters' ? (
              /* Locked Header + Filters */
              <div className="flex flex-col h-full">
                {/* Minimized Basic Config Header */}
                <div className="flex items-center justify-between p-3 border-b border-[#E3E4EB] bg-[#F5F5F5]">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-900">
                        {configPanelData.dmView ? configPanelData.dmView.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Data Model View'}
                      </span>
                    </div>
                    <div className="h-4 w-px bg-gray-300"></div>
                    <div className="flex items-center gap-2 bg-white rounded-md border border-[rgba(83,88,127,0.16)] p-1">
                      <div className={`px-2 py-1 rounded text-xs font-medium ${
                        configPanelData.loadingMode === 'static'
                          ? 'bg-gray-100 text-gray-900'
                          : 'text-gray-600'
                      }`}>
                        Static
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${
                        configPanelData.loadingMode === 'dynamic'
                          ? 'bg-gray-100 text-gray-900'
                          : 'text-gray-600'
                      }`}>
                        Dynamic
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={editBasicConfig}
                    className="flex w-7 h-7 p-1.5 justify-center items-center hover:bg-gray-200 rounded transition-colors"
                  >
                    <Edit className="w-4 h-4 text-gray-600" />
                  </button>
                </div>

                {/* Filters Content */}
                <div className="flex-1 overflow-y-auto p-4">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-blue-600" />
                      <h3 className="text-sm font-medium text-gray-900">
                        {configPanelData.loadingMode === 'static' ? 'Pre-filter Options' : 'Dynamic Filters'}
                      </h3>
                    </div>

                    {/* Location Filter */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">LOCATION</label>
                      <input
                        type="text"
                        value={configPanelData.filters.location}
                        onChange={(e) => setConfigPanelData(prev => ({
                          ...prev,
                          filters: { ...prev.filters, location: e.target.value }
                        }))}
                        placeholder="e.g., Platform A, Processing Unit 1"
                        className="w-full h-7 pl-2 pr-2 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border-0 rounded-md hover:shadow-lg focus:shadow-lg focus:outline-none transition-all placeholder:text-black/55"
                        style={{
                          fontFamily: 'Inter, -apple-system, Roboto, Helvetica, sans-serif',
                          boxShadow: '0 1px 16px 4px rgba(79, 82, 104, 0.10), 0 1px 8px 0 rgba(79, 82, 104, 0.08), 0 1px 2px 0 rgba(79, 82, 104, 0.24)'
                        }}
                      />
                    </div>

                    {/* Type Filter */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">ASSET TYPE</label>
                      <CustomDropdown
                        value={configPanelData.filters.type}
                        onChange={(value) => setConfigPanelData(prev => ({
                          ...prev,
                          filters: { ...prev.filters, type: value }
                        }))}
                        placeholder="All types"
                        options={[
                          { value: '', label: 'All types' },
                          { value: 'pump', label: 'Pump' },
                          { value: 'valve', label: 'Valve' },
                          { value: 'compressor', label: 'Compressor' },
                          { value: 'heat_exchanger', label: 'Heat Exchanger' },
                          { value: 'vessel', label: 'Vessel' },
                          { value: 'pipe', label: 'Pipe' }
                        ]}
                      />
                    </div>

                    {/* Space Filter */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">SPACE</label>
                      <input
                        type="text"
                        value={configPanelData.filters.space}
                        onChange={(e) => setConfigPanelData(prev => ({
                          ...prev,
                          filters: { ...prev.filters, space: e.target.value }
                        }))}
                        placeholder="e.g., production, maintenance, engineering"
                        className="w-full h-7 pl-2 pr-2 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border-0 rounded-md hover:shadow-lg focus:shadow-lg focus:outline-none transition-all placeholder:text-black/55"
                        style={{
                          fontFamily: 'Inter, -apple-system, Roboto, Helvetica, sans-serif',
                          boxShadow: '0 1px 16px 4px rgba(79, 82, 104, 0.10), 0 1px 8px 0 rgba(79, 82, 104, 0.08), 0 1px 2px 0 rgba(79, 82, 104, 0.24)'
                        }}
                      />
                    </div>

                    {/* Tags Filter */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">TAGS</label>
                      <input
                        type="text"
                        placeholder="Enter tags separated by commas"
                        className="w-full h-7 pl-2 pr-2 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border-0 rounded-md hover:shadow-lg focus:shadow-lg focus:outline-none transition-all placeholder:text-black/55"
                        style={{
                          fontFamily: 'Inter, -apple-system, Roboto, Helvetica, sans-serif',
                          boxShadow: '0 1px 16px 4px rgba(79, 82, 104, 0.10), 0 1px 8px 0 rgba(79, 82, 104, 0.08), 0 1px 2px 0 rgba(79, 82, 104, 0.24)'
                        }}
                      />
                    </div>

                    {/* Preview/Results Section */}
                    <div className="flex flex-col gap-3 mt-6">
                      <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        <Search className="w-4 h-4 text-blue-600" />
                        {configPanelData.loadingMode === 'static' ? 'Available Instances' : 'Filter Preview'}
                      </h3>
                      <div className="border border-[rgba(83,88,127,0.16)] rounded-md p-4 bg-[#F5F5F5]">
                        <div className="text-center text-sm text-black/55 py-8">
                          {configPanelData.loadingMode === 'static'
                            ? 'Select filters to browse available instances'
                            : 'Configure filters to preview matching criteria'
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : configStep === 'basic' ? (
              /* Basic Configuration Step */
              <div className="flex flex-col gap-3 px-3.5 py-4">
                {/* Name (optional) */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">NAME (OPTIONAL)</label>
                  <input
                    type="text"
                    value={configPanelData.name}
                    onChange={(e) => setConfigPanelData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Specify a more descriptive name"
                    className="w-full h-7 pl-2 pr-2 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
                    style={{
                      fontFamily: 'Inter, -apple-system, Roboto, Helvetica, sans-serif',
                      boxShadow: '0 1px 2px 0 rgba(79, 82, 104, 0.08)'
                    }}
                  />
                </div>

                {/* Data Model View Selection */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">DATA MODEL VIEW</label>
                  <CustomDropdown
                    value={configPanelData.dmView}
                    onChange={(value) => setConfigPanelData(prev => ({ ...prev, dmView: value }))}
                    placeholder="Select a Data Model View..."
                    options={[
                      { value: 'cdf_cdm_asset', label: 'Asset (cdf_cdm_asset)' },
                      { value: 'cdf_cdm_equipment', label: 'Equipment (cdf_cdm_equipment)' },
                      { value: 'cdf_cdm_location', label: 'Location (cdf_cdm_location)' },
                      { value: 'cdf_cdm_maintenance_order', label: 'Maintenance Order (cdf_cdm_maintenance_order)' },
                      { value: 'cdf_cdm_work_order', label: 'Work Order (cdf_cdm_work_order)' },
                      { value: 'custom_pump_view', label: 'Pump Assets (custom_pump_view)' },
                      { value: 'custom_valve_view', label: 'Valve Assets (custom_valve_view)' }
                    ]}
                  />
                </div>

                {/* Loading Mode Selection */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">DATA LOADING MODE</label>
                  <div className="flex flex-col gap-2 w-full">
                    <label className="flex items-start gap-3 p-3 border border-[rgba(83,88,127,0.16)] rounded-md cursor-pointer hover:bg-gray-50 bg-white">
                      <input
                        type="radio"
                        name="loadingMode"
                        value="static"
                        checked={configPanelData.loadingMode === 'static'}
                        onChange={(e) => setConfigPanelData(prev => ({ ...prev, loadingMode: e.target.value }))}
                        className="mt-0.5 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <div>
                        <div className="text-sm font-normal text-black/90 leading-5 tracking-[-0.084px]">Static Selection</div>
                        <div className="text-xs text-black/55 mt-1 leading-4">
                          Manually select specific instances. Data is fixed at configuration time.
                        </div>
                      </div>
                    </label>
                    <label className="flex items-start gap-3 p-3 border border-[rgba(83,88,127,0.16)] rounded-md cursor-pointer hover:bg-gray-50 bg-white">
                      <input
                        type="radio"
                        name="loadingMode"
                        value="dynamic"
                        checked={configPanelData.loadingMode === 'dynamic'}
                        onChange={(e) => setConfigPanelData(prev => ({ ...prev, loadingMode: e.target.value }))}
                        className="mt-0.5 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <div>
                        <div className="text-sm font-normal text-black/90 leading-5 tracking-[-0.084px]">Dynamic Filters</div>
                        <div className="text-xs text-black/55 mt-1 leading-4">
                          Set up filters that load matching instances at runtime.
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Panel Footer */}
          <div className="border-t border-gray-200 p-4">
            {configStep === 'basic' ? (
              <div className="flex gap-3">
                <button
                  onClick={handleCloseConfigPanel}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium text-sm hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={proceedToFilters}
                  disabled={!configPanelData.dmView || !configPanelData.loadingMode}
                  className="flex-1 bg-[#18191F] text-white py-2 px-4 rounded-lg font-medium text-sm hover:bg-[#18191F]/90 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Continue
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={editBasicConfig}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium text-sm hover:bg-gray-200 transition-colors"
                >
                  Back
                </button>
                <button
                  className="flex-1 bg-[#18191F] text-white py-2 px-4 rounded-lg font-medium text-sm hover:bg-[#18191F]/90 transition-colors"
                >
                  Apply
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Task Panel - Edit Mode Only */}
      {activeTab === 'edit' && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
        {/* Collapsed Task Panel - Always Visible */}
        <div className="w-[271px] h-11 bg-white rounded-md shadow-[0_1px_1px_1px_rgba(79,82,104,0.06),0_1px_2px_1px_rgba(79,82,104,0.04)] flex items-center relative">
            {/* Add Button */}
            <button
              ref={addButtonRef}
              onClick={() => {
                if (addButtonRef.current) {
                  const rect = addButtonRef.current.getBoundingClientRect();
                  setFloatingPanelPosition({
                    x: rect.left + rect.width / 2,
                    y: rect.top
                  });
                }
                setShowFloatingTaskPanel(true);
              }}
              className="absolute left-1.5 top-1 w-9 h-9 bg-[#18191F] rounded-md flex items-center justify-center hover:bg-[#18191F]/90 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M8 2C8.43222 2 8.78261 2.35039 8.78261 2.78261V7.21739H13.2174C13.6496 7.21739 14 7.56778 14 8C14 8.43222 13.6496 8.78261 13.2174 8.78261H8.78261V13.2174C8.78261 13.6496 8.43222 14 8 14C7.56778 14 7.21739 13.6496 7.21739 13.2174V8.78261H2.78261C2.35039 8.78261 2 8.43222 2 8C2 7.56778 2.35039 7.21739 2.78261 7.21739H7.21739V2.78261C7.21739 2.35039 7.56778 2 8 2Z" fill="white"/>
              </svg>
            </button>

            {/* Lightning Button */}
            <button
              ref={lightningButtonRef}
              onClick={handleLightningButtonClick}
              disabled={canvasView === 'code'}
              className={`absolute left-[49px] top-1 w-9 h-9 rounded-md flex items-center justify-center transition-colors ${
                canvasView === 'code' 
                  ? 'bg-gray-100 cursor-not-allowed opacity-50' 
                  : 'bg-[rgba(52,128,247,0.16)] hover:bg-[rgba(52,128,247,0.24)]'
              }`}
            >
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M9.39174 1.99995C9.39174 1.68593 9.18957 1.4076 8.89094 1.31049C8.5923 1.21338 8.2651 1.31956 8.0804 1.57353L2.74707 8.90686C2.58668 9.1274 2.5636 9.41928 2.68734 9.66227C2.81108 9.90527 3.06071 10.0583 3.3334 10.0583H6.6084V14C6.6084 14.314 6.81057 14.5923 7.1092 14.6894C7.40783 14.7865 7.73503 14.6803 7.91974 14.4264L13.2531 7.09304C13.4135 6.87251 13.4365 6.58063 13.3128 6.33763C13.1891 6.09463 12.9394 5.94162 12.6667 5.94162H9.39174V1.99995Z" fill="#3C5FFB"/>
              </svg>
            </button>

            {/* Segmented Control */}
            <div className="flex items-center ml-[106px]">
              <div className="flex bg-gray-200 rounded-md p-0.5">
                <button
                  onClick={() => setCanvasView('graph')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${
                    canvasView === 'graph'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="4" cy="4" r="2" fill="currentColor"/>
                    <circle cx="12" cy="4" r="2" fill="currentColor"/>
                    <circle cx="4" cy="12" r="2" fill="currentColor"/>
                    <circle cx="12" cy="12" r="2" fill="currentColor"/>
                    <path d="M6 4L10 4M6 12L10 12M4 6L4 10M12 6L12 10" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
                  </svg>
                  Graph
                </button>
                <button
                  onClick={() => setCanvasView('code')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${
                    canvasView === 'code'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 4L10 4M6 8L10 8M6 12L10 12M4 4L4 12" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
                  </svg>
                  Code
                </button>
              </div>
            </div>
          </div>
      </div>
      )}

      {/* Expanded Task Panel - positioned like TaskMenuPopup (Edit Mode Only) */}
      {activeTab === 'edit' && showFloatingTaskPanel && canvasView === 'graph' && (
        <div
          ref={floatingTaskPanelRef}
          className="fixed z-50 w-[349px] bg-[#F5F5F5] rounded-md border-2 border-[#535F7F]/16 shadow-lg h-[390px] flex flex-col"
          style={{
            left: floatingPanelPosition.x,
            top: floatingPanelPosition.y,
            transform: 'translate(-50%, -100%)',
            marginTop: '-16px'
          }}
        >
            {/* Header */}
            <div className="flex items-center gap-3 p-3">
              <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center">
                <Plus className="w-5 h-5 text-[#515259]" />
              </div>
              <span className="text-xs font-bold text-black/90 uppercase tracking-wide flex-1">
                Add tasks to your workflow
              </span>
              <button
                onClick={() => setShowFloatingTaskPanel(false)}
                className="w-4 h-4 flex items-center justify-center hover:bg-black/10 rounded transition-colors"
              >
                <X className="w-4 h-4 text-black/90" />
              </button>
            </div>

            {/* Task List */}
            <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-3 min-h-0">
              {taskTypes.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-[18px] p-2 bg-white rounded-lg cursor-pointer hover:shadow-sm transition-shadow"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/reactflow', task.id);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                >
                  <div
                    className="w-[38px] h-[38px] rounded-md flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: task.bgColor,
                      border: `1px solid ${task.borderColor}`
                    }}
                  >
                    <TaskIcon type={task.icon} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium text-black/90 truncate leading-[18px] -tracking-[0.039px]">
                      {task.name}
                    </div>
                    <div className="text-[13px] text-black/55 truncate leading-[18px] -tracking-[0.039px]">
                      {task.description}
                    </div>
                  </div>
                  <DragHandle />
                </div>
              ))}
            </div>
          </div>
        )}

      {/* Task Menu Popup */}
      {showTaskMenuPopup && (
        <TaskMenuPopup
          onClose={handleCloseTaskMenu}
          onSelect={handleTaskMenuSelect}
          position={taskMenuPosition}
        />
      )}

      {/* Data Preview Panel */}
      {showDataPreviewPanel && previewDataCard && (
        <div className="fixed inset-x-0 bottom-0 bg-white border-t border-gray-200 shadow-lg z-50" style={{ height: '40vh' }}>
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-gray-500" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M8 2C4.5 2 1.73 4.11 1 7c.73 2.89 3.5 5 7 5s6.27-2.11 7-5c-.73-2.89-3.5-5-7-5zM8 9.5c-1.38 0-2.5-1.12-2.5-2.5S6.62 4.5 8 4.5s2.5 1.12 2.5 2.5S9.38 9.5 8 9.5z" fill="currentColor"/>
                </svg>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Data Preview: {previewDataCard.data.label}</h3>
                  <p className="text-xs text-gray-500">{previewDataCard.data.dataType} • {previewData.length} rows</p>
                </div>
              </div>
              <button
                onClick={handleCloseDataPreview}
                className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    {previewData.length > 0 && Object.keys(previewData[0]).map((column) => (
                      <th key={column} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                        {column.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {previewData.map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      {Object.values(row).map((value, cellIndex) => (
                        <td key={cellIndex} className="px-4 py-3 text-sm text-gray-900 border-b border-gray-100">
                          {String(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Entity Matching Configuration Panel */}
      {showEntityMatchingPanel && selectedEntityMatchingNode && (
        <div className="fixed right-0 top-0 h-full w-96 z-50 bg-white border-l border-[rgba(83,88,127,0.16)] shadow-[0_1px_1px_1px_rgba(79,82,104,0.06),0_1px_2px_1px_rgba(79,82,104,0.04)] flex flex-col">
          {/* Panel Header */}
          <div className="flex h-11 px-4 py-2 flex-col justify-center items-start gap-2 flex-shrink-0 border-b border-[#E3E4EB]">
            <div className="flex w-full h-7 items-center gap-2">
              <div className="flex items-center gap-2 flex-1">
                {/* Icon */}
                <div className="w-6 h-6 bg-[#F0F4FF] border border-[#C7D2FE] rounded-md flex items-center justify-center">
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="4" cy="4" r="2.5" fill="#4338CA"/>
                    <circle cx="12" cy="4" r="2.5" fill="#4338CA" opacity="0.7"/>
                    <circle cx="4" cy="12" r="2.5" fill="#4338CA" opacity="0.7"/>
                    <circle cx="12" cy="12" r="2.5" fill="#4338CA"/>
                    <path d="M6.5 4L9.5 4" stroke="#4338CA" strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M6.5 12L9.5 12" stroke="#4338CA" strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M4 6.5L4 9.5" stroke="#4338CA" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
                    <path d="M12 6.5L12 9.5" stroke="#4338CA" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
                  </svg>
                </div>
                
                <div className="text-[#4338CA] font-medium text-sm leading-5 tracking-[-0.084px]">
                  Entity matching
                </div>
              </div>
              
              <button
                onClick={handleCloseEntityMatchingPanel}
                className="flex w-7 h-7 p-1.5 justify-center items-center hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-4 h-4 text-black/90" />
              </button>
            </div>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* Name Field */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                Name (optional)
              </label>
              <input
                type="text"
                value={entityMatchingConfig.name}
                onChange={(e) => handleEntityMatchingNameChange(e.target.value)}
                placeholder="Specify a more descriptive name"
                className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
              />
            </div>

            {/* Sub-text Field */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                Sub-text
              </label>
              <input
                type="text"
                value={entityMatchingConfig.subText}
                onChange={(e) => handleEntityMatchingSubTextChange(e.target.value)}
                placeholder="e.g. 90 files, 827 assets"
                className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
              />
            </div>

            {/* Select Matching Model */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                Select matching model
                <span className="text-red-500">*</span>
                <svg className="w-3 h-3 text-black/55" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
              </label>
              <div className="relative">
                <select
                  value={entityMatchingConfig.matchingModel}
                  onChange={(e) => setEntityMatchingConfig(prev => ({ ...prev, matchingModel: e.target.value }))}
                  className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                >
                  <option value="">Choose a model</option>
                  <option value="model1">ML Model 1</option>
                  <option value="model2">ML Model 2</option>
                  <option value="model3">Advanced Matcher</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
              </div>
            </div>

            {/* Match From Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-0.5 bg-teal-500 rounded"></div>
                <span className="text-xs font-bold text-black/90 uppercase tracking-wide">MATCH FROM</span>
              </div>

              {/* Source View */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                  View (Source)
                </label>
                <div className="relative">
                  <select
                    value={entityMatchingConfig.sourceView}
                    onChange={(e) => setEntityMatchingConfig(prev => ({ ...prev, sourceView: e.target.value }))}
                    className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">None selected</option>
                    <option value="assets">Assets View</option>
                    <option value="equipment">Equipment View</option>
                    <option value="locations">Locations View</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                </div>
              </div>

              {/* Instance Filters */}
              <div className="flex items-center gap-2 text-xs text-black/70">
                <Filter className="w-3 h-3" />
                <span>Instance filters</span>
              </div>

              {/* Matching Property */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                  Matching property
                  <span className="text-red-500">*</span>
                  <svg className="w-3 h-3 text-black/55" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                </label>
                <div className="relative">
                  <select
                    value={entityMatchingConfig.sourceProperty}
                    onChange={(e) => setEntityMatchingConfig(prev => ({ ...prev, sourceProperty: e.target.value }))}
                    className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">None selected</option>
                    <option value="name">Name</option>
                    <option value="description">Description</option>
                    <option value="tags">Tags</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                </div>
              </div>

              {/* Storage Property */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                  Select matching results storage property
                  <span className="text-red-500">*</span>
                  <svg className="w-3 h-3 text-black/55" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                </label>
                <div className="relative">
                  <select
                    value={entityMatchingConfig.storageProperty}
                    onChange={(e) => setEntityMatchingConfig(prev => ({ ...prev, storageProperty: e.target.value }))}
                    className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">None selected</option>
                    <option value="matches">Matches</option>
                    <option value="confidence">Confidence</option>
                    <option value="results">Results</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Match To Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-0.5 bg-teal-500 rounded"></div>
                <span className="text-xs font-bold text-black/90 uppercase tracking-wide">MATCH TO</span>
              </div>

              {/* Target View */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                  View (Target)
                  <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    id="target-none"
                    name="targetView"
                    checked={entityMatchingConfig.targetView === ''}
                    onChange={() => setEntityMatchingConfig(prev => ({ ...prev, targetView: '' }))}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <label htmlFor="target-none" className="text-sm text-black/70">None selected</label>
                </div>
              </div>

              {/* Instance Filters */}
              <div className="flex items-center gap-2 text-xs text-black/70">
                <Filter className="w-3 h-3" />
                <span>Instance filters</span>
              </div>

              {/* Target Property */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                  Property
                  <span className="text-red-500">*</span>
                  <svg className="w-3 h-3 text-black/55" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                </label>
                <div className="relative">
                  <select
                    value={entityMatchingConfig.targetProperty}
                    onChange={(e) => setEntityMatchingConfig(prev => ({ ...prev, targetProperty: e.target.value }))}
                    className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">None selected</option>
                    <option value="name">Name</option>
                    <option value="description">Description</option>
                    <option value="tags">Tags</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Data Modelling Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-black/70">Write results to data modelling</span>
              <button
                onClick={() => setEntityMatchingConfig(prev => ({ ...prev, writeToDataModelling: !prev.writeToDataModelling }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  entityMatchingConfig.writeToDataModelling ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    entityMatchingConfig.writeToDataModelling ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Threshold */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                Set threshold
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={entityMatchingConfig.threshold}
                  onChange={(e) => setEntityMatchingConfig(prev => ({ ...prev, threshold: parseFloat(e.target.value) || 0 }))}
                  step="0.1"
                  min="0"
                  max="1"
                  className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col">
                  <button
                    onClick={() => setEntityMatchingConfig(prev => ({ ...prev, threshold: Math.min(1, prev.threshold + 0.1) }))}
                    className="text-xs text-black/55 hover:text-black/70 leading-none"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => setEntityMatchingConfig(prev => ({ ...prev, threshold: Math.max(0, prev.threshold - 0.1) }))}
                    className="text-xs text-black/55 hover:text-black/70 leading-none"
                  >
                    ▼
                  </button>
                </div>
              </div>
            </div>

            {/* Miscellaneous Settings */}
            <div className="border-t border-gray-200 pt-4">
              <button
                onClick={() => setEntityMatchingConfig(prev => ({ ...prev, miscExpanded: !prev.miscExpanded }))}
                className="flex items-center justify-between w-full text-xs font-bold text-black/90 uppercase tracking-wide"
              >
                <span>MISCELLANEOUS SETTINGS</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${entityMatchingConfig.miscExpanded ? 'rotate-180' : ''}`} />
              </button>
              
              {entityMatchingConfig.miscExpanded && (
                <div className="mt-3 text-sm text-black/70">
                  <p>Additional configuration options will be available here...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Generic Task Configuration Panel */}
      {showTaskPanel && selectedTaskNode && (
        <div className="fixed right-0 w-96 z-50 bg-white border-l border-[rgba(83,88,127,0.16)] shadow-[0_1px_1px_1px_rgba(79,82,104,0.06),0_1px_2px_1px_rgba(79,82,104,0.04)] flex flex-col" style={{ top: '48px', height: 'calc(100vh - 48px)' }}>
          {/* Panel Header */}
          <div className="flex h-11 px-4 py-2 flex-col justify-center items-start gap-2 flex-shrink-0 border-b border-[#E3E4EB]">
            <div className="flex w-full h-7 items-center gap-2">
              <div className="flex items-center gap-2 flex-1">
                {/* Icon */}
                <div 
                  className="w-6 h-6 border rounded-md flex items-center justify-center"
                  style={{ 
                    backgroundColor: selectedTaskNode.data.taskType.bgColor,
                    borderColor: selectedTaskNode.data.taskType.borderColor
                  }}
                >
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="4" cy="4" r="2.5" fill={selectedTaskNode.data.taskType.textColor}/>
                    <circle cx="12" cy="4" r="2.5" fill={selectedTaskNode.data.taskType.textColor} opacity="0.7"/>
                    <path d="M4 6.5L4 9.5" stroke={selectedTaskNode.data.taskType.textColor} strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M12 6.5L12 9.5" stroke={selectedTaskNode.data.taskType.textColor} strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
                  </svg>
                </div>
                
                <div 
                  className="font-medium text-sm leading-5 tracking-[-0.084px]"
                  style={{ color: selectedTaskNode.data.taskType.textColor }}
                >
                  {selectedTaskNode.data.taskType.name}
                </div>
              </div>
              
              <button
                onClick={handleCloseTaskPanel}
                className="flex w-7 h-7 p-1.5 justify-center items-center hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-4 h-4 text-black/90" />
              </button>
            </div>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Node-specific Configuration */}
            {selectedTaskNode.type === 'transformation' ? (
              <>
                {/* Name Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                    Name (optional)
                  </label>
                  <input
                    type="text"
                    value={transformationConfig.name}
                    onChange={(e) => handleTransformationNameChange(e.target.value)}
                    placeholder="Specify a more descriptive name"
                    className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
                  />
                </div>

                {/* Transformation Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                    Transformation
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={transformationConfig.transformation}
                      onChange={(e) => {
                        setTransformationConfig(prev => ({ ...prev, transformation: e.target.value }));
                        // Update node config data
                        if (selectedTaskNode) {
                          setNodes(prev => prev.map(node => 
                            node.id === selectedTaskNode.id 
                              ? { ...node, data: { ...node.data, config: { ...node.data.config, transformation: e.target.value } } }
                              : node
                          ));
                        }
                      }}
                      className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">Select transformation</option>
                      <option value="wf_function_s11">wf_function_s11</option>
                      <option value="wf_function_s12">wf_function_s12</option>
                      <option value="wf_function_s13">wf_function_s13</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                  </div>
                </div>

                {/* Concurrency Policy Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                    Concurrency policy
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={transformationConfig.concurrencyPolicy}
                      onChange={(e) => setTransformationConfig(prev => ({ ...prev, concurrencyPolicy: e.target.value }))}
                      className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">Select policy</option>
                      <option value="wf_function_s11">wf_function_s11</option>
                      <option value="sequential">Sequential</option>
                      <option value="parallel">Parallel</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                  </div>
                </div>

                {/* Miscellaneous Settings */}
                <div className="border-t border-gray-200 pt-4">
                  <button
                    onClick={() => setTransformationConfig(prev => ({ ...prev, miscExpanded: !prev.miscExpanded }))}
                    className="flex items-center justify-between w-full text-xs font-bold text-black/90 uppercase tracking-wide"
                  >
                    <span>MISCELLANEOUS SETTINGS</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${transformationConfig.miscExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {transformationConfig.miscExpanded && (
                    <div className="mt-4 space-y-4">
                      {/* Description */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Description
                        </label>
                        <textarea
                          value={transformationConfig.description}
                          onChange={(e) => setTransformationConfig(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Add description"
                          rows={3}
                          className="w-full px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55 resize-none"
                        />
                      </div>

                      {/* Timeout */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Timeout
                        </label>
                        <input
                          type="text"
                          value={transformationConfig.timeout}
                          onChange={(e) => setTransformationConfig(prev => ({ ...prev, timeout: e.target.value }))}
                          className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                        />
                      </div>

                      {/* Retries */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Retries
                        </label>
                        <div className="relative">
                          <select
                            value={transformationConfig.retries}
                            onChange={(e) => setTransformationConfig(prev => ({ ...prev, retries: e.target.value }))}
                            className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                          >
                            <option value="">Select retries</option>
                            <option value="wf_function_s11">wf_function_s11</option>
                            <option value="0">0</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                        </div>
                      </div>

                      {/* Failure Mode */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Failure mode
                        </label>
                        <div className="relative">
                          <select
                            value={transformationConfig.failureMode}
                            onChange={(e) => setTransformationConfig(prev => ({ ...prev, failureMode: e.target.value }))}
                            className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                          >
                            <option value="Skip task">Skip task</option>
                            <option value="Fail workflow">Fail workflow</option>
                            <option value="Retry">Retry</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                        </div>
                      </div>

                      {/* Task External ID */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Task external ID
                        </label>
                        <input
                          type="text"
                          value={transformationConfig.taskExternalId}
                          onChange={(e) => setTransformationConfig(prev => ({ ...prev, taskExternalId: e.target.value }))}
                          className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : selectedTaskNode.type === 'function' ? (
              /* Function Node Configuration */
              <>
                {/* Name Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                    Name (optional)
                  </label>
                  <input
                    type="text"
                    value={functionConfig.name}
                    onChange={(e) => handleFunctionNameChange(e.target.value)}
                    placeholder="Specify a more descriptive name"
                    className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
                  />
                </div>

                {/* Function Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                    Function
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={functionConfig.function}
                      onChange={(e) => {
                        setFunctionConfig(prev => ({ ...prev, function: e.target.value }));
                        // Update node config data
                        if (selectedTaskNode) {
                          setNodes(prev => prev.map(node => 
                            node.id === selectedTaskNode.id 
                              ? { ...node, data: { ...node.data, config: { ...node.data.config, function: e.target.value } } }
                              : node
                          ));
                        }
                      }}
                      className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">Select function</option>
                      <option value="wf_function_s11">wf_function_s11</option>
                      <option value="wf_function_s12">wf_function_s12</option>
                      <option value="wf_function_s13">wf_function_s13</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                  </div>
                </div>

                {/* Asynchronous Completion Toggle */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-black/70">Asynchronous completion</span>
                  <button
                    onClick={() => setFunctionConfig(prev => ({ ...prev, asynchronousCompletion: !prev.asynchronousCompletion }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      functionConfig.asynchronousCompletion ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        functionConfig.asynchronousCompletion ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Data Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                    Data
                  </label>
                  <div className="relative">
                    <textarea
                      value={functionConfig.data}
                      onChange={(e) => setFunctionConfig(prev => ({ ...prev, data: e.target.value }))}
                      placeholder="{ }"
                      rows={3}
                      className="w-full px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55 resize-none font-mono"
                    />
                    <button className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Miscellaneous Settings */}
                <div className="border-t border-gray-200 pt-4">
                  <button
                    onClick={() => setFunctionConfig(prev => ({ ...prev, miscExpanded: !prev.miscExpanded }))}
                    className="flex items-center justify-between w-full text-xs font-bold text-black/90 uppercase tracking-wide"
                  >
                    <span>MISCELLANEOUS SETTINGS</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${functionConfig.miscExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {functionConfig.miscExpanded && (
                    <div className="mt-4 space-y-4">
                      {/* Description */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Description
                        </label>
                        <textarea
                          value={functionConfig.description}
                          onChange={(e) => setFunctionConfig(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Add description"
                          rows={3}
                          className="w-full px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55 resize-none"
                        />
                      </div>

                      {/* Timeout */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Timeout
                        </label>
                        <input
                          type="text"
                          value={functionConfig.timeout}
                          onChange={(e) => setFunctionConfig(prev => ({ ...prev, timeout: e.target.value }))}
                          className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                        />
                      </div>

                      {/* Retries */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Retries
                        </label>
                        <div className="relative">
                          <select
                            value={functionConfig.retries}
                            onChange={(e) => setFunctionConfig(prev => ({ ...prev, retries: e.target.value }))}
                            className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                          >
                            <option value="">Select retries</option>
                            <option value="wf_function_s11">wf_function_s11</option>
                            <option value="0">0</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                        </div>
                      </div>

                      {/* Failure Mode */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Failure mode
                        </label>
                        <div className="relative">
                          <select
                            value={functionConfig.failureMode}
                            onChange={(e) => setFunctionConfig(prev => ({ ...prev, failureMode: e.target.value }))}
                            className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                          >
                            <option value="Skip task">Skip task</option>
                            <option value="Fail workflow">Fail workflow</option>
                            <option value="Retry">Retry</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                        </div>
                      </div>

                      {/* Task External ID */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Task external ID
                        </label>
                        <input
                          type="text"
                          value={functionConfig.taskExternalId}
                          onChange={(e) => setFunctionConfig(prev => ({ ...prev, taskExternalId: e.target.value }))}
                          className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : selectedTaskNode.type === 'dynamic' ? (
              /* Dynamic Node Configuration */
              <>
                {/* Name Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                    Name (optional)
                  </label>
                  <input
                    type="text"
                    value={dynamicConfig.name}
                    onChange={(e) => handleDynamicNameChange(e.target.value)}
                    placeholder="Specify a more descriptive name"
                    className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
                  />
                </div>

                {/* Task Reference Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                    Task reference
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={dynamicConfig.taskReference}
                      onChange={(e) => {
                        setDynamicConfig(prev => ({ ...prev, taskReference: e.target.value }));
                        // Update node config data
                        if (selectedTaskNode) {
                          setNodes(prev => prev.map(node => 
                            node.id === selectedTaskNode.id 
                              ? { ...node, data: { ...node.data, config: { ...node.data.config, taskReference: e.target.value } } }
                              : node
                          ));
                        }
                      }}
                      className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">Select task reference</option>
                      <option value="wf_function_s11">wf_function_s11</option>
                      <option value="wf_function_s12">wf_function_s12</option>
                      <option value="wf_function_s13">wf_function_s13</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                  </div>
                </div>

                {/* Miscellaneous Settings */}
                <div className="border-t border-gray-200 pt-4">
                  <button
                    onClick={() => setDynamicConfig(prev => ({ ...prev, miscExpanded: !prev.miscExpanded }))}
                    className="flex items-center justify-between w-full text-xs font-bold text-black/90 uppercase tracking-wide"
                  >
                    <span>MISCELLANEOUS SETTINGS</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${dynamicConfig.miscExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {dynamicConfig.miscExpanded && (
                    <div className="mt-4 space-y-4">
                      {/* Description */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Description
                        </label>
                        <textarea
                          value={dynamicConfig.description}
                          onChange={(e) => setDynamicConfig(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Add description"
                          rows={3}
                          className="w-full px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55 resize-none"
                        />
                      </div>

                      {/* Timeout */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Timeout
                        </label>
                        <input
                          type="text"
                          value={dynamicConfig.timeout}
                          onChange={(e) => setDynamicConfig(prev => ({ ...prev, timeout: e.target.value }))}
                          className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                        />
                      </div>

                      {/* Retries */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Retries
                        </label>
                        <div className="relative">
                          <select
                            value={dynamicConfig.retries}
                            onChange={(e) => setDynamicConfig(prev => ({ ...prev, retries: e.target.value }))}
                            className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                          >
                            <option value="">Select retries</option>
                            <option value="wf_function_s11">wf_function_s11</option>
                            <option value="0">0</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                        </div>
                      </div>

                      {/* Failure Mode */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Failure mode
                        </label>
                        <div className="relative">
                          <select
                            value={dynamicConfig.failureMode}
                            onChange={(e) => setDynamicConfig(prev => ({ ...prev, failureMode: e.target.value }))}
                            className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                          >
                            <option value="Skip task">Skip task</option>
                            <option value="Fail workflow">Fail workflow</option>
                            <option value="Retry">Retry</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                        </div>
                      </div>

                      {/* Task External ID */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Task external ID
                        </label>
                        <input
                          type="text"
                          value={dynamicConfig.taskExternalId}
                          onChange={(e) => setDynamicConfig(prev => ({ ...prev, taskExternalId: e.target.value }))}
                          className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : selectedTaskNode.type === 'subworkflow' ? (
              /* Subworkflow Node Configuration */
              <>
                {/* Name Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                    Name (optional)
                  </label>
                  <input
                    type="text"
                    value={subworkflowConfig.name}
                    onChange={(e) => handleSubworkflowNameChange(e.target.value)}
                    placeholder="Enter name"
                    className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
                  />
                </div>

                {/* Workflow Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                    Workflow
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={subworkflowConfig.workflow}
                      onChange={(e) => {
                        setSubworkflowConfig(prev => ({ ...prev, workflow: e.target.value }));
                        // Update node config data
                        if (selectedTaskNode) {
                          setNodes(prev => prev.map(node => 
                            node.id === selectedTaskNode.id 
                              ? { ...node, data: { ...node.data, config: { ...node.data.config, workflow: e.target.value } } }
                              : node
                          ));
                        }
                      }}
                      className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">Select workflow</option>
                      <option value="wf_function_s11">wf_function_s11</option>
                      <option value="wf_function_s12">wf_function_s12</option>
                      <option value="wf_function_s13">wf_function_s13</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                  </div>
                </div>

                {/* Version Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                    Version
                  </label>
                  <div className="relative">
                    <select
                      value={subworkflowConfig.version}
                      onChange={(e) => setSubworkflowConfig(prev => ({ ...prev, version: e.target.value }))}
                      className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">Select</option>
                      <option value="1.0">1.0</option>
                      <option value="1.1">1.1</option>
                      <option value="2.0">2.0</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                  </div>
                </div>

                {/* Miscellaneous Settings */}
                <div className="border-t border-gray-200 pt-4">
                  <button
                    onClick={() => setSubworkflowConfig(prev => ({ ...prev, miscExpanded: !prev.miscExpanded }))}
                    className="flex items-center justify-between w-full text-xs font-bold text-black/90 uppercase tracking-wide"
                  >
                    <span>MISCELLANEOUS SETTINGS</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${subworkflowConfig.miscExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {subworkflowConfig.miscExpanded && (
                    <div className="mt-4 space-y-4">
                      {/* Description */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Description
                        </label>
                        <textarea
                          value={subworkflowConfig.description}
                          onChange={(e) => setSubworkflowConfig(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Add description"
                          rows={3}
                          className="w-full px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55 resize-none"
                        />
                      </div>

                      {/* Timeout */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Timeout
                        </label>
                        <input
                          type="text"
                          value={subworkflowConfig.timeout}
                          onChange={(e) => setSubworkflowConfig(prev => ({ ...prev, timeout: e.target.value }))}
                          className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                        />
                      </div>

                      {/* Retries */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Retries
                        </label>
                        <div className="relative">
                          <select
                            value={subworkflowConfig.retries}
                            onChange={(e) => setSubworkflowConfig(prev => ({ ...prev, retries: e.target.value }))}
                            className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                          >
                            <option value="0">0</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                        </div>
                      </div>

                      {/* Failure Mode */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Failure mode
                        </label>
                        <div className="relative">
                          <select
                            value={subworkflowConfig.failureMode}
                            onChange={(e) => setSubworkflowConfig(prev => ({ ...prev, failureMode: e.target.value }))}
                            className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                          >
                            <option value="Skip task">Skip task</option>
                            <option value="Fail workflow">Fail workflow</option>
                            <option value="Retry">Retry</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                        </div>
                      </div>

                      {/* Task External ID */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Task external ID
                        </label>
                        <input
                          type="text"
                          value={subworkflowConfig.taskExternalId}
                          onChange={(e) => setSubworkflowConfig(prev => ({ ...prev, taskExternalId: e.target.value }))}
                          className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : selectedTaskNode.type === 'cdf-request' ? (
              /* CDF Request Node Configuration */
              <>
                {/* Name Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                    Name (optional)
                  </label>
                  <input
                    type="text"
                    value={cdfRequestConfig.name}
                    onChange={(e) => handleCdfRequestNameChange(e.target.value)}
                    placeholder="Specify a more descriptive name"
                    className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
                  />
                </div>

                {/* Resource Path Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px] flex items-center gap-1">
                    Resource path
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={cdfRequestConfig.resourcePath}
                      onChange={(e) => {
                        setCdfRequestConfig(prev => ({ ...prev, resourcePath: e.target.value }));
                        // Update node config data
                        if (selectedTaskNode) {
                          setNodes(prev => prev.map(node => 
                            node.id === selectedTaskNode.id 
                              ? { ...node, data: { ...node.data, config: { ...node.data.config, resourcePath: e.target.value } } }
                              : node
                          ));
                        }
                      }}
                      className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">Select resource path</option>
                      <option value="wf_function_s11">wf_function_s11</option>
                      <option value="/api/v1/assets">/api/v1/assets</option>
                      <option value="/api/v1/timeseries">/api/v1/timeseries</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                  </div>
                </div>

                {/* Query Parameters Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                    Query parameters
                  </label>
                  <div className="relative">
                    <textarea
                      value={cdfRequestConfig.queryParameters}
                      onChange={(e) => setCdfRequestConfig(prev => ({ ...prev, queryParameters: e.target.value }))}
                      placeholder="{ }"
                      rows={3}
                      className="w-full px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55 resize-none font-mono"
                    />
                    <button className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Method Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                    Method
                  </label>
                  <div className="relative">
                    <select
                      value={cdfRequestConfig.method}
                      onChange={(e) => setCdfRequestConfig(prev => ({ ...prev, method: e.target.value }))}
                      className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="Default: GET">Default: GET</option>
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                      <option value="PUT">PUT</option>
                      <option value="DELETE">DELETE</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                  </div>
                </div>

                {/* Body Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                    Body
                  </label>
                  <div className="relative">
                    <textarea
                      value={cdfRequestConfig.body}
                      onChange={(e) => setCdfRequestConfig(prev => ({ ...prev, body: e.target.value }))}
                      placeholder="{ }"
                      rows={3}
                      className="w-full px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55 resize-none font-mono"
                    />
                    <button className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Miscellaneous Settings */}
                <div className="border-t border-gray-200 pt-4">
                  <button
                    onClick={() => setCdfRequestConfig(prev => ({ ...prev, miscExpanded: !prev.miscExpanded }))}
                    className="flex items-center justify-between w-full text-xs font-bold text-black/90 uppercase tracking-wide"
                  >
                    <span>MISCELLANEOUS SETTINGS</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${cdfRequestConfig.miscExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {cdfRequestConfig.miscExpanded && (
                    <div className="mt-4 space-y-4">
                      {/* Description */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Description
                        </label>
                        <textarea
                          value={cdfRequestConfig.description}
                          onChange={(e) => setCdfRequestConfig(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Add description"
                          rows={3}
                          className="w-full px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55 resize-none"
                        />
                      </div>

                      {/* Timeout */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Timeout
                        </label>
                        <input
                          type="text"
                          value={cdfRequestConfig.timeout}
                          onChange={(e) => setCdfRequestConfig(prev => ({ ...prev, timeout: e.target.value }))}
                          className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                        />
                      </div>

                      {/* Retries */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Retries
                        </label>
                        <div className="relative">
                          <select
                            value={cdfRequestConfig.retries}
                            onChange={(e) => setCdfRequestConfig(prev => ({ ...prev, retries: e.target.value }))}
                            className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                          >
                            <option value="">Select retries</option>
                            <option value="wf_function_s11">wf_function_s11</option>
                            <option value="0">0</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                        </div>
                      </div>

                      {/* Failure Mode */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Failure mode
                        </label>
                        <div className="relative">
                          <select
                            value={cdfRequestConfig.failureMode}
                            onChange={(e) => setCdfRequestConfig(prev => ({ ...prev, failureMode: e.target.value }))}
                            className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                          >
                            <option value="Skip task">Skip task</option>
                            <option value="Fail workflow">Fail workflow</option>
                            <option value="Retry">Retry</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
                        </div>
                      </div>

                      {/* Task External ID */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                          Task external ID
                        </label>
                        <input
                          type="text"
                          value={cdfRequestConfig.taskExternalId}
                          onChange={(e) => setCdfRequestConfig(prev => ({ ...prev, taskExternalId: e.target.value }))}
                          className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Generic Task Configuration for other node types */
              <>
                {/* Basic Configuration */}
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-900">Basic Configuration</h3>
                  
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">Name</label>
                    <input
                      type="text"
                      value={taskConfig.name}
                      onChange={(e) => handleTaskNameChange(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter task name"
                    />
                  </div>

                  {/* Sub Text */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">Sub Text</label>
                    <input
                      type="text"
                      value={taskConfig.subText}
                      onChange={(e) => handleTaskSubTextChange(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter sub text"
                    />
                  </div>
                </div>

                {/* Task-specific Configuration */}
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-900">Configuration</h3>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">
                      Task-specific configuration options will be available here based on the selected task type.
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Data Card Configuration Panel */}
      {showDataCardPanel && selectedDataCardForConfig && (
        <div className="fixed right-0 top-0 h-full w-96 z-50 bg-white border-l border-[rgba(83,88,127,0.16)] shadow-[0_1px_1px_1px_rgba(79,82,104,0.06),0_1px_2px_1px_rgba(79,82,104,0.04)] flex flex-col">
          {/* Panel Header */}
          <div className="flex h-11 px-4 py-2 flex-col justify-center items-start gap-2 flex-shrink-0 border-b border-[#E3E4EB]">
            <div className="flex w-full h-7 items-center gap-2">
              <div className="flex items-center gap-2 flex-1">
                {/* Icon */}
                <div className="w-6 h-6 bg-gray-100 border border-gray-300 border-dashed rounded-md flex items-center justify-center">
                  <div className={`w-3 h-3 rounded-full ${
                    selectedDataCardForConfig.type === 'input' ? 'bg-blue-500' : 'bg-green-500'
                  }`}></div>
                </div>
                
                <div className="font-medium text-sm leading-5 tracking-[-0.084px] text-gray-700">
                  Data {selectedDataCardForConfig.type}
                </div>
              </div>
              
              <button
                onClick={handleCloseDataCardPanel}
                className="flex w-7 h-7 p-1.5 justify-center items-center hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-4 h-4 text-black/90" />
              </button>
            </div>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* Title/Label Field */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                {(() => {
                  // Show "Title" for workflow nodes, "Label" for data cards
                  const isWorkflowNode = nodes.find(n => n.id === selectedDataCardForConfig?.id);
                  return isWorkflowNode ? 'Title' : 'Label';
                })()}
              </label>
              <input
                type="text"
                value={dataCardConfig.label}
                onChange={(e) => handleDataCardLabelChange(e.target.value)}
                placeholder={(() => {
                  const isWorkflowNode = nodes.find(n => n.id === selectedDataCardForConfig?.id);
                  return isWorkflowNode ? 'Enter title' : 'Enter data label';
                })()}
                className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
              />
            </div>

            {/* Data Type Field */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                Data Type
              </label>
              <div className="relative">
                <select
                  value={dataCardConfig.dataType}
                  onChange={(e) => handleDataCardTypeChange(e.target.value)}
                  className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                >
                  <option value="Dataset">Dataset</option>
                  <option value="Table">Table</option>
                  <option value="File">File</option>
                  <option value="Model">Model</option>
                  <option value="Report">Report</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
              </div>
            </div>

            {/* Sub-text Field */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                Sub-text
              </label>
              <input
                type="text"
                value={dataCardConfig.subText}
                onChange={(e) => handleDataCardSubTextChange(e.target.value)}
                placeholder="e.g. 90 files, 827 assets"
                className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
              />
            </div>

            {/* Data Card Info */}
            <div className="border-t border-gray-200 pt-4">
              <div className="text-xs font-bold text-black/90 uppercase tracking-wide mb-2">
                Card Information
              </div>
              <div className="space-y-2 text-sm text-black/70">
                <div className="flex justify-between">
                  <span>Type:</span>
                  <span className="capitalize">{selectedDataCardForConfig.type}</span>
                </div>
                <div className="flex justify-between">
                  <span>Position:</span>
                  <span>({Math.round(selectedDataCardForConfig.x)}, {Math.round(selectedDataCardForConfig.y)})</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trigger Configuration Panel */}
      {showTriggerPanel && selectedTriggerNode && (
        <div className="fixed right-0 top-0 h-full w-96 z-50 bg-white border-l border-[rgba(83,88,127,0.16)] shadow-[0_1px_1px_1px_rgba(79,82,104,0.06),0_1px_2px_1px_rgba(79,82,104,0.04)] flex flex-col">
          {/* Panel Header */}
          <div className="flex h-11 px-4 py-2 flex-col justify-center items-start gap-2 flex-shrink-0 border-b border-[#E3E4EB]">
            <div className="flex w-full h-7 items-center gap-2">
              <div className="flex items-center gap-2 flex-1">
                {/* Icon */}
                <div className="w-6 h-6 bg-[#2A2B32] border border-[#3A3B47] rounded-md flex items-center justify-center">
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M9.39174 1.99995C9.39174 1.68593 9.18957 1.4076 8.89094 1.31049C8.5923 1.21338 8.2651 1.31956 8.0804 1.57353L2.74707 8.90686C2.58668 9.1274 2.5636 9.41928 2.68734 9.66227C2.81108 9.90527 3.06071 10.0583 3.3334 10.0583H6.6084V14C6.6084 14.314 6.81057 14.5923 7.1092 14.6894C7.40783 14.7865 7.73503 14.6803 7.91974 14.4264L13.2531 7.09304C13.4135 6.87251 13.4365 6.58063 13.3128 6.33763C13.1891 6.09463 12.9394 5.94162 12.6667 5.94162H9.39174V1.99995Z" fill="#FBBF24"/>
                  </svg>
                </div>
                
                <div className="text-[#FBBF24] font-medium text-sm leading-5 tracking-[-0.084px]">
                  Trigger
                </div>
              </div>
              
              <button
                onClick={handleCloseTriggerPanel}
                className="flex w-7 h-7 p-1.5 justify-center items-center hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-4 h-4 text-black/90" />
              </button>
            </div>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* Name Field */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                Name
              </label>
              <input
                type="text"
                value={triggerConfig.name}
                onChange={(e) => handleTriggerNameChange(e.target.value)}
                placeholder="Enter trigger name"
                className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
              />
            </div>

            {/* Sub-text Field */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                Sub-text
              </label>
              <input
                type="text"
                value={triggerConfig.subText}
                onChange={(e) => handleTriggerSubTextChange(e.target.value)}
                placeholder="e.g. 90 files, 827 assets"
                className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
              />
            </div>

            {/* Trigger Type */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                Trigger Type
              </label>
              <div className="relative">
                <select
                  value={triggerConfig.triggerType}
                  onChange={(e) => setTriggerConfig(prev => ({ ...prev, triggerType: e.target.value }))}
                  className="w-full h-8 px-3 py-1 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors appearance-none cursor-pointer"
                >
                  <option value="">Select trigger type</option>
                  <option value="schedule">Scheduled</option>
                  <option value="manual">Manual</option>
                  <option value="event">Event-based</option>
                  <option value="data-change">Data Change</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-black/55 pointer-events-none" />
              </div>
            </div>

            {/* Schedule (only show if scheduled trigger) */}
            {triggerConfig.triggerType === 'schedule' && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-black/55 uppercase tracking-[0px]">
                  Schedule
                </label>
                <input
                  type="text"
                  value={triggerConfig.schedule}
                  onChange={(e) => setTriggerConfig(prev => ({ ...prev, schedule: e.target.value }))}
                  placeholder="0 0 * * * (cron expression)"
                  className="w-full h-8 px-3 py-2 text-sm font-normal leading-5 tracking-[-0.084px] text-black/70 bg-white border border-[#E3E4EB] rounded-md hover:border-[rgba(83,88,127,0.24)] focus:border-[rgba(83,88,127,0.32)] focus:outline-none focus:ring-1 focus:ring-[rgba(83,88,127,0.16)] transition-colors placeholder:text-black/55"
                />
              </div>
            )}

            {/* Enabled Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-black/70">Enabled</span>
              <button
                onClick={() => setTriggerConfig(prev => ({ ...prev, enabled: !prev.enabled }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  triggerConfig.enabled ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    triggerConfig.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Trigger Info */}
            <div className="border-t border-gray-200 pt-4">
              <div className="text-xs font-bold text-black/90 uppercase tracking-wide mb-2">
                Trigger Information
              </div>
              <div className="space-y-2 text-sm text-black/70">
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span className={triggerConfig.enabled ? 'text-green-600' : 'text-gray-500'}>
                    {triggerConfig.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Type:</span>
                  <span className="capitalize">{triggerConfig.triggerType || 'Not set'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Run Panel */}
      {showRunPanel && (
        <div className="fixed right-0 w-96 z-50 bg-white border-l border-[rgba(83,88,127,0.16)] shadow-[0_1px_1px_1px_rgba(79,82,104,0.06),0_1px_2px_1px_rgba(79,82,104,0.04)] flex flex-col" style={{ top: '48px', height: 'calc(100vh - 48px)' }}>
          {/* Panel Header */}
          <div className="flex h-11 px-4 py-2 flex-col justify-center items-start gap-2 flex-shrink-0 border-b border-[#E3E4EB]">
            <div className="flex w-full h-7 items-center gap-2">
              <div className="flex items-center gap-2 flex-1">
                {/* Icon */}
                <div className="w-6 h-6 bg-[#4A67FB] border border-[#3B56E8] rounded-md flex items-center justify-center">
                  <Play className="w-4 h-4 text-white" />
                </div>
                
                <div className="text-[#4A67FB] font-medium text-sm leading-5 tracking-[-0.084px]">
                  Workflow Execution
                </div>
              </div>
              
              <div className={`px-2 py-1 rounded text-xs font-medium ${
                runStatus === 'running' ? 'bg-blue-100 text-blue-800' :
                runStatus === 'completed' ? 'bg-green-100 text-green-800' :
                runStatus === 'failed' ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {runStatus === 'running' ? 'Running' : 
                 runStatus === 'completed' ? 'Completed' :
                 runStatus === 'failed' ? 'Failed' : 'Idle'}
              </div>
              
              <button
                onClick={() => setShowRunPanel(false)}
                className="flex w-7 h-7 p-1.5 justify-center items-center hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-4 h-4 text-black/90" />
              </button>
            </div>
          </div>

          {/* Panel Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Summary Section */}
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-black/55 uppercase tracking-[0px]">Total Runtime</span>
                  <span className="text-sm font-medium text-black/90">
                    {totalRunTime > 0 ? `${(totalRunTime / 1000).toFixed(1)}s` : '--'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-black/55 uppercase tracking-[0px]">Tasks Executed</span>
                  <span className="text-sm font-medium text-black/90">
                    {runLogs.filter(log => log.status === 'completed').length} / {Math.ceil(runLogs.length / 2)}
                  </span>
                </div>

                {/* Task Execution Times */}
                {runLogs.filter(log => log.duration).length > 0 && (
                  <div className="mt-3">
                    <div className="text-xs font-medium text-black/55 uppercase tracking-[0px] mb-2">Execution Times</div>
                    <div className="space-y-1 max-h-24 overflow-y-auto">
                      {runLogs.filter(log => log.duration).map(log => (
                        <div key={log.id} className="flex justify-between items-center text-xs">
                          <span className="text-black/70 truncate">{log.nodeName}</span>
                          <span className="text-black/90 font-medium ml-2">{((log.duration || 0) / 1000).toFixed(1)}s</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Logs Section */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="text-xs font-medium text-black/55 uppercase tracking-[0px] mb-3">Execution Log</div>
              <div className="space-y-2">
                {runLogs.length === 0 && runStatus === 'idle' && (
                  <div className="text-sm text-black/55 italic">Click "Run" to start workflow execution...</div>
                )}
                
                {runLogs.map(log => (
                  <div key={log.id} className="flex items-start gap-3 p-2 rounded-md bg-gray-50">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                      log.status === 'running' ? 'bg-blue-500 animate-pulse' :
                      log.status === 'completed' ? 'bg-green-500' :
                      log.status === 'failed' ? 'bg-red-500' :
                      'bg-gray-400'
                    }`}></div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-black/90">{log.message}</div>
                      <div className="text-xs text-black/55 mt-0.5">
                        {log.timestamp.toLocaleTimeString()}
                        {log.duration && ` • ${(log.duration / 1000).toFixed(1)}s`}
                      </div>
                    </div>
                  </div>
                ))}
                
                {runStatus === 'running' && (
                  <div className="flex items-center gap-3 p-2 rounded-md bg-blue-50">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse flex-shrink-0 mt-1.5"></div>
                    <div className="text-sm text-blue-800">Executing workflow...</div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            {runStatus === 'completed' && (
              <div className="p-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    setDataManagementPage('review-approvals');
                    navigate(`/?highlight=${encodeURIComponent(workflowName)}`);
                  }}
                  className="w-full h-9 px-4 bg-[#4A67FB] text-white text-sm font-medium rounded-md hover:bg-[#3B56E8] transition-colors"
                >
                  Inspect Results
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Run History Panel */}
      {showRunHistoryPanel && selectedHistoryNode && (
        <div className="fixed right-0 w-96 z-50 bg-white border-l border-[rgba(83,88,127,0.16)] shadow-[0_1px_1px_1px_rgba(79,82,104,0.06),0_1px_2px_1px_rgba(79,82,104,0.04)] flex flex-col" style={{ top: '48px', height: 'calc(100vh - 48px)' }}>
          {/* Panel Header */}
          <div className="flex h-11 px-4 py-2 flex-col justify-center items-start gap-2 flex-shrink-0 border-b border-[#E3E4EB]">
            <div className="flex w-full h-7 items-center gap-2">
              <div className="flex items-center gap-2 flex-1">
                <div 
                  className="w-6 h-6 border rounded-md flex items-center justify-center"
                  style={{ 
                    backgroundColor: selectedHistoryNode.data.taskType.bgColor,
                    borderColor: selectedHistoryNode.data.taskType.borderColor
                  }}
                >
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="4" cy="4" r="2.5" fill={selectedHistoryNode.data.taskType.textColor}/>
                    <circle cx="12" cy="4" r="2.5" fill={selectedHistoryNode.data.taskType.textColor} opacity="0.7"/>
                    <path d="M4 6.5L4 9.5" stroke={selectedHistoryNode.data.taskType.textColor} strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M12 6.5L12 9.5" stroke={selectedHistoryNode.data.taskType.textColor} strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
                  </svg>
                </div>
                <span className="text-sm font-semibold text-black/90 capitalize">{selectedHistoryNode.type}</span>
              </div>
              
              <button
                onClick={() => setShowRunHistoryPanel(false)}
                className="flex w-7 h-7 p-1.5 justify-center items-center hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-4 h-4 text-black/90" />
              </button>
            </div>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto">
            {/* Run History Section */}
            <div className="p-4 border-b border-gray-200">
              <div className="text-xs font-medium text-black/55 uppercase tracking-[0px] mb-3">Run History</div>
              <div className="mb-3">
                <div className="text-sm font-medium text-black/90 mb-1">Name</div>
                <div className="text-sm text-black/70">{getNodeDisplayTitle(selectedHistoryNode)}</div>
              </div>
              
              <div className="space-y-2">
                {runHistory.map((run, index) => {
                  const nodeExecution = run.nodeExecutions[selectedHistoryNode.id];
                  const isExpanded = expandedRuns.has(run.id);
                  const statusStyling = getNodeStatusStyling(nodeExecution?.status || 'not-run');
                  
                  return (
                    <div key={run.id} className="border border-gray-200 rounded-md">
                      <button
                        onClick={() => {
                          const newExpanded = new Set(expandedRuns);
                          if (isExpanded) {
                            newExpanded.delete(run.id);
                          } else {
                            newExpanded.add(run.id);
                          }
                          setExpandedRuns(newExpanded);
                        }}
                        className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: statusStyling.barColor }}
                          />
                          <div className="text-left">
                            <div className="text-sm font-medium text-black/90">
                              Run {runHistory.length - index}
                            </div>
                            <div className="text-xs text-black/55">
                              {run.timestamp.toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`} />
                      </button>
                      
                      {isExpanded && nodeExecution && (
                        <div className="px-3 pb-3 border-t border-gray-100">
                          {/* Status Banner */}
                          <div 
                            className="px-3 py-2 rounded-md mb-3 mt-3"
                            style={{ 
                              backgroundColor: nodeExecution.status === 'failed' || nodeExecution.status === 'terminal-error' ? '#FEF2F2' : '#F0FDF4',
                              color: nodeExecution.status === 'failed' || nodeExecution.status === 'terminal-error' ? '#DC2626' : '#16A34A'
                            }}
                          >
                            <div className="text-sm font-medium">
                              {nodeExecution.status === 'failed' ? 'Run failed' : 
                               nodeExecution.status === 'terminal-error' ? 'Terminal error' :
                               nodeExecution.status === 'completed' ? 'Run completed' :
                               nodeExecution.status === 'some-errors' ? 'Completed with warnings' :
                               'Run ' + nodeExecution.status}
                            </div>
                          </div>

                          {/* Execution Details */}
                          <div className="space-y-3 text-xs">
                            <div>
                              <div className="text-black/55 mb-1">Started</div>
                              <div className="text-black/90">{nodeExecution.startTime.toLocaleString()}</div>
                            </div>
                            
                            {nodeExecution.endTime && (
                              <div>
                                <div className="text-black/55 mb-1">Completed</div>
                                <div className="text-black/90">{nodeExecution.endTime.toLocaleString()}</div>
                              </div>
                            )}
                            
                            {nodeExecution.duration && (
                              <div>
                                <div className="text-black/55 mb-1">Duration</div>
                                <div className="text-black/90">{nodeExecution.duration} ms</div>
                              </div>
                            )}
                            
                            <div>
                              <div className="text-black/55 mb-1">Retries</div>
                              <div className="text-black/90">{nodeExecution.retries}</div>
                            </div>
                          </div>

                          {/* Input Section */}
                          {nodeExecution.input && (
                            <div className="mt-4">
                              <div className="text-xs font-medium text-black/55 mb-2">Input</div>
                              <div className="bg-gray-50 rounded-md p-3">
                                <pre className="text-xs text-black/80 whitespace-pre-wrap font-mono">
                                  {JSON.stringify(nodeExecution.input, null, 2)}
                                </pre>
                              </div>
                            </div>
                          )}

                          {/* Output Section */}
                          {nodeExecution.output && (
                            <div className="mt-4">
                              <div className="text-xs font-medium text-black/55 mb-2">Output</div>
                              <div className="bg-gray-50 rounded-md p-3">
                                <pre className="text-xs text-black/80 whitespace-pre-wrap font-mono">
                                  {JSON.stringify(nodeExecution.output, null, 2)}
                                </pre>
                              </div>
                            </div>
                          )}

                          {/* Error Message */}
                          {nodeExecution.errorMessage && (
                            <div className="mt-4">
                              <div className="text-xs font-medium text-red-600 mb-2">Error</div>
                              <div className="bg-red-50 border border-red-200 rounded-md p-3">
                                <div className="text-xs text-red-800">{nodeExecution.errorMessage}</div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {runHistory.length === 0 && (
                  <div className="text-center py-8">
                    <div className="text-gray-400 mb-2">
                      <History className="w-8 h-8 mx-auto" />
                    </div>
                    <div className="text-sm text-gray-600">No run history available</div>
                    <div className="text-xs text-gray-500 mt-1">Run the workflow to see execution history</div>
                  </div>
                )}
              </div>
            </div>

            {/* Task Details Section - Read Only */}
            <div className="p-4">
              <div className="text-xs font-medium text-black/55 uppercase tracking-[0px] mb-3">Task Details</div>
              
              {/* Node-specific read-only configuration */}
              {selectedHistoryNode.type === 'transformation' && (
                <div className="space-y-4">
                  <div>
                    <div className="text-sm font-medium text-black/70 mb-1">Transformation</div>
                    <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                      {selectedHistoryNode.data.config?.transformation || 'first-rule-of-fight club'}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-black/70 mb-1">Concurrency policy</div>
                    <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                      {selectedHistoryNode.data.config?.concurrencyPolicy || 'first-rule-of-fight club'}
                    </div>
                  </div>
                </div>
              )}

              {selectedHistoryNode.type === 'function' && (
                <div className="space-y-4">
                  <div>
                    <div className="text-sm font-medium text-black/70 mb-1">Function</div>
                    <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                      {selectedHistoryNode.data.config?.function || 'first-rule-of-fight club'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded border border-gray-300 bg-gray-50 flex items-center justify-center">
                      {selectedHistoryNode.data.config?.asynchronousCompletion && (
                        <div className="w-2 h-2 bg-green-500 rounded-sm"></div>
                      )}
                    </div>
                    <span className="text-sm text-black/70">Asynchronous completion</span>
                  </div>
                </div>
              )}

              {selectedHistoryNode.type === 'dynamic' && (
                <div>
                  <div className="text-sm font-medium text-black/70 mb-1">Task reference</div>
                  <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                    {selectedHistoryNode.data.config?.taskReference || '${default}'}
                  </div>
                </div>
              )}

              {selectedHistoryNode.type === 'cdf-request' && (
                <div className="space-y-4">
                  <div>
                    <div className="text-sm font-medium text-black/70 mb-1">Resource path</div>
                    <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                      {selectedHistoryNode.data.config?.resourcePath || 'first-rule-of-fight club'}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-black/70 mb-1">Method</div>
                    <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                      {selectedHistoryNode.data.config?.method || 'Default: GET'}
                    </div>
                  </div>
                </div>
              )}

              {selectedHistoryNode.type === 'subworkflow' && (
                <div className="space-y-4">
                  <div>
                    <div className="text-sm font-medium text-black/70 mb-1">Workflow</div>
                    <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                      {selectedHistoryNode.data.config?.workflow || 'first-rule-of-fight club'}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-black/70 mb-1">Version</div>
                    <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                      {selectedHistoryNode.data.config?.version || ''}
                    </div>
                  </div>
                </div>
              )}

              {/* Common fields for all node types */}
              <div className="space-y-4 mt-4">
                <div>
                  <div className="text-sm font-medium text-black/70 mb-1">Description</div>
                  <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md min-h-[60px]">
                    {selectedHistoryNode.data.config?.description || 'Everything is a copy of a copy of a copy a copy of a copy of a copy of a copy of a copy of a copy'}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm font-medium text-black/70 mb-1">Timeout</div>
                  <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                    {selectedHistoryNode.data.config?.timeout || '3600 sec'}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm font-medium text-black/70 mb-1">Retries</div>
                  <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                    {selectedHistoryNode.data.config?.retries || '3'}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm font-medium text-black/70 mb-1">Failure mode</div>
                  <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                    {selectedHistoryNode.data.config?.failureMode || 'Skip task'}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm font-medium text-black/70 mb-1">Task external ID</div>
                  <div className="text-sm text-black/90 bg-gray-50 px-3 py-2 rounded-md">
                    {selectedHistoryNode.data.config?.taskExternalId || 'first-rule-of-fight club'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
