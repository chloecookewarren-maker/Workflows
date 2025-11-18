import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  Layers,
  Palette,
  Activity,
  Calendar,
  ChevronDown,
  EllipsisVertical,
  Plus,
  Share,
  Eye,
  EyeOff
} from 'lucide-react';
import TimeSeriesChart, { SeriesDef, ChartEvent } from '../components/charts/TimeSeriesChart';
import { RelatedItem } from '../components/AddRelatedMenu';
import RelatedDataSidePane from '../components/RelatedDataSidePane';

interface ChartDetailProps {
  chartId: string;
  onBack: () => void;
}

// Expanded color palette for timeseries - more distinct and professional colors
const SERIES_COLORS = [
  '#1292E8', // Blue
  '#E85D12', // Orange  
  '#7D3CFF', // Purple
  '#2DBF71', // Green
  '#E3127C', // Pink
  '#FFB800', // Yellow
  '#00B4D8', // Cyan
  '#FF006E', // Magenta
  '#3A86FF', // Light Blue
  '#6D597A', // Gray Purple
  '#F72585', // Hot Pink
  '#4CC9F0', // Sky Blue
  '#7209B7', // Deep Purple
  '#F77F00', // Bright Orange
  '#FCBF49', // Gold
  '#80ED99', // Light Green
  '#FF5D8F', // Rose
  '#6BCF7F', // Mint Green
  '#FF8500', // Tangerine
  '#8B5A2B'  // Brown
];

// Timeseries rows state for the table (start with a single Fiat timeseries)
const initialRows = [
  {
    id: '1',
    name: '1976.Fiat500_cabTemp',
    status: '-',
    description: 'CabinTemp KrisMobile',
    tag: '1976.Fiat500_cabTemp',
    min: 0,
    max: 0,
    mean: 0,
    unit: '°C',
    style: 'Timeseries',
    color: SERIES_COLORS[0]
  }
];

// Style icons components
const StyleIcon = ({ style, color }: { style: string; color?: string }) => {
  const iconProps = {
    className: "w-4 h-4",
    fill: "white"
  };

  switch (style) {
    case 'Function':
      return (
        <div className="w-7 h-7 bg-[#B28601] rounded flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14.7944 10.555C14.6501 10.3832 14.4649 10.2925 14.2591 10.2925C14.0907 10.2925 13.6776 10.3554 13.4768 10.9377C13.4262 11.0841 13.4117 11.1621 13.3434 11.1541C13.2278 11.1417 12.7778 10.6227 12.6308 9.86052L12.2657 8.01818C12.5541 7.51361 12.8507 7.12418 13.1465 6.86005C13.3053 6.71997 13.4868 6.6458 13.7066 6.63294C14.2678 6.59165 14.4719 6.51541 14.6098 6.41075C14.8373 6.23366 14.9623 5.97748 14.9623 5.68938C14.9623 5.4359 14.8735 5.20989 14.7049 5.03583C14.5422 4.86763 14.3253 4.77885 14.0783 4.77885C13.7153 4.77885 13.3077 4.96023 12.8318 5.33314C12.5509 5.55359 12.253 5.87409 11.9315 6.3037C11.8269 5.88235 11.7374 5.68604 11.671 5.56867C11.4656 5.20291 11.132 5.20291 11.0223 5.20291L10.9027 5.20497L7.5129 5.29137L7.70368 4.4169C7.82547 3.84625 7.98536 3.39472 8.1782 3.07485C8.27205 2.9192 8.41561 2.7337 8.56624 2.7337C8.62316 2.7337 8.73569 2.74371 8.94604 2.79088C9.53118 2.92746 9.74991 2.94319 9.86376 2.94319C10.115 2.94319 10.3359 2.8525 10.5032 2.68097C10.6762 2.50325 10.7675 2.27073 10.7675 2.00868C10.7675 1.8038 10.7051 1.50744 10.4079 1.25872C10.2025 1.08703 9.92083 1 9.57075 1C9.04591 1 8.48975 1.18122 7.91726 1.53841C7.34918 1.8929 6.88201 2.38286 6.52898 2.99496C6.21935 3.53162 5.95105 4.28523 5.71187 5.29137L4.61422 5.29137C4.38209 5.29137 4.18049 5.45113 4.12744 5.67712L4.03296 6.07968C3.95931 6.39346 4.19742 6.69393 4.51973 6.69393L5.38709 6.69393L4.24858 11.6358C4.01279 12.6591 3.8401 12.9109 3.79288 12.9637C3.66417 13.1073 3.39867 13.1375 3.19862 13.1375C2.95106 13.1375 2.68717 13.1183 2.41181 13.0802C2.22265 13.0552 2.07864 13.043 1.97185 13.043C1.69561 13.043 1.46835 13.1205 1.29669 13.273C1.10532 13.4427 1 13.6881 1 13.964C1 14.1795 1.06472 14.4895 1.37347 14.7414C1.58441 14.913 1.87198 15 2.22853 15C3.12125 15 3.95321 14.6171 4.70163 13.862C5.42931 13.1276 5.96238 12.0494 6.28628 10.6546L7.18635 6.6944L10.2562 6.75063L10.5863 8.28167L9.91362 9.3534C9.79242 9.54542 9.61193 9.78238 9.37555 10.0587C9.25199 10.2048 9.16991 10.2852 9.1224 10.327C8.92883 10.0716 8.70922 9.942 8.47048 9.942C8.24616 9.942 8.04244 10.0413 7.88181 10.2285C7.72942 10.4058 7.64896 10.6278 7.64896 10.8698C7.64896 11.1605 7.76413 11.4192 7.98198 11.6177C8.18159 11.7997 8.42826 11.8922 8.71466 11.8922C9.06974 11.8922 9.43307 11.7459 9.79492 11.4575C10.0969 11.2162 10.4858 10.7386 10.9826 9.99806C11.3018 10.9891 11.7545 11.6263 11.9701 11.8923C12.3104 12.3123 12.8599 12.5626 13.4401 12.5626C13.9325 12.5626 14.2114 12.3399 14.4574 12.1431L14.4791 12.1258C14.9095 11.7821 14.9999 11.404 14.9999 11.1465C14.9996 10.9186 14.9285 10.7143 14.7944 10.555Z" fill="white"/>
          </svg>
        </div>
      );
    case 'Timeseries':
      return (
        <div className="w-7 h-7 rounded flex items-center justify-center" style={{ backgroundColor: color || '#1292E8' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M4.5419 6.74041C4.92334 6.33291 5.54178 6.33291 5.92322 6.74041L8.48837 9.48082L11.0535 6.74041C11.435 6.33291 12.0534 6.33291 12.4348 6.74041C12.8163 7.14791 12.8163 7.80861 12.4348 8.21611L9.17903 11.6944C8.79759 12.1019 8.17915 12.1019 7.79771 11.6944L5.23256 8.95396L2.66741 11.6944C2.28596 12.1019 1.66752 12.1019 1.28608 11.6944C0.904639 11.2869 0.904639 10.6262 1.28608 10.2187L4.5419 6.74041Z" fill="white"/>
            <path d="M15 5.15942C15 5.79975 14.5141 6.31884 13.9147 6.31884C13.3153 6.31884 12.8295 5.79975 12.8295 5.15942C12.8295 4.51909 13.3153 4 13.9147 4C14.5141 4 15 4.51909 15 5.15942Z" fill="white"/>
          </svg>
        </div>
      );
    case 'Stacked':
      return (
        <div className="w-7 h-7 bg-[#329632] rounded flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M4.5419 6.74041C4.92334 6.33291 5.54178 6.33291 5.92322 6.74041L8.48837 9.48082L11.0535 6.74041C11.435 6.33291 12.0534 6.33291 12.4348 6.74041C12.8163 7.14791 12.8163 7.80861 12.4348 8.21611L9.17903 11.6944C8.79759 12.1019 8.17915 12.1019 7.79771 11.6944L5.23256 8.95396L2.66741 11.6944C2.28596 12.1019 1.66752 12.1019 1.28608 11.6944C0.904639 11.2869 0.904639 10.6262 1.28608 10.2187L4.5419 6.74041Z" fill="white"/>
            <path d="M15 5.15942C15 5.79975 14.5141 6.31884 13.9147 6.31884C13.3153 6.31884 12.8295 5.79975 12.8295 5.15942C12.8295 4.51909 13.3153 4 13.9147 4C14.5141 4 15 4.51909 15 5.15942Z" fill="white"/>
          </svg>
        </div>
      );
    default:
      return null;
  }
};

// Status chip component
const StatusChip = ({ status }: { status: string }) => {
  if (status === '-') {
    return <span className="text-sm text-black/55">-</span>;
  }

  return (
    <div className="flex items-center gap-1">
      <svg width="16" height="16" viewBox="0 0 17 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" clipRule="evenodd" d="M15.0329 11.0676L10.6537 2.445C9.67517 0.518337 6.99134 0.518331 6.01283 2.445L1.63362 11.0676C0.724502 12.8576 1.98866 15 3.95404 15H12.7125C14.6778 15 15.942 12.8576 15.0329 11.0676ZM9.24864 5.5C9.24864 4.99445 8.83881 4.58 8.33325 4.58C7.8277 4.58 7.41787 4.99445 7.41787 5.5V8.00021C7.41787 8.50576 7.8277 8.9156 8.33325 8.9156C8.83881 8.9156 9.24864 8.50576 9.24864 8.00021V5.5ZM8.33325 12.3079C8.92802 12.3079 9.41018 11.8257 9.41018 11.231C9.41018 10.6362 8.92802 10.1541 8.33325 10.1541C7.73848 10.1541 7.25633 10.6362 7.25633 11.231C7.25633 11.8257 7.73848 12.3079 8.33325 12.3079Z" fill="#8F4C0F"/>
      </svg>
      <span className="text-sm text-[#8F4C0F]">{status}</span>
    </div>
  );
};

export default function ChartDetail({ chartId, onBack }: ChartDetailProps) {
  const [dateRange, setDateRange] = useState('2021-03-25 08:00 – 2021-03-26 08:00');
  const [timeWindow, setTimeWindow] = useState('1w');
  const [rows, setRows] = useState(initialRows);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(['1']));
  const [events, setEvents] = useState<ChartEvent[]>([]);
  const [showSidePane, setShowSidePane] = useState(false);

  // Measured chart height to provide an explicit pixel value to Recharts
  const chartBoxRef = useRef<HTMLDivElement | null>(null);
  const tableRef = useRef<HTMLDivElement | null>(null);
  const [chartHeight, setChartHeight] = useState<number>(600);

  useEffect(() => {
    const compute = () => {
      const top = chartBoxRef.current?.getBoundingClientRect().top ?? 0;
      const tableH = tableRef.current?.getBoundingClientRect().height ?? 200;
      const padding = 8; // small gap between chart and table
      const available = window.innerHeight - top - tableH - padding;
      setChartHeight(Math.max(300, Math.floor(available)));
    };

    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);


  const addTimeseriesRow = (name: string, description?: string) => {
    setRows(prevRows => {
      if (prevRows.some(r => r.name === name)) {
        return prevRows;
      }
      const nextIdNum = prevRows.reduce((max, r) => {
        const n = parseInt(r.id, 10);
        return Number.isFinite(n) ? Math.max(max, n) : max;
      }, 0) + 1;
      const newId = String(nextIdNum);
      const colorIndex = (nextIdNum - 1) % SERIES_COLORS.length;
      const newRow = {
        id: newId,
        name,
        status: '-',
        description: description || name,
        tag: name,
        min: 0,
        max: 0,
        mean: 0,
        unit: '°C',
        style: 'Timeseries',
        color: SERIES_COLORS[colorIndex]
      };
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.add(newId);
        return next;
      });
      return [...prevRows, newRow];
    });
  };

  const handleAddItem = (itemId: string) => {
    // If it's an event, add to events array
    if (itemId.includes('alert') || itemId.includes('wife')) {
      const eventName = itemId.replace(/-/g, ' ');
      const newEvent = {
        id: itemId,
        time: '2023-12-15T14:30:00.000Z',
        name: eventName
      };
      setEvents(prev => [...prev, newEvent]);
    } else {
      // treat as trend/timeseries
      addTimeseriesRow(itemId.replace(/-/g, '.'));
    }
  };

  const handleAddAll = (items: RelatedItem[]) => {
    const trendItems = items.filter(i => i.type === 'trend');
    trendItems.forEach(i => addTimeseriesRow(i.name, i.description));

    const newEvents = items.filter(i => i.type === 'event').map((i, idx) => ({
      id: i.id,
      time: new Date(Date.parse(startIso) + (idx + 6) * 60 * 60 * 1000).toISOString(),
      name: i.name
    }));
    setEvents(prev => [...prev, ...newEvents]);
  };


  const seriesColorByStyle: Record<string, string> = {
    Function: '#B28601',
    Timeseries: '#1292E8',
    Stacked: '#329632'
  };

  const startIso = '2023-12-15T08:00:00.000Z';
  const hours = 48;

  const series: SeriesDef[] = useMemo(() => {
    const start = Date.parse(startIso);
    return rows.map((row, idx) => {
      const data = Array.from({ length: hours }).map((_, i) => {
        const t = new Date(start + i * 60 * 60 * 1000).toISOString().slice(0, 16).replace('T', ' ');
        const base = 20 + (idx * 8) % 15; // Base temperature offset for each series
        
        // Create smoother, more realistic curves
        const timeProgress = i / hours;
        const dailyPattern = Math.sin(timeProgress * 4 * Math.PI); // 2 day cycles over 48 hours
        const trendComponent = timeProgress * (idx % 3 === 0 ? 2 : -1); // Slight trend up or down
        const smoothNoise = Math.sin(i / 6 + idx * 2) * 0.8; // Gentle variations
        
        const value = base + dailyPattern * 3 + trendComponent + smoothNoise;
        return { time: t, value: Math.round(value * 100) / 100 };
      });
      return {
        id: row.id,
        name: row.name,
        color: (row as any).color || seriesColorByStyle[row.style] || SERIES_COLORS[idx % SERIES_COLORS.length],
        data
      } as SeriesDef;
    });
  }, [rows]);

  const visibleSeries = useMemo(() => series.filter(s => selectedIds.has(s.id)), [series, selectedIds]);

  const toggleSelected = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div className="flex-1 flex min-h-0 overflow-hidden bg-white sidebar-content sidebar-transition">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Top Bar - No padding above */}
        <div className="border-b border-[#D9D9D9] bg-white">
        <div className="flex items-center justify-between h-12 px-3">
          {/* Left content */}
          <div className="flex items-center gap-1">
            {/* Subapp icon */}
            <div className="flex items-center justify-center w-7 h-7 bg-[#F3F3F3] rounded-full p-1.5">
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_4246_86382)">
                  <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M5.29501 9.55071C5.59063 9.55071 5.85157 9.35762 5.93801 9.07492L8.11427 1.95669C8.24049 1.54385 7.95049 1.12073 7.51992 1.08949L4.19766 0.848458C3.88548 0.825808 3.59895 1.02158 3.50658 1.32065L1.23353 8.6799C1.09994 9.11242 1.42328 9.55071 1.87597 9.55071H5.29501Z" fill="#A5C8FF"/>
                  <path fillRule="evenodd" clipRule="evenodd" d="M12.306 14.7496C12.4251 15.178 12.1029 15.6019 11.6582 15.6019H8.26592C7.96388 15.6019 7.69891 15.4005 7.61807 15.1095L3.88235 1.66192C3.76333 1.23348 4.08553 0.80957 4.53019 0.80957H7.92237C8.22441 0.80957 8.48938 1.01096 8.57022 1.30198L12.306 14.7496Z" fill="#3C5FFB"/>
                  <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M7.93656 14.4983C7.57141 14.9362 7.88279 15.6013 8.45296 15.6013H11.9901C12.2814 15.6013 12.5395 15.4138 12.6296 15.1369L15.6814 5.75032C15.7191 5.63448 15.6328 5.51562 15.511 5.51562C15.4578 5.51562 15.4073 5.53924 15.3733 5.58008L7.93656 14.4983Z" fill="#A5C8FF"/>
                </g>
                <defs>
                  <clipPath id="clip0_4246_86382">
                    <rect width="16.1371" height="16.1371" fill="white" transform="translate(0.291992 0.136719)"/>
                  </clipPath>
                </defs>
              </svg>
            </div>

            {/* Breadcrumbs */}
            <div className="flex items-center">
              <button
                onClick={onBack}
                className="text-sm text-black/70 hover:text-black/90 transition-colors"
              >
                Charts
              </button>
              <span className="text-sm text-[#D9D9D9] mx-1.5">/</span>
              <span className="text-sm text-black/90">KristohCar cabin temp</span>
            </div>
          </div>

          {/* Right content */}
          <div className="flex items-center gap-2">

            {/* Action buttons */}
            <div className="flex items-center gap-1">
              <button className="flex items-center justify-center w-7 h-7 bg-[rgba(83,88,127,0.08)] rounded hover:bg-[rgba(83,88,127,0.12)] transition-colors">
                <Layers className="w-4 h-4 text-black/90" />
              </button>
              
              <button className="flex items-center justify-center w-7 h-7 bg-[rgba(83,88,127,0.08)] rounded hover:bg-[rgba(83,88,127,0.12)] transition-colors">
                <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path opacity="0.4" fillRule="evenodd" clipRule="evenodd" d="M11.7756 9.65234C12.0907 9.33724 12.6016 9.33724 12.9167 9.65234L14.9338 11.6695C15.2489 11.9846 15.2489 12.4954 14.9338 12.8105L12.9167 14.8277C12.6016 15.1428 12.0907 15.1428 11.7756 14.8277C11.4605 14.5126 11.4605 14.0017 11.7756 13.6866L12.4153 13.0469H4.27756C3.83195 13.0469 3.4707 12.6856 3.4707 12.24C3.4707 11.7944 3.83195 11.4332 4.27756 11.4332H12.4153L11.7756 10.7934C11.4605 10.4783 11.4605 9.96744 11.7756 9.65234Z" fill="black" fillOpacity="0.9"/>
                  <path fillRule="evenodd" clipRule="evenodd" d="M3.70708 1.58398C4.02217 1.26888 4.53305 1.26888 4.84814 1.58398L6.86528 3.60112C7.18038 3.91622 7.18038 4.42709 6.86528 4.74219C6.55019 5.05728 6.03931 5.05728 5.72422 4.74219L5.08447 4.10244L5.08447 12.2402C5.08447 12.6858 4.72322 13.0471 4.27761 13.0471C3.832 13.0471 3.47075 12.6858 3.47075 12.2402L3.47075 4.10244L2.831 4.74219C2.51591 5.05728 2.00503 5.05728 1.68994 4.74219C1.37484 4.42709 1.37484 3.91622 1.68994 3.60112L3.70708 1.58398Z" fill="black" fillOpacity="0.9"/>
                </svg>
              </button>
              
              <button className="flex items-center justify-center w-7 h-7 bg-[rgba(83,88,127,0.08)] rounded hover:bg-[rgba(83,88,127,0.12)] transition-colors">
                <Palette className="w-4 h-4 text-black/90" />
              </button>
              
              <button className="flex items-center justify-center w-7 h-7 bg-[rgba(83,88,127,0.08)] rounded hover:bg-[rgba(83,88,127,0.12)] transition-colors">
                <Activity className="w-4 h-4 text-black/90" />
              </button>
            </div>

            {/* Divider */}
            <div className="w-px h-4 bg-[#D9D9D9] rounded"></div>

            {/* Date and time controls */}
            <div className="flex items-center gap-2">
              <button className="flex items-center justify-center w-7 h-7 bg-[rgba(83,88,127,0.08)] rounded hover:bg-[rgba(83,88,127,0.12)] transition-colors" aria-label="Open date range">
                <Calendar className="w-4 h-4 text-black/90" />
              </button>
              <div className="relative hidden md:block">
                <select
                  value={timeWindow}
                  onChange={(e) => setTimeWindow(e.target.value)}
                  className="h-7 px-2 pr-6 border-2 border-[rgba(83,88,127,0.16)] rounded bg-white text-sm text-black/90 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="1h">1h</option>
                  <option value="1d">1d</option>
                  <option value="1w">1w</option>
                  <option value="1m">1m</option>
                </select>
                <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-4 h-4 text-black/90 pointer-events-none" />
              </div>
            </div>

            {/* Divider */}
            <div className="w-px h-4 bg-[#D9D9D9] rounded"></div>

            {/* More actions */}
            <button className="flex items-center justify-center w-7 h-7 bg-[rgba(83,88,127,0.08)] rounded hover:bg-[rgba(83,88,127,0.12)] transition-colors">
              <EllipsisVertical className="w-4 h-4 text-black/90" />
            </button>

            {/* Primary action */}
            <button 
              onClick={() => setShowSidePane(!showSidePane)}
              className="flex items-center gap-1 h-7 px-2 bg-[rgba(83,88,127,0.08)] text-black/90 text-sm font-medium rounded hover:bg-[rgba(83,88,127,0.12)] transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add data
            </button>

            {/* Global actions */}
            <button className="flex items-center justify-center w-7 h-7 hover:bg-gray-100 rounded transition-colors">
              <Share className="w-4 h-4 text-black/70" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 flex flex-col">
        {/* Chart Area */}
        <div className="flex-1 min-h-0 p-6 bg-white">
          <div ref={chartBoxRef} className="rounded-lg border border-[#D9D9D9] p-3 bg-white" style={{ height: chartHeight }}>
            <TimeSeriesChart series={visibleSeries} brush={false} height={chartHeight} events={events} />
          </div>
        </div>

        {/* Timeseries Data Table */}
        <div ref={tableRef} className="bg-white border-t border-[#D9D9D9] shrink-0 h-[200px]">
          <div className="overflow-x-auto h-full">
            <table className="w-full">
              {/* Table Header */}
              <thead className="sticky top-0 z-10 bg-white">
                <tr className="border-b border-[#D9D9D9] bg-white">
                  <th className="w-[44px] p-2 text-left">
                    <span className="text-sm font-medium text-black/90">View</span>
                  </th>
                  <th className="w-[52px] p-2 text-left">
                    <span className="text-sm font-medium text-black/90">Style</span>
                  </th>
                  <th className="p-2 text-left">
                    <span className="text-sm font-medium text-black/90">Name</span>
                  </th>
                  <th className="p-2 text-left">
                    <span className="text-sm font-medium text-black/90">Description</span>
                  </th>
                  <th className="w-[136px] p-2 text-left">
                    <span className="text-sm font-medium text-black/90">Unit</span>
                  </th>
                  <th className="w-[44px] p-2"></th>
                </tr>
              </thead>
              
              {/* Table Body */}
              <tbody className="overflow-y-auto">
                {rows.map((row) => {
                  const isSelected = selectedIds.has(row.id);
                  return (
                  <tr key={row.id} className={`border-b border-[#D9D9D9] bg-white hover:bg-gray-50 transition-colors ${isSelected ? '' : 'text-[#8C8C8C]'}`}>
                    {/* View toggle */}
                    <td className="w-[44px] p-2">
                      <button
                        className={`flex items-center justify-center w-7 h-7 rounded transition-colors ${isSelected ? 'bg-[rgba(83,88,127,0.08)] hover:bg-[rgba(83,88,127,0.12)]' : 'hover:bg-gray-100'}`}
                        onClick={() => toggleSelected(row.id)}
                        aria-pressed={isSelected}
                        aria-label={isSelected ? 'Hide series' : 'Show series'}
                      >
                        {isSelected ? (
                          <Eye className="w-4 h-4 text-black/90" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-black/50" />
                        )}
                      </button>
                    </td>

                    {/* Style */}
                    <td className="w-[52px] p-2">
                      <div className={isSelected ? '' : 'opacity-50'}>
                        <StyleIcon style={row.style} color={(row as any).color} />
                      </div>
                    </td>

                    {/* Name */}
                    <td className="p-2">
                      <span className={`text-sm ${isSelected ? 'text-black/90' : 'text-[#8C8C8C]'}`}>{row.name}</span>
                    </td>

                    {/* Description */}
                    <td className="p-2">
                      <span className={`text-sm truncate ${isSelected ? 'text-black/90' : 'text-[#8C8C8C]'}`}>{row.description}</span>
                    </td>

                    {/* Unit */}
                    <td className="w-[136px] p-2">
                      <span className={`text-sm ${isSelected ? 'text-black/90' : 'text-[#8C8C8C]'}`}>{row.unit}</span>
                    </td>

                    {/* Actions */}
                    <td className="w-[44px] p-2">
                      <button className="flex items-center justify-center w-7 h-7 hover:bg-gray-100 rounded transition-colors">
                        <EllipsisVertical className={`w-4 h-4 ${isSelected ? 'text-black/70' : 'text-black/50'}`} />
                      </button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      </div>

      
      {/* Side Pane - positioned absolutely to not affect main content layout */}
      <div className={`fixed top-0 right-0 h-full transition-transform duration-300 ease-in-out z-40 ${showSidePane ? 'translate-x-0' : 'translate-x-full'}`}>
        <RelatedDataSidePane
          isOpen={showSidePane}
          onAddItem={handleAddItem}
          onAddAll={handleAddAll}
          onClose={() => setShowSidePane(false)}
        />
      </div>
    </div>
  );
}
