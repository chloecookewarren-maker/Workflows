import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Search, Filter, Check, CheckCheck, Eye, MoreVertical } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { Button } from '../components/ui/button';

// Interface for entity matching results
interface EntityMatch {
  id: string;
  timeSeriesName: string;
  assetName: string;
  confidence: number;
  pattern: string;
  approved: boolean;
}

// Interface for pattern groups
interface PatternGroup {
  pattern: string;
  description: string;
  matches: EntityMatch[];
  allApproved: boolean;
}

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
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E5E7EB"
          strokeWidth="4"
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#3B82F6"
          strokeWidth="4"
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      {/* Percentage text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-semibold text-gray-700">{percentage}%</span>
      </div>
    </div>
  );
};

// Donut Chart Component
const DonutChart = ({ 
  data, 
  size = 120, 
  selectedCategory, 
  onCategoryClick 
}: { 
  data: Array<{ label: string; count: number; color: string; percentage: number }>;
  size?: number;
  selectedCategory: string | null;
  onCategoryClick: (category: string | null) => void;
}) => {
  const radius = (size - 12) / 2;
  const centerX = size / 2;
  const centerY = size / 2;
  const strokeWidth = 12;

  let cumulativePercentage = 0;

  const createArcPath = (startPercentage: number, endPercentage: number) => {
    // Handle edge cases where percentage might be 0 or 100
    if (endPercentage <= startPercentage) {
      return '';
    }
    
    const startAngle = (startPercentage / 100) * 2 * Math.PI - Math.PI / 2;
    const endAngle = (endPercentage / 100) * 2 * Math.PI - Math.PI / 2;
    
    const x1 = centerX + radius * Math.cos(startAngle);
    const y1 = centerY + radius * Math.sin(startAngle);
    const x2 = centerX + radius * Math.cos(endAngle);
    const y2 = centerY + radius * Math.sin(endAngle);
    
    const largeArcFlag = endPercentage - startPercentage > 50 ? 1 : 0;
    
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`;
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {data.map((item, index) => {
          const startPercentage = cumulativePercentage;
          const endPercentage = cumulativePercentage + item.percentage;
          cumulativePercentage = endPercentage;
          
          const isSelected = selectedCategory === item.label;
          const opacity = selectedCategory === null || isSelected ? 1 : 0.3;
          
          return (
            <path
              key={item.label}
              d={createArcPath(startPercentage, endPercentage)}
              fill="none"
              stroke={item.color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              opacity={opacity}
              className="cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => onCategoryClick(isSelected ? null : item.label)}
            />
          );
        })}
      </svg>
      
      {/* Center text - fixed rotation */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-gray-900">
          {data.reduce((sum, item) => sum + item.count, 0)}
        </span>
        <span className="text-xs text-gray-500">Total</span>
      </div>
    </div>
  );
};

// Sample entity matching data grouped by patterns
const initialEntityMatches: EntityMatch[] = [
  // Pattern: NN-LL-NNNN.LL -> NNLLNNNN
  { id: '1', timeSeriesName: '21-PT-1019.PV', assetName: '21PT1019', confidence: 0.95, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: false },
  { id: '2', timeSeriesName: '21-TT-1021.PV', assetName: '21TT1021', confidence: 0.92, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: false },
  { id: '3', timeSeriesName: '21-FT-1023.PV', assetName: '21FT1023', confidence: 0.89, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: false },
  { id: '4', timeSeriesName: '21-LT-1025.PV', assetName: '21LT1025', confidence: 0.91, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: false },
  { id: '5', timeSeriesName: '21-ST-1027.PV', assetName: '21ST1027', confidence: 0.88, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: false },
  { id: '6', timeSeriesName: '22-PT-2015.PV', assetName: '22PT2015', confidence: 0.94, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: false },
  { id: '7', timeSeriesName: '22-TT-2017.PV', assetName: '22TT2017', confidence: 0.90, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: false },
  { id: '8', timeSeriesName: '22-FT-2019.PV', assetName: '22FT2019', confidence: 0.87, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: false },
  { id: '9', timeSeriesName: '23-PT-3011.PV', assetName: '23PT3011', confidence: 0.93, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: false },
  { id: '10', timeSeriesName: '23-TT-3013.PV', assetName: '23TT3013', confidence: 0.89, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: false },
  
  // Pattern: NNN-LL-NNNN -> NNNLLNNNN  
  { id: '11', timeSeriesName: '100-PT-1019', assetName: '100PT1019', confidence: 0.91, pattern: 'NNN-LL-NNNN -> NNNLLNNNN', approved: false },
  { id: '12', timeSeriesName: '101-TT-1021', assetName: '101TT1021', confidence: 0.88, pattern: 'NNN-LL-NNNN -> NNNLLNNNN', approved: false },
  { id: '13', timeSeriesName: '102-FT-1023', assetName: '102FT1023', confidence: 0.93, pattern: 'NNN-LL-NNNN -> NNNLLNNNN', approved: false },
  { id: '14', timeSeriesName: '103-LT-1025', assetName: '103LT1025', confidence: 0.86, pattern: 'NNN-LL-NNNN -> NNNLLNNNN', approved: false },
  { id: '15', timeSeriesName: '104-ST-1027', assetName: '104ST1027', confidence: 0.90, pattern: 'NNN-LL-NNNN -> NNNLLNNNN', approved: false },
  { id: '16', timeSeriesName: '105-PT-2015', assetName: '105PT2015', confidence: 0.92, pattern: 'NNN-LL-NNNN -> NNNLLNNNN', approved: false },
  { id: '17', timeSeriesName: '106-TT-2017', assetName: '106TT2017', confidence: 0.87, pattern: 'NNN-LL-NNNN -> NNNLLNNNN', approved: false },
  { id: '18', timeSeriesName: '107-FT-2019', assetName: '107FT2019', confidence: 0.89, pattern: 'NNN-LL-NNNN -> NNNLLNNNN', approved: false },
  
  // Pattern: LL-NNNN.LL -> LLNNNN
  { id: '19', timeSeriesName: 'PT-1019.SP', assetName: 'PT1019', confidence: 0.87, pattern: 'LL-NNNN.LL -> LLNNNN', approved: false },
  { id: '20', timeSeriesName: 'TT-1021.SP', assetName: 'TT1021', confidence: 0.85, pattern: 'LL-NNNN.LL -> LLNNNN', approved: false },
  { id: '21', timeSeriesName: 'FT-1023.SP', assetName: 'FT1023', confidence: 0.82, pattern: 'LL-NNNN.LL -> LLNNNN', approved: false },
  { id: '22', timeSeriesName: 'LT-1025.SP', assetName: 'LT1025', confidence: 0.84, pattern: 'LL-NNNN.LL -> LLNNNN', approved: false },
  { id: '23', timeSeriesName: 'ST-1027.SP', assetName: 'ST1027', confidence: 0.88, pattern: 'LL-NNNN.LL -> LLNNNN', approved: false },
  { id: '24', timeSeriesName: 'PT-2015.SP', assetName: 'PT2015', confidence: 0.86, pattern: 'LL-NNNN.LL -> LLNNNN', approved: false },
  { id: '25', timeSeriesName: 'TT-2017.SP', assetName: 'TT2017', confidence: 0.83, pattern: 'LL-NNNN.LL -> LLNNNN', approved: false },
  { id: '26', timeSeriesName: 'FT-2019.SP', assetName: 'FT2019', confidence: 0.81, pattern: 'LL-NNNN.LL -> LLNNNN', approved: false },
  
  // Pattern: NNNN-LL-NN -> NNNNLLNN
  { id: '27', timeSeriesName: '1019-PT-01', assetName: '1019PT01', confidence: 0.94, pattern: 'NNNN-LL-NN -> NNNNLLNN', approved: false },
  { id: '28', timeSeriesName: '1021-TT-02', assetName: '1021TT02', confidence: 0.91, pattern: 'NNNN-LL-NN -> NNNNLLNN', approved: false },
  { id: '29', timeSeriesName: '1023-FT-03', assetName: '1023FT03', confidence: 0.88, pattern: 'NNNN-LL-NN -> NNNNLLNN', approved: false },
  { id: '30', timeSeriesName: '1025-LT-04', assetName: '1025LT04', confidence: 0.90, pattern: 'NNNN-LL-NN -> NNNNLLNN', approved: false },
  { id: '31', timeSeriesName: '2015-PT-05', assetName: '2015PT05', confidence: 0.92, pattern: 'NNNN-LL-NN -> NNNNLLNN', approved: false },
  { id: '32', timeSeriesName: '2017-TT-06', assetName: '2017TT06', confidence: 0.89, pattern: 'NNNN-LL-NN -> NNNNLLNN', approved: false },
  
  // Pattern: LL-NNNN-NN -> LLNNNNNN
  { id: '33', timeSeriesName: 'PT-1019-01', assetName: 'PT101901', confidence: 0.86, pattern: 'LL-NNNN-NN -> LLNNNNNN', approved: false },
  { id: '34', timeSeriesName: 'TT-1021-02', assetName: 'TT102102', confidence: 0.84, pattern: 'LL-NNNN-NN -> LLNNNNNN', approved: false },
  { id: '35', timeSeriesName: 'FT-1023-03', assetName: 'FT102303', confidence: 0.87, pattern: 'LL-NNNN-NN -> LLNNNNNN', approved: false },
  { id: '36', timeSeriesName: 'LT-1025-04', assetName: 'LT102504', confidence: 0.85, pattern: 'LL-NNNN-NN -> LLNNNNNN', approved: false },
  { id: '37', timeSeriesName: 'ST-1027-05', assetName: 'ST102705', confidence: 0.88, pattern: 'LL-NNNN-NN -> LLNNNNNN', approved: false },
  
  // Pattern: NNNN.LL.NN -> NNNNLLNN
  { id: '38', timeSeriesName: '1019.PT.01', assetName: '1019PT01', confidence: 0.93, pattern: 'NNNN.LL.NN -> NNNNLLNN', approved: false },
  { id: '39', timeSeriesName: '1021.TT.02', assetName: '1021TT02', confidence: 0.90, pattern: 'NNNN.LL.NN -> NNNNLLNN', approved: false },
  { id: '40', timeSeriesName: '1023.FT.03', assetName: '1023FT03', confidence: 0.87, pattern: 'NNNN.LL.NN -> NNNNLLNN', approved: false },
  { id: '41', timeSeriesName: '1025.LT.04', assetName: '1025LT04', confidence: 0.89, pattern: 'NNNN.LL.NN -> NNNNLLNN', approved: false },
  { id: '42', timeSeriesName: '2015.PT.05', assetName: '2015PT05', confidence: 0.91, pattern: 'NNNN.LL.NN -> NNNNLLNN', approved: false },
  
  // Low confidence matches
  { id: '43', timeSeriesName: 'MISC-DATA-001', assetName: 'MISC001', confidence: 0.65, pattern: 'Misc Pattern', approved: false },
  { id: '44', timeSeriesName: 'TEMP-SENSOR-99', assetName: 'TEMP99', confidence: 0.58, pattern: 'Misc Pattern', approved: false },
  { id: '45', timeSeriesName: 'UNKNOWN-123', assetName: 'UNK123', confidence: 0.62, pattern: 'Misc Pattern', approved: false },
  { id: '46', timeSeriesName: 'TEST-DATA-456', assetName: 'TEST456', confidence: 0.70, pattern: 'Misc Pattern', approved: false },
  { id: '47', timeSeriesName: 'DEBUG-789', assetName: 'DEBUG789', confidence: 0.55, pattern: 'Misc Pattern', approved: false },
  
  // High confidence exact matches
  { id: '48', timeSeriesName: '31-PT-4001.PV', assetName: '31PT4001', confidence: 0.98, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '49', timeSeriesName: '31-TT-4003.PV', assetName: '31TT4003', confidence: 0.97, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '50', timeSeriesName: '31-FT-4005.PV', assetName: '31FT4005', confidence: 0.96, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '51', timeSeriesName: '32-PT-5001.PV', assetName: '32PT5001', confidence: 0.99, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '52', timeSeriesName: '32-TT-5003.PV', assetName: '32TT5003', confidence: 0.98, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '53', timeSeriesName: '32-FT-5005.PV', assetName: '32FT5005', confidence: 0.97, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '54', timeSeriesName: '33-PT-6001.PV', assetName: '33PT6001', confidence: 0.96, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '55', timeSeriesName: '33-TT-6003.PV', assetName: '33TT6003', confidence: 0.95, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '56', timeSeriesName: '33-FT-6005.PV', assetName: '33FT6005', confidence: 0.94, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '57', timeSeriesName: '34-PT-7001.PV', assetName: '34PT7001', confidence: 0.98, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '58', timeSeriesName: '34-TT-7003.PV', assetName: '34TT7003', confidence: 0.97, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '59', timeSeriesName: '34-FT-7005.PV', assetName: '34FT7005', confidence: 0.96, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  { id: '60', timeSeriesName: '35-PT-8001.PV', assetName: '35PT8001', confidence: 0.99, pattern: 'NN-LL-NNNN.LL -> NNLLNNNN', approved: true },
  
  // Matches without patterns (for pattern coverage testing)
  { id: '61', timeSeriesName: 'CUSTOM_SENSOR_001', assetName: 'CUSTOM001', confidence: 0.75, pattern: '', approved: false },
  { id: '62', timeSeriesName: 'LEGACY_DEVICE_ABC', assetName: 'LEGACY_ABC', confidence: 0.68, pattern: '', approved: false },
  { id: '63', timeSeriesName: 'MANUAL_ENTRY_123', assetName: 'MANUAL123', confidence: 0.72, pattern: '', approved: false },
  { id: '64', timeSeriesName: 'EXTERNAL_FEED_XYZ', assetName: 'EXT_XYZ', confidence: 0.80, pattern: '', approved: false },
  { id: '65', timeSeriesName: 'UNKNOWN_SOURCE_999', assetName: 'UNK_999', confidence: 0.65, pattern: '', approved: false },
  { id: '66', timeSeriesName: 'IMPORTED_DATA_456', assetName: 'IMP_456', confidence: 0.70, pattern: '', approved: false },
  { id: '67', timeSeriesName: 'THIRD_PARTY_API_789', assetName: 'API_789', confidence: 0.73, pattern: '', approved: false },
  { id: '68', timeSeriesName: 'BATCH_PROCESS_001', assetName: 'BATCH_001', confidence: 0.69, pattern: '', approved: false },
  { id: '69', timeSeriesName: 'REAL_TIME_STREAM_A', assetName: 'RT_A', confidence: 0.77, pattern: '', approved: false },
  { id: '70', timeSeriesName: 'HISTORICAL_BACKUP_B', assetName: 'HIST_B', confidence: 0.71, pattern: '', approved: false },
];

export default function EntityMatchingResults() {
  const navigate = useNavigate();
  const { workflowId, resultId } = useParams();
  const [matches, setMatches] = useState<EntityMatch[]>(initialEntityMatches);
  
  // Determine if we're accessed from review-approvals or workflow results
  const isFromReviewApprovals = !workflowId;
  const backPath = isFromReviewApprovals ? '/review-approvals' : `/data-workflows/${workflowId}/results`;
  const backLabel = isFromReviewApprovals ? 'Review & approvals' : 'Results';
  const [searchTerm, setSearchTerm] = useState('');
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.8);
  const [showOnlyUnapproved, setShowOnlyUnapproved] = useState(false);
  const [groupByPattern, setGroupByPattern] = useState(true);
  
  // Additional filters for raw table view
  const [systemFilter, setSystemFilter] = useState('');
  const [approvalStatusFilter, setApprovalStatusFilter] = useState('all');
  const [exactMatchFilter, setExactMatchFilter] = useState('all');
  
  // State for donut chart filtering
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedExactMatch, setSelectedExactMatch] = useState<boolean | null>(null);

  // Group matches by pattern
  const groupedMatches = matches.reduce((groups: PatternGroup[], match) => {
    let group = groups.find(g => g.pattern === match.pattern);
    if (!group) {
      group = {
        pattern: match.pattern,
        description: `Pattern: ${match.pattern}`,
        matches: [],
        allApproved: false
      };
      groups.push(group);
    }
    group.matches.push(match);
    group.allApproved = group.matches.every(m => m.approved);
    return groups;
  }, []);

  // Extract system from asset name (e.g., "21PT1019" -> "21")
  const getSystemFromAsset = (assetName: string) => {
    const match = assetName.match(/^(\d+)/);
    return match ? match[1] : '';
  };

  // Filter matches based on search and filters
  const filteredMatches = matches.filter(match => {
    const matchesSearch = searchTerm === '' || 
      match.timeSeriesName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      match.assetName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesApprovalFilter = !showOnlyUnapproved || !match.approved;
    
    const matchesSystemFilter = systemFilter === '' || 
      getSystemFromAsset(match.assetName).includes(systemFilter);
    
    const matchesApprovalStatusFilter = approvalStatusFilter === 'all' ||
      (approvalStatusFilter === 'approved' && match.approved) ||
      (approvalStatusFilter === 'unapproved' && !match.approved);
    
    const matchesExactMatchFilter = exactMatchFilter === 'all' ||
      (exactMatchFilter === 'exact' && match.confidence >= 0.95) ||
      (exactMatchFilter === 'partial' && match.confidence < 0.95);
    
    // Donut chart category filter
    let matchesDonutCategory = true;
    if (selectedCategory) {
      if (selectedCategory === 'Approved') {
        matchesDonutCategory = match.approved;
      } else if (selectedCategory === 'Reviewed') {
        matchesDonutCategory = !match.approved && match.confidence >= 0.8;
      } else if (selectedCategory === 'Suggested') {
        matchesDonutCategory = !match.approved && match.confidence >= 0.6 && match.confidence < 0.8;
      } else if (selectedCategory === 'Not started') {
        matchesDonutCategory = !match.approved && match.confidence < 0.6;
      }
    }
    
    // Exact match donut chart filter
    let matchesExactMatchDonut = true;
    if (selectedExactMatch !== null) {
      matchesExactMatchDonut = selectedExactMatch ? match.confidence >= 0.95 : match.confidence < 0.95;
    }
    
    return matchesSearch && matchesApprovalFilter && matchesSystemFilter && 
           matchesApprovalStatusFilter && matchesExactMatchFilter && matchesDonutCategory && matchesExactMatchDonut;
  });

  const filteredGroups = groupedMatches.map(group => ({
    ...group,
    matches: group.matches.filter(match => {
      const matchesSearch = searchTerm === '' || 
        match.timeSeriesName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        match.assetName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesApprovalFilter = !showOnlyUnapproved || !match.approved;
      
      // Donut chart category filter
      let matchesDonutCategory = true;
      if (selectedCategory) {
        if (selectedCategory === 'Approved') {
          matchesDonutCategory = match.approved;
        } else if (selectedCategory === 'Reviewed') {
          matchesDonutCategory = !match.approved && match.confidence >= 0.8;
        } else if (selectedCategory === 'Suggested') {
          matchesDonutCategory = !match.approved && match.confidence >= 0.6 && match.confidence < 0.8;
        } else if (selectedCategory === 'Not started') {
          matchesDonutCategory = !match.approved && match.confidence < 0.6;
        }
      }
      
      // Exact match donut chart filter
      let matchesExactMatchDonut = true;
      if (selectedExactMatch !== null) {
        matchesExactMatchDonut = selectedExactMatch ? match.confidence >= 0.95 : match.confidence < 0.95;
      }
      
      return matchesSearch && matchesApprovalFilter && matchesDonutCategory && matchesExactMatchDonut;
    })
  })).filter(group => group.matches.length > 0);

  // Approve individual match
  const handleApproveMatch = (matchId: string) => {
    setMatches(prev => prev.map(match => 
      match.id === matchId ? { ...match, approved: !match.approved } : match
    ));
  };

  // Approve all matches in a pattern group
  const handleApprovePattern = (pattern: string) => {
    const group = groupedMatches.find(g => g.pattern === pattern);
    if (!group) return;
    
    const shouldApprove = !group.allApproved;
    setMatches(prev => prev.map(match => 
      match.pattern === pattern ? { ...match, approved: shouldApprove } : match
    ));
  };

  // Approve all matches above confidence threshold
  const handleApproveAboveThreshold = () => {
    setMatches(prev => prev.map(match => 
      match.confidence >= confidenceThreshold ? { ...match, approved: true } : match
    ));
  };

  // Approve all matches
  const handleApproveAll = () => {
    setMatches(prev => prev.map(match => ({ ...match, approved: true })));
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600 bg-green-50';
    if (confidence >= 0.8) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const totalMatches = matches.length;
  const approvedMatches = matches.filter(m => m.approved).length;
  const highConfidenceMatches = matches.filter(m => m.confidence >= confidenceThreshold).length;

  // Statistics for the widgets
  const exactMatches = matches.filter(m => m.confidence >= 0.95).length;
  const exactMatchPercentage = totalMatches > 0 ? Math.round((exactMatches / totalMatches) * 100) : 0;
  
  // Approval state categories (simplified for demo)
  const approvedCount = matches.filter(m => m.approved).length;
  const reviewedCount = matches.filter(m => !m.approved && m.confidence >= 0.8).length;
  const suggestedCount = matches.filter(m => !m.approved && m.confidence >= 0.6 && m.confidence < 0.8).length;
  const notStartedCount = matches.filter(m => !m.approved && m.confidence < 0.6).length;

  // Donut chart data
  const donutData = [
    { label: 'Approved', count: approvedCount, color: '#10B981', percentage: totalMatches > 0 ? Math.round((approvedCount / totalMatches) * 100) : 0 },
    { label: 'Reviewed', count: reviewedCount, color: '#3B82F6', percentage: totalMatches > 0 ? Math.round((reviewedCount / totalMatches) * 100) : 0 },
    { label: 'Suggested', count: suggestedCount, color: '#F59E0B', percentage: totalMatches > 0 ? Math.round((suggestedCount / totalMatches) * 100) : 0 },
    { label: 'Not started', count: notStartedCount, color: '#6B7280', percentage: totalMatches > 0 ? Math.round((notStartedCount / totalMatches) * 100) : 0 }
  ];

  // Exact match donut chart data
  const exactMatchDonutData = [
    { label: 'Exact Match', count: exactMatches, color: '#10B981', percentage: exactMatchPercentage },
    { label: 'Partial Match', count: totalMatches - exactMatches, color: '#E5E7EB', percentage: 100 - exactMatchPercentage }
  ];

  // Pattern coverage calculation
  const patternCoverageCount = matches.filter(m => m.pattern && m.pattern !== '').length;
  const notCoveredCount = totalMatches - patternCoverageCount;
  const patternCoveragePercentage = totalMatches > 0 ? Math.round((patternCoverageCount / totalMatches) * 100) : 0;
  const notCoveredPercentage = totalMatches > 0 ? Math.round((notCoveredCount / totalMatches) * 100) : 0;
  
  // Ensure percentages add up to 100 and both segments are visible
  const adjustedCoveragePercentage = Math.min(patternCoveragePercentage, 95);
  const adjustedNotCoveredPercentage = Math.max(100 - adjustedCoveragePercentage, 5);
  
  const patternCoverageData = [
    { label: 'Covered by Patterns', count: patternCoverageCount, color: '#3B82F6', percentage: adjustedCoveragePercentage },
    { label: 'Not Covered', count: notCoveredCount, color: '#E5E7EB', percentage: adjustedNotCoveredPercentage }
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Sidebar />
      
      <div className="flex-1 flex min-h-0 flex-col overflow-hidden sidebar-content sidebar-transition">
        {/* Header */}
        <div className="h-16 bg-white border-b border-cognite-gray-border flex items-center px-6">
          <button
            onClick={() => navigate(backPath)}
            className="flex items-center gap-2 text-cognite-text-subtle hover:text-cognite-text-strong transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">{backLabel}</span>
          </button>
          <span className="text-cognite-text-subtle mx-2">/</span>
          <span className="text-sm text-cognite-text-strong">Entity Matching Review</span>
        </div>

        <div className="flex-1 overflow-hidden">
          <div className="h-full p-6 overflow-y-auto">
            {/* Page Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-cognite-text-strong mb-2">
                  Entity Matching Results
                </h1>
                <p className="text-cognite-text-subtle">
                  Review and approve timeseries to asset matches • {approvedMatches}/{totalMatches} approved
                </p>
              </div>
              
            </div>

            {/* Statistics Row */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              {/* Approval State Widget */}
              <div className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-900">Approval State</h3>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-4">
                  <DonutChart 
                    data={donutData}
                    size={100}
                    selectedCategory={selectedCategory}
                    onCategoryClick={setSelectedCategory}
                  />
                  <div className="flex-1">
                    <div className="space-y-1">
                      {donutData.map((item, index) => (
                        <div 
                          key={item.label}
                          className={`flex items-center justify-between text-xs cursor-pointer hover:bg-gray-50 p-1 rounded transition-colors ${
                            selectedCategory === item.label ? 'bg-gray-100' : ''
                          }`}
                          onClick={() => setSelectedCategory(selectedCategory === item.label ? null : item.label)}
                        >
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="text-gray-600">{item.label}</span>
                          </div>
                          <span className="font-medium" style={{ color: item.color }}>
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Exact Match Widget */}
              <div className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-900">Exact Match</h3>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-4">
                  <DonutChart 
                    data={exactMatchDonutData}
                    size={100}
                    selectedCategory={selectedExactMatch ? 'Exact Match' : selectedExactMatch === false ? 'Partial Match' : null}
                    onCategoryClick={(category) => {
                      if (category === 'Exact Match') {
                        setSelectedExactMatch(selectedExactMatch === true ? null : true);
                      } else if (category === 'Partial Match') {
                        setSelectedExactMatch(selectedExactMatch === false ? null : false);
                      } else {
                        setSelectedExactMatch(null);
                      }
                    }}
                  />
                  <div className="flex-1">
                    <div className="space-y-1">
                      {exactMatchDonutData.map((item, index) => (
                        <div 
                          key={item.label}
                          className={`flex items-center justify-between text-xs cursor-pointer hover:bg-gray-50 p-1 rounded transition-colors ${
                            (selectedExactMatch === true && item.label === 'Exact Match') || 
                            (selectedExactMatch === false && item.label === 'Partial Match') ? 'bg-gray-100' : ''
                          }`}
                          onClick={() => {
                            if (item.label === 'Exact Match') {
                              setSelectedExactMatch(selectedExactMatch === true ? null : true);
                            } else if (item.label === 'Partial Match') {
                              setSelectedExactMatch(selectedExactMatch === false ? null : false);
                            }
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="text-gray-600">{item.label}</span>
                          </div>
                          <span className="font-medium" style={{ color: item.color }}>
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Pattern Analysis Widget */}
              <div className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-900">Pattern Analysis</h3>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-4">
                  <DonutChart 
                    data={patternCoverageData}
                    size={100}
                    selectedCategory={null}
                    onCategoryClick={() => {}}
                  />
                  <div className="flex-1">
                    <div className="space-y-1">
                      {patternCoverageData.map((item, index) => (
                        <div 
                          key={item.label}
                          className="flex items-center justify-between text-xs p-1"
                        >
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="text-gray-600">{item.label}</span>
                          </div>
                          <span className="font-medium" style={{ color: item.color }}>
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Empty Widget 2 */}
              <div className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-900">Quality Score</h3>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-col items-center justify-center h-20 space-y-2">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl text-gray-400">⭐</span>
                  </div>
                  <p className="text-sm font-medium text-gray-900 text-center">Quality Score</p>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="space-y-4">
                {/* First row - Main filters and actions */}
                <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                    {/* Group by Pattern Checkbox */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={groupByPattern}
                        onChange={(e) => setGroupByPattern(e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">Group by pattern</span>
                    </label>

                {/* Search */}
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search timeseries or assets..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Confidence Threshold */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Min Confidence:</span>
                  <select
                    value={confidenceThreshold}
                    onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                    className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={0.5}>50%</option>
                    <option value={0.6}>60%</option>
                    <option value={0.7}>70%</option>
                    <option value={0.8}>80%</option>
                    <option value={0.9}>90%</option>
                    <option value={0.95}>95%</option>
                  </select>
                </div>

                {/* Show Only Unapproved */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOnlyUnapproved}
                    onChange={(e) => setShowOnlyUnapproved(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">Show only unapproved</span>
                </label>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2">
                    {(selectedCategory || selectedExactMatch !== null) && (
                      <button
                        onClick={() => {
                          setSelectedCategory(null);
                          setSelectedExactMatch(null);
                        }}
                        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                      >
                        Clear Filter
                      </button>
                    )}
                    <button
                      onClick={handleApproveAll}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                    >
                      <CheckCheck className="w-4 h-4" />
                      Approve All
                    </button>
                  </div>
                </div>

                {/* Second row - Additional filters for raw table view */}
                {!groupByPattern && (
                  <div className="flex items-center gap-4 pt-2 border-t border-gray-200">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">System:</span>
                      <input
                        type="text"
                        placeholder="e.g., 21, 22"
                        value={systemFilter}
                        onChange={(e) => setSystemFilter(e.target.value)}
                        className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent w-24"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Approval Status:</span>
                      <select
                        value={approvalStatusFilter}
                        onChange={(e) => setApprovalStatusFilter(e.target.value)}
                        className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="all">All</option>
                        <option value="approved">Approved</option>
                        <option value="unapproved">Unapproved</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Match Type:</span>
                      <select
                        value={exactMatchFilter}
                        onChange={(e) => setExactMatchFilter(e.target.value)}
                        className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="all">All</option>
                        <option value="exact">Exact (≥95%)</option>
                        <option value="partial">Partial (&lt;95%)</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Results */}
            <div className="space-y-6">
              {groupByPattern ? (
                // Grouped view (original)
                <React.Fragment>
              {filteredGroups.map(group => (
                <div key={group.pattern} className="bg-white border border-gray-200 rounded-lg">
                  {/* Pattern Group Header */}
                  <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 rounded-t-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">{group.description}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {group.matches.filter(m => m.approved).length}/{group.matches.length} approved
                        </p>
                      </div>
                      <button
                        onClick={() => handleApprovePattern(group.pattern)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                          group.allApproved 
                            ? 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                            : 'text-green-600 bg-green-50 hover:bg-green-100'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        {group.allApproved ? 'Unapprove Pattern' : 'Approve Pattern'}
                      </button>
                    </div>
                  </div>

                  {/* Matches List */}
                  <div className="divide-y divide-gray-200">
                    {group.matches.map(match => (
                      <div key={match.id} className={`p-4 hover:bg-gray-50 transition-colors ${match.approved ? 'bg-green-50' : ''}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-4">
                              <div className="font-mono text-sm">
                                <span className="text-blue-600">{match.timeSeriesName}</span>
                                <span className="text-gray-400 mx-2">→</span>
                                <span className="text-green-600">{match.assetName}</span>
                              </div>
                              <span className={`px-2 py-1 text-xs font-medium rounded ${getConfidenceColor(match.confidence)}`}>
                                {(match.confidence * 100).toFixed(1)}%
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleApproveMatch(match.id)}
                              className={`flex items-center gap-1 px-3 py-1 text-sm font-medium rounded transition-colors ${
                                match.approved
                                  ? 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                                  : 'text-green-600 bg-green-100 hover:bg-green-200'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              {match.approved ? 'Approved' : 'Approve'}
                            </button>
                            <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              {filteredGroups.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Filter className="w-8 h-8 mx-auto mb-4 text-gray-300" />
                  <p>No matches found with current filters</p>
                    </div>
                  )}
                </React.Fragment>
              ) : (
                // Raw table view
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto max-h-96 overflow-y-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50 sticky top-0 z-10">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Timeseries Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Asset Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            System
                          </th>
                          {groupByPattern && (
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Pattern
                            </th>
                          )}
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Confidence
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Approval Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredMatches.map(match => (
                          <tr key={match.id} className={`hover:bg-gray-50 ${match.approved ? 'bg-green-50' : ''}`}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="font-mono text-sm text-blue-600">
                                {match.timeSeriesName}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="font-mono text-sm text-green-600">
                                {match.assetName}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {getSystemFromAsset(match.assetName)}
                              </div>
                            </td>
                            {groupByPattern && (
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                  {match.pattern}
                                </div>
                              </td>
                            )}
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs font-medium rounded ${getConfidenceColor(match.confidence)}`}>
                                {(match.confidence * 100).toFixed(1)}%
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs font-medium rounded ${
                                match.approved 
                                  ? 'text-green-800 bg-green-100' 
                                  : 'text-red-800 bg-red-100'
                              }`}>
                                {match.approved ? 'Approved' : 'Unapproved'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleApproveMatch(match.id)}
                                  className={`flex items-center gap-1 px-3 py-1 text-sm font-medium rounded transition-colors ${
                                    match.approved
                                      ? 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                                      : 'text-green-600 bg-green-100 hover:bg-green-200'
                                  }`}
                                >
                                  <Check className="w-3 h-3" />
                                  {match.approved ? 'Unapprove' : 'Approve'}
                                </button>
                                <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                                  <Eye className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {filteredMatches.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <Filter className="w-8 h-8 mx-auto mb-4 text-gray-300" />
                      <p>No matches found with current filters</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
