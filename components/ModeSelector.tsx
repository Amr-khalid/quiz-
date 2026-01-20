
import React from 'react';
import { QuestionMode } from '../types';
import { LayoutList, Shuffle, MessageSquareQuote } from 'lucide-react';

interface ModeSelectorProps {
  selectedMode: QuestionMode;
  onSelect: (mode: QuestionMode) => void;
}

const modes = [
  {
    id: QuestionMode.ORDERED,
    title: 'مود الترتيب',
    description: 'أسئلة مرتبة حسب تسلسل النص في الملف.',
    icon: <LayoutList className="w-5 h-5" />,
    color: 'blue'
  },
  {
    id: QuestionMode.RANDOM,
    title: 'المود العشوائي',
    description: 'أسئلة تغطي كافة أجزاء الملف بشكل عشوائي.',
    icon: <Shuffle className="w-5 h-5" />,
    color: 'purple'
  },
  {
    id: QuestionMode.REPHRASE,
    title: 'مود إعادة الصياغة',
    description: 'أسئلة ذكية تعتمد على الفهم والتحليل العميق.',
    icon: <MessageSquareQuote className="w-5 h-5" />,
    color: 'emerald'
  }
];

const ModeSelector: React.FC<ModeSelectorProps> = ({ selectedMode, onSelect }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => onSelect(mode.id)}
          className={`relative p-5 text-right rounded-2xl border-2 transition-all group ${
            selectedMode === mode.id
              ? 'border-blue-600 bg-blue-50/50 ring-4 ring-blue-50'
              : 'border-gray-100 hover:border-blue-200 bg-white'
          }`}
        >
          <div className={`mb-4 inline-flex p-2.5 rounded-xl ${
            selectedMode === mode.id ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-500'
          }`}>
            {mode.icon}
          </div>
          <h3 className={`font-bold text-lg mb-1 ${selectedMode === mode.id ? 'text-blue-900' : 'text-gray-800'}`}>
            {mode.title}
          </h3>
          <p className="text-sm text-gray-500 leading-relaxed">
            {mode.description}
          </p>
          
          {selectedMode === mode.id && (
            <div className="absolute top-4 left-4">
              <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></div>
            </div>
          )}
        </button>
      ))}
    </div>
  );
};

export default ModeSelector;
