import React, { useRef, useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

const DocumentUploader = ({ title, type, onUpload, data, isLoading }) => {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleUpload(file);
    };

    const handleUpload = (file) => {
        onUpload(file, type);
    };

    return (
        <div className="flex-1 min-w-[300px]">
            <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-400">{title}</h3>
                {data && <span className="text-xs text-green-400 flex items-center"><CheckCircle className="w-3 h-3 mr-1" /> Loaded</span>}
            </div>

            <div
                className={`relative group border-2 border-dashed rounded-xl p-6 transition-all duration-300 ${isDragging
                        ? 'border-blue-500 bg-blue-500/5'
                        : data
                            ? 'border-green-500/30 bg-green-500/5'
                            : 'border-gray-700 hover:border-gray-500 bg-gray-800/30'
                    }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !isLoading && fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={(e) => e.target.files[0] && handleUpload(e.target.files[0])}
                    accept=".pdf,.png,.jpg,.jpeg"
                    disabled={isLoading}
                />

                <div className="flex flex-col items-center justify-center text-center space-y-3">
                    {isLoading ? (
                        <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                    ) : data ? (
                        <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-green-400" />
                        </div>
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-700/50 group-hover:bg-gray-700 flex items-center justify-center transition-colors">
                            <Upload className="w-5 h-5 text-gray-400 group-hover:text-white" />
                        </div>
                    )}

                    <div>
                        {data ? (
                            <>
                                <p className="text-sm font-medium text-white">{data.id}</p>
                                <p className="text-xs text-gray-500">{data.date}</p>
                            </>
                        ) : (
                            <>
                                <p className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">
                                    Click to upload {type}
                                </p>
                                <p className="text-xs text-gray-500">or drag and drop PDF/Image</p>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DocumentUploader;
