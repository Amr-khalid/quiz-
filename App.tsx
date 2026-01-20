
import React, { useState, useEffect, useCallback } from 'react';
import { Upload, FileUp, AlertCircle, RefreshCw, ChevronRight, FileDown, Printer, Sparkles, BookOpen, Trash2 } from 'lucide-react';
import Header from './components/Header';
import ModeSelector from './components/ModeSelector';
import QuestionCard from './components/QuestionCard';
import LoadingOverlay from './components/LoadingOverlay';
import { QuestionMode, GenerationResult, ProcessingState, Question } from './types';
import { extractTextFromPDF } from './services/pdfService';
import { generateQuestions } from './services/geminiService';

const STORAGE_KEY = 'SMART_QUIZ_SAVED_RESULT';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<QuestionMode>(QuestionMode.ORDERED);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [results, setResults] = useState<GenerationResult | null>(null);
  const [processing, setProcessing] = useState<ProcessingState>({
    isProcessing: false,
    step: 'idle',
    progress: 0
  });

  // Load saved results from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setResults(parsed);
      } catch (err) {
        console.error("Failed to parse saved results:", err);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        alert('برجاء اختيار ملف PDF فقط');
        return;
      }
      setFile(selectedFile);
      // We don't clear results here yet, allowing user to see previous result until they generate a new one
    }
  };

  const startGeneration = async () => {
    if (!file) return;

    setProcessing({ isProcessing: true, step: 'extracting', progress: 10 });
    
    try {
      const { text, pageCount } = await extractTextFromPDF(file);
      setProcessing(p => ({ ...p, step: 'generating', progress: 40 }));

      const generatedQuestions = await generateQuestions(text, mode, questionCount);
      
      setProcessing(p => ({ ...p, progress: 100 }));

      const finalResult: GenerationResult = {
        questions: generatedQuestions,
        fileName: file.name,
        totalPages: pageCount,
        mode
      };

      setTimeout(() => {
        setResults(finalResult);
        // Save to localStorage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(finalResult));
        setProcessing({ isProcessing: false, step: 'completed', progress: 100 });
      }, 500);

    } catch (err: any) {
      setProcessing({ 
        isProcessing: false, 
        step: 'error', 
        progress: 0, 
        error: err.message || 'حدث خطأ غير متوقع'
      });
    }
  };

  const reset = () => {
    setFile(null);
    setResults(null);
    setProcessing({ isProcessing: false, step: 'idle', progress: 0 });
    localStorage.removeItem(STORAGE_KEY);
  };

  const clearHistoryOnly = () => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف النتائج المحفوظة؟')) {
      reset();
    }
  };

  const printResults = () => {
    window.print();
  };

  return (
    <div className="min-h-screen pb-20 bg-gray-50/50">
      <Header />
      <LoadingOverlay state={processing} />

      <main className="max-w-4xl mx-auto px-4 py-8 md:py-16">
        
        {!results && !processing.isProcessing && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-600 text-sm font-bold mb-4">
                <Sparkles className="w-4 h-4" />
                تحويل ذكي يعتمد على الذكاء الاصطناعي
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-gray-900 tracking-tight">
                حوّل الـ <span className="text-blue-600">PDF</span> إلى اختبار <span className="text-blue-600">MCQ</span>
              </h1>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
                ارفع محاضرتك أو كتابك، وسيقوم النظام بتوليد أسئلة اختيار من متعدد دقيقة تساعدك على المذاكرة بذكاء وبسرعة.
              </p>
            </div>

            {processing.error && (
              <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600 mb-8">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="font-semibold text-sm">{processing.error}</p>
              </div>
            )}

            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-dashed border-gray-200 hover:border-blue-400 transition-all group shadow-sm">
              {!file ? (
                <div className="flex flex-col items-center justify-center py-12 text-center cursor-pointer relative">
                  <input 
                    type="file" 
                    accept=".pdf" 
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="bg-blue-50 p-6 rounded-full mb-6 group-hover:scale-110 transition-transform">
                    <Upload className="w-12 h-12 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">اضغط هنا لرفع الملف</h3>
                  <p className="text-gray-400 text-sm font-medium">يدعم ملفات PDF التعليمية حتى 20 ميجابايت</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <div className="bg-emerald-50 p-6 rounded-3xl mb-4">
                    <FileUp className="w-12 h-12 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-1">{file.name}</h3>
                  <p className="text-emerald-600 font-bold text-sm">تم اختيار الملف بنجاح</p>
                  <button 
                    onClick={() => setFile(null)}
                    className="mt-4 text-xs font-bold text-gray-400 hover:text-red-500 underline uppercase tracking-widest"
                  >
                    تغيير الملف
                  </button>
                </div>
              )}
            </div>

            {file && (
              <div className="space-y-10 animate-in zoom-in-95 duration-300">
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-6 bg-blue-600 rounded-full"></div>
                    <h2 className="text-xl font-bold text-gray-900">اختر نمط توليد الأسئلة</h2>
                  </div>
                  <ModeSelector selectedMode={mode} onSelect={setMode} />
                </div>

                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-6 bg-blue-600 rounded-full"></div>
                            <h2 className="text-xl font-bold text-gray-900">عدد أسئلة الـ MCQ</h2>
                        </div>
                        <span className="bg-blue-600 text-white px-4 py-1 rounded-full font-bold text-lg">{questionCount}</span>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                      <input 
                          type="range" 
                          min="5" 
                          max="50" 
                          step="1"
                          value={questionCount}
                          onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600 mb-4"
                      />
                      <div className="flex justify-between text-xs text-gray-400 font-bold px-1">
                          <span>5 أسئلة</span>
                          <span>25 سؤال</span>
                          <span>50 سؤال</span>
                      </div>
                    </div>
                </div>

                <button 
                  onClick={startGeneration}
                  className="w-full bg-blue-600 text-white py-5 rounded-2xl text-xl font-bold hover:bg-blue-700 active:scale-[0.98] transition-all shadow-xl shadow-blue-200 flex items-center justify-center gap-3"
                >
                  <BookOpen className="w-6 h-6" />
                  ابدأ توليد الاختبار الآن
                </button>
              </div>
            )}
          </div>
        )}

        {results && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="bg-white p-6 md:p-12 rounded-[2.5rem] border border-gray-200 shadow-xl overflow-hidden relative print:p-0 print:border-none print:shadow-none">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/40 rounded-bl-full -z-0 no-print"></div>
              
              <div className="relative z-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 border-b border-gray-100 pb-8">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-blue-600">
                      <div className="bg-blue-100 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        اختبار MCQ ذكي (محفوظ محلياً)
                      </div>
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 leading-tight">
                      {results.fileName}
                    </h2>
                    <div className="flex items-center gap-4 text-sm text-gray-500 font-bold">
                       <span className="flex items-center gap-1"><BookOpen className="w-4 h-4" /> {results.questions.length} سؤال</span>
                       <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                       <span>{results.totalPages} صفحة</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 no-print">
                    <button 
                      onClick={printResults}
                      className="flex items-center gap-2 px-5 py-3 bg-white text-gray-700 border border-gray-200 rounded-xl font-bold hover:bg-gray-50 transition-all"
                    >
                      <Printer className="w-4 h-4" />
                      طباعة
                    </button>
                    <button 
                      onClick={clearHistoryOnly}
                      className="flex items-center gap-2 px-5 py-3 bg-red-50 text-red-600 border border-red-100 rounded-xl font-bold hover:bg-red-100 transition-all"
                      title="حذف النتائج"
                    >
                      <Trash2 className="w-4 h-4" />
                      حذف
                    </button>
                    <button 
                      onClick={() => { setResults(null); setFile(null); }}
                      className="flex items-center gap-2 px-5 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all active:scale-95 shadow-lg shadow-gray-200"
                    >
                      <RefreshCw className="w-4 h-4" />
                      اختبار جديد
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-8">
                  {results.questions.map((q, idx) => (
                    <QuestionCard key={q.id} question={q} index={idx} />
                  ))}
                </div>

                <div className="mt-16 pt-12 border-t border-gray-100 flex flex-col items-center text-center space-y-6 no-print">
                  <div className="bg-gray-50 p-6 rounded-[2rem] max-w-lg border border-gray-100">
                    <h4 className="font-bold text-gray-900 mb-2">انتهيت من المراجعة؟</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      يتم حفظ نتائجك تلقائياً في هذا المتصفح. يمكنك العودة إليها في أي وقت.
                    </p>
                  </div>
                  <button 
                    onClick={() => { setResults(null); setFile(null); }}
                    className="text-blue-600 hover:text-blue-700 font-black text-sm flex items-center gap-1 group"
                  >
                    ابدأ مراجعة ملف جديد
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {!results && !processing.isProcessing && (
        <section className="bg-white border-t border-gray-100 py-20 mt-10">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-black text-gray-900 mb-4">مميزات اختباراتنا الذكية</h2>
              <div className="w-20 h-1 bg-blue-600 mx-auto rounded-full"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
              <div className="space-y-5 group">
                <div className="mx-auto bg-blue-50 w-20 h-20 flex items-center justify-center rounded-3xl group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                  <Sparkles className="w-10 h-10" />
                </div>
                <h4 className="text-xl font-bold text-gray-900">MCQ احترافي</h4>
                <p className="text-gray-500 text-sm leading-relaxed font-medium">نظام توليد أسئلة يحاكي الاختبارات الأكاديمية الرسمية مع 4 خيارات وإجابة نموذجية واحدة.</p>
              </div>
              <div className="space-y-5 group">
                <div className="mx-auto bg-emerald-50 w-20 h-20 flex items-center justify-center rounded-3xl group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
                  <RefreshCw className="w-10 h-10" />
                </div>
                <h4 className="text-xl font-bold text-gray-900">تفاعل فوري</h4>
                <p className="text-gray-500 text-sm leading-relaxed font-medium">صحح لنفسك فوراً مع شرح مفصل لكل إجابة لتعزيز الفهم وليس مجرد الحفظ.</p>
              </div>
              <div className="space-y-5 group">
                <div className="mx-auto bg-purple-50 w-20 h-20 flex items-center justify-center rounded-3xl group-hover:bg-purple-600 group-hover:text-white transition-all duration-300">
                  <FileDown className="text-purple-600 group-hover:text-white w-10 h-10" />
                </div>
                <h4 className="text-xl font-bold text-gray-900">حفظ تلقائي</h4>
                <p className="text-gray-500 text-sm leading-relaxed font-medium">يتم حفظ اختباراتك تلقائياً في ذاكرة المتصفح للوصول إليها لاحقاً دون الحاجة لإعادة التوليد.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .shadow-xl, .shadow-sm { box-shadow: none !important; }
          .border { border: 1px solid #ddd !important; }
          main { padding: 0 !important; max-width: 100% !important; }
          .rounded-[2.5rem] { border-radius: 0 !important; }
          .rounded-xl { border-radius: 4px !important; }
          .p-12 { padding: 0 !important; }
          .gap-8 { gap: 1rem !important; }
          .ring-2 { border: 2px solid #10b981 !important; box-shadow: none !important; }
        }
      `}</style>
    </div>
  );
};

export default App;
