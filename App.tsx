import React, { useState, useCallback, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import AnalysisProgress from './components/AnalysisProgress';
import RiskReport from './components/RiskReport';
import { AppState, RiskReportData } from './types';
import { analyzeContract } from './services/geminiService';

declare global {
  interface Window {
    pdfjsLib: any;
    mammoth: any;
  }
}

// Helper function to load a script dynamically and return a promise
const loadScript = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check if script is already present to avoid re-loading
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(script);
  });
};


const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [reportData, setReportData] = useState<RiskReportData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [librariesLoaded, setLibrariesLoaded] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  // Effect to load CDN libraries dynamically and safely
  useEffect(() => {
    const pdfJsSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    const mammothJsSrc = "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js";

    Promise.all([loadScript(pdfJsSrc), loadScript(mammothJsSrc)])
      .then(() => {
        setLibrariesLoaded(true);
      })
      .catch((err) => {
        console.error("Library loading error:", err);
        setLibraryError("Không thể tải các thư viện cần thiết để phân tích file. Vui lòng kiểm tra kết nối mạng và làm mới trang.");
      });
  }, []); // Empty dependency array ensures this runs only once on mount


  const handleFileUpload = useCallback(async (file: File) => {
    setFileName(file.name);
    setAppState(AppState.ANALYZING);
    setError(null);

    try {
      const data = await analyzeContract(file);
      setReportData(data);
      setAppState(AppState.SUCCESS);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Đã xảy ra lỗi không xác định.');
      }
      setAppState(AppState.ERROR);
    }
  }, []);

  const handleReset = useCallback(() => {
    setAppState(AppState.IDLE);
    setReportData(null);
    setError(null);
    setFileName('');
  }, []);
  
  // A small effect to reset to IDLE state if there's an error, allowing user to retry.
  useEffect(() => {
    if(appState === AppState.ERROR){
      const timer = setTimeout(() => {
        setAppState(AppState.IDLE);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [appState]);

  const renderContent = () => {
     if (libraryError) {
        return (
            <div className="bg-white rounded-xl shadow-md p-6 sm:p-10 text-center">
                <p className="mt-4 text-lg text-red-600 bg-red-100 p-4 rounded-lg">{libraryError}</p>
            </div>
        );
    }

    switch (appState) {
      case AppState.IDLE:
        return <FileUpload onFileUpload={handleFileUpload} disabled={!librariesLoaded} />;
      case AppState.ANALYZING:
        return <AnalysisProgress fileName={fileName} />;
      case AppState.SUCCESS:
        return reportData && <RiskReport data={reportData} onReset={handleReset} />;
      case AppState.ERROR:
        return <FileUpload onFileUpload={handleFileUpload} initialError={error} disabled={!librariesLoaded} />;
      default:
        return <FileUpload onFileUpload={handleFileUpload} disabled={!librariesLoaded} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-5xl text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">Trợ lý AI Rà soát Hợp đồng</h1>
        <p className="text-slate-600 mt-2 text-md sm:text-lg">Tải lên hợp đồng của bạn để được phân tích rủi ro pháp lý và thương mại tức thì.</p>
      </header>
      <main className="w-full flex-grow flex items-center justify-center">
        <div className="w-full max-w-5xl">
            {renderContent()}
        </div>
      </main>
      <footer className="w-full max-w-5xl text-center mt-8 py-4 border-t border-slate-200">
          <p className="text-sm text-slate-500">&copy; 2024 - Một sản phẩm MVP được thiết kế cho mục đích trình diễn.</p>
      </footer>
    </div>
  );
};

export default App;