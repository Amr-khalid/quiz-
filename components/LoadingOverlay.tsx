
import React from 'react';
import { Loader2, BrainCircuit, FileText, Sparkles } from 'lucide-react';
import { ProcessingState } from '../types';

interface LoadingOverlayProps {
  state: ProcessingState;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ state }) => {
  if (!state.isProcessing) return null;

  const getStepDetails = () => {
    switch (state.step) {
      case 'extracting':
        return {
          icon: <FileText className="w-12 h-12 text-blue-500" />,
          title: 'جاري استخراج المحتوى...',
          description: 'نحن نقرأ صفحات الملف الخاص بك بعناية.'
        };
      case 'generating':
        return {
          icon: <BrainCircuit className="w-12 h-12 text-purple-500" />,
          title: 'الذكاء الاصطناعي يحلل النص...',
          description: 'نحن نصمم أفضل الأسئلة لاختبار فهمك.'
        };
      default:
        return {
          icon: <Sparkles className="w-12 h-12 text-emerald-500" />,
          title: 'جاري البدء...',
          description: 'برجاء الانتظار قليلاً.'
        };
    }
  };

  const details = getStepDetails();

  return (
    <div className="fixed inset-0 z-[100] bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-25"></div>
        <div className="relative bg-white shadow-xl p-6 rounded-full border border-gray-100">
          {details.icon}
        </div>
      </div>
      
      <h2 className="text-2xl font-bold text-gray-900 mb-2">{details.title}</h2>
      <p className="text-gray-500 max-w-xs mb-8">{details.description}</p>
      
      <div className="w-full max-w-xs bg-gray-100 h-2 rounded-full overflow-hidden">
        <div 
          className="h-full bg-blue-600 transition-all duration-500 ease-out"
          style={{ width: `${state.progress}%` }}
        ></div>
      </div>
      <p className="text-xs font-bold text-blue-600 mt-2 uppercase tracking-widest">{state.progress}%</p>

      <div className="mt-12 flex items-center gap-2 text-gray-400 italic text-sm">
        <Loader2 className="w-4 h-4 animate-spin" />
        برجاء عدم إغلاق الصفحة، العملية قد تستغرق بضع ثوانٍ
      </div>
    </div>
  );
};

export default LoadingOverlay;
