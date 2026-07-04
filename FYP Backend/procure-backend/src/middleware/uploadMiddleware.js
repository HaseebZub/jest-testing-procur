const multer = require('multer');
const path = require('path');
const FileUploadService = require('../services/FileUploadService');

/**
 * Multer configuration for file uploads
 */

// Storage configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Determine destination based on route
        let uploadPath = 'uploads/';
        
        if (req.baseUrl.includes('/rfq')) {
            uploadPath += 'rfqs/';
        } else if (req.baseUrl.includes('/bid')) {
            uploadPath += 'bids/';
        }
        
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueFilename = FileUploadService.generateFilename(file.originalname);
        cb(null, uniqueFilename);
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    // Validate file type
    if (FileUploadService.validateFileType(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only PDF, Excel, Word, and Images are allowed'), false);
    }
};

// Multer configuration
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB limit
    }
});

/**
 * Middleware for single file upload
 */
const uploadSingle = (fieldName) => {
    return (req, res, next) => {
        const uploadHandler = upload.single(fieldName);
        
        uploadHandler(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({ 
                        error: 'File too large. Maximum size is 10MB' 
                    });
                }
                return res.status(400).json({ 
                    error: `Upload error: ${err.message}` 
                });
            } else if (err) {
                return res.status(400).json({ 
                    error: err.message 
                });
            }
            next();
        });
    };
};

/**
 * Middleware for multiple file uploads
 */
const uploadMultiple = (fieldName, maxCount = 5) => {
    return (req, res, next) => {
        const uploadHandler = upload.array(fieldName, maxCount);
        
        uploadHandler(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({ 
                        error: 'One or more files are too large. Maximum size per file is 10MB' 
                    });
                }
                if (err.code === 'LIMIT_FILE_COUNT') {
                    return res.status(400).json({ 
                        error: `Too many files. Maximum is ${maxCount} files` 
                    });
                }
                return res.status(400).json({ 
                    error: `Upload error: ${err.message}` 
                });
            } else if (err) {
                return res.status(400).json({ 
                    error: err.message 
                });
            }
            next();
        });
    };
};

/**
 * Middleware to process uploaded files and add metadata to request
 */
const processUploadedFiles = (req, res, next) => {
    if (req.file) {
        req.fileMetadata = FileUploadService.processFileMetadata(req.file);
    }
    
    if (req.files && Array.isArray(req.files)) {
        req.filesMetadata = req.files.map(file => 
            FileUploadService.processFileMetadata(file)
        );
    }
    
    next();
};

module.exports = {
    upload,
    uploadSingle,
    uploadMultiple,
    processUploadedFiles
};
