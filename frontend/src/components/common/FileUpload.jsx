import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  LinearProgress,
  IconButton,
  Chip,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  InsertDriveFile as FileIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  Description as DocIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';

const FileUpload = ({
  accept = {
    'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
    'application/pdf': ['.pdf'],
    'application/msword': ['.doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  },
  maxSize = 5 * 1024 * 1024, // 5MB default
  maxFiles = 1,
  onUpload,
  onDelete,
  uploadUrl,
  multiple = false,
  title = 'Upload File',
  description = 'Drag and drop your file here, or click to select',
  value = [],
  error = false,
  helperText = '',
  disabled = false,
}) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);

  const onDrop = useCallback(
    async (acceptedFiles, rejectedFiles) => {
      // Handle rejected files
      if (rejectedFiles.length > 0) {
        const errors = rejectedFiles.map((file) => {
          if (file.errors[0].code === 'file-too-large') {
            return `${file.file.name} is too large. Max size: ${maxSize / 1024 / 1024}MB`;
          }
          if (file.errors[0].code === 'file-invalid-type') {
            return `${file.file.name} has invalid file type`;
          }
          return file.errors[0].message;
        });
        setUploadError(errors.join(', '));
        return;
      }

      setUploadError(null);
      
      if (!multiple && acceptedFiles.length > 1) {
        acceptedFiles = [acceptedFiles[0]];
      }

      const newFiles = acceptedFiles.map((file) => ({
        id: Math.random().toString(36).substr(2, 9),
        file,
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
        progress: 0,
        status: 'pending',
      }));

      if (multiple) {
        setFiles((prev) => [...prev, ...newFiles]);
      } else {
        setFiles(newFiles);
      }

      // Auto-upload if uploadUrl is provided
      if (uploadUrl) {
        for (const file of newFiles) {
          await handleUpload(file);
        }
      }
    },
    [multiple, maxSize, uploadUrl]
  );

  const handleUpload = async (fileItem) => {
    setUploading(true);
    setUploadProgress(0);
    
    try {
      const formData = new FormData();
      formData.append('file', fileItem.file);

      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return prev;
          }
          return prev + 10;
        });
      }, 100);

      // Call upload API
      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
      });

      clearInterval(interval);
      setUploadProgress(100);

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();

      // Update file status
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileItem.id
            ? { ...f, status: 'success', url: data.url, progress: 100 }
            : f
        )
      );

      // Call onUpload callback
      if (onUpload) {
        onUpload(data);
      }

      setTimeout(() => setUploadProgress(0), 500);
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error.message);
      
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileItem.id ? { ...f, status: 'error', progress: 0 } : f
        )
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id) => {
    setFiles((prev) => {
      const fileToDelete = prev.find((f) => f.id === id);
      if (fileToDelete?.preview) {
        URL.revokeObjectURL(fileToDelete.preview);
      }
      return prev.filter((f) => f.id !== id);
    });

    if (onDelete) {
      onDelete(id);
    }
  };

  const handleClearAll = () => {
    files.forEach((file) => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview);
      }
    });
    setFiles([]);
    setUploadError(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    maxFiles,
    multiple,
    disabled: uploading || disabled,
  });

  const getFileIcon = (file) => {
    if (file.type?.startsWith('image/')) {
      return <ImageIcon />;
    }
    if (file.type === 'application/pdf') {
      return <PdfIcon />;
    }
    if (file.type?.includes('word') || file.name?.endsWith('.doc') || file.name?.endsWith('.docx')) {
      return <DocIcon />;
    }
    return <FileIcon />;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Box>
      {/* Dropzone */}
      <Paper
        {...getRootProps()}
        sx={{
          p: 3,
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : error ? 'error.main' : 'grey.300',
          borderRadius: 2,
          bgcolor: isDragActive ? 'action.hover' : 'background.paper',
          cursor: uploading || disabled ? 'not-allowed' : 'pointer',
          opacity: uploading || disabled ? 0.7 : 1,
          transition: 'all 0.2s',
          '&:hover': {
            borderColor: 'primary.main',
            bgcolor: 'action.hover',
          },
        }}
      >
        <input {...getInputProps()} />
        <Box sx={{ textAlign: 'center' }}>
          <CloudUploadIcon
            sx={{
              fontSize: 48,
              color: isDragActive ? 'primary.main' : 'text.secondary',
              mb: 1,
            }}
          />
          <Typography variant="h6" gutterBottom>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            {description}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Supported formats: {Object.values(accept).flat().join(', ')}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Max size: {maxSize / 1024 / 1024}MB
          </Typography>
        </Box>
      </Paper>

      {/* Error Message */}
      {(uploadError || error) && (
        <Alert severity="error" sx={{ mt: 2 }} onClose={() => setUploadError(null)}>
          {uploadError || helperText}
        </Alert>
      )}

      {/* Upload Progress */}
      {uploading && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress variant="determinate" value={uploadProgress} />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Uploading... {uploadProgress}%
          </Typography>
        </Box>
      )}

      {/* File List */}
      {files.length > 0 && (
        <Paper variant="outlined" sx={{ mt: 2 }}>
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle2">
              {files.length} {files.length === 1 ? 'File' : 'Files'} Selected
            </Typography>
            <Button size="small" color="error" onClick={handleClearAll}>
              Clear All
            </Button>
          </Box>
          <List dense sx={{ maxHeight: 300, overflow: 'auto' }}>
            {files.map((file) => (
              <ListItem key={file.id} divider>
                <ListItemIcon>
                  {file.preview ? (
                    <Box
                      component="img"
                      src={file.preview}
                      alt={file.file.name}
                      sx={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 1 }}
                    />
                  ) : (
                    getFileIcon(file.file)
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                        {file.file.name}
                      </Typography>
                      <Chip
                        label={formatFileSize(file.file.size)}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  }
                  secondary={
                    file.status === 'success' ? (
                      <Typography variant="caption" color="success.main">
                        Uploaded successfully
                      </Typography>
                    ) : file.status === 'error' ? (
                      <Typography variant="caption" color="error.main">
                        Upload failed
                      </Typography>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        Ready to upload
                      </Typography>
                    )
                  }
                />
                <ListItemSecondaryAction>
                  {file.status === 'success' ? (
                    <CheckCircleIcon color="success" fontSize="small" />
                  ) : file.status === 'error' ? (
                    <ErrorIcon color="error" fontSize="small" />
                  ) : (
                    <IconButton
                      edge="end"
                      size="small"
                      onClick={() => handleDelete(file.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {/* Upload Button */}
      {uploadUrl && files.some((f) => f.status === 'pending') && (
        <Button
          fullWidth
          variant="contained"
          sx={{ mt: 2 }}
          onClick={() => files.forEach((f) => f.status === 'pending' && handleUpload(f))}
          disabled={uploading}
        >
          {uploading ? 'Uploading...' : 'Upload Files'}
        </Button>
      )}
    </Box>
  );
};

export default FileUpload;