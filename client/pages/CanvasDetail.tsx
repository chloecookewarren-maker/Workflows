import React, { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Plus, Share } from 'lucide-react';

interface CanvasDetailProps {
  canvasId: string;
  onBack: () => void;
}

type Tool = 'cursor' | 'grab' | 'upload';

interface ImageElement {
  id: string;
  type: 'image';
  x: number;
  y: number;
  width: number;
  height: number;
  content: string; // data URL or remote URL
  visible?: boolean; // may be hidden initially
  name?: string; // optional label (e.g., Fiat500, FiatManual)
  isStaged?: boolean; // true for staged images that appear with magic wand
}

const STORAGE_KEY = (id: string) => `canvas:${id}:elements`;

type ResizeHandle = 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'w' | 'e';

export default function CanvasDetail({ canvasId, onBack }: CanvasDetailProps) {
  const [selectedTool, setSelectedTool] = useState<Tool>('cursor');
  const [isMenuExpanded, setIsMenuExpanded] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [elements, setElements] = useState<ImageElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [isMagicBusy, setIsMagicBusy] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stagedFileInputRef = useRef<HTMLInputElement>(null);

  // Pan state
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });

  // Drag/resize state
  const [dragState, setDragState] = useState<
    | { mode: 'drag'; id: string; offsetX: number; offsetY: number }
    | { mode: 'resize'; id: string; handle: ResizeHandle; startX: number; startY: number; start: { x: number; y: number; w: number; h: number } }
    | null
  >(null);

  // Load from storage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY(canvasId));
      if (raw) {
        let parsed: ImageElement[] = JSON.parse(raw);
        const hasHidden = parsed.some((el) => el.visible === false);
        if (!hasHidden) {
          // On open (or after re-upload), only show the 'wifeorder' Resource card. Others remain saved but hidden.
          let foundIndex = parsed.findIndex((el) => /wifeorder|resource\s*card/i.test(el.name || ''));
          if (foundIndex === -1) {
            let minArea = Number.POSITIVE_INFINITY;
            let minIdx = 0;
            parsed.forEach((el, idx) => {
              const area = Math.max(1, el.width) * Math.max(1, el.height);
              if (area < minArea) { minArea = area; minIdx = idx; }
            });
            foundIndex = minIdx;
          }
          parsed = parsed.map((el, idx) => ({ ...el, visible: idx === foundIndex }));
        } else {
          // Respect saved visibility flags
          parsed = parsed.map((el) => ({ ...el, visible: el.visible ?? true }));
        }
        setElements(parsed);
      }
    } catch (_) {
      // ignore
    }
  }, [canvasId]);

  // Save to storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY(canvasId), JSON.stringify(elements));
    } catch (_) {
      // ignore
    }
  }, [canvasId, elements]);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(200, prev + 10));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(25, prev - 10));

  const scale = zoomLevel / 100;

  // Coordinate conversion from client to canvas space
  const toCanvasPoint = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - panOffset.x) / scale,
      y: (clientY - rect.top - panOffset.y) / scale,
    };
  };

  const handleToolSelect = (tool: Tool) => {
    setSelectedTool(tool);
    if (tool === 'upload') fileInputRef.current?.click();
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) return;

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });

    const img = new Image();
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.src = dataUrl;
    });

    const maxInitial = 400; // max initial width or height
    const ratio = img.width / img.height;
    let width = img.width;
    let height = img.height;
    if (width > height && width > maxInitial) {
      width = maxInitial;
      height = Math.round(width / ratio);
    } else if (height >= width && height > maxInitial) {
      height = maxInitial;
      width = Math.round(height * ratio);
    }

    // Place near center
    const rect = canvasRef.current?.getBoundingClientRect();
    const cx = rect ? rect.width / 2 : 600;
    const cy = rect ? rect.height / 2 : 400;
    const { x, y } = toCanvasPoint((rect?.left || 0) + cx, (rect?.top || 0) + cy);

    // Try to infer name from file
    const baseName = (file.name || '').toLowerCase();
    const inferredName = baseName.includes('manual')
      ? 'FiatManual'
      : baseName.includes('wifeorder') || baseName.includes('resource')
      ? 'ResourceCard'
      : baseName.includes('fiat')
      ? 'Fiat500'
      : undefined;

    // Staging mode: if exactly one visible element and it looks like the Resource card, new uploads start hidden
    const visibleEls = elements.filter((e) => e.visible ?? true);
    const resourceVisible = visibleEls.length === 1 && /wifeorder|resource\s*card/i.test(visibleEls[0].name || '');

    const el: ImageElement = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: 'image',
      x: Math.round(x - width / 2),
      y: Math.round(y - height / 2),
      width,
      height,
      content: dataUrl,
      visible: resourceVisible ? false : true,
      name: inferredName,
    };
    setElements((prev) => [...prev, el]);
    setSelectedId(el.id);
    setSelectedTool('cursor');
  };

  const handleStagedFiles = async (files: FileList | null) => {
    console.log('handleStagedFiles called with files:', files?.length);
    if (!files || !files.length) return;
    
    // Get current staged images count
    const stagedImages = elements.filter(el => el.isStaged);
    console.log('Current staged images:', stagedImages.length);
    if (stagedImages.length >= 4) {
      alert('Maximum 4 staged images allowed');
      return;
    }

    for (let i = 0; i < files.length && stagedImages.length + i < 4; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });

      const img = new Image();
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.src = dataUrl;
      });

      const maxInitial = 300; // slightly smaller for staged images
      const ratio = img.width / img.height;
      let width = img.width;
      let height = img.height;
      if (width > height && width > maxInitial) {
        width = maxInitial;
        height = Math.round(width / ratio);
      } else if (height >= width && height > maxInitial) {
        height = maxInitial;
        width = Math.round(height * ratio);
      }

      // Position staged images in different areas
      const rect = canvasRef.current?.getBoundingClientRect();
      const positions = [
        { x: 200, y: 150 },  // top-left area
        { x: 600, y: 150 },  // top-right area
        { x: 200, y: 450 },  // bottom-left area
        { x: 600, y: 450 },  // bottom-right area
      ];
      const position = positions[stagedImages.length + i] || positions[0];
      const { x, y } = toCanvasPoint((rect?.left || 0) + position.x, (rect?.top || 0) + position.y);

      // Try to infer name from file
      const baseName = (file.name || '').toLowerCase();
      const inferredName = baseName.includes('manual')
        ? 'FiatManual'
        : baseName.includes('wifeorder') || baseName.includes('resource')
        ? 'ResourceCard'
        : baseName.includes('fiat')
        ? 'Fiat500'
        : undefined;

      const el: ImageElement = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        type: 'image',
        x: Math.round(x - width / 2),
        y: Math.round(y - height / 2),
        width,
        height,
        content: dataUrl,
        visible: false, // Always start hidden for staged images
        name: inferredName,
        isStaged: true, // Mark as staged
      };
      console.log('Adding staged image:', el.name, el.id);
      setElements((prev) => [...prev, el]);
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (selectedTool === 'grab') {
      setIsPanning(true);
      setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
      return;
    }
    // Deselect when clicking empty canvas
    if (e.target === canvasRef.current) {
      setSelectedId(null);
      setShowContextMenu(false);
    }
  };

  const deleteSelectedImage = () => {
    if (selectedId) {
      setElements((prev) => prev.filter((el) => el.id !== selectedId));
      setSelectedId(null);
      setShowContextMenu(false);
    }
  };

  const handleMagicWand = () => {
    if (isMagicBusy) return;
    setIsMagicBusy(true);
    setTimeout(() => {
      setElements((prev) => {
        // Check if any staged images are currently visible
        const stagedImages = prev.filter(el => el.isStaged);
        const anyVisibleStaged = stagedImages.some(el => el.visible);
        
        console.log('Magic wand clicked:', {
          totalElements: prev.length,
          stagedImages: stagedImages.length,
          anyVisibleStaged,
          willShow: !anyVisibleStaged
        });
        
        // Toggle all staged images
        return prev.map((el) => 
          el.isStaged ? { ...el, visible: !anyVisibleStaged } : el
        );
      });
      setIsMagicBusy(false);
    }, 2000);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isPanning && selectedTool === 'grab') {
      setPanOffset({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      return;
    }

    if (dragState) {
      if (dragState.mode === 'drag') {
        const { x, y } = toCanvasPoint(e.clientX, e.clientY);
        setElements((prev) =>
          prev.map((el) =>
            el.id === dragState.id
              ? { ...el, x: Math.round(x - dragState.offsetX), y: Math.round(y - dragState.offsetY) }
              : el
          )
        );
      } else if (dragState.mode === 'resize') {
        const { startX, startY, start, id, handle } = dragState;
        const p = toCanvasPoint(e.clientX, e.clientY);
        const dx = Math.round(p.x - startX);
        const dy = Math.round(p.y - startY);
        setElements((prev) =>
          prev.map((el) => {
            if (el.id !== id) return el;
            let x = start.x;
            let y = start.y;
            let w = start.w;
            let h = start.h;
            if (handle.includes('e')) w = Math.max(10, start.w + dx);
            if (handle.includes('s')) h = Math.max(10, start.h + dy);
            if (handle.includes('w')) {
              const newW = Math.max(10, start.w - dx);
              x = start.x + (start.w - newW);
              w = newW;
            }
            if (handle.includes('n')) {
              const newH = Math.max(10, start.h - dy);
              y = start.y + (start.h - newH);
              h = newH;
            }
            return { ...el, x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h) };
          })
        );
      }
    }
  };

  const handleCanvasMouseUp = () => {
    setIsPanning(false);
    setDragState(null);
  };

  const replaceSelectedImageFromUrl = async (url?: string, ask: boolean = true) => {
    try {
      const finalUrl = url ?? (ask ? window.prompt('Paste image URL to replace the selected image') || '' : '');
      if (!finalUrl) return;
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Failed to load image URL'));
        img.src = finalUrl;
      });
      setElements((prev) => prev.map((el) => (el.id === selectedId ? { ...el, content: finalUrl, name: /wifeorder|resource\s*card/i.test(finalUrl) ? 'ResourceCard' : (/e7012c32bd294a159ceb4b3d23a7a0b0/.test(finalUrl) ? 'Fiat500' : el.name) } : el)));
      setShowContextMenu(true);
    } catch (_) {
      // ignore
    }
  };

  const startDrag = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedId(id);
    setShowContextMenu(false); // Hide context menu when starting drag
    const p = toCanvasPoint(e.clientX, e.clientY);
    const el = elements.find((it) => it.id === id);
    if (!el) return;
    setDragState({ mode: 'drag', id, offsetX: p.x - el.x, offsetY: p.y - el.y });
  };

  const handleImageClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (selectedId === id) {
      // If already selected, toggle context menu
      setShowContextMenu(!showContextMenu);
    } else {
      // Select the image and hide context menu
      setSelectedId(id);
      setShowContextMenu(false);
    }
  };

  const startResize = (e: React.MouseEvent, id: string, handle: ResizeHandle) => {
    e.stopPropagation();
    setSelectedId(id);
    const p = toCanvasPoint(e.clientX, e.clientY);
    const el = elements.find((it) => it.id === id);
    if (!el) return;
    setDragState({ mode: 'resize', id, handle, startX: p.x, startY: p.y, start: { x: el.x, y: el.y, w: el.width, h: el.height } });
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
      return;
    }
    const url = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    if (url && /^https?:\/\//i.test(url)) {
      replaceSelectedImageFromUrl(url, false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-white sidebar-content sidebar-transition">
      {/* Top Bar */}
      <div className="border-b border-[#D9D9D9] bg-white">
        <div className="flex items-center justify-between h-12 px-3">
          {/* Left content */}
          <div className="flex items-center gap-1">
            {/* Subapp icon */}
            <div className="flex items-center justify-center w-7 h-7 bg-[#F3F3F3] rounded-full p-1.5">
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M5.29501 9.55071C5.59063 9.55071 5.85157 9.35762 5.93801 9.07492L8.11427 1.95669C8.24049 1.54385 7.95049 1.12073 7.51992 1.08949L4.19766 0.848458C3.88548 0.825808 3.59895 1.02158 3.50658 1.32065L1.23353 8.6799C1.09994 9.11242 1.42328 9.55071 1.87597 9.55071H5.29501Z" fill="#A5C8FF"/>
                <path fillRule="evenodd" clipRule="evenodd" d="M12.306 14.7496C12.4251 15.178 12.1029 15.6019 11.6582 15.6019H8.26592C7.96388 15.6019 7.69891 15.4005 7.61807 15.1095L3.88235 1.66192C3.76333 1.23348 4.08553 0.80957 4.53019 0.80957H7.92237C8.22441 0.80957 8.48938 1.01096 8.57022 1.30198L12.306 14.7496Z" fill="#3C5FFB"/>
                <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M7.93656 14.4983C7.57141 14.9362 7.88279 15.6013 8.45296 15.6013H11.9901C12.2814 15.6013 12.5395 15.4138 12.6296 15.1369L15.6814 5.75032C15.7191 5.63448 15.6328 5.51562 15.511 5.51562C15.4578 5.51562 15.4073 5.53924 15.3733 5.58008L7.93656 14.4983Z" fill="#A5C8FF"/>
              </svg>
            </div>

            {/* Breadcrumbs */}
            <div className="flex items-center">
              <button onClick={onBack} className="text-sm text-black/70 hover:text-black/90 transition-colors">Canvas</button>
              <span className="text-sm text-[#D9D9D9] mx-1.5">/</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-black/90">Canvas</span>
                <button
                  onClick={() => setIsMenuExpanded(!isMenuExpanded)}
                  className={`flex items-center justify-center w-6 h-6 rounded ${isMenuExpanded ? 'bg-[rgba(74,103,251,0.08)]' : 'hover:bg-gray-100'} transition-colors`}
                >
                  {isMenuExpanded ? (
                    <ChevronUp className="w-3 h-3 text-[#3F56B5]" />
                  ) : (
                    <ChevronDown className="w-3 h-3 text-black/70" />
                  )}
                </button>
              </div>
            </div>

            {isMenuExpanded && (
              <div className="flex items-center gap-1 ml-4">
                <div className="flex items-center h-5 px-1.5 border border-[#FFD7CF] bg-[#FDF1EF] rounded">
                  <span className="text-xs font-medium text-[#451700]">RCA</span>
                </div>
                <div className="flex items-center h-5 px-1.5 border border-[#E8DAFF] bg-[#F6F2FF] rounded">
                  <span className="text-xs font-medium text-[#31135E]">Troubleshooting</span>
                </div>
                <div className="flex items-center h-5 px-1.5 bg-[rgba(83,88,127,0.08)] rounded">
                  <span className="text-xs font-medium text-black/90">+3</span>
                  <ChevronDown className="w-3 h-3 text-black/90 ml-1" />
                </div>
              </div>
            )}
          </div>

          {/* Right content */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-xs text-black/55">
              <span>Edited just now</span>
            </div>
            <div className="w-px h-4 bg-[#D9D9D9] rounded"></div>
            <button 
              onClick={() => {
                console.log('Date range button clicked - opening file input');
                stagedFileInputRef.current?.click();
              }} 
              className="flex items-center gap-1 h-7 px-2 bg-[rgba(83,88,127,0.08)] text-black/90 text-sm rounded hover:bg-[rgba(83,88,127,0.12)] transition-colors"
              title="Upload staged images (up to 4) that will appear when magic wand is clicked"
            >
              <Calendar className="w-4 h-4" />
              Date range
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1 h-7 px-2 bg-[#4A67FB] text-white text-sm font-medium rounded hover:bg-[#3B56E8] transition-colors">
              <Plus className="w-4 h-4" />
              Add data
            </button>
            <button className="flex items-center justify-center w-7 h-7 hover:bg-gray-100 rounded transition-colors">
              <Share className="w-4 h-4 text-black/70" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 flex relative">
        {/* Main Action Toolbar (Left) - 32px from navrail and bottom */}
        <div className="absolute left-8 bottom-8 z-20">
          <div className="flex flex-col p-2 gap-2 bg-white rounded-lg shadow-lg border border-gray-200">
            <div className="flex flex-col gap-1">
              <button
                onClick={() => setSelectedTool('cursor')}
                className={`flex items-center justify-center w-9 h-9 rounded ${selectedTool === 'cursor' ? 'bg-[rgba(74,103,251,0.08)]' : 'hover:bg-gray-100'} transition-colors`}
                title="Select"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5.375 1C4.89175 1 4.5 1.39175 4.5 1.875V3.625C4.5 4.10825 4.89175 4.5 5.375 4.5H7.125C7.60825 4.5 8 4.10825 8 3.625V1.875C8 1.39175 7.60825 1 7.125 1H5.375Z" fill={selectedTool === 'cursor' ? '#3F56B5' : 'black'} fillOpacity={selectedTool === 'cursor' ? '1' : '0.7'}/>
                  <path d="M12.375 1C11.8918 1 11.5 1.39175 11.5 1.875V3.625C11.5 4.10825 11.8918 4.5 12.375 4.5H14.125C14.6082 4.5 15 4.10825 15 3.625V1.875C15 1.39175 14.6082 1 14.125 1H12.375Z" fill={selectedTool === 'cursor' ? '#3F56B5' : 'black'} fillOpacity={selectedTool === 'cursor' ? '1' : '0.7'}/>
                  <path d="M8 5.375C8 4.89175 8.39175 4.5 8.875 4.5H10.625C11.1082 4.5 11.5 4.89175 11.5 5.375V7.125C11.5 7.60825 11.1082 8 10.625 8H8.875C8.39175 8 8 7.60825 8 7.125V5.375Z" fill={selectedTool === 'cursor' ? '#3F56B5' : 'black'} fillOpacity={selectedTool === 'cursor' ? '1' : '0.7'}/>
                  <path d="M1.875 4.5C1.39175 4.5 1 4.89175 1 5.375V7.125C1 7.60825 1.39175 8 1.875 8H3.625C4.10825 8 4.5 7.60825 4.5 7.125V5.375C4.5 4.89175 4.10825 4.5 3.625 4.5H1.875Z" fill={selectedTool === 'cursor' ? '#3F56B5' : 'black'} fillOpacity={selectedTool === 'cursor' ? '1' : '0.7'}/>
                  <path d="M4.5 8.875C4.5 8.39175 4.89175 8 5.375 8H7.125C7.60825 8 8 8.39175 8 8.875V10.625C8 11.1082 7.60825 11.5 7.125 11.5H5.375C4.89175 11.5 4.5 11.1082 4.5 10.625V8.875Z" fill={selectedTool === 'cursor' ? '#3F56B5' : 'black'} fillOpacity={selectedTool === 'cursor' ? '1' : '0.7'}/>
                  <path d="M12.375 8C11.8918 8 11.5 8.39175 11.5 8.875V10.625C11.5 11.1082 11.8918 11.5 12.375 11.5H14.125C14.6082 11.5 15 11.1082 15 10.625V8.875C15 8.39175 14.6082 8 14.125 8H12.375Z" fill={selectedTool === 'cursor' ? '#3F56B5' : 'black'} fillOpacity={selectedTool === 'cursor' ? '1' : '0.7'}/>
                  <path d="M8 12.375C8 11.8918 8.39175 11.5 8.875 11.5H10.625C11.1082 11.5 11.5 11.8918 11.5 12.375V14.125C11.5 14.6082 11.1082 15 10.625 15H8.875C8.39175 15 8 14.6082 8 14.125V12.375Z" fill={selectedTool === 'cursor' ? '#3F56B5' : 'black'} fillOpacity={selectedTool === 'cursor' ? '1' : '0.7'}/>
                  <path d="M1.875 11.5C1.39175 11.5 1 11.8918 1 12.375V14.125C1 14.6082 1.39175 15 1.875 15H3.625C4.10825 15 4.5 14.6082 4.5 14.125V12.375C4.5 11.8918 4.10825 11.5 3.625 11.5H1.875Z" fill={selectedTool === 'cursor' ? '#3F56B5' : 'black'} fillOpacity={selectedTool === 'cursor' ? '1' : '0.7'}/>
                </svg>
              </button>

              <button
                onClick={() => setSelectedTool('grab')}
                className={`flex items-center justify-center w-9 h-9 rounded ${selectedTool === 'grab' ? 'bg-[rgba(74,103,251,0.08)]' : 'hover:bg-gray-100'} transition-colors`}
                title="Pan"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" clipRule="evenodd" d="M2.9577 5.35307C2.79016 5.38593 2.62473 5.44336 2.46638 5.52666L2.16494 5.68526C1.44876 6.06206 1 6.80701 1 7.61906V8.7573C1 9.56995 1.40158 10.3296 2.07181 10.7848L3.6803 11.8773L3.91032 13.0325C4.13812 14.1765 5.1382 15 6.29976 15H11.0516C12.3974 15 13.4884 13.9042 13.4884 12.5525V11.6988L14.3783 9.35798C14.4293 9.22368 14.4685 9.08511 14.4953 8.94391L14.9613 6.49238C15.0085 6.24393 15.0126 5.98914 14.9733 5.73931L14.7664 4.42298C14.5827 3.25475 13.5297 2.71148 12.5898 2.87483C12.0072 1.94847 10.795 1.66552 9.87029 2.14738C9.16688 1.45481 8.04184 1.35016 7.22275 1.88535C6.04444 0.342262 3.37388 0.876492 3.0732 3.01932L3.03436 3.29609L2.9577 5.35307Z" fill="black" fillOpacity="0.7"/>
                  <path fillRule="evenodd" clipRule="evenodd" d="M6.99038 7.24946C7.3829 7.24946 7.7011 7.56907 7.7011 7.96333V11.5327C7.7011 11.9269 7.3829 12.2465 6.99038 12.2465C6.59785 12.2465 6.27965 11.9269 6.27965 11.5327V7.96333C6.27965 7.56907 6.59785 7.24946 6.99038 7.24946Z" fill="black" fillOpacity="0.7"/>
                  <path fillRule="evenodd" clipRule="evenodd" d="M10.0363 7.24946C10.4289 7.24946 10.7471 7.56907 10.7471 7.96333V11.5327C10.7471 11.9269 10.4289 12.2465 10.0363 12.2465C9.64381 12.2465 9.32561 11.9269 9.32561 11.5327V7.96333C9.32561 7.56907 9.64381 7.24946 10.0363 7.24946Z" fill="black" fillOpacity="0.7"/>
                </svg>
              </button>
            </div>

            <div className="w-4 h-0.5 bg-[#D9D9D9] rounded mx-auto"></div>

            <div className="flex flex-col gap-1">
              <button
                onClick={() => handleToolSelect('upload')}
                className={`flex items-center justify-center w-9 h-9 rounded ${selectedTool === 'upload' ? 'bg-[rgba(74,103,251,0.08)]' : 'hover:bg-gray-100'} transition-colors`}
                title="Upload image"
              >
                <Plus className="w-4 h-4 text-black/70" />
              </button>
            </div>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 bg-white p-0 relative overflow-hidden">
          <div className="w-full h-full bg-[#F8F9FA] relative overflow-hidden">
            {/* Canvas content */}
            <div
              ref={canvasRef}
              className={`w-full h-full relative workflow-canvas ${selectedTool === 'grab' ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : dragState?.mode ? 'cursor-move' : 'cursor-default'}`}
              style={{
                transform: `scale(${scale}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                transformOrigin: 'center center'
              }}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onDrop={onDrop}
              onDragOver={onDragOver}
            >
              {elements.filter((el) => el.visible ?? true).map((el) => (
                <div
                  key={el.id}
                  style={{ position: 'absolute', left: el.x, top: el.y, width: el.width, height: el.height }}
                >
                  <img
                    src={el.content}
                    alt="uploaded"
                    style={{ width: el.width, height: el.height, objectFit: 'contain', userSelect: 'none' }}
                    draggable={false}
                    onMouseDown={(e) => startDrag(e, el.id)}
                    onClick={(e) => handleImageClick(e, el.id)}
                  />
                  {selectedId === el.id && (
                    <>
                      <div style={{ position: 'absolute', inset: -1, border: '1px solid #4A67FB', pointerEvents: 'none' }} />
                      {(['nw','n','ne','e','se','s','sw','w'] as ResizeHandle[]).map((h) => {
                        const size = 8;
                        const style: React.CSSProperties = { position: 'absolute', width: size, height: size, background: '#ffffff', border: '1px solid #4A67FB', borderRadius: 2, cursor: `${h}-resize` as any };
                        if (h === 'nw') { style.left = -size/2; style.top = -size/2; }
                        if (h === 'n') { style.left = el.width/2 - size/2; style.top = -size/2; }
                        if (h === 'ne') { style.right = -size/2; style.top = -size/2; }
                        if (h === 'e') { style.right = -size/2; style.top = el.height/2 - size/2; }
                        if (h === 'se') { style.right = -size/2; style.bottom = -size/2; }
                        if (h === 's') { style.left = el.width/2 - size/2; style.bottom = -size/2; }
                        if (h === 'sw') { style.left = -size/2; style.bottom = -size/2; }
                        if (h === 'w') { style.left = -size/2; style.top = el.height/2 - size/2; }
                        return (
                          <div key={h} style={style} onMouseDown={(e) => startResize(e, el.id, h)} />
                        );
                      })}

                      {/* Context Menu */}
                      {showContextMenu && (
                        <div
                          style={{
                            position: 'absolute',
                            top: -50, // Position above the image
                            right: -8, // Align with right edge
                            display: 'inline-flex',
                            padding: '4px',
                            alignItems: 'center',
                            gap: '8px',
                            borderRadius: '6px',
                            background: '#FFF',
                            boxShadow: '0 1px 16px 4px rgba(79, 82, 104, 0.10), 0 1px 8px 0 rgba(79, 82, 104, 0.08), 0 1px 2px 0 rgba(79, 82, 104, 0.24)',
                            zIndex: 1000
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* First button group */}
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
                            <button
                              onClick={() => {
                                console.log('Magic wand button clicked');
                                handleMagicWand();
                              }}
                              style={{
                                display: 'flex',
                                height: '28px',
                                padding: '4px 6px',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: '4px',
                                borderRadius: '4px',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                opacity: isMagicBusy ? 0.6 : 1
                              }}
                              className="hover:bg-gray-100"
                              title={isMagicBusy ? "Working..." : `Magic wand - ${elements.filter(el => el.isStaged).length} staged images`}
                              disabled={isMagicBusy}
                            >
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" clipRule="evenodd" d="M12.5126 1.48737C12.2294 1.20424 11.7704 1.20424 11.4873 1.48737L1.48725 11.4874C1.20412 11.7705 1.20412 12.2295 1.48725 12.5127L3.48725 14.5127C3.77038 14.7958 4.22942 14.7958 4.51255 14.5127L14.5126 4.51268C14.7957 4.22955 14.7957 3.7705 14.5126 3.48737L12.5126 1.48737ZM11.9999 4.97472L12.9746 4.00002L11.9999 3.02533L11.0252 4.00002L11.9999 4.97472ZM9.9999 5.02533L10.9746 6.00002L3.9999 12.9747L3.02521 12L9.9999 5.02533ZM5.99998 1.27502C6.40039 1.27502 6.72498 1.59962 6.72498 2.00002C6.72498 2.336 6.99734 2.60836 7.33332 2.60836C7.73372 2.60836 8.05832 2.93295 8.05832 3.33336C8.05832 3.73376 7.73372 4.05836 7.33332 4.05836C6.99734 4.05836 6.72498 4.33072 6.72498 4.66669C6.72498 5.0671 6.40039 5.39169 5.99998 5.39169C5.59958 5.39169 5.27498 5.0671 5.27498 4.66669C5.27498 4.33072 5.00262 4.05836 4.66665 4.05836C4.26624 4.05836 3.94165 3.73376 3.94165 3.33336C3.94165 2.93295 4.26624 2.60836 4.66665 2.60836C5.00262 2.60836 5.27498 2.336 5.27498 2.00002C5.27498 1.59962 5.59958 1.27502 5.99998 1.27502ZM13.3915 8.66677C13.3915 8.26637 13.0669 7.94177 12.6665 7.94177C12.2661 7.94177 11.9415 8.26637 11.9415 8.66677C11.9415 9.00274 11.6691 9.2751 11.3332 9.2751C10.9327 9.2751 10.6082 9.5997 10.6082 10.0001C10.6082 10.4005 10.9327 10.7251 11.3332 10.7251C11.6691 10.7251 11.9415 10.9975 11.9415 11.3334C11.9415 11.7338 12.2661 12.0584 12.6665 12.0584C13.0669 12.0584 13.3915 11.7338 13.3915 11.3334C13.3915 10.9975 13.6638 10.7251 13.9998 10.7251C14.4002 10.7251 14.7248 10.4005 14.7248 10.0001C14.7248 9.5997 14.4002 9.2751 13.9998 9.2751C13.6638 9.2751 13.3915 9.00274 13.3915 8.66677Z" fill="black" fillOpacity="0.9"/>
                              </svg>
                            </button>

                            <button
                              style={{
                                display: 'flex',
                                height: '28px',
                                padding: '4px 6px',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: '4px',
                                borderRadius: '4px',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer'
                              }}
                              className="hover:bg-gray-100"
                              title="Sidebar"
                            >
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" clipRule="evenodd" d="M3.725 1C2.22002 1 1 2.22003 1 3.725V12.2744C1 13.7793 2.22003 14.9994 3.725 14.9994H12.2744C13.7793 14.9994 14.9994 13.7793 14.9994 12.2744V3.725C14.9994 2.22002 13.7793 1 12.2744 1H3.725ZM2.45 3.725C2.45 3.02084 3.02084 2.45 3.725 2.45H9.3658V13.5494H3.725C3.02084 13.5494 2.45 12.9785 2.45 12.2744V3.725ZM10.8158 13.5494H12.2744C12.9785 13.5494 13.5494 12.9785 13.5494 12.2744V3.725C13.5494 3.02084 12.9785 2.45 12.2744 2.45H10.8158V13.5494Z" fill="black" fillOpacity="0.9"/>
                              </svg>
                            </button>

                            <button
                              onClick={() => replaceSelectedImageFromUrl(undefined, true)}
                              style={{
                                display: 'flex',
                                height: '28px',
                                padding: '4px 6px',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: '4px',
                                borderRadius: '4px',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer'
                              }}
                              className="hover:bg-gray-100"
                              title="Replace from URL"
                            >
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" clipRule="evenodd" d="M3.40985 3.07407C3.41889 3.07407 3.42795 3.07407 3.43704 3.07407H5.92593C6.35548 3.07407 6.70371 3.4223 6.70371 3.85185C6.70371 4.28141 6.35548 4.62963 5.92593 4.62963H3.43704C3.13381 4.62963 2.95316 4.63023 2.81925 4.64117C2.73752 4.64785 2.70317 4.65666 2.69396 4.65952C2.64767 4.68391 2.60984 4.72174 2.58545 4.76803C2.58259 4.77724 2.57378 4.81159 2.5671 4.89332C2.55616 5.02723 2.55556 5.20788 2.55556 5.51111V12.563C2.55556 12.8662 2.55616 13.0468 2.5671 13.1807C2.57378 13.2625 2.58259 13.2968 2.58545 13.306C2.60984 13.3523 2.64767 13.3902 2.69396 13.4145C2.70317 13.4174 2.73752 13.4262 2.81925 13.4329C2.95316 13.4438 3.13381 13.4444 3.43704 13.4444H10.4889C10.7921 13.4444 10.9728 13.4438 11.1067 13.4329C11.1884 13.4262 11.2228 13.4174 11.232 13.4145C11.2783 13.3902 11.3161 13.3523 11.3405 13.306C11.3433 13.2968 11.3521 13.2625 11.3588 13.1807C11.3698 13.0468 11.3704 12.8662 11.3704 12.563V10.0741C11.3704 9.64452 11.7186 9.29629 12.1481 9.29629C12.5777 9.29629 12.9259 9.64452 12.9259 10.0741L12.9259 12.5902C12.9259 12.8572 12.926 13.1024 12.9092 13.3074C12.8912 13.5284 12.8498 13.7703 12.7281 14.0091C12.5541 14.3506 12.2765 14.6282 11.935 14.8022C11.6962 14.9239 11.4544 14.9652 11.2334 14.9833C11.0283 15 10.7831 15 10.5161 15H3.40984C3.14282 15 2.89758 15 2.69258 14.9833C2.47155 14.9652 2.22975 14.9239 1.99091 14.8022C1.64943 14.6282 1.3718 14.3506 1.19781 14.0091C1.07611 13.7703 1.03477 13.5284 1.01671 13.3074C0.999965 13.1024 0.999982 12.8572 1 12.5901L1 5.51111C1 5.50202 1 5.49296 1 5.48392C0.999982 5.2169 0.999965 4.97166 1.01671 4.76665C1.03477 4.54562 1.07611 4.30382 1.19781 4.06498C1.3718 3.7235 1.64943 3.44587 1.99091 3.27188C2.22975 3.15018 2.47155 3.10884 2.69258 3.09079C2.89759 3.07404 3.14283 3.07405 3.40985 3.07407ZM11.3395 13.3087L11.3401 13.3072L11.3395 13.3087ZM11.2346 13.4136L11.2331 13.4142L11.2346 13.4136ZM2.69128 13.4136L2.69281 13.4142L2.69128 13.4136ZM2.58582 13.3072L2.58639 13.3087L2.58582 13.3072ZM2.58639 4.76535L2.5858 4.76692L2.58639 4.76535ZM2.69285 4.65988L2.69128 4.66046L2.69285 4.65988Z" fill="black" fillOpacity="0.9"/>
                                <path fillRule="evenodd" clipRule="evenodd" d="M9.2963 1.77778C9.2963 1.34822 9.64452 1 10.0741 1H14.2222C14.6518 1 15 1.34822 15 1.77778V5.92592C15 6.35548 14.6518 6.7037 14.2222 6.7037C13.7927 6.7037 13.4444 6.35548 13.4444 5.92592V3.6555L7.51294 9.58701C7.2092 9.89075 6.71673 9.89075 6.41299 9.58701C6.10925 9.28327 6.10925 8.7908 6.41299 8.48706L12.3445 2.55556H10.0741C9.64452 2.55556 9.2963 2.20733 9.2963 1.77778Z" fill="black" fillOpacity="0.9"/>
                              </svg>
                            </button>
                          </div>

                          {/* Divider */}
                          <div style={{
                            display: 'flex',
                            width: '2px',
                            height: '16px',
                            borderRadius: '4px',
                            background: '#D9D9D9'
                          }}></div>

                          {/* Delete button */}
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
                            <button
                              onClick={deleteSelectedImage}
                              style={{
                                display: 'flex',
                                height: '28px',
                                padding: '4px 6px',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: '4px',
                                borderRadius: '4px',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer'
                              }}
                              className="hover:bg-gray-100"
                              title="Delete"
                            >
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" clipRule="evenodd" d="M6.7249 3.94177V2.72502H9.2749V3.94177H6.7249ZM5.2749 3.94177V2.66669C5.2749 2.2976 5.42152 1.94362 5.68251 1.68263C5.9435 1.42165 6.29748 1.27502 6.66657 1.27502H9.33324C9.70233 1.27502 10.0563 1.42165 10.3173 1.68263C10.5783 1.94362 10.7249 2.2976 10.7249 2.66669V3.94177H13.3333C13.7337 3.94177 14.0583 4.26637 14.0583 4.66677C14.0583 5.06709 13.7339 5.39163 13.3336 5.39177L12.7246 12.7002C12.7159 13.234 12.5001 13.7441 12.1219 14.1222C11.7359 14.5082 11.2124 14.7251 10.6665 14.7251H5.33315C4.78725 14.7251 4.26371 14.5082 3.87769 14.1222C3.49956 13.7441 3.28375 13.234 3.27509 12.7002L2.66606 5.39177C2.26592 5.39145 1.94165 5.06698 1.94165 4.66677C1.94165 4.26637 2.26624 3.94177 2.66665 3.94177H5.2749ZM4.72232 12.6066L4.12108 5.39177H11.8786L11.2773 12.6066C11.2757 12.6266 11.2748 12.6467 11.2748 12.6668C11.2748 12.8281 11.2107 12.9828 11.0966 13.0969C10.9826 13.211 10.8278 13.2751 10.6665 13.2751H5.33315C5.17181 13.2751 5.01708 13.211 4.903 13.0969C4.78891 12.9828 4.72482 12.8281 4.72482 12.6668C4.72482 12.6467 4.72399 12.6266 4.72232 12.6066ZM6.66665 6.60828C7.06706 6.60828 7.39165 6.93287 7.39165 7.33328V11.3333C7.39165 11.7337 7.06706 12.0583 6.66665 12.0583C6.26624 12.0583 5.94165 11.7337 5.94165 11.3333V7.33328C5.94165 6.93287 6.26624 6.60828 6.66665 6.60828ZM10.0582 7.33328C10.0582 6.93287 9.73356 6.60828 9.33315 6.60828C8.93275 6.60828 8.60815 6.93287 8.60815 7.33328V11.3333C8.60815 11.7337 8.93275 12.0583 9.33315 12.0583C9.73356 12.0583 10.0582 11.7337 10.0582 11.3333V7.33328Z" fill="black" fillOpacity="0.9"/>
                              </svg>
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}

              {elements.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-sm text-black/55 bg-white/60 px-3 py-2 rounded border border-gray-200 pointer-events-auto">
                    Drag & drop images here or <button onClick={() => fileInputRef.current?.click()} className="text-[#3F56B5] underline">upload</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="absolute bottom-6 right-6 z-20">
          <div className="flex items-center p-1 gap-2 bg-white rounded-lg shadow-lg border border-gray-200">
            <div className="flex items-center gap-1">
              <button onClick={handleZoomOut} className="flex items-center justify-center w-7 h-7 rounded hover:bg-gray-100 transition-colors">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" clipRule="evenodd" d="M7.08696 11.5507C9.55223 11.5507 11.5507 9.55223 11.5507 7.08696C11.5507 4.62169 9.55223 2.62319 7.08696 2.62319C4.62169 2.62319 2.62319 4.62169 2.62319 7.08696C2.62319 9.55223 4.62169 11.5507 7.08696 11.5507ZM7.08696 13.1739C8.47522 13.1739 9.75493 12.7092 10.779 11.9268L13.6145 14.7623C13.9315 15.0792 14.4453 15.0792 14.7623 14.7623C15.0792 14.4453 15.0792 13.9315 14.7623 13.6145L11.9268 10.779C12.7092 9.75493 13.1739 8.47522 13.1739 7.08696C13.1739 3.72522 10.4487 1 7.08696 1C3.72522 1 1 3.72522 1 7.08696C1 10.4487 3.72522 13.1739 7.08696 13.1739ZM5.18182 6.40002C4.80526 6.40002 4.5 6.66865 4.5 7.00002C4.5 7.3314 4.80526 7.60002 5.18182 7.60002H8.81818C9.19474 7.60002 9.5 7.3314 9.5 7.00002C9.5 6.66865 9.19474 6.40002 8.81818 6.40002H5.18182Z" fill="black" fillOpacity="0.7"/>
                </svg>
              </button>
              <span className="text-sm text-black/70 px-2">{zoomLevel}%</span>
              <button onClick={handleZoomIn} className="flex items-center justify-center w-7 h-7 rounded hover:bg-gray-100 transition-colors">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" clipRule="evenodd" d="M7.08696 11.5507C9.55223 11.5507 11.5507 9.55223 11.5507 7.08696C11.5507 4.62169 9.55223 2.62319 7.08696 2.62319C4.62169 2.62319 2.62319 4.62169 2.62319 7.08696C2.62319 9.55223 4.62169 11.5507 7.08696 11.5507ZM7.08696 13.1739C8.47522 13.1739 9.75493 12.7092 10.779 11.9268L13.6145 14.7623C13.9315 15.0792 14.4453 15.0792 14.7623 14.7623C15.0792 14.4453 15.0792 13.9315 14.7623 13.6145L11.9268 10.779C12.7092 9.75493 13.1739 8.47522 13.1739 7.08696C13.1739 3.72522 10.4487 1 7.08696 1C3.72522 1 1 3.72522 1 7.08696C1 10.4487 3.72522 13.1739 7.08696 13.1739ZM7 9.5C6.68137 9.5 6.42308 9.2417 6.42308 8.92308V7.57692H5.07692C4.7583 7.57692 4.5 7.31863 4.5 7C4.5 6.68137 4.7583 6.42308 5.07692 6.42308H6.42308V5.07692C6.42308 4.7583 6.68137 4.5 7 4.5C7.31863 4.5 7.57692 4.7583 7.57692 5.07692V6.42308H8.92308C9.2417 6.42308 9.5 6.68137 9.5 7C9.5 7.31863 9.2417 7.57692 8.92308 7.57692H7.57692V8.92308C7.57692 9.2417 7.31863 9.5 7 9.5Z" fill="black" fillOpacity="0.7"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={stagedFileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleStagedFiles(e.target.files)}
      />
    </div>
  );
}
