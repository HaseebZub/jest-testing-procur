import React, { useState } from 'react';
import { ChevronRight, Upload, FileCheck, Database, CheckCircle } from 'lucide-react';
import CSVDropzone from '../../src/components/upload/CSVDropzone';
import ValidationResults from '../../src/components/upload/ValidationResults';
import { useCSVValidation } from '../../src/hooks/useCSVValidation';

export default function DataUpload() {
    const [currentStep, setCurrentStep] = useState(0);
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [validationResults, setValidationResults] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);

    const { validateMultipleFiles, isValidating } = useCSVValidation();

    const steps = [
        { id: 0, label: 'Upload CSV', icon: Upload },
        { id: 1, label: 'Validate Data', icon: FileCheck },
        { id: 2, label: 'Review & Confirm', icon: Database },
        { id: 3, label: 'Import Complete', icon: CheckCircle }
    ];

    const handleFilesAccepted = (files) => {
        setUploadedFiles(prev => [...prev, ...files]);
    };

    const handleAnalyze = async () => {
        if (uploadedFiles.length === 0) return;

        setIsProcessing(true);
        const results = await validateMultipleFiles(uploadedFiles);
        setValidationResults(results);
        setCurrentStep(1);
        setIsProcessing(false);
    };

    const handleConfirmImport = async () => {
        setIsProcessing(true);
        // Simulate data import
        await new Promise(resolve => setTimeout(resolve, 2000));
        setCurrentStep(3);
        setIsProcessing(false);
    };

    const handleReset = () => {
        setCurrentStep(0);
        setUploadedFiles([]);
        setValidationResults([]);
    };

    const allValid = validationResults.every(r => r.isValid);
    const totalRows = validationResults.reduce((sum, r) => sum + r.totalRows, 0);
    const validRows = validationResults.reduce((sum, r) => sum + r.validRows, 0);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Data Upload & Validation</h1>
                    <p className="text-gray-400">Upload vendor data via CSV files with automated validation</p>
                </div>
            </div>

            {/* Progress Steps */}
            <div className="glass-card p-8">
                <div className="flex items-center justify-between mb-8">
                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        const isActive = currentStep === step.id;
                        const isCompleted = currentStep > step.id;

                        return (
                            <React.Fragment key={step.id}>
                                <div className="flex flex-col items-center">
                                    <div
                                        className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isActive
                                                ? 'bg-blue-500 scale-110'
                                                : isCompleted
                                                    ? 'bg-green-500'
                                                    : 'bg-white/10'
                                            }`}
                                    >
                                        <Icon
                                            size={28}
                                            className={isActive || isCompleted ? 'text-white' : 'text-gray-400'}
                                        />
                                    </div>
                                    <p
                                        className={`mt-3 text-sm font-medium ${isActive ? 'text-white' : isCompleted ? 'text-green-400' : 'text-gray-500'
                                            }`}
                                    >
                                        {step.label}
                                    </p>
                                </div>
                                {index < steps.length - 1 && (
                                    <div className="flex-1 h-1 mx-4 bg-white/10 rounded-full relative overflow-hidden">
                                        {isCompleted && (
                                            <div className="absolute inset-0 bg-green-500 animate-progress" />
                                        )}
                                    </div>
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>

            {/* Step Content */}
            <div className="glass-card p-8">
                {/* Step 0: Upload CSV */}
                {currentStep === 0 && (
                    <div className="space-y-6">
                        <CSVDropzone onFilesAccepted={handleFilesAccepted} />

                        {uploadedFiles.length > 0 && (
                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={handleReset}
                                    className="btn-secondary"
                                >
                                    Clear All
                                </button>
                                <button
                                    onClick={handleAnalyze}
                                    disabled={isProcessing || isValidating}
                                    className="btn-primary flex items-center gap-2"
                                >
                                    {isProcessing || isValidating ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Analyzing...
                                        </>
                                    ) : (
                                        <>
                                            Analyze Data
                                            <ChevronRight size={18} />
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Step 1: Validation Results */}
                {currentStep === 1 && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-2xl font-bold text-white">Validation Results</h2>
                            <div className="text-sm text-gray-400">
                                {uploadedFiles.length} file(s) processed
                            </div>
                        </div>

                        {validationResults.map((result, index) => (
                            <ValidationResults key={index} validation={result} />
                        ))}

                        <div className="flex justify-between gap-3 pt-6 border-t border-white/10">
                            <button
                                onClick={() => setCurrentStep(0)}
                                className="btn-secondary"
                            >
                                ← Back to Upload
                            </button>
                            <button
                                onClick={() => setCurrentStep(2)}
                                disabled={!allValid}
                                className="btn-primary flex items-center gap-2"
                            >
                                Continue to Review
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Review & Confirm */}
                {currentStep === 2 && (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold text-white mb-4">Review & Confirm Import</h2>

                        <div className="grid grid-cols-3 gap-6">
                            <div className="p-6 bg-white/5 rounded-xl border border-white/10">
                                <div className="text-3xl font-bold text-white mb-2">{uploadedFiles.length}</div>
                                <div className="text-sm text-gray-400">Files to Import</div>
                            </div>
                            <div className="p-6 bg-white/5 rounded-xl border border-white/10">
                                <div className="text-3xl font-bold text-white mb-2">{totalRows}</div>
                                <div className="text-sm text-gray-400">Total Records</div>
                            </div>
                            <div className="p-6 bg-green-500/10 rounded-xl border border-green-500/30">
                                <div className="text-3xl font-bold text-green-400 mb-2">{validRows}</div>
                                <div className="text-sm text-gray-400">Valid Records</div>
                            </div>
                        </div>

                        <div className="p-6 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                            <h3 className="text-white font-semibold mb-2">Import Summary</h3>
                            <ul className="space-y-2 text-sm text-gray-300">
                                <li>• All CSV files have been validated successfully</li>
                                <li>• {validRows} vendor records will be imported to the database</li>
                                <li>• Duplicate transactions will be automatically detected and skipped</li>
                                <li>• You can review imported data after completion</li>
                            </ul>
                        </div>

                        <div className="flex justify-between gap-3 pt-6 border-t border-white/10">
                            <button
                                onClick={() => setCurrentStep(1)}
                                className="btn-secondary"
                            >
                                ← Back to Validation
                            </button>
                            <button
                                onClick={handleConfirmImport}
                                disabled={isProcessing}
                                className="btn-primary flex items-center gap-2 bg-green-600 hover:bg-green-700"
                            >
                                {isProcessing ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Importing...
                                    </>
                                ) : (
                                    <>
                                        Confirm Import
                                        <CheckCircle size={18} />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Success */}
                {currentStep === 3 && (
                    <div className="text-center py-12">
                        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle size={40} className="text-green-400" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-4">Import Successful!</h2>
                        <p className="text-gray-400 mb-8">
                            {validRows} vendor records have been imported successfully
                        </p>
                        <div className="flex justify-center gap-3">
                            <button
                                onClick={handleReset}
                                className="btn-secondary"
                            >
                                Upload More Files
                            </button>
                            <button
                                onClick={() => window.location.href = '#/vendor-analytics'}
                                className="btn-primary"
                            >
                                View Vendor Analytics
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
