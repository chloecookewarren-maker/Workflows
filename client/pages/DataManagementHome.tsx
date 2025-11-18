import { Search, ChevronDown, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SimpleBarChart, StackedBarChart, LineChart } from "@/components/BarChart";

// Progress Ring Component
const ProgressRing = ({ percentage, size = 48 }: { percentage: number; size?: number }) => {
  const radius = (size - 4) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
        style={{ width: size, height: size }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          className="text-gray-200"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="text-turquoise-500 transition-all duration-300 ease-in-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-semibold text-gray-900">{percentage}%</span>
      </div>
    </div>
  );
};

export default function DataManagementHome() {
  // Sample data for charts
  const contextBarData = [86, 76, 72, 67, 65, 63, 61, 59, 57, 53, 50, 46, 40, 36, 31, 25, 17, 10, 6, 6, 6, 4, 4, 4, 4];
  const completionRateData = [39, 30, 42, 50, 21, 15, 30, 42, 42, 50, 42, 36, 42, 46, 15, 42, 50, 36, 15, 30, 30];
  const errorRateData = [
    { warning: 15, error: 10, fatal: 18 },
    { warning: 12, error: 8, fatal: 18 },
    { warning: 20, error: 15, fatal: 28 },
    { warning: 10, error: 8, fatal: 6 },
    { warning: 18, error: 15, fatal: 4 },
    { warning: 15, error: 12, fatal: 14 },
    { warning: 12, error: 10, fatal: 0 },
    { warning: 8, error: 6, fatal: 5 },
    { warning: 12, error: 8, fatal: 6 },
    { warning: 15, error: 12, fatal: 14 },
    { warning: 12, error: 8, fatal: 6 },
    { warning: 15, error: 12, fatal: 0 },
    { warning: 8, error: 6, fatal: 0 }
  ];

  return (
    <div className="flex-1 flex min-h-0 flex-col overflow-hidden bg-white">
      {/* Header */}
      <div className="relative bg-gradient-to-b from-turquoise-700 to-turquoise-500 px-16 pt-14 pb-8">
        {/* Background Blur */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 left-5 w-[1132px] h-[265px] bg-turquoise-700 rounded-full blur-[188px] opacity-80"></div>
        </div>
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-white/95">Good morning, Bob</h1>
              <p className="text-sm text-white/80">Page description</p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="secondary" className="bg-white/6 text-white/95 border-0 hover:bg-white/10">
                Guide
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
              
              <div className="relative w-84">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/70" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/30"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <select className="appearance-none bg-white/10 border border-white/20 rounded-lg px-4 py-2 pr-8 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/30">
                <option value="ivar-aasen" className="bg-gray-800 text-white">Ivar Aasen</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/70 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="flex gap-6 px-16 pt-6 pb-16">
        {/* Left Column */}
        <div className="flex-1 space-y-6">
          {/* Contextualisation Card */}
          <div className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Contextualisation</h2>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" className="bg-gray-50">View all</Button>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex gap-4">
              {/* Contextualised Assets */}
              <div className="bg-surface-muted rounded-lg p-4 space-y-4 flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-gray-900">Contextualised assets</h3>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="w-3/4 h-full bg-turquoise-400 rounded-full"></div>
                  </div>
                  <span className="text-xs text-gray-500">78% have parents</span>
                </div>

                <div className="h-32 relative">
                  <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-400 w-8">
                    <span>74k</span>
                    <span>0</span>
                  </div>
                  <div className="ml-10 h-full relative">
                    <div className="absolute inset-0 flex flex-col justify-between">
                      <div className="border-t border-dashed border-gray-300"></div>
                      <div className="border-t border-dashed border-gray-300"></div>
                      <div className="border-t border-gray-300"></div>
                    </div>
                    <SimpleBarChart data={contextBarData} height={96} />
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-1.5 bg-turquoise-200 rounded-full"></div>
                  <span className="text-xs font-medium text-gray-900">Count per asset type</span>
                </div>
              </div>

              <div className="flex flex-col gap-4 flex-1">
                {/* Files mapped to assets */}
                <div className="bg-surface-muted rounded-lg p-4 relative">
                  <Button variant="ghost" size="sm" className="absolute top-4 right-4">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                  <div className="flex flex-col items-center justify-center h-28 space-y-2">
                    <ProgressRing percentage={56} size={66} />
                    <p className="text-sm font-medium text-gray-900 text-center">Files mapped to assets</p>
                  </div>
                </div>

                {/* Time series mapped to assets */}
                <div className="bg-surface-muted rounded-lg p-4 relative">
                  <Button variant="ghost" size="sm" className="absolute top-4 right-4">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                  <div className="flex flex-col items-center justify-center h-28 space-y-2">
                    <ProgressRing percentage={98} size={66} />
                    <p className="text-sm font-medium text-gray-900 text-center">Time series mapped to assets</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Engineering Diagrams */}
          <div className="bg-surface-muted rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-gray-900">Engineering diagrams</h2>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </div>

            <div className="h-32 relative">
              {/* Y-axis labels */}
              <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-400 w-8">
                <span>800</span>
                <span>0</span>
              </div>

              {/* Chart area */}
              <div className="ml-10 h-full relative">
                <LineChart
                  data={{
                    parsed: [100, 105, 115, 130, 100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50],
                    unparsed: [60, 55, 70, 45, 50, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]
                  }}
                  width={580}
                  height={96}
                />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-1.5 bg-turquoise-200 rounded-full"></div>
                <span className="text-xs font-medium text-gray-900">Parsed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-1.5 bg-canary-300 rounded-full"></div>
                <span className="text-xs font-medium text-gray-900">Unparsed</span>
              </div>
            </div>
          </div>

          {/* Recently Viewed */}
          <div className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Recently viewed</h2>
              <Button variant="secondary" size="sm" className="bg-gray-50">View all</Button>
            </div>

            <div className="space-y-1">
              {[
                { name: "SAP - WO extraction", type: "Data workflows", date: "24 June 2024" },
                { name: "SAP - asset extract & clean", type: "Data workflows", date: "24 June 2024" },
                { name: "IAA_space", type: "Data Catalog", date: "24 June 2024" },
                { name: "Ivar Aasen", type: "Locations", date: "24 June 2024" },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{item.name}</div>
                    <div className="text-xs text-gray-500">{item.type}</div>
                  </div>
                  <div className="text-sm text-gray-900">{item.date}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="w-80 space-y-6">
          {/* Data Workflows Card */}
          <div className="bg-white rounded-lg shadow-sm border p-4 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Data workflows</h2>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" className="bg-gray-50">View all</Button>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <ProgressRing percentage={100} />
              <div>
                <div className="text-lg font-semibold text-gray-900">4 of 4</div>
                <div className="text-xs text-gray-500">currently running</div>
              </div>
            </div>

            {/* Error Rate */}
            <div className="bg-surface-muted rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Error rate</h3>
                  <p className="text-xs text-gray-500">per day</p>
                </div>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-1.5 bg-canary-300 rounded-full"></div>
                    <span className="text-xs text-gray-900">Warning</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-1.5 bg-ruby-400 rounded-full"></div>
                    <span className="text-xs text-gray-900">Error</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-1.5 bg-ruby-600 rounded-full"></div>
                    <span className="text-xs text-gray-900">Fatal</span>
                  </div>
                </div>
                <div className="flex-1">
                  <StackedBarChart data={errorRateData} />
                </div>
              </div>
            </div>

            {/* Run Completion Rate */}
            <div className="bg-surface-muted rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Run completion rate</h3>
                  <p className="text-xs text-gray-500">per day</p>
                </div>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>

              <div className="h-12">
                <SimpleBarChart data={completionRateData} height={48} />
              </div>
            </div>
          </div>

          {/* Data Catalog Card */}
          <div className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Data Catalog</h2>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" className="bg-gray-50">View all</Button>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Number of Resources */}
            <div className="bg-surface-muted rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-900">Number of resources</h3>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-2">
                <div className="flex items-end gap-2 h-20">
                  <div className="text-xs text-gray-400 self-start">74k</div>
                  <div className="flex-1 border-t border-dashed border-gray-300"></div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-gray-500 w-4">-</span>
                  <span className="text-xs font-medium text-gray-900 flex-1 text-center">Assets</span>
                  <span className="text-xs font-medium text-gray-900 flex-1 text-center">Activities</span>
                  <span className="text-xs font-medium text-gray-900 flex-1 text-center">Timeseries</span>
                  <span className="text-xs font-medium text-gray-900 flex-1 text-center">Files</span>
                </div>
                <div className="flex justify-between items-end h-12">
                  <div className="w-4 h-6 bg-turquoise-200 rounded"></div>
                  <div className="w-4 h-9 bg-turquoise-200 rounded"></div>
                  <div className="w-4 h-8 bg-turquoise-200 rounded"></div>
                  <div className="w-4 h-12 bg-turquoise-200 rounded"></div>
                </div>
              </div>
            </div>

            {/* Data by Locations */}
            <div className="bg-surface-muted rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Data by locations</h3>
                  <p className="text-xs text-gray-500">By count of data instances</p>
                </div>
              </div>
              <div className="text-center py-3">
                <div className="text-lg font-semibold text-gray-900">1</div>
                <div className="text-xs text-gray-500">location</div>
              </div>
            </div>

            {/* Data Spaces Sets */}
            <div className="bg-surface-muted rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Data spaces sets</h3>
                  <p className="text-xs text-gray-500">4 data sets</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-turquoise-50 rounded"></div>
                <div className="w-5 h-5 bg-turquoise-700 rounded"></div>
                <div className="w-5 h-5 bg-turquoise-500 rounded"></div>
                <div className="w-5 h-5 bg-turquoise-200 rounded"></div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-gray-900">Less data</span>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-turquoise-50 rounded-sm"></div>
                  <div className="w-3 h-3 bg-turquoise-500 rounded-sm"></div>
                  <div className="w-3 h-3 bg-turquoise-200 rounded-sm"></div>
                  <div className="w-3 h-3 bg-turquoise-700 rounded-sm"></div>
                </div>
                <span className="font-medium text-gray-900">More data</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
