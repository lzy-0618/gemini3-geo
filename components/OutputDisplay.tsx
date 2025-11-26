import React, { useMemo } from 'react';
import { Loader2, AlertCircle, Eye, Bot, Maximize2 } from 'lucide-react';

interface OutputDisplayProps {
  result: string | null;
  isLoading: boolean;
  error: string | null;
}

const OutputDisplay: React.FC<OutputDisplayProps> = ({ result, isLoading, error }) => {
  
  // Extract pure HTML from the potential markdown code block wrapper or conversational text
  const htmlContent = useMemo(() => {
    if (!result) return '';
    
    // First, try to remove markdown code fences
    let clean = result.replace(/^```html\s*/i, '').replace(/```\s*$/, '').trim();

    // Sometimes the model outputs text before the code block.
    // We try to find the starting index of <!DOCTYPE or <html and the ending of </html>
    const htmlStartPattern = /<!DOCTYPE html|<html/i;
    const htmlEndPattern = /<\/html>/i;

    const startMatch = clean.match(htmlStartPattern);
    const endMatch = clean.match(htmlEndPattern);

    if (startMatch && endMatch) {
      // If we found both a start tag and end tag
      const startIndex = startMatch.index || 0;
      // For the end index, we need to add the length of the tag to include it
      const endIndex = (endMatch.index || 0) + endMatch[0].length;
      
      // Ensure validity (start comes before end)
      if (startIndex < endIndex) {
          return clean.substring(startIndex, endIndex);
      }
    }

    return clean;
  }, [result]);

  return (
    <div className="flex flex-col h-full bg-slate-100 relative">
      {/* Header - Sticky */}
      <div className="h-14 bg-white border-b border-slate-200 flex items-center px-6 sticky top-0 z-20 shadow-sm flex-shrink-0 justify-between">
        <div className="flex items-center gap-2">
           <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
             <Eye size={18} />
           </div>
           <span className="text-slate-700 font-bold text-sm tracking-tight">预览窗口</span>
        </div>
        {result && !isLoading && (
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Live Preview
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 relative bg-slate-50 overflow-hidden">
        
        {/* Loading State */}
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-white/80 backdrop-blur-sm animate-in fade-in duration-500">
             <div className="relative mb-8">
                <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-25"></div>
                <div className="relative bg-white p-4 rounded-full shadow-lg border border-slate-100">
                   <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                </div>
             </div>
             <h3 className="text-lg font-bold text-slate-700 mb-2">正在构建解题应用</h3>
             <p className="text-slate-500 text-sm max-w-xs text-center leading-relaxed">
               AI 正在编写 HTML、渲染 MathJax 公式并构建 Three.js 交互场景...
             </p>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center p-8 bg-slate-50">
            <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex flex-col items-center text-center max-w-md shadow-sm">
              <div className="bg-white p-3 rounded-full shadow-sm mb-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">生成失败</h3>
              <p className="text-slate-600 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!result && !isLoading && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
             <div className="w-24 h-24 bg-white rounded-3xl shadow-sm border border-slate-200 flex items-center justify-center mb-6">
                <Bot size={48} className="text-slate-300" />
             </div>
             <h2 className="text-xl font-bold text-slate-600 mb-2">准备就绪</h2>
             <p className="text-slate-500 text-sm max-w-xs text-center">
               Gemini 将为您生成一个包含 3D 演示和详细文档的完整网页。
             </p>
          </div>
        )}

        {/* Content Render - Full HTML Iframe */}
        {result && (
          <iframe 
            srcDoc={htmlContent}
            title="Generated Solution App"
            className="w-full h-full border-none bg-white"
            allowFullScreen
            sandbox="allow-scripts allow-forms allow-popups allow-modals allow-same-origin allow-presentation"
          />
        )}
      </div>
    </div>
  );
};

export default OutputDisplay;