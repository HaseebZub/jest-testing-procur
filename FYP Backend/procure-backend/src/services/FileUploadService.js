const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * File Upload Service
 * Handles file uploads for RFQs and Bids
 */
class FileUploadService {
    constructor() {
        // Ensure upload directories exist
        this.ensureDirectories();
    }

    /**
     * Ensure upload directories exist
     */
    ensureDirectories() {
        const dirs = [
            path.join(__dirname, '../../uploads'),
            path.join(__dirname, '../../uploads/rfqs'),
            path.join(__dirname, '../../uploads/bids')
        ];

        dirs.forEach(dir => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
        });
    }

    /**
     * Generate unique filename
     */
    generateFilename(originalname) {
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 8);
        const ext = path.extname(originalname);
        const name = path.basename(originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
        return `${timestamp}_${randomString}_${name}${ext}`;
    }

    /**
     * Validate file type
     */
    validateFileType(mimetype) {
        const allowedTypes = [
            'application/pdf',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'image/jpeg',
            'image/png',
            'image/jpg',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];

        return allowedTypes.includes(mimetype);
    }

    /**
     * Process uploaded file metadata
     */
    processFileMetadata(file) {
        return {
            filename: file.originalname,
            filepath: file.path.replace(/\\/g, '/'),
            filesize: file.size,
            mimetype: file.mimetype,
            uploadedAt: new Date().toISOString()
        };
    }

    /**
     * Delete file from filesystem
     */
    deleteFile(filepath) {
        try {
            if (fs.existsSync(filepath)) {
                fs.unlinkSync(filepath);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error deleting file:', error);
            return false;
        }
    }

    /**
     * Delete multiple files
     */
    deleteFiles(filepaths) {
        const results = filepaths.map(filepath => this.deleteFile(filepath));
        return results.every(result => result === true);
    }

    /**
     * Get file size in human readable format
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    }

    /**
     * Validate file size (max 10MB)
     */
    validateFileSize(size, maxSizeMB = 10) {
        const maxSizeBytes = maxSizeMB * 1024 * 1024;
        return size <= maxSizeBytes;
    }
}

module.exports = new FileUploadService();
