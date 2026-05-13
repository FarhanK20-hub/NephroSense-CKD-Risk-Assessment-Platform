import { z } from 'zod';

export const assessmentSchema = z.object({
  // Step 1
  age: z.coerce.number({ invalid_type_error: 'Age is required' }).min(1, 'Must be at least 1').max(120, 'Must be 120 or less'),
  blood_pressure: z.coerce.number({ invalid_type_error: 'Required' }).min(40).max(250),
  
  // Step 2
  specific_gravity: z.coerce.number({ invalid_type_error: 'Required' }),
  albumin: z.coerce.number({ invalid_type_error: 'Required' }).min(0).max(5),
  sugar: z.coerce.number({ invalid_type_error: 'Required' }).min(0).max(5),
  red_blood_cells: z.string({ invalid_type_error: 'Required' }), 
  pus_cell: z.string({ invalid_type_error: 'Required' }),
  pus_cell_clumps: z.string({ invalid_type_error: 'Required' }),
  bacteria: z.string({ invalid_type_error: 'Required' }),
  blood_glucose_random: z.coerce.number({ invalid_type_error: 'Required' }).min(20).max(1000),
  
  // Step 3
  blood_urea: z.coerce.number({ invalid_type_error: 'Required' }).min(1).max(500),
  serum_creatinine: z.coerce.number({ invalid_type_error: 'Required' }).min(0.1).max(50),
  sodium: z.coerce.number({ invalid_type_error: 'Required' }).min(100).max(200),
  potassium: z.coerce.number({ invalid_type_error: 'Required' }).min(2).max(10),
  hemoglobin: z.coerce.number({ invalid_type_error: 'Required' }).min(3).max(25),
  packed_cell_volume: z.coerce.number({ invalid_type_error: 'Required' }).min(10).max(70),
  wbc_count: z.coerce.number({ invalid_type_error: 'Required' }).min(1000).max(30000),
  rbc_count: z.coerce.number({ invalid_type_error: 'Required' }).min(1).max(10),
  
  // Step 4
  hypertension: z.string({ invalid_type_error: 'Required' }),
  diabetes_mellitus: z.string({ invalid_type_error: 'Required' }),
  coronary_artery_disease: z.string({ invalid_type_error: 'Required' }),
  appetite: z.string({ invalid_type_error: 'Required' }),
  pedal_edema: z.string({ invalid_type_error: 'Required' }),
  anemia: z.string({ invalid_type_error: 'Required' })
});

// Helper for ranges to show UI feedback
export const normalRanges = {
  blood_urea: { min: 7, max: 20 },
  serum_creatinine: { min: 0.6, max: 1.2 },
  sodium: { min: 136, max: 145 },
  potassium: { min: 3.5, max: 5.0 },
  hemoglobin: { min: 12, max: 17 },
  packed_cell_volume: { min: 36, max: 50 },
  wbc_count: { min: 4000, max: 11000 },
  rbc_count: { min: 4.5, max: 5.5 }
};
