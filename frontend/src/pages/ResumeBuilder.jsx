import React, { useState, useCallback, useMemo } from 'react';

import { motion, AnimatePresence } from "motion/react";
import { FiEye, FiArrowLeft, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

import ResumeForm from '../components/resume/ResumeForm';
import PreviewResume from '../components/resume/PreviewResume';
import initialData from "../components/resume/initialData";

const STEPS = [
  { step: 1, title: "Personal Info", subtitle: "Contact details" },
  { step: 2, title: "Summary", subtitle: "Professional intro" },
  { step: 3, title: "Skills", subtitle: "Tech stack & tools" },
  { step: 4, title: "Experience", subtitle: "Jobs & internships" },
  { step: 5, title: "Projects", subtitle: "Things you built" },
  { step: 6, title: "Education", subtitle: "Academic background" },
];

const TOTAL_STEPS = STEPS.length;

function ResumeBuilder({ user, setUser }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState(initialData);
 const[showPreview,setShowPreview] =useState(false)
  const navigate = useNavigate();

  // Optimized Action Handlers using useCallback
  const nextStep = useCallback(() => {
    setCurrentStep((prev) => (prev < TOTAL_STEPS ? prev + 1 : prev));
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => (prev > 1 ? prev - 1 : prev));
  }, []);

  const handleStepClick = useCallback((step) => {
    if (step <= currentStep) {
      setCurrentStep(step);
    }
  }, [currentStep]);

  // Performance Optimization: Derived States Memoization
  const currentStepInfo = useMemo(() => {
    return STEPS.find(s => s.step === currentStep);
  }, [currentStep]);

  const progressBarWidth = useMemo(() => {
    return `${(currentStep / TOTAL_STEPS) * 100}%`;
  }, [currentStep]);

  if(showPreview){
    return <PreviewResume data={data} user={user} setUser={setUser} onBack={()=>setShowPreview(false)}/>
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#0A0A0A] flex flex-col font-sans antialiased">
      
      {/* Premium Sticky Navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className='sticky top-0 z-20 border-b border-black/[0.06] bg-white/70 backdrop-blur-xl'
      >
        <div className='mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6'>
          <div
            onClick={() => navigate("/dashboard")}
            className='flex cursor-pointer items-center gap-2 group'
          >
            <span className='text-base font-black tracking-tight bg-gradient-to-r from-black via-neutral-700 to-black bg-clip-text text-transparent group-hover:opacity-80 transition-opacity'>
              IntervAI
            </span>
            <div className='h-4 w-[1px] bg-black/10 hidden sm:block'></div>
            <span className='hidden rounded-full bg-black/[0.04] border border-black/[0.03] px-2.5 py-0.5 text-[10px] font-semibold text-black/60 sm:block uppercase tracking-wider'>
              Resume Workspace
            </span>
          </div>

          <button 
         
          onClick={()=> setShowPreview(true)}
            type="button"
            className='flex h-9 items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-white text-xs font-medium text-black/70 transition-all hover:bg-neutral-50 hover:border-black/20 shadow-sm px-3.5'
          >
            <FiEye size={14} />
            <span>Live Preview</span>
          </button>
        </div>
      </motion.nav>

      {/* Main Responsive Grid Workspace */}
      <div className='flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-10 grid grid-cols-1 md:grid-cols-4 gap-8 items-start'>
        
        {/* Left Sidebar Checklist Timeline */}
        <div className='hidden md:flex flex-col gap-1.5 p-2 bg-white/50 border border-black/[0.04] rounded-2xl sticky top-24'>
          {STEPS.map((s) => {
            const isCompleted = s.step < currentStep;
            const isActive = s.step === currentStep;

            return (
              <button
                key={s.step}
                onClick={() => handleStepClick(s.step)}
                disabled={s.step > currentStep}
                className={`flex items-center gap-3 w-full text-left p-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-white text-black shadow-[0_4px_12px_rgba(0,0,0,0.03)] border border-black/5 font-semibold' 
                    : 'text-black/40 hover:text-black/70 disabled:cursor-not-allowed'
                }`}
              >
                {isCompleted ? (
                  <FiCheckCircle size={16} className="text-emerald-500 shrink-0" />
                ) : (
                  <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center text-[9px] font-bold shrink-0 ${
                    isActive ? 'border-black text-black bg-black/5' : 'border-black/20 text-black/40'
                  }`}>
                    {s.step}
                  </div>
                )}
                <div className="leading-tight">
                  <p className="text-xs">{s.title}</p>
                  <p className={`text-[10px] font-normal ${isActive ? 'text-black/50' : 'text-black/30'}`}>{s.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Panel Main Form Container */}
        <div className='md:col-span-3 w-full bg-white border border-black/[0.06] rounded-2xl p-5 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex flex-col justify-between min-h-[540px]'>
          
          {/* Section Header */}
          <div className='mb-6 pb-5 border-b border-black/[0.05]'>
            <div className='flex items-center justify-between mb-3'>
              <span className='inline-flex items-center px-2 py-0.5 rounded-full bg-neutral-100 text-black/60 font-bold text-[9px] uppercase tracking-widest border border-black/[0.02]'>
                Step {currentStep} of {TOTAL_STEPS}
              </span>
              
              {/* Sleek Gradient Bar Progress */}
              <div className='w-28 h-1 bg-neutral-100 rounded-full overflow-hidden'>
                <div 
                  className='h-full bg-neutral-900 transition-all duration-500 ease-out' 
                  style={{ width: progressBarWidth }}
                />
              </div>
            </div>
            
            <h1 className='text-xl font-bold tracking-tight text-neutral-900'>{currentStepInfo?.title}</h1>
            <p className='text-xs text-neutral-400 mt-1'>{currentStepInfo?.subtitle}</p>
          </div>

          {/* Form Content Wrapper */}
          <div className="flex-1 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18, ease: "easeInOut" }}
              >
                <ResumeForm
                  step={currentStep}
                  data={data}
                  setData={setData}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Form Action Controls */}
          <div className='flex items-center justify-between border-t border-black/[0.05] pt-5 mt-8'>
            <button
            
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                currentStep === 1 
                  ? 'border-transparent text-neutral-300 cursor-not-allowed' 
                  : 'border-black/10 text-neutral-600 bg-white hover:bg-neutral-50 hover:text-black active:scale-[0.98]'
              }`}
            >
              <FiArrowLeft size={14} />
              <span>Back</span>
            </button>

            <button
             
              type="button"
              onClick={() => {
  if (currentStep === TOTAL_STEPS) {
    setShowPreview(true);
  } else {
    nextStep();
  }
}}
              className='flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800 transition-all shadow-sm active:scale-[0.98]'
            >
              <span>{currentStep === TOTAL_STEPS ? 'Live Preview' : 'Continue'}</span>
              {currentStep !== TOTAL_STEPS && <FiArrowRight size={14} />}
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}

export default ResumeBuilder;
