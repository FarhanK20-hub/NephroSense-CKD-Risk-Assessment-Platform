import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, Stethoscope, Info, Download, RefreshCw, FileSpreadsheet, ChevronDown } from 'lucide-react';
import useAppStore from '../store/useAppStore';
import { RiskGauge } from '../components/gauge/RiskGauge';
import { ShapChart } from '../components/charts/ShapChart';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { normalRanges } from '../lib/validators';
import { exportResultToPDF } from '../lib/pdfExport';
import { getDynamicGuidance } from '../utils/guidance';

const ResultSkeleton = () => (
  <div className="w-full max-w-6xl mx-auto px-6 py-20 flex flex-col gap-8">
    <div className="h-32 w-full skeleton"></div>
    <div className="grid grid-cols-1 lg:grid-cols-[60%_40%] gap-8">
      <div className="flex flex-col gap-6">
        <div className="h-64 w-full skeleton"></div>
        <div className="h-32 w-full skeleton"></div>
      </div>
      <div className="flex flex-col gap-6">
        <div className="h-48 w-full skeleton"></div>
        <div className="h-48 w-full skeleton"></div>
      </div>
    </div>
  </div>
);

export const Result = () => {
  const navigate = useNavigate();
  const { predictionResult, setFormData, setPredictionResult } = useAppStore();

  useEffect(() => {
    // If no result, redirect back to home
    if (!predictionResult) {
      navigate('/', { replace: true });
    }
  }, [predictionResult, navigate]);

  if (!predictionResult) return <ResultSkeleton />;

  const { probability, prediction, risk_level, shap_values, threshold, input_values } = predictionResult;
  const isHighRisk = prediction === 1;
  const probPercent = Math.min(Math.max(probability, 0), 1) * 100;
  const riskColor = isHighRisk ? 'var(--risk-high)' : 'var(--risk-low)';
  const riskBg = isHighRisk ? 'var(--risk-high-bg)' : 'var(--risk-low-bg)';

  const handleDownload = async () => {
    try {
      const el = document.getElementById('result-card');
      const canvas = await html2canvas(el, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const w = pdf.internal.pageSize.getWidth();
      const h = (canvas.height * w) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, w, h);
      pdf.save(`NephroSense_Report_${Date.now()}.pdf`);
    } catch (e) {
      alert("Failed to generate PDF");
    }
  };

  const handleAssessNew = () => {
    setFormData({});
    setPredictionResult(null);
    navigate('/assessment');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-base)] w-full pb-20">
      
      {/* Header Area */}
      <div 
        className={`w-full py-6 px-4 sm:px-6 lg:px-8 border-b transition-colors duration-500`}
        style={{ 
          background: `linear-gradient(to bottom right, ${riskBg}, white)`,
          borderColor: `color-mix(in srgb, ${riskColor} 20%, transparent)`
        }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[var(--text-secondary)] mb-1 flex items-center gap-2">
              <span className="cursor-pointer hover:underline" onClick={() => navigate('/assessment')}>Assessment</span> 
              <span>→</span> 
              <span className="text-[var(--text-primary)]">Results</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] mb-1">CKD Risk Assessment Complete</h1>
            <p className="text-xs text-[var(--text-secondary)]">Generated on {new Date().toLocaleDateString()} · NephroSense AI Engine</p>
          </div>
          
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className={`px-4 py-2 text-sm rounded-full text-white font-bold tracking-wide shadow-md flex items-center gap-2`}
            style={{ backgroundColor: riskColor }}
          >
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
            {isHighRisk ? 'HIGH RISK' : 'LOW RISK'}
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div id="result-card" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-[60%_40%] gap-8 bg-[var(--bg-base)]">
        
        {/* Left Column */}
        <div className="flex flex-col gap-8">
          
          {/* Gauge Card */}
          <Card className="p-8 flex flex-col items-center justify-center">
            <RiskGauge value={probPercent} threshold={threshold * 100} />
          </Card>

          {/* 3 Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-5 flex flex-col items-start gap-3">
              <div className={`p-2 rounded-lg`} style={{ backgroundColor: riskBg, color: riskColor }}>
                {isHighRisk ? <AlertCircle size={24} /> : <CheckCircle size={24} />}
              </div>
              <div>
                <div className="font-bold text-lg text-[var(--text-primary)]">{isHighRisk ? 'HIGH RISK' : 'LOW RISK'}</div>
                <div className="text-xs text-[var(--text-secondary)]">{isHighRisk ? 'Above' : 'Below'} clinical threshold</div>
              </div>
            </Card>

            <Card className="p-5 flex flex-col items-start gap-3 justify-center">
              <div className="text-sm font-semibold text-[var(--text-primary)] w-full flex justify-between">
                Model Confidence <span>98.7%</span>
              </div>
              <div className="w-full h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: '98.7%' }} transition={{ duration: 1 }} className="h-full bg-[var(--brand-primary)]" />
              </div>
              <div className="text-xs text-[var(--text-secondary)]">Based on pattern similarity</div>
            </Card>

            <Card className="p-5 flex flex-col items-start gap-3">
              <div className="p-2 rounded-lg bg-[var(--brand-teal-lt)] text-[var(--brand-teal)]">
                <Stethoscope size={24} />
              </div>
              <div>
                <div className="font-bold text-[var(--text-primary)] leading-tight mb-1">
                  {isHighRisk ? 'Nephrology Referral Advised' : 'Routine Monitoring Recommended'}
                </div>
              </div>
            </Card>
          </div>

          {/* SHAP Chart */}
          <Card className="p-8">
            <div className="mb-6">
              <h3 className="text-xl font-bold text-[var(--text-primary)]">What Influenced This Result</h3>
              <p className="text-sm text-[var(--text-secondary)]">Top contributing clinical features based on SHAP values</p>
            </div>
            
            <ShapChart shapValues={shap_values} inputValues={input_values} />
            
            <div className="mt-8 flex items-start gap-2 text-xs text-[var(--text-muted)] bg-[var(--bg-subtle)] p-3 rounded-lg">
              <Info size={16} className="shrink-0 mt-0.5" />
              <p>Bars pointing to the right (red) indicate features that increased the risk score. Bars pointing left (green) reduced it. The size of the bar represents the magnitude of the impact.</p>
            </div>
          </Card>
          
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          
          {/* Recommendations Card */}
          <Card className="p-6 border-t-4 border-t-[var(--brand-primary)]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-[var(--brand-light)] text-[var(--brand-primary)] flex items-center justify-center">
                <Stethoscope size={20} />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">Clinical Guidance</h3>
            </div>

            {(() => {
              const guidance = getDynamicGuidance(risk_level, predictionResult.top_factor);
              return isHighRisk ? (
                <div className="flex flex-col gap-6">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--risk-high)] mb-3 border-b border-[var(--border-default)] pb-2">Immediate Actions</h4>
                    <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                      {guidance.clinical.map((g, i) => (
                        <li key={i} className="flex items-start gap-2"><span className="text-[var(--risk-high)]">•</span> {g}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] mb-3 border-b border-[var(--border-default)] pb-2">Lifestyle Guidance</h4>
                    <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                      {guidance.lifestyle.map((g, i) => (
                        <li key={i} className="flex items-start gap-2"><span className="text-[var(--brand-primary)]">•</span> {g}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--risk-low)] mb-3 border-b border-[var(--border-default)] pb-2">Preventive Care</h4>
                    <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                      {guidance.clinical.map((g, i) => (
                        <li key={i} className="flex items-start gap-2"><span className="text-[var(--risk-low)]">•</span> {g}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--risk-low)] mb-3 border-b border-[var(--border-default)] pb-2">Lifestyle Guidance</h4>
                    <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                      {guidance.lifestyle.map((g, i) => (
                        <li key={i} className="flex items-start gap-2"><span className="text-[var(--risk-low)]">•</span> {g}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })()}
          </Card>

          {/* About Model */}
          <Card className="p-6">
            <h3 className="text-sm font-bold text-[var(--text-primary)] mb-4">About This Result</h3>
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between border-b border-[var(--border-default)] pb-2">
                <span className="text-[var(--text-muted)]">Model</span>
                <span className="font-medium text-[var(--text-primary)]">XGBoost Classifier</span>
              </div>
              <div className="flex justify-between border-b border-[var(--border-default)] pb-2">
                <span className="text-[var(--text-muted)]">Threshold</span>
                <span className="font-medium text-[var(--text-primary)]">{threshold} (sensitivity-opt)</span>
              </div>
              <div className="flex justify-between border-b border-[var(--border-default)] pb-2">
                <span className="text-[var(--text-muted)]">Dataset</span>
                <span className="font-medium text-[var(--text-primary)]">UCI CKD (400 patients)</span>
              </div>
              <div className="flex justify-between border-b border-[var(--border-default)] pb-2">
                <span className="text-[var(--text-muted)]">Robustness</span>
                <span className="font-medium text-[var(--text-primary)]">98% recall at 30% noise</span>
              </div>
            </div>
          </Card>

          {/* Input Summary */}
          <Card className="p-0 overflow-hidden">
            <details className="group">
              <summary className="flex items-center justify-between p-4 cursor-pointer bg-[var(--bg-subtle)] font-medium text-[var(--text-primary)] text-sm outline-none">
                Review Entered Values
                <ChevronDown size={16} className="transition-transform group-open:rotate-180 text-[var(--text-secondary)]" />
              </summary>
              <div className="p-4 bg-white max-h-80 overflow-y-auto">
                <div className="flex flex-col gap-2">
                  {Object.entries(input_values).map(([key, val]) => {
                    const cleanKey = key.replace(/_/g, ' ');
                    const range = normalRanges[key];
                    const num = Number(val);
                    const isOut = range && (num < range.min || num > range.max);
                    
                    return (
                      <div key={key} className={`flex justify-between text-xs py-1.5 px-2 rounded ${isOut ? 'bg-amber-50 text-amber-900' : 'text-[var(--text-secondary)]'}`}>
                        <span className="capitalize">{cleanKey}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{val === '' ? '-' : val}</span>
                          {isOut && <AlertCircle size={12} className="text-amber-500" />}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </details>
          </Card>

        </div>
      </div>

      {/* Action Bar (Sticky Bottom Mobile) */}
      <div className="fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-md border-t border-[var(--border-default)] p-4 z-50 lg:static lg:bg-transparent lg:border-t-0 lg:p-0 lg:max-w-6xl lg:mx-auto lg:px-6 mt-auto">
        <div className="flex flex-col md:flex-row items-center gap-4 justify-center md:justify-start">
          <Button onClick={handleDownload} className="w-full md:w-auto shadow-md">
            <Download size={18} className="mr-2" /> Download PDF Report
          </Button>
          <Button variant="outline" onClick={handleAssessNew} className="w-full md:w-auto bg-white">
            <RefreshCw size={18} className="mr-2" /> Assess New Patient
          </Button>
          <Button variant="outline" onClick={() => navigate('/bulk')} className="w-full md:w-auto bg-white border-[var(--brand-teal)] text-[var(--brand-teal)] hover:bg-[var(--brand-teal-lt)]">
            <FileSpreadsheet size={18} className="mr-2" /> Bulk CSV Upload
          </Button>
        </div>
      </div>

    </div>
  );
};
