import React from 'react';
import { Button } from '@/components/ui/button';
import { useWorkspace } from '@/context/WorkspaceContext';
import { MoreVertical, Download, RefreshCw } from 'lucide-react';

// Simple components for charts (simplified versions)
const SimpleBarChart = ({ data, height = 96 }: { data: number[]; height?: number }) => (
  <div className="flex items-end gap-1 h-full">
    {data.map((value, index) => (
      <div
        key={index}
        className="bg-blue-400 flex-1 rounded-t-sm"
        style={{ height: `${(value / Math.max(...data)) * height}px` }}
      />
    ))}
  </div>
);

const ProgressRing = ({ percentage, size = 66 }: { percentage: number; size?: number }) => {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;

  return (
    <div className="relative">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e5e7eb"
          strokeWidth="4"
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#3b82f6"
          strokeWidth="4"
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-semibold text-gray-900">{percentage}%</span>
      </div>
    </div>
  );
};

const LineChart = ({ data, width, height }: { data: { active: number[]; maintenance: number[] }; width: number; height: number }) => {
  const max = Math.max(...data.active, ...data.maintenance);
  const points1 = data.active.map((value, index) => 
    `${(index / (data.active.length - 1)) * width},${height - (value / max) * height}`
  ).join(' ');
  const points2 = data.maintenance.map((value, index) => 
    `${(index / (data.maintenance.length - 1)) * width},${height - (value / max) * height}`
  ).join(' ');

  return (
    <svg width={width} height={height} className="absolute inset-0">
      <polyline
        points={points1}
        fill="none"
        stroke="#3b82f6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points={points2}
        fill="none"
        stroke="#fbbf24"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default function GeneratedDashboard() {

  // Mock data
  const equipmentPerformanceData = [86, 76, 82, 67, 75, 83, 91, 89, 77, 83, 90, 86, 70, 76, 81, 85, 77, 80, 86, 86, 86, 74, 84, 84, 84];
  const alertData = [
    { name: "HeaterPUMP-001", type: "High Temperature", severity: "critical", time: "2 min ago" },
    { name: "AirConMOTOR-045", type: "Vibration Alert", severity: "warning", time: "15 min ago" },
    { name: "Windscreen-123", type: "Pressure Drop", severity: "critical", time: "32 min ago" },
    { name: "SENSOR-078", type: "Connection Lost", severity: "warning", time: "1 hour ago" }
  ];
  
  const workOrderData = [
    { id: "WifeOrder1", equipment: "Fix Heater prettyplease", priority: "High", status: "In Progress" },
    { id: "WO-2024-002", equipment: "Motor Drive B3", priority: "Medium", status: "Scheduled" },
    { id: "WO-2024-003", equipment: "Cooling Tower C2", priority: "Low", status: "Completed" },
    { id: "WO-2024-004", equipment: "Compressor Unit D5", priority: "High", status: "Pending" }
  ];

  return (
    <div className="min-h-screen bg-white flex sidebar-content sidebar-transition">
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-gradient-to-b from-gray-900 to-slate-800 border-b border-gray-700/20">
          <div className="max-w-[2000px] min-w-[1025px] mx-auto px-16 pt-6 pb-8">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <h1 className="text-2xl font-bold text-white/95">KristohBil cabintemp</h1>
                <p className="text-sm text-white/80">Dashboard</p>
              </div>
              
              <div className="flex items-center gap-2">
                <Button variant="secondary" className="bg-white/6 text-white/95 border-0 hover:bg-white/10">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button variant="secondary" className="bg-white/6 text-white/95 border-0 hover:bg-white/10">
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="flex gap-6 px-16 pt-6 pb-16">
          {/* Left Column */}
          <div className="flex-1 space-y-6">
            {/* Equipment Performance Card */}
            <div className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">Related data</h2>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" className="bg-gray-50">View all</Button>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-4">
                {/* Performance Chart */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-4 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-900">Cabin temperature</h3>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="w-4/5 h-full bg-blue-400 rounded-full"></div>
                    </div>
                    <span className="text-xs text-gray-500">21degC average temperature</span>
                  </div>

                  <div className="h-32 relative">
                    <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-400 w-8">
                      <span>100%</span>
                      <span>0%</span>
                    </div>
                    <div className="ml-10 h-full relative">
                      <div className="absolute inset-0 flex flex-col justify-between">
                        <div className="border-t border-dashed border-gray-300"></div>
                        <div className="border-t border-dashed border-gray-300"></div>
                        <div className="border-t border-gray-300"></div>
                      </div>
                      <SimpleBarChart data={equipmentPerformanceData} height={96} />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-1.5 bg-blue-200 rounded-full"></div>
                    <span className="text-xs font-medium text-gray-900"> Related timeseries</span>
                  </div>
                </div>

                <div className="flex flex-col gap-4 flex-1">
                  {/* Completed Work Orders */}
                  <div className="bg-gray-50 rounded-lg p-4 relative">
                    <Button variant="ghost" size="sm" className="absolute top-4 right-4">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                    <div className="flex flex-col items-center justify-center h-28 space-y-2">
                      <ProgressRing percentage={94} size={66} />
                      <p className="text-sm font-medium text-gray-900 text-center">Completed work orders</p>
                    </div>
                  </div>

                  {/* Upstream and Downstream Trends */}
                  <div className="bg-gray-50 rounded-lg p-4 relative">
                    <Button variant="ghost" size="sm" className="absolute top-4 right-4">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                    <div className="h-28">
                      <h3 className="text-sm font-medium text-gray-900 mb-3">Related data</h3>
                      <div className="h-16 relative">
                        <LineChart
                          data={{
                            active: [82, 85, 83, 87, 40, 20, 10, 20],
                            maintenance: [78, 76, 80, 82, 79, 81, 84, 83]
                          }}
                          width={200}
                          height={60}
                        />
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                          <span className="text-xs text-gray-600">AirCon.power</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                          <span className="text-xs text-gray-600">AirCon.fan</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Equipment Status */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-gray-900"> Window positions</h2>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>

              <div className="h-32 relative">
                <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-400 w-8">
                  <span>100</span>
                  <span>0</span>
                </div>

                <div className="ml-10 h-full relative">
                  <LineChart
                    data={{
                      active: [85, 88, 92, 89, 91, 87, 90, 93, 88, 86, 89, 92, 90, 87, 89],
                      maintenance: [10, 13, 16, 19, 2, 10, 17, 9, 15, 18, 12, 19, 11, 17],
                    }}
                    width={580}
                    height={96}
                  />
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-1.5 bg-blue-200 rounded-full"></div>
                  <span className="text-xs font-medium text-gray-900">Window front left</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-1.5 bg-yellow-300 rounded-full"></div>
                  <span className="text-xs font-medium text-gray-900">Window back left</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-1.5 bg-yellow-300 rounded-full"></div>
                  <span className="text-xs font-medium text-gray-900">Window front right</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-1.5 bg-yellow-300 rounded-full"></div>
                  <span className="text-xs font-medium text-gray-900">Window back right</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="w-80 space-y-6">
            {/* Active Alerts */}
            <div className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">Active Alerts</h2>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-3">
                {alertData.map((alert, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      alert.severity === 'critical' ? 'bg-red-500' : 'bg-yellow-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{alert.name}</div>
                      <div className="text-xs text-gray-600">{alert.type}</div>
                      <div className="text-xs text-gray-500">{alert.time}</div>
                    </div>
                  </div>
                ))}
              </div>

              <Button variant="ghost" size="sm" className="w-full">
                View all alerts
              </Button>
            </div>

            {/* Recent Work Orders */}
            <div className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">Recent Work Orders</h2>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-3">
                {workOrderData.map((order, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-900">{order.id}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        order.priority === 'High' ? 'bg-red-100 text-red-800' :
                        order.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {order.priority}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 mb-1">{order.equipment}</div>
                    <div className="text-xs text-gray-500">Status: {order.status}</div>
                  </div>
                ))}
              </div>

              <Button variant="ghost" size="sm" className="w-full">
                View all work orders
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
