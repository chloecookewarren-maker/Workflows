import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';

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
}

// Sample result data
const initialResultData: ResultItem[] = [
  {
    id: 'result-1',
    name: 'Petrobras EM process Plant1',
    type: 'Entity Matching',
    description: 'Asset entity matching completed',
    status: 'to-review',
    completedAt: 'Jan 10, 2025',
    resultCount: '1,247 matches found',
    workflowId: '3'
  },
  {
    id: 'result-2',
    name: 'Diagram parsing - Refinery A',
    type: 'Diagram Parsing',
    description: 'P&ID diagram analysis completed',
    status: 'to-review',
    completedAt: 'Jan 9, 2025',
    resultCount: '912 files parsed',
    workflowId: '1'
  },
  {
    id: 'result-3',
    name: 'Equipment 3D CAD analysis',
    type: '3D CAD Parsing',
    description: 'Asset link extraction from CAD models',
    status: 'reviewing',
    completedAt: 'Jan 8, 2025',
    resultCount: '92,318 asset links found',
    workflowId: '2'
  },
  {
    id: 'result-4',
    name: 'Pipeline integrity assessment',
    type: 'Data Quality',
    description: 'Sensor data validation and cleansing',
    status: 'approving',
    completedAt: 'Jan 7, 2025',
    resultCount: '15,642 anomalies detected',
    workflowId: '4'
  },
  {
    id: 'result-5',
    name: 'Historical data migration',
    type: 'Data Migration',
    description: 'Legacy system data integration',
    status: 'done',
    completedAt: 'Jan 5, 2025',
    resultCount: '2.4M records processed',
    workflowId: '5'
  },
  {
    id: 'result-6',
    name: 'Maintenance schedule optimization',
    type: 'Process Optimization',
    description: 'Equipment maintenance planning',
    status: 'done',
    completedAt: 'Jan 3, 2025',
    resultCount: '1,856 schedules optimized',
    workflowId: '6'
  },
  {
    id: 'result-7',
    name: 'Asset classification update',
    type: 'Data Classification',
    description: 'Equipment categorization and tagging',
    status: 'approving',
    completedAt: 'Jan 6, 2025',
    resultCount: '8,439 assets classified',
    workflowId: '7'
  }
];

export default function WorkflowResults() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [results, setResults] = useState<ResultItem[]>(initialResultData);
  // Get workflow name for the specific workflow
  const currentWorkflow = results.find(r => r.workflowId === id);
  const workflowName = currentWorkflow?.name || 'Workflow Results';

  const columns = [
    { id: 'to-review', title: 'To Review', status: 'to-review' as const },
    { id: 'reviewing', title: 'Reviewing', status: 'reviewing' as const },
    { id: 'approving', title: 'Ready for approval', status: 'approving' as const },
    { id: 'done', title: 'Approved', status: 'done' as const }
  ];

  const getItemsByStatus = (status: string) => {
    return results.filter(item => item.status === status);
  };

  const handleItemClick = (item: ResultItem) => {
    // Navigate to detailed results view
    navigate(`/data-workflows/${item.workflowId}/results/${item.id}`);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Entity Matching': return 'bg-blue-100 text-blue-800';
      case 'Diagram Parsing': return 'bg-green-100 text-green-800';
      case '3D CAD Parsing': return 'bg-purple-100 text-purple-800';
      case 'Data Quality': return 'bg-orange-100 text-orange-800';
      case 'Data Migration': return 'bg-indigo-100 text-indigo-800';
      case 'Process Optimization': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Sidebar />
      
      <div className="flex-1 flex min-h-0 flex-col overflow-hidden sidebar-content sidebar-transition">
        {/* Header */}
        <div className="h-16 bg-white border-b border-cognite-gray-border flex items-center px-6">
          <button
            onClick={() => navigate('/data-workflows')}
            className="flex items-center gap-2 text-cognite-text-subtle hover:text-cognite-text-strong transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Workflows</span>
          </button>
          <span className="text-cognite-text-subtle mx-2">/</span>
          <span className="text-sm text-cognite-text-strong">{workflowName} Results</span>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full p-6">
            <div className="h-full">
              {/* Page Header */}
              <div className="mb-6">
                <h1 className="text-2xl font-semibold text-cognite-text-strong mb-2">
                  Workflow Results
                </h1>
                <p className="text-cognite-text-subtle">
                  Review and manage workflow execution results
                </p>
              </div>

              {/* Kanban Board */}
              <div className="grid grid-cols-4 gap-4 h-[calc(100%-120px)]">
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
                      className="flex-1 bg-gray-100 rounded-lg p-4 overflow-y-auto"
                    >
                      <div className="space-y-2">
                        {getItemsByStatus(column.status).map(item => (
                          <div
                            key={item.id}
                            className="bg-white rounded-lg p-3 shadow-sm border border-cognite-gray-border cursor-pointer hover:shadow-md transition-shadow"
                            onClick={() => handleItemClick(item)}
                          >
                            {/* Card Header */}
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <h3 className="font-medium text-cognite-text-strong text-sm mb-1">
                                  {item.name}
                                </h3>
                                <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getTypeColor(item.type)}`}>
                                  {item.type}
                                </span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-cognite-text-subtle flex-shrink-0" />
                            </div>

                            {/* Card Footer */}
                            <div className="space-y-1">
                              <div className="text-sm font-medium text-cognite-text-strong">
                                {item.resultCount}
                              </div>
                              <div className="text-xs text-cognite-text-subtle">
                                Completed {item.completedAt}
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        {getItemsByStatus(column.status).length === 0 && (
                          <div className="text-center py-8 text-cognite-text-subtle">
                            <div className="text-sm">No items in {column.title.toLowerCase()}</div>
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
    </div>
  );
}
