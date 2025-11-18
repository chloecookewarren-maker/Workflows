import React, { useState } from 'react';
import { Search, Filter, Calendar, ChevronDown, EllipsisVertical, Plus } from 'lucide-react';

// Chart data interface (created charts)
interface Chart {
  id: string;
  name: string;
  style: 'Function' | 'Timeseries' | 'Stacked';
  description: string;
  tag: string;
  lastEdited: string;
  owner: string;
  visibility: 'All' | 'Private' | 'Public';
  created: string;
}

// Sample chart data
const chartData: Chart[] = [
  {
    id: '1',
    name: 'Thermal resistance trend',
    style: 'Function',
    description: 'PH 1stStgDiscCool Gas In',
    tag: '23-HA-9115',
    lastEdited: 'Dec 15, 2023',
    owner: 'GR',
    visibility: 'Private',
    created: 'Aug 29, 2018'
  },
  {
    id: '2',
    name: 'RCA analytic - 21PT1017',
    style: 'Timeseries',
    description: 'Thermal resistance prediction of 23-HA-9115',
    tag: '45-FAH-92606',
    lastEdited: 'Dec 15, 2023',
    owner: 'GR',
    visibility: 'Public',
    created: 'Jan 10, 2025'
  },
  {
    id: '3',
    name: 'KristohCar cabin temp',
    style: 'Stacked',
    description: 'PH 1stStgDiscCool Gas In',
    tag: '23-IHT-00345_1_ONS',
    lastEdited: 'Dec 11, 2023',
    owner: 'GR',
    visibility: 'Private',
    created: 'Dec 01, 2023'
  }
];

interface ChartsListProps {
  onSelectChart: (chartId: string) => void;
}

export default function ChartsList({ onSelectChart }: ChartsListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Private' | 'Public'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(100);

  const filtered = chartData.filter((c) =>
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
                  <path d="M4.6384 2.14179C5.47763 1.64349 6.52204 1.64349 7.36127 2.14179L10.0279 3.72512C10.8371 4.20558 11.3332 5.07698 11.3332 6.01807V9.31547C11.3332 10.2566 10.8371 11.128 10.0279 11.6084L7.36127 13.1917C6.52204 13.69 5.47763 13.69 4.6384 13.1917L1.97173 11.6084C1.16254 11.128 0.666504 10.2566 0.666504 9.31547V6.01807C0.666504 5.07698 1.16254 4.20558 1.97173 3.72512L4.6384 2.14179Z" fill="#007D7C"/>
                  <path opacity="0.8" d="M8.36581 2.06025C9.17422 1.6085 10.1591 1.6085 10.9675 2.06025L13.9675 3.73672C14.8108 4.20799 15.3333 5.09851 15.3333 6.06457V9.2687C15.3333 10.2348 14.8108 11.1253 13.9675 11.5966L10.9675 13.273C10.1591 13.7248 9.17422 13.7248 8.36581 13.273L5.36581 11.5965C4.52249 11.1253 4 10.2348 4 9.2687V6.06457C4 5.09851 4.52249 4.20799 5.36581 3.73672L8.36581 2.06025Z" fill="#6AD7D6"/>
                </svg>
              </div>
              <div className="flex flex-col gap-1 max-w-[700px] flex-1">
                <h1 className="text-lg font-semibold text-cognite-text-strong leading-6 tracking-[-0.26px]">
                  Charts
                </h1>
                <p className="text-sm text-cognite-text-medium leading-5 tracking-[-0.084px]">
                  Created charts
                </p>
              </div>
            </div>
            
            {/* Right side - Create button */}
            <div className="flex items-start gap-2">
              <button className="flex items-center gap-1 h-9 px-3 bg-[#18191F] text-white text-sm font-medium rounded-md hover:bg-[#24252D] transition-colors">
                <Plus className="w-4 h-4" />
                Create chart
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-[2000px] min-w-[1025px] mx-auto px-16 py-6">
          <div className="flex flex-col gap-6">
            
            {/* Page Toolbar (match DataWorkflows) */}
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
                      placeholder="Search charts"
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

            {/* Table (reduced columns) */}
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
              {filtered.map((chart) => (
                <div
                  key={chart.id}
                  className="flex items-center min-h-14 border-b border-cognite-gray-border bg-white hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => onSelectChart(chart.id)}
                >
                  {/* Name */}
                  <div className="flex-[1_1_0%] min-w-0 px-2 py-2">
                    <span className="block text-sm text-cognite-text-strong truncate">{chart.name}</span>
                  </div>

                  {/* Description */}
                  <div className="flex-[2_1_0%] min-w-0 px-2">
                    <span className="block text-sm text-cognite-text-strong truncate">{chart.description}</span>
                  </div>

                  {/* Last edited */}
                  <div className="w-32 px-2">
                    <span className="text-sm text-cognite-text-strong whitespace-nowrap">{chart.lastEdited}</span>
                  </div>

                  {/* Owner */}
                  <div className="w-20 px-2">
                    <div className="w-7 h-7 bg-[#CEE1FE] rounded text-xs font-medium text-[#031C6A] flex items-center justify-center">
                      {chart.owner}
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
