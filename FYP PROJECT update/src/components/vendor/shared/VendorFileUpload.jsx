import React, { useRef } from 'react';
import { Upload, X, FileText } from 'lucide-react';

/**
 * File upload component with drag-and-drop and validation
 * Supports PDF, DOC, DOCX, XLSX file types
 */
export function VendorFileUpload({
    label,
    name,
    onFileSelect,
    accept = '.pdf,.doc,.docx,.xlsx',
    maxSizeMB = 10,
    error,
    required = false,
    currentFile = null,
    onRemove,
    className = ''
}) {
    const fileInputRef = useRef(null);
    const [dragActive, setDragActive] = React.useState(false);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (file) => {
        // Validate file size
        const maxSizeBytes = maxSizeMB * 1024 * 1024;
        if (file.size > maxSizeBytes) {
            alert(`File size must be less than ${maxSizeMB}MB`);
            return;
        }

        // Validate file type
        const allowedTypes = accept.split(',').map(t => t.trim());
        const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
        if (!allowedTypes.includes(fileExtension)) {
            alert(`File type must be one of: ${accept}`);
            return;
        }

        console.log('✅ File selected:', file.name);
        onFileSelect(file);
    };

    const handleClick = (e) => {
        e?.stopPropagation();
        console.log('🖱️ Upload area clicked');
        if (fileInputRef.current) {
            // Reset value to ensure onChange fires even if same file selected
            fileInputRef.current.value = '';
            fileInputRef.current.click();
        }
    };

    return (
        <div className={`vendor-form-group ${className}`}>
            {label && (
                <label className="vendor-form-label">
                    {label}
                    {required && <span className="vendor-required">*</span>}
                </label>
            )}

            {currentFile ? (
                <div className="vendor-file-preview">
                    <FileText size={20} />
                    <span className="vendor-file-name">{currentFile.name || currentFile}</span>
                    {onRemove && (
                        <button
                            type="button"
                            onClick={onRemove}
                            className="vendor-file-remove"
                            aria-label="Remove file"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
            ) : (
                <div
                    className={`vendor-file-upload-area ${dragActive ? 'drag-active' : ''} ${error ? 'vendor-input-error' : ''}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={handleClick}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        name={name}
                        accept={accept}
                        onChange={handleChange}
                        className="vendor-file-input-hidden"
                    />
                    <Upload size={24} className="vendor-upload-icon" />
                    <p className="vendor-upload-text">
                        Drag and drop or <span className="vendor-upload-link">browse</span>
                    </p>
                    <p className="vendor-upload-hint">
                        Accepted: {accept} (max {maxSizeMB}MB)
                    </p>
                </div>
            )}

            {error && <span className="vendor-error-message">{error}</span>}
        </div>
    );
}

export default VendorFileUpload;
