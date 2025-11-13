
import React, { useState, useCallback } from 'react';
import { UploadIcon } from './Icons';

interface FileUploadProps {
    onExtract: (files: File[]) => void;
    isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onExtract, isLoading }) => {
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [dragActive, setDragActive] = useState(false);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files ? Array.from(event.target.files) : [];
        setSelectedFiles(files);
        onExtract(files);
    };

    const handleDrag = (event: React.DragEvent) => {
        event.preventDefault();
        event.stopPropagation();
        if (event.type === "dragenter" || event.type === "dragover") {
            setDragActive(true);
        } else if (event.type === "dragleave") {
            setDragActive(false);
        }
    };
    
    const handleDrop = (event: React.DragEvent) => {
        event.preventDefault();
        event.stopPropagation();
        setDragActive(false);
        const files = event.dataTransfer.files ? Array.from(event.dataTransfer.files) : [];
        setSelectedFiles(files);
        onExtract(files);
    };

    return (
        <div className="flex flex-col items-center w-full gap-4">
            <label 
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                htmlFor="file-upload" 
                className={`flex flex-col items-center justify-center w-full h-32 px-4 transition duration-300 border-2 border-dashed rounded-2xl cursor-pointer
                ${dragActive ? 'border-pink-400 bg-pink-50' : 'border-slate-300 bg-slate-100/50 hover:border-purple-400'}`}
            >
                <UploadIcon className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-sm text-center text-slate-500">
                    <span className="font-semibold text-purple-600">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-slate-400">PDF files only</p>
                <input id="file-upload" type="file" accept=".pdf" className="hidden" onChange={handleFileChange} multiple />
            </label>

            {selectedFiles.length > 0 && !isLoading && (
                <div className="w-full text-center bg-slate-100 py-2 px-4 rounded-lg border border-slate-200">
                    <p className="text-sm text-cyan-700 truncate">
                        Selected: <span className="font-bold">{selectedFiles.length} file(s)</span>
                    </p>
                </div>
            )}
            {isLoading && (
                <div className="w-full text-center bg-slate-100 py-2 px-4 rounded-lg flex items-center justify-center gap-2 border border-slate-200">
                    <svg className="animate-spin h-5 w-5 text-slate-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="text-sm font-medium text-slate-700">Processing {selectedFiles.length > 1 ? `${selectedFiles.length} files` : 'file'}...</span>
                </div>
            )}
        </div>
    );
};
