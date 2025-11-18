import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useWorkspace } from '@/context/WorkspaceContext';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function CreatePage() {
  const { setIndustrialToolsPage } = useWorkspace();
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    
    setIsGenerating(true);
    
    // Simulate generation delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsGenerating(false);
    setIndustrialToolsPage('new-view');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleGenerate();
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] flex flex-col sidebar-content sidebar-transition">
      {/* Header */}
      <div className="border-b border-gray-800 bg-[#1f1f1f]">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white">Create Dashboard</h1>
              <p className="text-sm text-gray-400">Describe what you want to build and AI will generate it for you</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-start justify-center pt-16 px-6">
        <div className="w-full max-w-3xl">
          {/* Prompt Area */}
          <div className="bg-[#2a2a2a] rounded-xl border border-gray-700 overflow-hidden">
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  What would you like to create?
                </label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Create a dashboard for monitoring industrial equipment performance with real-time metrics, alerts, and historical trends..."
                  className="min-h-[120px] bg-[#1a1a1a] border-gray-600 text-white placeholder:text-gray-500 resize-none focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  Press Ctrl+Enter to generate
                </div>
                <Button
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || isGenerating}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6"
                >
                  {isGenerating ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Generating...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      Generate Dashboard
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Example Prompts */}
          <div className="mt-8">
            <h3 className="text-sm font-medium text-gray-400 mb-4">Try these examples:</h3>
            <div className="grid gap-3">
              {[
                "Create a real-time monitoring dashboard for oil pump performance",
                "Build an asset management dashboard showing equipment health and maintenance schedules",
                "Design a production metrics dashboard with KPIs and trend analysis",
                "Generate a quality control dashboard with defect tracking and alerts"
              ].map((example, index) => (
                <button
                  key={index}
                  onClick={() => setPrompt(example)}
                  className="text-left p-4 bg-[#2a2a2a] border border-gray-700 rounded-lg hover:border-gray-600 transition-colors"
                >
                  <div className="text-sm text-gray-300">{example}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
