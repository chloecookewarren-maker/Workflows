import React, { useState } from 'react';
import { Plus, Search, X } from 'lucide-react';

export interface RelatedItem {
  id: string;
  name: string;
  description: string;
  type: 'trend' | 'event';
}

interface RelatedDataSidePaneProps {
  isOpen: boolean;
  onAddItem: (itemId: string) => void;
  onAddAll: (items: RelatedItem[]) => void;
  onClose: () => void;
}

// Sample related data based on the Figma design
const relatedItems: RelatedItem[] = [
  {
    id: 'window-front-left',
    name: 'WindowFrontLeft.state',
    description: 'The window opening in %',
    type: 'trend'
  },
  {
    id: 'window-front-right',
    name: 'WindowFrontRight.state', 
    description: 'The window opening in %',
    type: 'trend'
  },
  {
    id: 'window-back-left',
    name: 'WindowBackLeft.state',
    description: 'The window opening in %', 
    type: 'trend'
  },
  {
    id: 'window-back-right',
    name: 'WindowBackRight.state',
    description: 'The window opening in %',
    type: 'trend'
  },
  {
    id: 'aircon-fan',
    name: 'AirCon.fan',
    description: 'Fanspeed',
    type: 'trend'
  },
  {
    id: 'heater-heating',
    name: 'Heater.heating',
    description: 'Heating element',
    type: 'trend'
  },
  {
    id: 'wife-order-aircon',
    name: 'WifeOrder:fix AirCon',
    description: 'Sep 14th 2025: Now!! Prettyplease',
    type: 'event'
  },
  {
    id: 'alert-heater-warranty',
    name: 'Alert 1991817:Heater warantee expired',
    description: 'Sep 12th 2025: You are on your own!',
    type: 'event'
  },
  {
    id: 'alert-heater-self-mon',
    name: 'Alert 292817: Heater self_mon_alert',
    description: 'Sep 13th 2025: I´m about to die',
    type: 'event'
  },
  {
    id: 'alert-pump-pressure',
    name: 'Alert 384729: Pump pressure warning',
    description: 'Sep 15th 2025: Pressure threshold exceeded',
    type: 'event'
  },
  {
    id: 'alert-valve-malfunction',
    name: 'Alert 455891: Valve malfunction detected',
    description: 'Sep 16th 2025: Manual intervention required',
    type: 'event'
  },
  {
    id: 'alert-sensor-calibration',
    name: 'Alert 567234: Sensor calibration overdue',
    description: 'Sep 17th 2025: Accuracy compromised',
    type: 'event'
  }
];

const TrendThumbnail = () => (
  <div className="w-9 h-9 flex items-center justify-center">
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M-71 21.6212L-70.5148 18.5021C-70.4007 17.7687 -69.3515 17.7489 -69.2098 18.4775L-69.0847 19.1209C-69.0016 19.5481 -68.4204 19.6196 -68.2363 19.2252V19.2252C-68.0637 18.8554 -67.5274 18.8884 -67.4016 19.2767L-67.3344 19.484C-67.1606 20.0201 -66.383 19.9581 -66.2964 19.4013L-66.1898 18.7161C-66.0692 17.9407 -64.96 17.9198 -64.8102 18.69L-64.6742 19.3895C-64.5687 19.9319 -63.9702 20.2193 -63.4809 19.9626L-62.501 19.4483C-62.3581 19.3733 -62.1992 19.3342 -62.0378 19.3342V19.3342C-61.5606 19.3342 -61.1504 18.996 -61.0593 18.5276L-60.7901 17.1433C-60.6106 16.2199 -59.3164 16.1489 -59.037 17.0471V17.0471L-58.5932 18.4166C-58.4049 18.9974 -57.5716 18.9623 -57.4328 18.3677V18.3677C-57.2886 17.7496 -56.4101 17.7456 -56.2602 18.3623L-55.787 20.3091C-55.7602 20.4196 -55.7053 20.5214 -55.6276 20.6046V20.6046C-55.2472 21.0122 -54.5641 20.796 -54.4874 20.2437L-54.3066 18.9418C-54.1956 18.1432 -53.0373 18.1558 -52.9439 18.9567V18.9567C-52.8551 19.7179 -51.7751 19.7841 -51.5941 19.0394L-51.3878 18.1906L-50.7188 16.0403C-50.5391 15.463 -49.8073 15.2878 -49.3858 15.7214V15.7214C-49.2705 15.8399 -49.195 15.9913 -49.1696 16.1547L-48.6956 19.2014C-48.5566 20.0952 -47.3084 20.1947 -47.0295 19.3342V19.3342L-46.1146 14.433C-46.0262 13.9597 -45.6131 13.6165 -45.1316 13.6165H-44.8504H-44.4088C-44.026 13.6165 -43.6768 13.835 -43.5095 14.1793L-42.6712 15.9036L-41.6582 18.0743C-41.6223 18.1513 -41.5737 18.2217 -41.5145 18.2826V18.2826C-41.085 18.7244 -40.336 18.4981 -40.223 17.8925L-39.7705 15.4687C-39.6794 14.9805 -38.997 14.9364 -38.8439 15.4089V15.4089C-38.6943 15.8706 -38.0319 15.8427 -37.9217 15.3701L-37.7148 14.4835C-37.5581 13.8119 -36.6445 13.7095 -36.343 14.3297L-36.1764 14.6726C-36.1481 14.7307 -36.1264 14.7921 -36.1117 14.855V14.855C-35.8713 15.885 -34.3928 15.8697 -34.1909 14.8315L-33.9928 13.8125C-33.9679 13.6844 -33.9075 13.5659 -33.8185 13.4706V13.4706C-33.4307 13.0551 -32.7354 13.2546 -32.6269 13.8125L-31.7756 18.1906L-31.3898 19.8437C-31.1978 20.6669 -30.0441 20.7155 -29.7835 19.9113L-29.761 19.8418C-29.6629 19.5392 -29.3803 19.3342 -29.0621 19.3342V19.3342C-28.7447 19.3342 -28.4628 19.1296 -28.3649 18.8277V18.8277C-28.1272 18.0942 -27.0633 18.179 -26.9448 18.9409L-26.3835 22.5489C-26.3617 22.6891 -26.2955 22.8186 -26.1947 22.9184V22.9184C-25.796 23.3127 -25.1182 23.0646 -25.0683 22.5061L-24.6201 17.4953C-24.5632 16.8597 -23.6395 16.845 -23.5625 17.4786V17.4786C-23.4872 18.0984 -22.59 18.1036 -22.5075 17.4847L-22.1154 14.5445C-22.0653 14.1684 -21.6036 14.0157 -21.3391 14.2878V14.2878C-21.1173 14.5159 -20.7359 14.4514 -20.6013 14.1632L-20.52 13.989C-20.2854 13.4861 -19.5485 13.5594 -19.4174 14.0986L-18.8845 16.2913C-18.8056 16.6157 -18.3978 16.7226 -18.17 16.4785V16.4785C-17.941 16.2332 -17.531 16.3426 -17.4547 16.6694L-17.0471 18.4163C-16.8875 19.1004 -15.9014 19.0635 -15.7934 18.3693V18.3693C-15.6833 17.6619 -14.6714 17.6428 -14.5347 18.3456L-14.384 19.1209C-14.3009 19.5481 -13.7197 19.6196 -13.5356 19.2252V19.2252C-13.363 18.8554 -12.8266 18.8885 -12.7008 19.2767L-12.6336 19.484C-12.4599 20.0201 -11.6823 19.9582 -11.5957 19.4013L-11.4891 18.7161C-11.3684 17.9407 -10.2592 17.9198 -10.1095 18.69L-9.97346 19.3895C-9.86799 19.9319 -9.26951 20.2193 -8.7802 19.9626L-7.80025 19.4483C-7.65736 19.3733 -7.49841 19.3342 -7.33705 19.3342V19.3342C-6.85988 19.3342 -6.44963 18.996 -6.35855 18.5276L-6.08936 17.1433C-5.90982 16.2199 -4.6157 16.1489 -4.33625 17.0471V17.0471L-3.89242 18.4166C-3.70418 18.9974 -2.87086 18.9623 -2.73211 18.3677V18.3677C-2.58788 17.7496 -1.70939 17.7456 -1.55948 18.3623L-1.0863 20.3091C-1.05943 20.4196 -1.00453 20.5214 -0.926901 20.6046V20.6046C-0.546455 21.0122 0.136637 20.796 0.213343 20.2437L0.394169 18.9418C0.505098 18.1432 1.66343 18.1558 1.75687 18.9567V18.9567C1.84568 19.718 2.92565 19.7841 3.10666 19.0394L3.31296 18.1906L3.99215 16.0076C4.16719 15.445 4.88032 15.2743 5.29106 15.6968V15.6968C5.42076 15.8302 5.49828 16.0057 5.50952 16.1914L6.60013 34.2001L7.67123 19.3342L8.58614 14.433C8.6745 13.9597 9.08764 13.6165 9.56916 13.6165H9.85037H10.2919C10.6747 13.6165 11.0239 13.835 11.1913 14.1793L12.0295 15.9036L13.0426 18.0744C13.0785 18.1513 13.1271 18.2217 13.1863 18.2826V18.2826C13.6157 18.7244 14.3647 18.4981 14.4778 17.8925L15.276 13.6165L15.4224 12.0589C15.5358 10.854 17.2926 10.8488 17.4131 12.053L17.4374 12.2956C17.4491 12.413 17.4815 12.5273 17.533 12.6333L18.5188 14.6612C18.5508 14.7269 18.5753 14.796 18.5919 14.8671V14.8671C18.8322 15.8971 20.3079 15.8697 20.5098 14.8314L20.7079 13.8125C20.7328 13.6844 20.7932 13.5659 20.8823 13.4706V13.4706C21.27 13.0551 21.9654 13.2546 22.0738 13.8125L22.9252 18.1906L23.3109 19.8437C23.503 20.6669 24.6567 20.7155 24.9173 19.9113L24.9398 19.8418C25.0379 19.5392 25.3204 19.3342 25.6386 19.3342V25.6386C25.956 19.3342 26.2379 19.1296 26.3358 18.8277L26.3519 18.7778C26.5856 18.0568 27.6314 18.1402 27.7479 18.8891V18.8891C27.8708 19.6792 28.9976 19.7098 29.1632 18.9276L29.7018 16.3843C29.8574 15.6493 30.9216 15.696 31.0122 16.4418V16.4418C31.1064 17.2168 32.2281 17.2233 32.3313 16.4494L32.5853 14.5445C32.6355 14.1684 33.0972 14.0157 33.3617 14.2878V14.2878C33.5834 14.5159 33.9649 14.4514 34.0994 14.1632L34.1807 13.9889C34.4154 13.4861 35.1522 13.5594 35.2833 14.0986L36 17.0471" stroke="#39A263" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  </div>
);

const EventThumbnail = () => (
  <div className="w-9 h-9 flex items-center justify-center p-2.5 bg-gray-100 rounded">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fillRule="evenodd" clipRule="evenodd" d="M11.166 7.44592C11.472 7.75193 11.472 8.24807 11.166 8.55408L8.03169 11.6884C7.72568 11.9944 7.22954 11.9944 6.92354 11.6884L5.35637 10.1212C5.05036 9.81523 5.05036 9.3191 5.35637 9.01309C5.66238 8.70708 6.15852 8.70708 6.46452 9.01309L7.47761 10.0262L10.0579 7.44592C10.3639 7.13992 10.86 7.13992 11.166 7.44592Z" fill="#374151"/>
      <path fillRule="evenodd" clipRule="evenodd" d="M5.91045 1C6.31436 1 6.64179 1.32743 6.64179 1.73134V2.50448H9.35821V1.73134C9.35821 1.32743 9.68564 1 10.0896 1C10.4935 1 10.8209 1.32743 10.8209 1.73134V2.50448L12.6223 2.50448C12.8932 2.50446 13.1373 2.50445 13.3404 2.52038C13.5576 2.53741 13.7902 2.576 14.0195 2.68818C14.3512 2.85039 14.6264 3.11203 14.8008 3.4406C14.9229 3.67074 14.9648 3.90491 14.9831 4.11982C15 4.31848 15 4.55602 15 4.81408V12.6904C15 12.9485 15 13.186 14.9831 13.3847C14.9648 13.5996 14.9229 13.8337 14.8008 14.0639C14.6264 14.3924 14.3512 14.6541 14.0195 14.8163C13.7902 14.9285 13.5576 14.9671 13.3404 14.9841C13.1373 15 12.8932 15 12.6223 15H3.37771C3.10683 15 2.86275 15 2.65959 14.9841C2.44244 14.9671 2.2098 14.9285 1.98045 14.8163C1.64883 14.6541 1.37361 14.3924 1.19923 14.0639C1.07708 13.8337 1.03516 13.5996 1.01687 13.3847C0.999964 13.186 0.999982 12.9485 1 12.6904L1 4.8406C1 4.83173 1 4.82289 1 4.81408C0.999982 4.55602 0.999964 4.31848 1.01687 4.11982C1.03516 3.90491 1.07708 3.67074 1.19923 3.4406C1.37361 3.11203 1.64883 2.85039 1.98045 2.68818C2.2098 2.576 2.44244 2.53741 2.65959 2.52038C2.86274 2.50445 3.10682 2.50446 3.37769 2.50448C3.3861 2.50448 3.39453 2.50448 3.40299 2.50448H5.17911V1.73134C5.17911 1.32743 5.50654 1 5.91045 1ZM5.17911 3.96716H3.40299C3.09883 3.96716 2.91295 3.96769 2.77397 3.97859C2.66436 3.98719 2.62857 3.99981 2.62314 4.00208C2.56271 4.03164 2.51877 4.07581 2.49264 4.12368C2.48974 4.13253 2.48097 4.16533 2.47429 4.24386C2.46331 4.37291 2.46269 4.54717 2.46269 4.8406V12.6639C2.46269 12.9573 2.46331 13.1316 2.47429 13.2606C2.48097 13.3391 2.48974 13.3719 2.49264 13.3808C2.51877 13.4287 2.56271 13.4728 2.62315 13.5024C2.62857 13.5046 2.66436 13.5173 2.77397 13.5259C2.91295 13.5368 3.09883 13.5373 3.40299 13.5373H12.597C12.9012 13.5373 13.0871 13.5368 13.226 13.5259C13.3356 13.5173 13.3714 13.5047 13.3769 13.5024C13.4373 13.4728 13.4812 13.4287 13.5074 13.3808C13.5103 13.3719 13.519 13.3391 13.5257 13.2606C13.5367 13.1316 13.5373 12.9573 13.5373 12.6639V4.8406C13.5373 4.54717 13.5367 4.37291 13.5257 4.24386C13.519 4.16533 13.5103 4.13253 13.5074 4.12368C13.4812 4.07581 13.4373 4.03166 13.3768 4.0021C13.3714 3.99983 13.3356 3.98719 13.226 3.97859C13.0871 3.96769 12.9012 3.96716 12.597 3.96716H10.8209V5.24179C10.8209 5.6457 10.4935 5.97313 10.0896 5.97313C9.68564 5.97313 9.35821 5.6457 9.35821 5.24179V3.96716H6.64179V5.24179C6.64179 5.6457 6.31436 5.97313 5.91045 5.97313C5.50654 5.97313 5.17911 5.6457 5.17911 5.24179V3.96716ZM13.5064 4.12107L13.5074 4.12368L13.5064 4.12107ZM13.5064 13.3834L13.5074 13.3808L13.5064 13.3834ZM2.49264 13.3808L2.49361 13.3834L2.49264 13.3808ZM2.49264 4.12368L2.49361 4.12107L2.49264 4.12368Z" fill="#374151"/>
    </svg>
  </div>
);

const RelatedDataSidePane: React.FC<RelatedDataSidePaneProps> = ({ 
  isOpen,
  onAddItem, 
  onAddAll, 
  onClose 
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter items based on search query
  const filteredItems = relatedItems.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="w-96 h-full bg-white border-l border-gray-200 shadow-lg flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">Add Data</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        {/* Search Field */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search for data..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Related Data Section */}
        <div className="p-4">
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
            Related Data
          </div>
          
          <div className="space-y-1">
            {filteredItems.map((item) => (
              <div 
                key={item.id} 
                className="group flex items-center gap-2 p-2 rounded hover:bg-gray-50 transition-colors"
              >
                {/* Thumbnail */}
                {item.type === 'trend' ? <TrendThumbnail /> : <EventThumbnail />}
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {item.name}
                  </div>
                  <div className="text-sm text-gray-500 truncate">
                    {item.description}
                  </div>
                </div>
                
                {/* Plus Button - only visible on hover */}
                <button
                  onClick={() => onAddItem(item.id)}
                  className="flex items-center justify-center w-8 h-8 bg-gray-900 hover:bg-black rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Plus className="w-4 h-4 text-white" />
                </button>
              </div>
            ))}
          </div>
          
          {filteredItems.length === 0 && searchQuery && (
            <div className="text-center py-8 text-gray-500">
              No data found matching "{searchQuery}"
            </div>
          )}
          
          {/* Add All Button */}
          {filteredItems.length > 0 && (
            <>
              <div className="h-px bg-gray-200 my-3" />
              <button
                onClick={() => onAddAll(filteredItems)}
                className="w-full py-2 px-4 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
              >
                Add all to Chart ({filteredItems.length} items)
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RelatedDataSidePane;
