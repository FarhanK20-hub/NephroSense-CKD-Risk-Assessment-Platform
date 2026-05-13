import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Info, Lightbulb } from 'lucide-react';
import toast from 'react-hot-toast';
import { assessmentSchema, normalRanges } from '../lib/validators';
import { predictRisk } from '../lib/api';
import useAppStore from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { ToggleGroup } from '../components/ui/ToggleGroup';
import { Spinner } from '../components/ui/Spinner';

const clinicalTips = [
  "Serum creatinine above 1.2 mg/dL may indicate reduced kidney filtration capacity.",
  "Hemoglobin below 12 g/dL is a common early indicator of CKD-related anemia.",
  "High albumin in urine (albuminuria) is one of the earliest detectable signs of kidney damage.",
  "Elevated blood urea nitrogen (BUN) often parallels increases in serum creatinine.",
  "Hypertension is both a leading cause and a common complication of CKD.",
  "Electrolyte imbalances, specifically potassium and sodium, worsen as GFR declines."
];

export const Assessment = () => {
  const navigate = useNavigate();
  const { formData, setFormData, setPredictionResult } = useAppStore();
  
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  const { control, handleSubmit, watch, trigger, getValues, formState: { errors } } = useForm({
    resolver: zodResolver(assessmentSchema),
    mode: 'onChange',
    defaultValues: {
      age: formData.age ?? '', 
      blood_pressure: formData.blood_pressure ?? '',
      specific_gravity: formData.specific_gravity ?? '', 
      albumin: formData.albumin ?? '', 
      sugar: formData.sugar ?? '',
      red_blood_cells: formData.red_blood_cells ?? 'normal', 
      pus_cell: formData.pus_cell ?? 'normal', 
      pus_cell_clumps: formData.pus_cell_clumps ?? 'notpresent', 
      bacteria: formData.bacteria ?? 'notpresent', 
      blood_glucose_random: formData.blood_glucose_random ?? '',
      blood_urea: formData.blood_urea ?? '', 
      serum_creatinine: formData.serum_creatinine ?? '', 
      sodium: formData.sodium ?? '', 
      potassium: formData.potassium ?? '', 
      hemoglobin: formData.hemoglobin ?? '', 
      packed_cell_volume: formData.packed_cell_volume ?? '', 
      wbc_count: formData.wbc_count ?? '', 
      rbc_count: formData.rbc_count ?? '',
      hypertension: formData.hypertension ?? 'no', 
      diabetes_mellitus: formData.diabetes_mellitus ?? 'no', 
      coronary_artery_disease: formData.coronary_artery_disease ?? 'no', 
      appetite: formData.appetite ?? 'good', 
      pedal_edema: formData.pedal_edema ?? 'no', 
      anemia: formData.anemia ?? 'no'
    }
  });

  const formValues = watch();

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % clinicalTips.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Save partial form data when unmounting
  useEffect(() => {
    return () => {
      setFormData(getValues());
    };
  }, [getValues, setFormData]);

  const totalFields = 24;
  const completedFields = Object.values(formValues).filter(v => v !== '' && v !== undefined && v !== null).length;

  const STEP_FIELDS = {
    1: ['age', 'blood_pressure'],
    2: ['specific_gravity', 'albumin', 'sugar', 'red_blood_cells', 'pus_cell', 'pus_cell_clumps', 'bacteria', 'blood_glucose_random'],
    3: ['blood_urea', 'serum_creatinine', 'sodium', 'potassium', 'hemoglobin', 'packed_cell_volume', 'wbc_count', 'rbc_count'],
    4: ['hypertension', 'diabetes_mellitus', 'coronary_artery_disease', 'appetite', 'pedal_edema', 'anemia']
  };

  const handleNext = async () => {
    const valid = await trigger(STEP_FIELDS[step]);
    if (valid) {
      setStep(prev => Math.min(prev + 1, 4));
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const handlePrevious = () => {
    setStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setFormData(data);
    try {
      const result = await predictRisk(data);
      setPredictionResult(result);
      navigate('/result');
    } catch (error) {
      const msg = error.response?.data?.error || 'Connection failed. Is the server running?';
      toast.error(msg, { duration: 5000 });
    } finally {
      setIsSubmitting(false);
    }
  };

  const checkRange = (field, val) => {
    if (val === '' || val === undefined) return null;
    const range = normalRanges[field];
    if (!range) return null;
    const num = Number(val);
    if (num >= range.min && num <= range.max) return 'success';
    return 'warning';
  };

  const sgOptions = [
    { label: '1.005', value: 1.005 },
    { label: '1.010', value: 1.010 },
    { label: '1.015', value: 1.015 },
    { label: '1.020', value: 1.020 },
    { label: '1.025', value: 1.025 },
  ];
  const scaleOptions = [
    { label: '0', value: 0 }, { label: '1', value: 1 }, { label: '2', value: 2 },
    { label: '3', value: 3 }, { label: '4', value: 4 }, { label: '5', value: 5 }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-base)]">
      {/* Step Indicator */}
      <div className="sticky top-[64px] z-40 bg-white border-b border-[var(--border-default)] py-4 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-[var(--border-default)] -z-10" />
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-[var(--brand-primary)] transition-all duration-500 ease-out -z-10"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          />
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex flex-col items-center gap-2 bg-white px-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${
                s < step ? 'bg-[var(--brand-primary)] text-white' :
                s === step ? 'bg-[var(--brand-primary)] text-white ring-4 ring-[var(--brand-primary)]/20' :
                'bg-white border-2 border-[var(--border-default)] text-[var(--text-muted)]'
              }`}>
                {s < step ? <Check size={16} /> : s}
              </div>
              <span className={`text-xs font-semibold hidden sm:block ${s === step ? 'text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'}`}>
                {s === 1 ? 'Patient Info' : s === 2 ? 'Blood & Urine' : s === 3 ? 'Organ Markers' : 'History'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row gap-8 flex-1">
        
        {/* Left: Form */}
        <div className="flex-1 w-full lg:max-w-3xl">
          <Card className="p-6 md:p-8 shadow-md relative overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl md:text-2xl font-bold text-[var(--text-primary)]">
                {step === 1 ? 'Patient Information' : 
                 step === 2 ? 'Blood & Urine Analysis' : 
                 step === 3 ? 'Organ Function Markers' : 
                 'Clinical History & Symptoms'}
              </h2>
              <span className="text-sm font-medium text-[var(--brand-primary)] bg-[var(--brand-light)] px-3 py-1 rounded-full whitespace-nowrap">
                Step {step} of 4
              </span>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ x: 40, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -40, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="form-grid"
                >
                  {/* STEP 1 */}
                  {step === 1 && (
                    <>
                      <Controller name="age" control={control} render={({ field }) => (
                        <Input {...field} type="number" label="Age" unit="Years" error={errors.age?.message} 
                          onChange={(e) => field.onChange(e.target.value)} />
                      )} />
                      <Controller name="blood_pressure" control={control} render={({ field }) => (
                        <Input {...field} type="number" label="Blood Pressure" unit="mmHg" error={errors.blood_pressure?.message} 
                          onChange={(e) => field.onChange(e.target.value)} />
                      )} />
                    </>
                  )}

                  {/* STEP 2 */}
                  {step === 2 && (
                    <>
                      <Controller name="specific_gravity" control={control} render={({ field }) => (
                        <Select {...field} label="Specific Gravity" options={sgOptions} error={errors.specific_gravity?.message}
                          onChange={(e) => field.onChange(e.target.value)} />
                      )} />
                      <Controller name="albumin" control={control} render={({ field }) => (
                        <Select {...field} label="Albumin" options={scaleOptions} error={errors.albumin?.message}
                          onChange={(e) => field.onChange(e.target.value)} />
                      )} />
                      <Controller name="sugar" control={control} render={({ field }) => (
                        <Select {...field} label="Sugar" options={scaleOptions} error={errors.sugar?.message}
                          onChange={(e) => field.onChange(e.target.value)} />
                      )} />
                      <Controller name="red_blood_cells" control={control} render={({ field }) => (
                        <ToggleGroup {...field} label="Red Blood Cells" options={[{label: 'Normal', value: 'normal'}, {label: 'Abnormal', value: 'abnormal'}]} error={errors.red_blood_cells?.message} />
                      )} />
                      <Controller name="pus_cell" control={control} render={({ field }) => (
                        <ToggleGroup {...field} label="Pus Cell" options={[{label: 'Normal', value: 'normal'}, {label: 'Abnormal', value: 'abnormal'}]} error={errors.pus_cell?.message} />
                      )} />
                      <Controller name="pus_cell_clumps" control={control} render={({ field }) => (
                        <ToggleGroup {...field} label="Pus Cell Clumps" options={[{label: 'Not Present', value: 'notpresent'}, {label: 'Present', value: 'present'}]} error={errors.pus_cell_clumps?.message} />
                      )} />
                      <Controller name="bacteria" control={control} render={({ field }) => (
                        <ToggleGroup {...field} label="Bacteria" options={[{label: 'Not Present', value: 'notpresent'}, {label: 'Present', value: 'present'}]} error={errors.bacteria?.message} />
                      )} />
                      <Controller name="blood_glucose_random" control={control} render={({ field }) => (
                        <Input {...field} type="number" label="Blood Glucose (Random)" unit="mg/dL" error={errors.blood_glucose_random?.message} 
                          onChange={(e) => field.onChange(e.target.value)} />
                      )} />
                    </>
                  )}

                  {/* STEP 3 */}
                  {step === 3 && (
                    <>
                      {['blood_urea', 'serum_creatinine', 'sodium', 'potassium', 'hemoglobin', 'packed_cell_volume', 'wbc_count', 'rbc_count'].map((fieldName) => (
                        <Controller key={fieldName} name={fieldName} control={control} render={({ field }) => {
                          const state = checkRange(fieldName, field.value);
                          const helper = state === 'success' ? '✓ Within normal range' : state === 'warning' ? '⚠ Outside normal range' : `Normal: ${normalRanges[fieldName].min}-${normalRanges[fieldName].max}`;
                          return (
                            <Input 
                              {...field} 
                              type="number" 
                              label={fieldName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} 
                              error={errors[fieldName]?.message} 
                              success={state === 'success'}
                              warning={state === 'warning'}
                              helperText={!errors[fieldName] ? helper : undefined}
                              onChange={(e) => field.onChange(e.target.value)} 
                            />
                          );
                        }} />
                      ))}
                    </>
                  )}

                  {/* STEP 4 */}
                  {step === 4 && (
                    <>
                      <Controller name="hypertension" control={control} render={({ field }) => (
                        <ToggleGroup {...field} label="Hypertension" options={[{label: 'No', value: 'no'}, {label: 'Yes', value: 'yes'}]} error={errors.hypertension?.message} />
                      )} />
                      <Controller name="diabetes_mellitus" control={control} render={({ field }) => (
                        <ToggleGroup {...field} label="Diabetes Mellitus" options={[{label: 'No', value: 'no'}, {label: 'Yes', value: 'yes'}]} error={errors.diabetes_mellitus?.message} />
                      )} />
                      <Controller name="coronary_artery_disease" control={control} render={({ field }) => (
                        <ToggleGroup {...field} label="Coronary Artery Disease" options={[{label: 'No', value: 'no'}, {label: 'Yes', value: 'yes'}]} error={errors.coronary_artery_disease?.message} />
                      )} />
                      <Controller name="appetite" control={control} render={({ field }) => (
                        <ToggleGroup {...field} label="Appetite" options={[{label: 'Poor', value: 'poor'}, {label: 'Good', value: 'good'}]} error={errors.appetite?.message} />
                      )} />
                      <Controller name="pedal_edema" control={control} render={({ field }) => (
                        <ToggleGroup {...field} label="Pedal Edema" options={[{label: 'No', value: 'no'}, {label: 'Yes', value: 'yes'}]} error={errors.pedal_edema?.message} />
                      )} />
                      <Controller name="anemia" control={control} render={({ field }) => (
                        <ToggleGroup {...field} label="Anemia" options={[{label: 'No', value: 'no'}, {label: 'Yes', value: 'yes'}]} error={errors.anemia?.message} />
                      )} />
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="pt-8 mt-8 border-t border-[var(--border-default)] flex justify-between items-center">
                {step > 1 ? (
                  <Button type="button" variant="ghost" onClick={handlePrevious}>← Previous</Button>
                ) : <div />}
                
                {step < 4 ? (
                  <Button type="button" onClick={handleNext}>Next Step →</Button>
                ) : (
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <><Spinner size="sm" className="mr-2 text-white" /> Analysing...</> : 'Analyse CKD Risk →'}
                  </Button>
                )}
              </div>
            </form>
          </Card>
        </div>

        {/* Right: Sticky Panel */}
        <div className="w-full lg:w-80 flex flex-col gap-6">
          <div className="lg:sticky lg:top-[160px] flex flex-col gap-6">
            
            {/* Completion Progress */}
            <Card className="p-6 hidden lg:block">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="16" fill="none" className="stroke-[var(--bg-subtle)]" strokeWidth="4" />
                    <circle 
                      cx="18" cy="18" r="16" fill="none" 
                      className="stroke-[var(--brand-primary)] transition-all duration-500 ease-out" 
                      strokeWidth="4" 
                      strokeDasharray={`${(completedFields / totalFields) * 100} 100`} 
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-bold text-sm text-[var(--text-primary)]">
                    {completedFields}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--text-primary)]">Form Progress</h3>
                  <p className="text-sm text-[var(--text-muted)]">{totalFields - completedFields} fields remaining</p>
                </div>
              </div>
            </Card>

            {/* Clinical Tip */}
            <Card className="p-5 border-l-4 border-l-[var(--brand-teal)] bg-[var(--brand-teal-lt)] hidden lg:block">
              <div className="flex items-start gap-3">
                <Lightbulb className="text-[var(--brand-teal)] shrink-0 w-5 h-5 mt-0.5" />
                <AnimatePresence mode="wait">
                  <motion.p 
                    key={tipIndex}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.3 }}
                    className="text-sm text-[var(--text-secondary)] leading-relaxed"
                  >
                    {clinicalTips[tipIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </Card>

            <Card className="p-5 info-accordion lg:block">
              <details className="lg:open" open>
                <summary className="flex items-center gap-2 mb-4 text-[var(--text-primary)] cursor-pointer lg:cursor-auto outline-none font-semibold">
                  <Info size={18} />
                  Normal Lab Ranges
                </summary>
                <div className="flex flex-col gap-2 text-xs mt-4">
                  {Object.entries(normalRanges).map(([key, range]) => {
                    const state = checkRange(key, formValues[key]);
                    const dotColor = state === 'success' ? 'bg-[var(--risk-low)]' : state === 'warning' ? 'bg-[var(--risk-moderate)]' : 'bg-[var(--border-default)]';
                    return (
                      <div key={key} className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-[var(--bg-subtle)] transition-colors">
                        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                          <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                          <span className="capitalize">{key.replace(/_/g, ' ')}</span>
                        </div>
                        <span className="font-mono text-[var(--text-muted)]">{range.min} - {range.max}</span>
                      </div>
                    );
                  })}
                </div>
              </details>
            </Card>

          </div>
        </div>

      </div>
    </div>
  );
};
