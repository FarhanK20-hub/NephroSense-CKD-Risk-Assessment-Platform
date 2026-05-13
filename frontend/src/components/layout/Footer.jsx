import React from 'react';
import { Activity } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8 px-6 lg:px-12 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        {/* Col 1 */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-400" strokeWidth={2.5} />
            <span className="font-sans font-semibold text-lg">NephroSense</span>
          </div>
          <p className="text-sm text-slate-400">
            Built for clinical decision support. Powered by explainable AI.
          </p>
        </div>
        
        {/* Col 2 */}
        <div className="flex flex-col gap-3">
          <h4 className="font-semibold text-sm tracking-wider text-slate-300 uppercase">Navigation</h4>
          <a href="/" className="text-sm text-slate-400 hover:text-white transition-colors">Home</a>
          <a href="/assessment" className="text-sm text-slate-400 hover:text-white transition-colors">Risk Assessment</a>
          <a href="/bulk" className="text-sm text-slate-400 hover:text-white transition-colors">Bulk Screening</a>
        </div>

        {/* Col 3 */}
        <div className="flex flex-col gap-3">
          <h4 className="font-semibold text-sm tracking-wider text-slate-300 uppercase">Model Info</h4>
          <span className="text-sm text-slate-400">Engine: XGBoost Classifier</span>
          <span className="text-sm text-slate-400">Accuracy: 98.75%</span>
          <span className="text-sm text-slate-400">Threshold: 0.213</span>
        </div>

        {/* Col 4 */}
        <div className="flex flex-col gap-3">
          <h4 className="font-semibold text-sm tracking-wider text-slate-300 uppercase">Legal</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            This tool provides risk probabilities based on historical clinical data. It is intended to assist, not replace, clinical judgment.
          </p>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-xs text-slate-500">
          NephroSense © {new Date().getFullYear()} · Not a substitute for professional medical diagnosis.
        </p>
        <div className="flex gap-4">
          <span className="text-xs text-slate-600">v1.0.0</span>
        </div>
      </div>
    </footer>
  );
};
