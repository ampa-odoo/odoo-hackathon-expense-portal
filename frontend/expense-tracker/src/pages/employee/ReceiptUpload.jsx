import React, { useState, useRef } from 'react';
import {
  Button,
  Typography,
  IconButton,
  LinearProgress,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  PhotoCamera as CameraIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  PictureAsPdf as PdfIcon,
  Image as ImageIcon,
} from '@mui/icons-material';

/**
 * ReceiptUpload Component
 * Handles file upload for receipt images and PDFs
 */
const ReceiptUpload = ({ onFileUpload, currentFile, currentUrl }) => {
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  // Supported file types
  const supportedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'];
  const maxFileSize = 10 * 1024 * 1024; // 10MB

  // Validate file
  const validateFile = (file) => {
    if (!file) return 'No file selected';
    
    if (file.size > maxFileSize) {
      return 'File size must be less than 10MB';
    }
    
    if (!supportedTypes.includes(file.type)) {
      return 'File must be an image (JPEG, PNG, GIF) or PDF';
    }
    
    return null;
  };

  // Handle file selection
  const handleFileSelect = (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    simulateUpload(file);
  };

  // Simulate file upload with progress
  const simulateUpload = async (file) => {
    setUploadProgress(0);
    
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          onFileUpload(file);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  // Handle drag and drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  // Handle file input change
  const handleFileInputChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  // Handle file removal
  const handleRemoveFile = () => {
    onFileUpload(null);
    setUploadProgress(0);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Get file icon
  const getFileIcon = (file) => {
    if (!file) return <ImageIcon />;
    
    if (file.type === 'application/pdf') {
      return <PdfIcon className="text-red-600" />;
    }
    return <ImageIcon className="text-indigo-600" />;
  };

  return (
    <div>
      {/* File Upload Area */}
      {!currentFile && !currentUrl ? (
        <div
          className={`p-6 text-center border-2 border-dashed rounded-xl transition-all duration-300 cursor-pointer ${
            dragOver
              ? 'border-indigo-500 bg-indigo-50'
              : 'border-gray-300 bg-gray-50 hover:border-indigo-500 hover:bg-indigo-50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={supportedTypes.join(',')}
            onChange={handleFileInputChange}
            className="hidden"
          />
          
          <UploadIcon className="text-gray-400 text-5xl mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Upload Receipt
          </h3>
          <p className="text-sm text-gray-500 mb-2">
            Drag and drop your receipt here or click to browse
          </p>
          <p className="text-xs text-gray-400">
            Supports: JPEG, PNG, GIF, PDF (Max 10MB)
          </p>
          
          <div className="mt-4 flex flex-col sm:flex-row justify-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors duration-200"
            >
              <UploadIcon className="mr-2" fontSize="small" />
              Choose File
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                alert('Camera functionality would be implemented here');
              }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors duration-200"
            >
              <CameraIcon className="mr-2" fontSize="small" />
              Take Photo
            </button>
          </div>
        </div>
      ) : (
        // File Preview
        <div className="p-4 bg-white rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center flex-1">
              {getFileIcon(currentFile)}
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {currentFile?.name || 'Uploaded Receipt'}
                </p>
                <p className="text-xs text-gray-500">
                  {currentFile?.size ? `${(currentFile.size / 1024 / 1024).toFixed(2)} MB` : 'File uploaded'}
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              {currentUrl && (
                <button
                  type="button"
                  onClick={() => window.open(currentUrl, '_blank')}
                  className="p-2 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-100 rounded-full transition-colors duration-200"
                  title="View Receipt"
                >
                  <ViewIcon fontSize="small" />
                </button>
              )}
              <button
                type="button"
                onClick={handleRemoveFile}
                className="p-2 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition-colors duration-200"
                title="Remove Receipt"
              >
                <DeleteIcon fontSize="small" />
              </button>
            </div>
          </div>
          
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="mt-3">
              <LinearProgress variant="determinate" value={uploadProgress} />
              <p className="mt-1 text-xs text-gray-500">
                Uploading... {uploadProgress}%
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mt-3 p-4 bg-red-100 text-red-800 rounded-lg">
          {error}
        </div>
      )}

      {/* Upload Guidelines */}
      <div className="mt-3">
        <p className="text-sm font-medium text-gray-700">
          📋 <strong>Tips for better OCR results:</strong>
        </p>
        <p className="text-sm text-gray-500">• Ensure receipt is clearly visible and well-lit</p>
        <p className="text-sm text-gray-500">• Avoid shadows and glare</p>
        <p className="text-sm text-gray-500">• Include the entire receipt in the image</p>
      </div>
    </div>
  );
};

export default ReceiptUpload;