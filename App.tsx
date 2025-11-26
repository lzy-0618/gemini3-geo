import React, { useState, useRef } from 'react';
import { Sparkles, Box, Settings2, Info, ChevronUp, ChevronDown, Square } from 'lucide-react';
import FileUploader from './components/FileUploader';
import OutputDisplay from './components/OutputDisplay';
import { solveMathProblem } from './services/gemini';
import { TabOption } from './types';

const App: React.FC = () => {
  // State
  const [activeTab, setActiveTab] = useState<TabOption>('custom');
  const [prompt, setPrompt] = useState<string>("解一下这道数学几何 或者 函数题，做一个网页，解题步骤能通过3D效果展示，分步骤展示，可操作");
  const [image, setImage] = useState<{ base64: string | null; mimeType: string | null }>({ base64: null, mimeType: null });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // API Configuration State
  const [isConfigOpen, setIsConfigOpen] = useState(true);
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("https://generativelanguage.googleapis.com");
  const [model, setModel] = useState("gemini-3-pro-preview");

  // Abort Controller for stopping generation
  const abortControllerRef = useRef<AbortController | null>(null);

  // Handlers
  const handleImageSelect = (base64: string | null, mimeType: string | null) => {
    setImage({ base64, mimeType });
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    // Reset previous state
    setLoading(true);
    setError(null);
    setResult(null);

    // Create new abort controller
    if (abortControllerRef.current) {
        abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const responseText = await solveMathProblem(
          prompt, 
          image.base64 || undefined, 
          image.mimeType || undefined,
          controller.signal,
          {
            apiKey: apiKey.trim(),
            baseUrl: baseUrl.trim(),
            model: model.trim()
          }
      );
      
      if (!controller.signal.aborted) {
         setResult(responseText);
      }
    } catch (err: any) {
      if (err.message !== "Request aborted" && err.message !== "已取消生成") {
        setError(err.message || "发生意外错误。");
      } else {
         setError("已取消生成");
      }
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false);
        abortControllerRef.current = null;
      }
    }
  };

  const handleStop = () => {
      if (abortControllerRef.current) {
          abortControllerRef.current.abort();
          abortControllerRef.current = null;
      }
      setLoading(false);
      setError("已取消生成");
  };

  const handleRandomProblem = () => {
    setActiveTab('random');
    setPrompt("随机生成一道关于圆和三角形的几何难题，并分步详细解答。");
    // In a real app, we might fetch a random image from a database here
    setImage({ base64: null, mimeType: null });
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
      {/* Left Sidebar - Configuration */}
      <aside className="w-80 lg:w-96 bg-white border-r border-slate-200 flex flex-col shadow-sm z-10 flex-shrink-0">
        {/* Header */}
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-2 text-blue-600 mb-2">
            <h1 className="text-xl font-bold tracking-tight">Gemini Geometry</h1>
          </div>
          <p className="text-sm text-slate-500">上传几何问题，生成 3D 交互式解题网页。</p>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Config Info */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 transition-all duration-300 ease-in-out">
            <div 
              className="flex items-center justify-between cursor-pointer select-none group"
              onClick={() => setIsConfigOpen(!isConfigOpen)}
            >
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider group-hover:text-blue-600 transition-colors">API 配置 (BASE URL, KEY, MODEL)</span>
              <span className="text-xs text-blue-500 font-medium flex items-center gap-1 hover:text-blue-600">
                {isConfigOpen ? '收起' : '展开'}
                {isConfigOpen ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
              </span>
            </div>
            
            {isConfigOpen && (
              <div className="space-y-3 mt-3 animate-in fade-in slide-in-from-top-2 duration-200">
                 <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">API Base URL</label>
                   <input
                     type="text"
                     value={baseUrl}
                     onChange={(e) => setBaseUrl(e.target.value)}
                     className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 font-mono focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:text-slate-400"
                     placeholder="https://generativelanguage.googleapis.com"
                   />
                 </div>
                 <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">Model</label>
                   <input
                     type="text"
                     value={model}
                     onChange={(e) => setModel(e.target.value)}
                     className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 font-mono focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:text-slate-400"
                     placeholder="gemini-3-pro-preview"
                   />
                 </div>
                 <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">API Key</label>
                    <div className="flex gap-2">
                      <input 
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="留空则使用默认 Key" 
                        className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500" 
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">若未填写，将使用环境变量中的默认 Key。</p>
                 </div>
                 <div className="flex items-center gap-2 pt-1">
                     <div className="w-8 h-4 bg-slate-200 rounded-full relative cursor-pointer">
                          <div className="w-4 h-4 bg-white rounded-full shadow absolute left-0 transition-all"></div>
                     </div>
                     <span className="text-xs text-slate-500">记住配置</span>
                 </div>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="p-1 bg-slate-100 rounded-lg flex text-sm font-medium">
            <button
              onClick={() => setActiveTab('custom')}
              className={`flex-1 py-2 rounded-md transition-all ${
                activeTab === 'custom' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              指定题目
            </button>
            <button
              onClick={handleRandomProblem}
              className={`flex-1 py-2 rounded-md transition-all ${
                activeTab === 'random' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              随机出题
            </button>
          </div>

          {/* Inputs */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">提示词</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full h-32 px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none shadow-sm"
                placeholder="在此输入问题..."
              />
            </div>
            
            {activeTab === 'custom' && (
               <div>
                 <FileUploader onImageSelect={handleImageSelect} />
               </div>
            )}
            
            {/* Helper Toggles */}
            <div className="flex items-center justify-center pt-2">
                <label className="flex items-center gap-2 cursor-pointer group select-none">
                   <div className="w-9 h-5 bg-slate-200 rounded-full relative flex items-center px-0.5 transition-colors peer-checked:bg-blue-600">
                       <div className="w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform"></div>
                   </div>
                   <span className="text-sm font-medium text-slate-600 group-hover:text-slate-800">使用示例图片</span>
                </label>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-200 bg-white">
            {loading ? (
                <button
                    onClick={handleStop}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-base font-bold tracking-wide text-white shadow-lg shadow-red-200 transition-all transform active:scale-[0.98] bg-red-500 hover:bg-red-600"
                >
                     <Square size={18} fill="currentColor" />
                     <span>停止生成</span>
                </button>
            ) : (
                <button
                    onClick={handleGenerate}
                    disabled={(!prompt && !image.base64)}
                    className={`
                    w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-base font-bold tracking-wide text-white shadow-lg shadow-blue-200 transition-all transform active:scale-[0.98]
                    ${(!prompt && !image.base64)
                        ? 'bg-blue-300 cursor-not-allowed' 
                        : 'bg-blue-500 hover:bg-blue-600'}
                    `}
                >
                    <Sparkles size={18} fill="currentColor" />
                    <span>开始生成</span>
                </button>
            )}
        </div>
      </aside>

      {/* Right Panel - Preview/Results */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-slate-50">
        <div className="flex-1 relative overflow-hidden">
             <OutputDisplay result={result} isLoading={loading} error={error} />
        </div>
      </main>
    </div>
  );
};

export default App;