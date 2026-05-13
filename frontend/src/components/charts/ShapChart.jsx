import React from 'react';
import { motion } from 'framer-motion';

const FEATURE_LABELS = {
  'serum_creatinine'   : 'Serum Creatinine',
  'hemoglobin'         : 'Hemoglobin',
  'specific_gravity'   : 'Specific Gravity',
  'albumin'            : 'Albumin',
  'blood_urea'         : 'Blood Urea',
  'packed_cell_volume' : 'Packed Cell Volume',
  'blood_glucose_random':'Blood Glucose',
  'sodium'             : 'Sodium',
  'potassium'          : 'Potassium',
  'rbc_count'          : 'RBC Count',
  'wbc_count'          : 'WBC Count',
  'creatinine_urea_ratio':'Creatinine/Urea Ratio',
  'anemia_flag'        : 'Anemia Flag',
  'sodium_potassium_ratio':'Sodium/Potassium Ratio',
  'electrolyte_imbalance':'Electrolyte Imbalance',
  'age'                : 'Age',
  'blood_pressure'     : 'Blood Pressure',
  'sugar'              : 'Sugar',
  'red_blood_cells'    : 'Red Blood Cells',
  'pus_cell'           : 'Pus Cell',
  'pus_cell_clumps'    : 'Pus Cell Clumps',
  'bacteria'           : 'Bacteria',
  'hypertension'       : 'Hypertension',
  'diabetes_mellitus'  : 'Diabetes Mellitus',
  'coronary_artery_disease':'Coronary Artery Disease',
  'appetite'           : 'Appetite',
  'pedal_edema'        : 'Pedal Edema',
  'anemia'             : 'Anemia'
};

export const ShapChart = ({ shapValues, inputValues }) => {
  const entries = Object.entries(shapValues);
  
  // Find max absolute SHAP to scale the chart width (using 50% max per side)
  const maxAbsVal = Math.max(...entries.map(([_, val]) => Math.abs(val)), 0.001);

  return (
    <div className="w-full flex flex-col gap-3">
      {entries.map(([feature, val], index) => {
        const isPositive = val > 0;
        // Width % = (|shap| / maxAbsVal) * 50
        const widthPercent = (Math.abs(val) / maxAbsVal) * 50;
        
        const cleanName = FEATURE_LABELS[feature] || feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        const inputValue = inputValues[feature];
        const displayValue = inputValue !== undefined && inputValue !== "" ? inputValue : '-';

        return (
          <div key={feature} className="flex flex-col relative group">
            <div className="flex justify-between text-xs font-medium mb-1 z-10 px-1">
              <span className="text-[var(--text-primary)]">{cleanName}</span>
              <span className="text-[var(--text-secondary)] font-mono">
                {displayValue}
              </span>
            </div>
            
            <div className="h-6 w-full relative flex items-center bg-[var(--bg-subtle)] rounded-md overflow-hidden">
              {/* Center Line */}
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[var(--border-default)] z-10" />
              
              {/* Left Bar (Negative SHAP / protective) */}
              <div className="absolute right-1/2 w-1/2 h-full flex justify-end">
                {!isPositive && (
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${widthPercent * 2}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.05, ease: "easeOut" }}
                    className="h-full bg-[var(--risk-low)] opacity-80"
                  />
                )}
              </div>
              
              {/* Right Bar (Positive SHAP / risk increasing) */}
              <div className="absolute left-1/2 w-1/2 h-full flex justify-start">
                {isPositive && (
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${widthPercent * 2}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.05, ease: "easeOut" }}
                    className="h-full bg-[var(--risk-high)] opacity-80"
                  />
                )}
              </div>
            </div>

            {/* Tooltip */}
            <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-slate-800 text-white text-[10px] rounded pointer-events-none whitespace-nowrap z-20">
              Impact: {val > 0 ? '+' : ''}{val.toFixed(3)}
            </div>
          </div>
        );
      })}
    </div>
  );
};
