import React, { useState, useEffect } from 'react';
import { OpticalComponent } from '../types';
import { generateComponentExplanation } from '../services/geminiService';
import { Loader2, Sparkles, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  component: OpticalComponent | null;
}

const InfoPanel: React.FC<Props> = ({ component }) => {
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAiExplanation(null);
  }, [component]);

  const handleAskAI = async () => {
    if (!component) return;
    setLoading(true);
    const text = await generateComponentExplanation(component);
    setAiExplanation(text);
    setLoading(false);
  };

  if (!component) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center border-l border-slate-700 bg-slate-800/50">
        <BookOpen size={48} className="mb-4 opacity-50" />
        <h3 className="text-xl font-semibold mb-2">原理图解详情</h3>
        <p>请点击左侧示意图中的组件<br/>查看详细功能介绍</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-800 border-l border-slate-700 overflow-hidden">
      <div className="p-6 border-b border-slate-700">
        <span className="text-xs font-bold tracking-wider text-blue-400 uppercase mb-1 block">
          {component.role}
        </span>
        <h2 className="text-2xl font-bold text-white mb-2">{component.name}</h2>
        <p className="text-slate-300 leading-relaxed text-sm">
          {component.description}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
        {!aiExplanation && !loading && (
          <div className="bg-slate-700/30 rounded-lg p-6 flex flex-col items-center justify-center text-center border border-slate-600 border-dashed">
            <Sparkles className="text-yellow-400 mb-3" size={32} />
            <h4 className="text-white font-medium mb-2">想了解更多物理原理？</h4>
            <p className="text-slate-400 text-sm mb-4">
              使用 Gemini AI 生成关于该组件在 THz-TDS 系统中作用的深度解析。
            </p>
            <button
              onClick={handleAskAI}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Sparkles size={16} />
              AI 深度解析
            </button>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <Loader2 className="animate-spin mb-3" size={32} />
            <p>正在咨询物理学专家...</p>
          </div>
        )}

        {aiExplanation && (
          <div className="prose prose-invert prose-sm max-w-none">
            <div className="flex items-center gap-2 mb-4 text-indigo-300 border-b border-indigo-500/30 pb-2">
              <Sparkles size={18} />
              <span className="font-semibold">AI 解析 (AI Explanation)</span>
            </div>
            <ReactMarkdown>{aiExplanation}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};

export default InfoPanel;