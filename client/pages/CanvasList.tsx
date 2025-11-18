import React, { useState } from 'react';
import { Search, Filter, Calendar, ChevronDown, EllipsisVertical, Plus } from 'lucide-react';

// Canvas data interface (created canvases)
interface Canvas {
  id: string;
  name: string;
  description: string;
  lastEdited: string;
  owner: string;
  visibility: 'All' | 'Private' | 'Public';
  created: string;
}

// Sample canvas data
const canvasData: Canvas[] = [
  {
    id: '1',
    name: '21PT1019 - Case 24Apr',
    description: 'RCA investigation canvas with diagrams and notes',
    lastEdited: 'Dec 15, 2023',
    owner: 'GR',
    visibility: 'Private',
    created: 'Dec 10, 2023'
  },
  {
    id: '2',
    name: 'Process Flow Analysis',
    description: 'Visual analysis of industrial process flows',
    lastEdited: 'Dec 14, 2023',
    owner: 'SS',
    visibility: 'Public',
    created: 'Dec 01, 2023'
  },
  {
    id: '3',
    name: 'KristohCar cabin temp',
    description: 'Planning canvas for equipment placement and layout',
    lastEdited: 'Dec 12, 2023',
    owner: 'KH',
    visibility: 'Private',
    created: 'Nov 28, 2023'
  }
];

interface CanvasListProps {
  onSelectCanvas: (canvasId: string) => void;
}

export default function CanvasList({ onSelectCanvas }: CanvasListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Private' | 'Public'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(100);

  const filtered = canvasData.filter((c) =>
    (activeFilter === 'All' || c.visibility === activeFilter) &&
    (c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="flex-1 flex min-h-0 flex-col overflow-hidden bg-white sidebar-content sidebar-transition">
      {/* Page Header (match DataWorkflows) */}
      <div className="bg-[#18191F] border-b border-[#E3E4EB]">
        <div className="max-w-[2000px] min-w-[1025px] mx-auto px-16 py-6">
          <div className="flex items-start justify-between gap-6">
            {/* Left side - Icon + Title + Description */}
            <div className="flex items-start gap-2 min-w-[300px] pr-6 flex-1">
              <div className="w-6 h-6 rounded-full bg-[#F3F3F3] flex items-center justify-center p-1">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10.4737 15.1165C9.99364 15.4015 9.3972 15.405 8.91377 15.1259L2.45454 11.3967C1.97112 11.1176 1.67601 10.5993 1.68273 10.0411L1.72298 6.69935C1.73719 5.51923 3.01655 4.79082 4.03864 5.38093L13.3315 10.7462C14.3536 11.3363 14.3625 12.8085 13.3476 13.4108L10.4737 15.1165Z" fill="#3C5FFB"/>
                  <path opacity="0.8" d="M1.68273 5.9577C1.67601 5.39952 1.97112 4.8812 2.45454 4.60209L8.91377 0.872853C9.3972 0.593746 9.99364 0.597338 10.4737 0.882246L13.3476 2.58797C14.3625 3.19034 14.3536 4.6625 13.3315 5.25261L4.03864 10.6179C3.01655 11.208 1.73719 10.4796 1.72297 9.29944L1.68273 5.9577Z" fill="#A5C8FF"/>
                </svg>
              </div>
              <div className="flex flex-col gap-1 max-w-[700px] flex-1">
                <h1 className="text-lg font-semibold text-cognite-text-strong leading-6 tracking-[-0.26px]">
                  Canvas
                </h1>
                <p className="text-sm text-cognite-text-medium leading-5 tracking-[-0.084px]">
                  Created canvases
                </p>
              </div>
            </div>
            
            {/* Right side - Create button */}
            <div className="flex items-start gap-2">
              <button className="flex items-center gap-1 h-9 px-3 bg-[#18191F] text-white text-sm font-medium rounded-md hover:bg-[#24252D] transition-colors">
                <Plus className="w-4 h-4" />
                Create canvas
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-[2000px] min-w-[1025px] mx-auto px-16 py-6">
          <div className="flex flex-col gap-6">
            
            {/* Page Toolbar */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                {/* Left controls */}
                <div className="flex items-center gap-1">
                  {/* Search */}
                  <div className="relative w-80 min-w-[220px] max-w-80">
                    <div className="absolute left-2 top-1/2 -translate-y-1/2">
                      <Search className="w-4 h-4 text-cognite-text-medium" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search canvases"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full h-7 pl-8 pr-3 bg-white border border-cognite-gray-border rounded-md text-sm text-cognite-text-muted placeholder:text-cognite-text-muted focus:outline-none focus:ring-2 focus:ring-cognite-teal-300 focus:border-transparent"
                    />
                  </div>
                  
                  {/* Filter buttons */}
                  <button className="flex items-center gap-1.5 h-7 px-2 text-sm text-cognite-text-medium hover:bg-gray-50 rounded transition-colors">
                    <Filter className="w-4 h-4" />
                    Filter
                  </button>
                  <button className="flex items-center gap-1.5 h-7 px-2 text-sm text-cognite-text-medium hover:bg-gray-50 rounded transition-colors">
                    <div className="w-4 h-4 rounded-full border-2 border-cognite-text-medium"></div>
                    Status
                  </button>
                  <button className="flex items-center gap-1.5 h-7 px-2 text-sm text-cognite-text-medium hover:bg-gray-50 rounded transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 16 16">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8.94141 3.9999L14.3331 3.9999M8.94141 7.9999L14.3331 7.9999M8.94141 11.9999L14.3364 11.9999M1.15717 9.48741L2.94124 10.2462L2.94124 4.00007M4.39124 4.00007L4.39124 10.2533M6.18248 9.48741L4.18248 12.5127"/>
                    </svg>
                    Sort
                  </button>
                  <button className="flex items-center gap-1.5 h-7 px-2 text-sm text-cognite-text-medium hover:bg-gray-50 rounded transition-colors">
                    <Calendar className="w-4 h-4" />
                    Date range
                  </button>
                </div>
                
                <div className="flex items-center gap-1">
                  {/* Segmented Control */}
                  <div className="flex items-center gap-0.5 p-0.5 bg-cognite-surface-muted rounded-md">
                    {(['All','Private','Public'] as const).map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                          activeFilter === filter
                            ? 'bg-white text-cognite-text-strong shadow-sm'
                            : 'text-cognite-text-medium hover:text-cognite-text-strong'
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                  
                  {/* Overflow menu */}
                  <button className="w-7 h-7 flex items-center justify-center bg-cognite-surface-muted rounded hover:bg-gray-200 transition-colors">
                    <EllipsisVertical className="w-4 h-4 text-cognite-text-strong" />
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg border border-cognite-gray-border overflow-hidden">
              {/* Table Header */}
              <div className="flex items-center h-9 min-h-9 border-b border-cognite-gray-border bg-white">
                <div className="flex-[1_1_0%] min-w-0 px-2">
                  <span className="text-sm font-medium text-cognite-text-strong">Name</span>
                </div>
                <div className="flex-[2_1_0%] min-w-0 px-2">
                  <span className="text-sm font-medium text-cognite-text-strong">Description</span>
                </div>
                <div className="w-32 px-2">
                  <span className="text-sm font-medium text-cognite-text-strong">Last edited</span>
                </div>
                <div className="w-20 px-2">
                  <span className="text-sm font-medium text-cognite-text-strong">Owner</span>
                </div>
                <div className="w-11 px-2"></div>
              </div>

              {/* Table Rows */}
              {filtered.map((canvas) => (
                <div
                  key={canvas.id}
                  className="flex items-center min-h-14 border-b border-cognite-gray-border bg-white hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => onSelectCanvas(canvas.id)}
                >
                  {/* Name */}
                  <div className="flex-[1_1_0%] min-w-0 px-2 py-2">
                    <span className="block text-sm text-cognite-text-strong truncate">{canvas.name}</span>
                  </div>

                  {/* Description */}
                  <div className="flex-[2_1_0%] min-w-0 px-2">
                    <span className="block text-sm text-cognite-text-strong truncate">{canvas.description}</span>
                  </div>

                  {/* Last edited */}
                  <div className="w-32 px-2">
                    <span className="text-sm text-cognite-text-strong whitespace-nowrap">{canvas.lastEdited}</span>
                  </div>

                  {/* Owner */}
                  <div className="w-20 px-2">
                    <div className="w-7 h-7 bg-[#CEE1FE] rounded text-xs font-medium text-[#031C6A] flex items-center justify-center">
                      {canvas.owner}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="w-11 px-2">
                    <button
                      className="w-7 h-7 flex items-center justify-center hover:bg-white/10 rounded transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <EllipsisVertical className="w-4 h-4 text-cognite-text-medium" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex items-center gap-2">
              {/* Navigation buttons */}
              <button className="w-6 h-6 flex items-center justify-center bg-cognite-surface-muted rounded text-cognite-text-strong hover:bg-gray-200 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 16 16">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.5126 3.48725L5.48725 7.48725L10.5126 12.5126M1.9999 1.2749V13.9999"/>
                </svg>
              </button>
              <button className="w-6 h-6 flex items-center justify-center bg-cognite-surface-muted rounded text-cognite-text-strong hover:bg-gray-200 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 16 16">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.5659 3.43427L5.43451 7.43427L10.5659 12.5656"/>
                </svg>
              </button>

              {/* Page input */}
              <div className="flex items-center h-9 px-4 border border-[#E3E4EB] rounded bg-white">
                <span className="text-sm text-cognite-text-strong">{currentPage}</span>
                <span className="text-sm text-cognite-text-muted mx-1">/</span>
                <span className="text-sm text-cognite-text-muted">100</span>
              </div>

              <button className="w-6 h-6 flex items-center justify-center bg-cognite-surface-muted rounded text-cognite-text-strong hover:bg-gray-200 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 16 16">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6.43451 3.43427L11.5659 7.43427L6.43451 12.5656"/>
                </svg>
              </button>
              <button className="w-6 h-6 flex items-center justify-center bg-cognite-surface-muted rounded text-cognite-text-strong hover:bg-gray-200 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 16 16">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5.48725 3.48725L10.5126 7.48725L5.48725 12.5126M13.9999 1.2749V13.9999"/>
                </svg>
              </button>

              {/* Items per page */}
              <div className="relative">
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(Number(e.target.value))}
                  className="w-25 h-9 px-2 pr-8 border border-[#E3E4EB] rounded bg-white text-sm text-cognite-text-medium appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-cognite-teal-300"
                >
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={200}>200</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-cognite-text-medium pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
