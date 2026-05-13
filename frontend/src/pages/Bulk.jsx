import React, { useState } from 'react';
import Papa from 'papaparse';
import { Download, FileJson, Trash2 } from 'lucide-react';
import useAppStore from '../store/useAppStore';
import { predictBulk } from '../lib/api';
import { DropZone } from '../components/bulk/DropZone';
import { ResultsTable } from '../components/bulk/ResultsTable';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';

export const Bulk = () => {
  const { bulkResults, setBulkResults } = useAppStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const processCSV = (file) => {
    setIsProcessing(true);
    setProgress(10);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transform: (value) => (value.trim() === '' ? null : value),
      complete: async (results) => {
        setProgress(40);
        try {
          const payload = results.data.map(row => {
            const { patient_id, classification, ...features } = row;
            return { patient_id, ...features };
          });
          const response = await predictBulk(payload);
          setProgress(90);
          setTimeout(() => {
            setBulkResults(response);
            setIsProcessing(false);
            setProgress(0);
          }, 600); // UI delay to show progress complete
        } catch (error) {
          alert("Failed to process bulk data. Please check CSV format.");
          setIsProcessing(false);
        }
      },
      error: () => {
        alert("Failed to parse CSV file");
        setIsProcessing(false);
      }
    });
  };

  const handleDownloadTemplate = () => {
    const headers = [
      'age','blood_pressure','specific_gravity','albumin','sugar',
      'red_blood_cells','pus_cell','pus_cell_clumps','bacteria',
      'blood_glucose_random','blood_urea','serum_creatinine',
      'sodium','potassium','hemoglobin','packed_cell_volume',
      'wbc_count','rbc_count','hypertension','diabetes_mellitus',
      'coronary_artery_disease','appetite','pedal_edema','anemia'
    ];
    // one dummy row
    const row = [48,80,1.020,1,0,0,0,0,0,121,36,1.2,135,4.5,15,44,7800,5.2,1,1,0,1,0,0];
    const csvContent = headers.join(',') + '\n' + row.join(',');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "NephroSense_Template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportCSV = () => {
    if (!bulkResults) return;
    const csv = Papa.unparse(bulkResults.map((r, idx) => ({
      patient_id  : r.patient_id || `Patient_${idx+1}`,
      probability : (r.probability * 100).toFixed(1) + '%',
      risk_level  : r.risk_level,
      prediction  : r.prediction === 1 ? 'CKD' : 'Not CKD',
      top_factor  : r.top_factor,
      clinical_guidance : r.risk_level === 'HIGH' ? 'Refer to nephrologist within 2 weeks; Order GFR; Renal ultrasound; Low-protein diet' : 'Annual screening; Maintain BP < 130/80; Stay hydrated'
    })));
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `NephroSense_BulkResults_${Date.now()}.csv`;
    a.click();
  };
  const validBulkResults = Array.isArray(bulkResults) ? bulkResults : null;
  const highRiskCount = validBulkResults?.filter(r => r.risk_level === 'HIGH').length || 0;
  const lowRiskCount = validBulkResults?.filter(r => r.risk_level === 'LOW').length || 0;

  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-base)]">
      <div className="w-full bg-white border-b border-[var(--border-default)] py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Bulk CSV Screening</h1>
            <p className="text-[var(--text-secondary)]">Upload patient panels to generate instant risk classifications.</p>
          </div>
          <Button variant="outline" onClick={handleDownloadTemplate} className="bg-white">
            <Download size={18} className="mr-2" /> Download CSV Template
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto w-full px-6 py-10 flex-1">
        
        {!validBulkResults && !isProcessing && (
          <div className="max-w-2xl mx-auto">
            <DropZone onFileSelected={processCSV} />
          </div>
        )}

        {isProcessing && (
          <div className="max-w-xl mx-auto py-20 flex flex-col items-center text-center">
            <FileJson size={48} className="text-[var(--brand-primary)] mb-6 animate-pulse" />
            <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">Processing Data...</h3>
            <p className="text-[var(--text-secondary)] mb-6">Analyzing lab values through the AI model</p>
            <ProgressBar progress={progress} className="w-full h-3 mb-2" />
            <span className="text-sm font-medium text-[var(--brand-primary)]">{progress}%</span>
          </div>
        )}

        {validBulkResults && !isProcessing && (
          <div className="flex flex-col gap-6">
            
            {/* Bulk Action Bar */}
            <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-xl border border-[var(--border-default)] shadow-sm gap-4">
              <div className="flex items-center gap-2 text-sm font-medium">
                <span className="text-[var(--text-primary)]">{validBulkResults.length} patients processed</span>
                <span className="text-[var(--border-default)]">|</span>
                <span className="text-[var(--risk-high)]">{highRiskCount} High Risk</span>
                <span className="text-[var(--border-default)]">|</span>
                <span className="text-[var(--risk-low)]">{lowRiskCount} Low Risk</span>
              </div>
              
              <div className="flex items-center gap-3 w-full md:w-auto">
                <Button variant="outline" size="sm" onClick={exportCSV} className="w-full md:w-auto text-[var(--text-secondary)]">
                  <Download size={16} className="mr-2" /> Export Full CSV
                </Button>
                <Button variant="outline" size="sm" onClick={() => setBulkResults(null)} className="w-full md:w-auto text-[var(--border-error)] border-[var(--border-error)] hover:bg-red-50">
                  <Trash2 size={16} className="mr-2" /> Clear
                </Button>
              </div>
            </div>

            <ResultsTable results={validBulkResults} />
            
          </div>
        )}
      </div>
    </div>
  );
};
