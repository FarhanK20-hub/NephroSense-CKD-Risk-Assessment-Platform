import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Zap, Brain, Shield, Users, FileText, BookOpen } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { RobustnessChart } from '../components/charts/RobustnessChart';

export const Landing = () => {
  const navigate = useNavigate();

  const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <div className="flex flex-col w-full overflow-x-hidden relative min-h-screen">
      {/* Background gradient & shapes */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--brand-light),transparent_70%)] pointer-events-none -z-10" />
      
      {/* Hero Section */}
      <section className="relative w-full px-6 pt-32 pb-24 lg:pt-40 lg:pb-32 flex flex-col items-center text-center max-w-4xl mx-auto">
        <motion.div 
          variants={staggerContainer} 
          initial="hidden" 
          animate="show"
          className="flex flex-col items-center"
        >
          <motion.div variants={fadeInUp} className="mb-8">
            <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[var(--brand-light)] text-[var(--brand-primary)] border border-[var(--brand-primary)] border-opacity-20 text-sm font-semibold tracking-wide shadow-sm">
              <span className="mr-2">✦</span> Powered by XGBoost · 98.75% Accuracy
            </span>
          </motion.div>

          <motion.h1 variants={fadeInUp} className="font-extrabold leading-[1.1] tracking-tight text-[var(--text-primary)] mb-6">
            Detect Kidney Disease <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-teal)]">
              Before Symptoms Do.
            </span>
          </motion.h1>

          <motion.p variants={fadeInUp} className="text-lg md:text-xl text-[var(--text-secondary)] max-w-2xl mb-10 leading-relaxed">
            Clinical-grade AI assessment for Chronic Kidney Disease. Enter 24 lab values. Get instant risk analysis with explainable AI insights — in under 2 minutes.
          </motion.p>

          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Button size="lg" onClick={() => navigate('/assessment')} className="w-full sm:w-auto">
              Begin Assessment <span className="ml-2">→</span>
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/bulk')} className="w-full sm:w-auto bg-white">
              Upload CSV File
            </Button>
          </motion.div>

          {/* Trust Strip */}
          <motion.div variants={fadeInUp} className="flex flex-wrap justify-center gap-4 md:gap-6 mt-16">
            {[
              { value: "98.75%", label: "Model Accuracy" },
              { value: "100%", label: "CKD Recall" },
              { value: "400+", label: "Patients Trained" }
            ].map(stat => (
              <div key={stat.label} className="bg-white/70 backdrop-blur-md border border-white/90 rounded-2xl px-6 py-4 shadow-sm min-w-[160px]">
                <div className="text-[32px] font-bold text-[var(--brand-primary)] leading-tight">{stat.value}</div>
                <div className="text-xs text-[var(--text-secondary)] font-medium uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Social Proof Ticker */}
      <div className="w-full bg-[var(--brand-primary)] overflow-hidden py-3">
        <div className="flex whitespace-nowrap animate-ticker text-white text-xs md:text-sm font-medium tracking-wider">
          <span className="px-4">✓ Early CKD Detection</span>
          <span className="px-4">·</span>
          <span className="px-4">✓ SHAP Explainability</span>
          <span className="px-4">·</span>
          <span className="px-4">✓ Batch Screening</span>
          <span className="px-4">·</span>
          <span className="px-4">✓ PDF Reports</span>
          <span className="px-4">·</span>
          <span className="px-4">✓ Robustness Tested</span>
          <span className="px-4">·</span>
          <span className="px-4">✓ Clinical Threshold Tuned</span>
          <span className="px-4">·</span>
          {/* Duplicate for infinite loop */}
          <span className="px-4">✓ Early CKD Detection</span>
          <span className="px-4">·</span>
          <span className="px-4">✓ SHAP Explainability</span>
          <span className="px-4">·</span>
          <span className="px-4">✓ Batch Screening</span>
          <span className="px-4">·</span>
          <span className="px-4">✓ PDF Reports</span>
          <span className="px-4">·</span>
          <span className="px-4">✓ Robustness Tested</span>
          <span className="px-4">·</span>
          <span className="px-4">✓ Clinical Threshold Tuned</span>
          <span className="px-4">·</span>
        </div>
      </div>

      {/* Features Section */}
      <section className="w-full py-24 px-6 max-w-7xl mx-auto flex flex-col items-center">
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--brand-teal)] mb-3 block">Capabilities</span>
          <h2 className="text-3xl md:text-4xl font-bold text-[var(--text-primary)] mb-4">Everything a Clinician Needs</h2>
          <p className="text-[var(--text-secondary)]">Built for speed, accuracy, and clinical transparency</p>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
        >
          <FeatureCard 
            icon={<Zap className="w-6 h-6 text-[var(--brand-primary)]" />} 
            title="Instant Risk Scoring" 
            desc="XGBoost model returns CKD probability in milliseconds with a clinically optimized decision threshold of 21.3%" 
          />
          <FeatureCard 
            icon={<Brain className="w-6 h-6 text-[var(--brand-teal)]" />} 
            title="SHAP-Powered Explanations" 
            desc="Every prediction comes with a visual breakdown of which lab values drove the result — and by how much" 
          />
          <FeatureCard 
            icon={<Shield className="w-6 h-6 text-[var(--risk-low)]" />} 
            title="Noise-Resilient Model" 
            desc="Maintains 98% recall even at 30% data corruption — built for real-world clinical data quality" 
          />
          <FeatureCard 
            icon={<Users className="w-6 h-6 text-[var(--brand-primary)]" />} 
            title="Bulk CSV Screening" 
            desc="Upload an entire patient panel. Screen hundreds in one click with downloadable results table" 
          />
          <FeatureCard 
            icon={<FileText className="w-6 h-6 text-[var(--risk-moderate)]" />} 
            title="Clinical PDF Reports" 
            desc="Auto-generated downloadable report per patient with gauge, contributions, and recommendations" 
          />
          <FeatureCard 
            icon={<BookOpen className="w-6 h-6 text-[var(--brand-teal)]" />} 
            title="Built-In Reference Ranges" 
            desc="Normal lab value ranges shown inline as you type — no need to switch between tabs" 
          />
        </motion.div>
      </section>

      {/* Robustness Showcase */}
      <section className="w-full bg-[var(--bg-subtle)] py-24 px-6">
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
          <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-12">Tested Against Real-World Data Noise</h2>
          
          <div className="w-full bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-[var(--border-default)] mb-10">
            <RobustnessChart />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
            <div className="bg-white rounded-xl p-6 text-left border border-[var(--border-default)]">
              <div className="text-3xl font-bold text-[var(--text-primary)] mb-2">5% drop</div>
              <div className="text-[var(--text-secondary)] text-sm">Maximum accuracy loss at 30% data corruption</div>
            </div>
            <div className="bg-white rounded-xl p-6 text-left border border-[var(--border-default)]">
              <div className="text-3xl font-bold text-[var(--brand-teal)] mb-2">0% drop</div>
              <div className="text-[var(--text-secondary)] text-sm">Recall maintained across all noise levels</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }) => {
  return (
    <motion.div 
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
      }}
      className="bg-[var(--bg-card)] border border-[var(--border-default)] rounded-xl p-6 hover:shadow-lg hover:-translate-y-1 hover:border-[var(--brand-primary)]/30 transition-all duration-250 flex flex-col items-start text-left"
    >
      <div className="w-12 h-12 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center mb-5">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">{title}</h3>
      <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{desc}</p>
    </motion.div>
  );
};
