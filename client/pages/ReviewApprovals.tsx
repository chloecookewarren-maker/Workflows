import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, ChevronDown, ChevronRight } from 'lucide-react';

// Result item interface
interface ResultItem {
  id: string;
  name: string;
  type: string;
  description: string;
  status: 'to-review' | 'reviewing' | 'approving' | 'done';
  completedAt: string;
  resultCount: string;
  workflowId: string;
  workflowRunId: string;
  location: string;
  outputType: string;
}

// Enhanced sample result data with filter fields
const initialResultData: ResultItem[] = [
  {
    id: 'result-1',
    name: 'Petrobras EM process Plant1',
    type: 'Entity Matching',
    description: 'Asset entity matching completed',
    status: 'to-review',
    completedAt: 'Jan 10, 2025',
    resultCount: '1,247 matches found',
    workflowId: 'Petrobras EM process Plant1',
    workflowRunId: 'WF-2025-001-EM-P1',
    location: 'Brazil - Refinery A',
    outputType: 'Assets'
  },
  {
    id: 'result-2',
    name: 'Diagram parsing - Refinery A',
    type: 'Diagram Parsing',
    description: 'P&ID diagram analysis completed',
    status: 'to-review',
    completedAt: 'Jan 9, 2025',
    resultCount: '912 files parsed',
    workflowId: 'Diagram Parser v2.1',
    workflowRunId: 'WF-2025-002-DP-RA',
    location: 'Brazil - Refinery A',
    outputType: 'Files'
  },
  {
    id: 'result-3',
    name: 'Equipment 3D CAD analysis',
    type: '3D CAD Parsing',
    description: 'Asset link extraction from CAD models',
    status: 'reviewing',
    completedAt: 'Jan 8, 2025',
    resultCount: '92,318 asset links found',
    workflowId: 'CAD Asset Extractor',
    workflowRunId: 'WF-2025-003-CAD-EQ',
    location: 'Norway - Platform B',
    outputType: 'Assets'
  },
  {
    id: 'result-4',
    name: 'Pipeline integrity assessment',
    type: 'Data Quality',
    description: 'Sensor data validation and cleansing',
    status: 'approving',
    completedAt: 'Jan 7, 2025',
    resultCount: '15,642 anomalies detected',
    workflowId: 'Pipeline Monitor Pro',
    workflowRunId: 'WF-2025-004-DQ-PI',
    location: 'USA - Gulf Coast',
    outputType: 'Timeseries'
  },
  {
    id: 'result-5',
    name: 'Historical data migration',
    type: 'Data Migration',
    description: 'Legacy system data integration',
    status: 'done',
    completedAt: 'Jan 5, 2025',
    resultCount: '2.4M records processed',
    workflowId: 'Legacy Data Migrator',
    workflowRunId: 'WF-2025-005-DM-HD',
    location: 'UK - North Sea',
    outputType: 'Timeseries'
  },
  {
    id: 'result-6',
    name: 'Maintenance schedule optimization',
    type: 'Process Optimization',
    description: 'Equipment maintenance planning',
    status: 'done',
    completedAt: 'Jan 3, 2025',
    resultCount: '1,856 schedules optimized',
    workflowId: 'Smart Maintenance AI',
    workflowRunId: 'WF-2025-006-PO-MS',
    location: 'Norway - Platform B',
    outputType: 'Assets'
  },
  {
    id: 'result-7',
    name: 'Asset classification update',
    type: 'Data Classification',
    description: 'Equipment categorization and tagging',
    status: 'approving',
    completedAt: 'Jan 6, 2025',
    resultCount: '8,439 assets classified',
    workflowId: 'Asset Classifier ML',
    workflowRunId: 'WF-2025-007-DC-AC',
    location: 'Brazil - Refinery A',
    outputType: 'Assets'
  }
];

interface ReviewApprovalsProps {
  highlight?: string;
}

export default function ReviewApprovals({ highlight }: ReviewApprovalsProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [results, setResults] = useState<ResultItem[]>(initialResultData);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedWorkflowId, setSelectedWorkflowId] = useState('');
  const [selectedWorkflowRunId, setSelectedWorkflowRunId] = useState('');
  const [selectedOutputType, setSelectedOutputType] = useState('');
  
  // Drag and drop state
  const [draggedItem, setDraggedItem] = useState<ResultItem | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  
  // Highlighting state
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(null);
  const highlightedItemRef = useRef<HTMLDivElement>(null);
  
  // Handle highlighting from prop
  useEffect(() => {
    if (highlight) {
      // Find the result item that matches the workflow name
      const matchingItem = results.find(item => 
        item.name === highlight || 
        item.workflowId === highlight
      );
      
      if (matchingItem) {
        setHighlightedItemId(matchingItem.id);
        
        // Scroll to the highlighted item after a short delay
        setTimeout(() => {
          if (highlightedItemRef.current) {
            highlightedItemRef.current.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'center' 
            });
          }
        }, 100);
        
        // Clear highlighting after 3 seconds
        setTimeout(() => {
          setHighlightedItemId(null);
        }, 3000);
      }
    }
  }, [highlight, results]);

  const columns = [
    { id: 'to-review', title: 'To Review', status: 'to-review' as const },
    { id: 'reviewing', title: 'Reviewing', status: 'reviewing' as const },
    { id: 'approving', title: 'Ready for approval', status: 'approving' as const },
    { id: 'done', title: 'Approved', status: 'done' as const }
  ];

  // Get unique filter options
  const locations = [...new Set(results.map(r => r.location))];
  const workflowIds = [...new Set(results.map(r => r.workflowId))];
  const workflowRunIds = [...new Set(results.map(r => r.workflowRunId))];
  const outputTypes = [...new Set(results.map(r => r.outputType))];

  // Filter results based on search and filters
  const filteredResults = results.filter(item => {
    const matchesSearch = searchTerm === '' || 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLocation = selectedLocation === '' || item.location === selectedLocation;
    const matchesWorkflowId = selectedWorkflowId === '' || item.workflowId === selectedWorkflowId;
    const matchesWorkflowRunId = selectedWorkflowRunId === '' || item.workflowRunId === selectedWorkflowRunId;
    const matchesOutputType = selectedOutputType === '' || item.outputType === selectedOutputType;

    return matchesSearch && matchesLocation && matchesWorkflowId && matchesWorkflowRunId && matchesOutputType;
  });

  const getItemsByStatus = (status: string) => {
    return filteredResults.filter(item => item.status === status);
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, item: ResultItem) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', item.id);
    
    // Add a slight delay to prevent immediate drag end
    setTimeout(() => {
      if (e.target instanceof HTMLElement) {
        e.target.style.opacity = '0.5';
      }
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    if (e.target instanceof HTMLElement) {
      e.target.style.opacity = '1';
    }
    setDraggedItem(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e: React.DragEvent, columnStatus: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(columnStatus);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only clear drag over if we're leaving the column area completely
    if (e.currentTarget === e.target) {
      setDragOverColumn(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    
    if (!draggedItem) return;

    // Update the item's status
    setResults(prev => prev.map(item => 
      item.id === draggedItem.id 
        ? { ...item, status: targetStatus as ResultItem['status'] }
        : item
    ));

    setDraggedItem(null);
    setDragOverColumn(null);
  };

  const handleItemClick = (item: ResultItem) => {
    // Navigate to detailed results view
    navigate(`/review-approvals/${item.id}`);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Entity Matching': return 'bg-blue-100 text-blue-800';
      case 'Diagram Parsing': return 'bg-green-100 text-green-800';
      case '3D CAD Parsing': return 'bg-purple-100 text-purple-800';
      case 'Data Quality': return 'bg-yellow-100 text-yellow-800';
      case 'Data Migration': return 'bg-orange-100 text-orange-800';
      case 'Process Optimization': return 'bg-indigo-100 text-indigo-800';
      case 'Data Classification': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex-1 flex min-h-0 flex-col overflow-hidden bg-white">
        {/* Header */}
        <div className="h-16 bg-white border-b border-cognite-gray-border flex items-center px-6">
          <span className="text-sm text-cognite-text-strong">Review & approvals</span>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full p-6">
            <div className="h-full">
              {/* Page Header */}
              <div className="mb-6">
                <h1 className="text-2xl font-semibold text-cognite-text-strong mb-2">
                  Review & approvals
                </h1>
                <p className="text-cognite-text-subtle">
                  Review and manage workflow execution results across all projects
                </p>
                
                {/* Highlight notification */}
                {highlightedItemId && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                      <span className="text-sm text-blue-800 font-medium">
                        Showing results for your completed workflow
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Search and Filters */}
              <div className="mb-6 space-y-4">
                {/* Search Bar */}
                <div className="relative w-full max-w-md">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search workflows, types, or descriptions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Filter Row */}
                <div className="flex items-center gap-4 flex-wrap">
                  {/* Location Filter */}
                  <div className="relative">
                    <select
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none pr-8 bg-white"
                    >
                      <option value="">All Locations</option>
                      {locations.map(location => (
                        <option key={location} value={location}>{location}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>

                  {/* Workflow ID Filter */}
                  <div className="relative">
                    <select
                      value={selectedWorkflowId}
                      onChange={(e) => setSelectedWorkflowId(e.target.value)}
                      className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none pr-8 bg-white"
                    >
                      <option value="">All Workflows</option>
                      {workflowIds.map(workflowId => (
                        <option key={workflowId} value={workflowId}>{workflowId}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>

                  {/* Workflow Run ID Filter */}
                  <div className="relative">
                    <select
                      value={selectedWorkflowRunId}
                      onChange={(e) => setSelectedWorkflowRunId(e.target.value)}
                      className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none pr-8 bg-white"
                    >
                      <option value="">All Run IDs</option>
                      {workflowRunIds.map(runId => (
                        <option key={runId} value={runId}>{runId}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>

                  {/* Output Type Filter */}
                  <div className="relative">
                    <select
                      value={selectedOutputType}
                      onChange={(e) => setSelectedOutputType(e.target.value)}
                      className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none pr-8 bg-white"
                    >
                      <option value="">All Output Types</option>
                      {outputTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>

                  {/* Filter indicator */}
                  {(searchTerm || selectedLocation || selectedWorkflowId || selectedWorkflowRunId || selectedOutputType) && (
                    <div className="text-sm text-cognite-text-subtle">
                      Showing {filteredResults.length} of {results.length} results
                    </div>
                  )}
                </div>
              </div>

              {/* Kanban Board */}
              <div className="grid grid-cols-4 gap-4 h-[calc(100%-200px)]">
                {columns.map(column => (
                  <div key={column.id} className="flex flex-col">
                    {/* Column Header */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-lg font-medium text-cognite-text-strong">
                          {column.title}
                        </h2>
                        <span className="bg-cognite-gray-light text-cognite-text-subtle text-sm px-2 py-1 rounded">
                          {getItemsByStatus(column.status).length}
                        </span>
                      </div>
                    </div>

                    {/* Column Content */}
                    <div 
                      className={`flex-1 rounded-lg p-4 overflow-y-auto transition-colors ${
                        dragOverColumn === column.status 
                          ? 'bg-blue-100 border-2 border-blue-300 border-dashed' 
                          : 'bg-gray-100'
                      }`}
                      onDragOver={(e) => handleDragOver(e, column.status)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, column.status)}
                    >
                      <div className="space-y-2">
                        {getItemsByStatus(column.status).map(item => (
                          <div
                            key={item.id}
                            ref={highlightedItemId === item.id ? highlightedItemRef : null}
                            className={`bg-white rounded-lg p-3 shadow-sm border cursor-pointer hover:shadow-md transition-all ${
                              draggedItem?.id === item.id ? 'opacity-50 transform rotate-2' : ''
                            } ${
                              highlightedItemId === item.id 
                                ? 'border-blue-500 bg-blue-50 shadow-lg ring-2 ring-blue-200 ring-opacity-50' 
                                : 'border-cognite-gray-border'
                            }`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, item)}
                            onDragEnd={handleDragEnd}
                            onClick={(e) => {
                              // Prevent click when dragging
                              if (!draggedItem) {
                                handleItemClick(item);
                              }
                            }}
                          >
                            {/* Card Header */}
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-medium text-cognite-text-strong text-sm">
                                    {item.name}
                                  </h3>
                                  {highlightedItemId === item.id && (
                                    <span className="px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full font-medium">
                                      New
                                    </span>
                                  )}
                                </div>
                                <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getTypeColor(item.type)}`}>
                                  {item.type}
                                </span>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleItemClick(item);
                                }}
                                className="p-1 rounded hover:bg-gray-100 transition-colors"
                              >
                                <ChevronRight className="w-4 h-4 text-cognite-text-subtle" />
                              </button>
                            </div>

                            {/* Card Footer */}
                            <div className="space-y-1">
                              <div className="text-sm font-medium text-cognite-text-strong">
                                {item.resultCount}
                              </div>
                              <div className="text-xs text-cognite-text-subtle">
                                {item.location} • {item.outputType}
                              </div>
                              <div className="text-xs text-cognite-text-subtle">
                                {item.workflowRunId}
                              </div>
                              <div className="text-xs text-cognite-text-subtle">
                                Completed {item.completedAt}
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Empty state */}
                        {getItemsByStatus(column.status).length === 0 && (
                          <div className="text-center py-8 text-cognite-text-subtle">
                            <div className="text-sm">No items</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
