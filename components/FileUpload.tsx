
import React, { useState, useCallback } from 'react';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  initialError?: string | null;
  disabled?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, initialError, disabled = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(initialError || null);

  const handleFileValidation = (file: File | null): boolean => {
    if (!file) {
      return false;
    }
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      setError('Định dạng file không hợp lệ. Vui lòng chọn file .doc, .docx hoặc .pdf.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    const file = event.target.files?.[0];
    if (file && handleFileValidation(file)) {
      onFileUpload(file);
    }
  };

  const handleDragEvents = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const handleDragEnter = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    if (disabled) return;
    handleDragEvents(event);
    setIsDragging(true);
  }, [handleDragEvents, disabled]);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    if (disabled) return;
    handleDragEvents(event);
    setIsDragging(false);
  }, [handleDragEvents, disabled]);

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    if (disabled) return;
    handleDragEvents(event);
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && handleFileValidation(file)) {
      onFileUpload(file);
    }
  }, [handleDragEvents, onFileUpload, disabled]);
  
  return (
    <div className="bg-white rounded-xl shadow-md p-6 sm:p-10 text-center transition-all duration-300">
      <label
        htmlFor="file-upload"
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragEvents}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg transition-colors duration-300 ${
          disabled 
            ? 'border-slate-300 bg-slate-100 cursor-not-allowed' 
            : isDragging 
            ? 'border-indigo-600 bg-indigo-50 cursor-pointer' 
            : 'border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer'
        }`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          {disabled ? (
            <>
              <div className="w-8 h-8 border-2 border-dashed rounded-full animate-spin border-slate-500 mb-4"></div>
              <p className="text-sm text-slate-600 font-semibold">Đang khởi tạo trình phân tích...</p>
              <p className="text-xs text-slate-500 mt-1">Vui lòng chờ trong giây lát.</p>
            </>
          ) : (
            <>
              <svg className="w-10 h-10 mb-4 text-slate-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
              </svg>
              <p className="mb-2 text-sm text-slate-600"><span className="font-semibold">Nhấp để tải lên</span> hoặc kéo thả file</p>
              <p className="text-xs text-slate-500">Hỗ trợ: PDF, DOC, DOCX (Tối đa 5MB)</p>
            </>
          )}
        </div>
        <input id="file-upload" type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={handleFileChange} disabled={disabled} />
      </label>
      {error && !disabled && <p className="mt-4 text-sm text-red-600 bg-red-100 p-3 rounded-lg">{error}</p>}
    </div>
  );
};

export default FileUpload;