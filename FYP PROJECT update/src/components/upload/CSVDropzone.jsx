import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, AlertCircle, CheckCircle, FileText } from 'lucide-react';

export default function CSVDropzone({ onFilesAccepted, maxFiles = 5, maxSize = 10485760 }) {
    const [files, setFiles] = useState([]);
    const [errors, setErrors] = useState([]);

    const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
        setErrors([]);

        // Handle rejected files
        if (rejectedFiles.length > 0) {
            const newErrors = rejectedFiles.map(rejection => ({
                file: rejection.file.name,
                errors: rejection.errors.map(e => e.message).join(', ')
            }));
            setErrors(newErrors);
        }

        // Handle accepted files
        if (acceptedFiles.length > 0) {
            const newFiles = acceptedFiles.map(file => ({
                file,
                id: Math.random().toString(36).substr(2, 9),
                name: file.name,
                size: file.size,
                status: 'pending'
            }));

            setFiles(prev => [...prev, ...newFiles]);
            onFilesAccepted(newFiles);
        }
    }, [onFilesAccepted]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'text/csv': ['.csv'],
            'application/vnd.ms-excel': ['.csv']
        },
        maxFiles,
        maxSize,
        multiple: true
    });

    const removeFile = (id) => {
        setFiles(prev => prev.filter(f => f.id !== id));
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <div className="space-y-4">
            {/* Dropzone */}
            <div
                {...getRootProps()}
                className={`relative border-2 border-dashed rounded-2xl p-12 transition-all cursor-pointer ${isDragActive
                        ? 'border-blue-500 bg-blue-500/10 scale-[1.02]'
                        : 'border-white/20 hover:border-white/40 hover:bg-white/5'
                    }`}
            >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center justify-center text-center">
                    <div className={`p-4 rounded-full mb-4 transition-all ${isDragActive ? 'bg-blue-500/20 scale-110' : 'bg-white/10'
                        }`}>
                        <Upload size={40} className={isDragActive ? 'text-blue-400' : 'text-white/60'} />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">
                        {isDragActive ? 'Drop files here' : 'Upload CSV Files'}
                    </h3>
                    <p className="text-gray-400 mb-4">
                        Drag and drop your CSV files here, or click to browse
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>• CSV files only</span>
                        <span>• Max {maxFiles} files</span>
                        <span>• Max {formatFileSize(maxSize)} per file</span>
                    </div>
                </div>
            </div>

            {/* Error Messages */}
            {errors.length > 0 && (
                <div className="space-y-2">
                    {errors.map((error, index) => (
                        <div key={index} className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                            <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-red-300 font-medium">{error.file}</p>
                                <p className="text-sm text-red-400/80">{error.errors}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Uploaded Files List */}
            {files.length > 0 && (
                <div className="space-y-3">
                    <h4 className="text-white font-semibold flex items-center gap-2">
                        <FileText size={18} />
                        Uploaded Files ({files.length})
                    </h4>
                    {files.map((file) => (
                        <div
                            key={file.id}
                            className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/8 transition-colors"
                        >
                            <div className="flex items-center gap-3 flex-1">
                                <div className="p-2 bg-green-500/20 rounded-lg">
                                    <File size={20} className="text-green-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-white font-medium truncate">{file.name}</p>
                                    <p className="text-sm text-gray-400">{formatFileSize(file.size)}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {file.status === 'pending' && (
                                        <span className="px-3 py-1 bg-yellow-500/20 text-yellow-300 text-xs rounded-full">
                                            Pending
                                        </span>
                                    )}
                                    {file.status === 'validated' && (
                                        <CheckCircle size={20} className="text-green-400" />
                                    )}
                                    {file.status === 'error' && (
                                        <AlertCircle size={20} className="text-red-400" />
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={() => removeFile(file.id)}
                                className="p-2 ml-3 hover:bg-red-500/20 rounded-lg transition-colors group"
                            >
                                <X size={18} className="text-gray-400 group-hover:text-red-400" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
