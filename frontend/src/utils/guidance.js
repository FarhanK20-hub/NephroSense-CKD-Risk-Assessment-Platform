export const getDynamicGuidance = (riskLevel, topFactor) => {
  if (riskLevel === 'LOW') {
    return {
      clinical: [
        'Annual kidney function screening (eGFR & urinalysis)',
        'Maintain BP < 130/80 mmHg',
        'Routine blood glucose monitoring',
        'Avoid excessive NSAID use'
      ],
      lifestyle: [
        'Stay well hydrated (2-3L/day unless contraindicated)',
        'Maintain healthy weight and active lifestyle',
        'Balanced diet with moderate sodium',
        'Smoking cessation if applicable'
      ]
    };
  }

  // Base HIGH risk guidance
  const clinical = ['Refer to nephrologist within 2 weeks', 'Order GFR (eGFR) confirmatory test'];
  const lifestyle = ['Monitor fluid intake and daily weights'];

  // Add dynamic guidance based on the primary driving factor
  switch (topFactor) {
    case 'blood_pressure':
    case 'hypertension':
      clinical.push('Strict BP monitoring — target < 130/80 mmHg');
      clinical.push('Consider ACE inhibitor or ARB therapy');
      lifestyle.push('DASH diet and restrict sodium intake < 2g/day');
      break;
    case 'serum_creatinine':
    case 'blood_urea':
      clinical.push('Renal ultrasound recommended');
      clinical.push('Avoid nephrotoxic medications (NSAIDs, certain antibiotics)');
      lifestyle.push('Low-protein diet consultation (0.6-0.8 g/kg/day)');
      break;
    case 'sugar':
    case 'blood_glucose_random':
    case 'diabetes_mellitus':
      clinical.push('Endocrinology consult for strict glycemic control');
      clinical.push('Monitor HbA1c closely');
      lifestyle.push('Diabetic meal planning and sugar restriction');
      break;
    case 'albumin':
      clinical.push('Evaluate for proteinuria');
      clinical.push('Start ACE inhibitor/ARB to delay CKD progression');
      lifestyle.push('Moderate protein restriction');
      break;
    case 'hemoglobin':
    case 'packed_cell_volume':
    case 'anemia':
    case 'rbc_count':
      clinical.push('Assess iron profile (TSAT, Ferritin)');
      clinical.push('Consider Erythropoiesis-Stimulating Agent (ESA) therapy');
      lifestyle.push('Iron-rich foods or supplementation if deficient');
      break;
    case 'potassium':
      clinical.push('Monitor for hyperkalemia; check ECG if K+ > 6.0');
      lifestyle.push('Strict potassium-restricted diet');
      break;
    case 'sodium':
      clinical.push('Monitor basic metabolic panel (BMP)');
      lifestyle.push('Strict sodium restriction < 2g/day');
      break;
    case 'pedal_edema':
      clinical.push('Evaluate for fluid overload; consider loop diuretics');
      lifestyle.push('Strict sodium restriction and leg elevation');
      break;
    default:
      clinical.push('Monitor basic metabolic panel (BMP)');
      lifestyle.push('Low-protein diet consultation');
      lifestyle.push('Restrict sodium intake < 2g/day');
      break;
  }

  return { clinical, lifestyle };
};
