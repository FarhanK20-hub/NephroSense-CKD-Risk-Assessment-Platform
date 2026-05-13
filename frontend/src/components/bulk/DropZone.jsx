import React, { useCallback, useState } from 'react';
import { UploadCloud, CheckCircle2, FileJson } from 'lucide-react';

export const DropZone = ({ onFileSelected }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState(null);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setIsDragging(true);
    else if (e.type === "dragleave") setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.name.endsWith('.csv')) {
        setFile(droppedFile);
        onFileSelected(droppedFile);
      } else {
        alert("Please upload a .csv file");
      }
    }
  }, [onFileSelected]);

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        onFileSelected(selectedFile);
      }
    }
  };

  return (
    <div 
      className={`w-full min-h-[16rem] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-6 transition-all duration-200 ${
        isDragging 
          ? 'border-[var(--brand-primary)] bg-[var(--brand-light)]' 
          : file 
            ? 'border-[var(--risk-low)] bg-[var(--risk-low-bg)]'
            : 'border-[var(--border-default)] hover:border-[var(--brand-primary)] bg-[var(--bg-card)]'
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      {!file ? (
        <>
          <motion-icon className={`text-[var(--text-muted)] mb-4 transition-transform duration-200 ${isDragging ? 'scale-110 text-[var(--brand-primary)]' : ''}`}>
            <UploadCloud size={48} />
          </motion-icon>
          <p className="text-lg font-medium text-[var(--text-primary)] mb-1">
            {isDragging ? 'Release to upload' : 'Drop patient CSV file here'}
          </p>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            <label className="text-[var(--brand-primary)] underline cursor-pointer hover:text-[var(--brand-hover)]">
              or click to select file
              <input type="file" className="hidden" accept=".csv" onChange={handleChange} />
            </label>
          </p>
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mt-auto">
            <FileJson size={14} /> Accepts .csv only
          </div>
        </>
      ) : (
        <>
          <CheckCircle2 size={48} className="text-[var(--risk-low)] mb-4" />
          <p className="text-lg font-medium text-[var(--text-primary)] mb-1">
            {file.name}
          </p>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            {(file.size / 1024).toFixed(2)} KB
          </p>
          <label className="text-sm text-[var(--brand-primary)] underline cursor-pointer hover:text-[var(--brand-hover)]">
            Change file
            <input type="file" className="hidden" accept=".csv" onChange={handleChange} />
          </label>
        </>
      )}
    </div>
  );
};
