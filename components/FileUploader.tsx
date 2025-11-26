import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface FileUploaderProps {
  onImageSelect: (base64: string | null, mimeType: string | null) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onImageSelect }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setPreview(result);
      onImageSelect(result, file.type);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    onImageSelect(null, null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />

      <div
        onClick={triggerUpload}
        className={`
          relative flex flex-col items-center justify-center w-full h-48 
          border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200
          ${preview 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-blue-400'}
        `}
      >
        {preview ? (
          <div className="relative w-full h-full p-2">
            <img 
              src={preview} 
              alt="Problem Preview" 
              className="w-full h-full object-contain rounded-lg"
            />
            <button
              onClick={clearImage}
              className="absolute top-3 right-3 bg-white/90 p-1 rounded-full shadow-md hover:bg-red-50 text-red-500 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-slate-500">
            <Upload className="w-10 h-10 mb-3 text-slate-400" />
            <p className="mb-2 text-sm font-medium text-center">
              点击或拖拽上传题目图片
            </p>
            <p className="text-xs text-slate-400">
              支持 JPG, PNG, WebP
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUploader;