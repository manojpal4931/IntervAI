import React from 'react';
import { FiPlus, FiTrash2 } from "react-icons/fi";

// Reusable Input Component
function Input({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div className='flex flex-col gap-1'>
      <label className='text-[10px] font-semibold text-black/70 uppercase tracking-wider'>
        {label}
      </label>
      <input 
        type={type} 
        placeholder={placeholder} 
        onChange={(e) => onChange(e.target.value)} 
        value={value || ''} 
        className='bg-white border-2 border-black/25 text-[#0A0A0A] text-xs rounded-lg px-2.5 py-2 outline-none focus:border-black/60 transition-colors placeholder-black/30 shadow-[0_2px_8px_rgba(0,0,0,0.04)]' 
      />
    </div>
  );
}

// Reusable TextArea Component
function TextArea({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <div className='flex flex-col gap-1'>
      <label className='text-[10px] font-semibold text-black/70 uppercase tracking-wider'>
        {label}
      </label>
      <textarea 
        placeholder={placeholder} 
        onChange={(e) => onChange(e.target.value)} 
        value={value || ''} 
        rows={rows} 
        className='bg-white border-2 border-black/25 text-[#0A0A0A] text-xs rounded-lg px-2.5 py-2 outline-none focus:border-black/60 transition-colors placeholder-black/30 resize-none shadow-[0_2px_8px_rgba(0,0,0,0.04)]' 
      />
    </div>
  );
}

// Reusable Card Component for Experience/Projects
function EntryCard({ children, onRemove }) {
  return (
    <div className="relative overflow-hidden bg-[#F8F9FA] border-2 border-black/15 rounded-xl p-3 shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
      <button 
        className="absolute top-2.5 right-2.5 z-10 text-black/35 hover:text-red-500 transition-colors" 
        onClick={onRemove}
        type="button"
      >
        <FiTrash2 size={13} />
      </button>
      <div className="relative flex flex-col gap-2.5 pr-6">{children}</div>
    </div>
  );
}

function ResumeForm({ step, data, setData }) {

  // STEP 1: Personal Details
  if (step === 1) {
    return (
      <div className='flex flex-col gap-3'>
        <Input label="Full Name" placeholder="Rahul Sharma" onChange={(v) => setData({ ...data, name: v })} value={data.name} />
        <Input label="Email" placeholder="rahul@gmail.com" type="email" onChange={(v) => setData({ ...data, email: v })} value={data.email} />
        <Input label="Phone" placeholder="+91 8439267893" onChange={(v) => setData({ ...data, phone: v })} value={data.phone} />
        <Input label="Location" placeholder="Jhansi, UP" onChange={(v) => setData({ ...data, location: v })} value={data.location} />
        <Input label="LinkedIn URL" placeholder="https://linkedin.com" onChange={(v) => setData({ ...data, linkedin: v })} value={data.linkedin} />
        <Input label="Github URL" placeholder="https://github.com" onChange={(v) => setData({ ...data, github: v })} value={data.github} />
      </div>
    );
  }

  // STEP 2: Professional Summary
  if (step === 2) {
    return (
      <div className="flex flex-col gap-3">
        <TextArea label="Professional Summary" placeholder="Backend Developer with 2+ Years of experience building scalable Node.js and MongoDB applications..." rows={5} onChange={(v) => setData({ ...data, summary: v })} value={data.summary} />
        <p className='text-[10px] text-black/40'> Leave empty to skip this section </p>
      </div>
    );
  }

  // STEP 3: Skills
  if (step === 3) {
    return (
      <div className="flex flex-col gap-3">
        <TextArea label="Skills (Comma Separated)" placeholder="JavaScript, TypeScript, React, Node.js, Express, MongoDB, Redis, Docker, AWS, Git" rows={4} onChange={(v) => setData({ ...data, skills: v })} value={data.skills} />
        <p className='text-[10px] text-black/40'> Separate each skill with a comma. </p>
      </div>
    );
  }

  // STEP 4: Experience
  if (step === 4) {
    const addExp = () => {
      const currentExp = data.experience || [];
      setData({
        ...data, 
        experience: [...currentExp, { company: "", role: "", duration: "", description: "" }]
      });
    };

    const removeExp = (index) => {
      const currentExp = data.experience || [];
      setData({
        ...data, 
        experience: currentExp.filter((_, i) => i !== index)
      });
    };

    const updateExp = (index, field, value) => {
      const currentExp = data.experience || [];
      const updated = currentExp.map((exp, i) =>
        i === index ? { ...exp, [field]: value } : exp
      );
      setData({ ...data, experience: updated });
    };

    return (
      <div className="flex flex-col gap-3">
        {(!data.experience || data.experience.length === 0) && (
          <p className="text-xs text-black/40 text-center py-3"> No Experience added yet. Click below to add. </p>
        )}
        {(data.experience || []).map((exp, index) => (
          <EntryCard key={index} onRemove={() => removeExp(index)}>
            <Input 
              label="Company" 
              placeholder="Abc Technologies" 
              value={exp.company} 
              onChange={(v) => updateExp(index, 'company', v)} 
            />
            <Input 
              label="Role" 
              placeholder="Backend Developer" 
              value={exp.role} 
              onChange={(v) => updateExp(index, 'role', v)} 
            />
            <Input 
              label="Duration" 
              placeholder="Jan 2023 - Dec 2024" 
              value={exp.duration} 
              onChange={(v) => updateExp(index, 'duration', v)} 
            />
            <TextArea 
              label="Description" 
              placeholder={"* Built REST APIs\n* Improved performance by 40%"} 
              value={exp.description} 
              onChange={(v) => updateExp(index, 'description', v)} 
            />
          </EntryCard>
        ))}

        <button
          type="button"
          onClick={addExp}
          className='flex items-center justify-center gap-1.5 w-full py-2.5 border border-dashed border-black/20 rounded-xl text-xs text-black/45 hover:border-black/40 hover:text-[#0A0A0A] transition-all'
        >
          <FiPlus size={13}/> Add Experience 
        </button>
      </div>
    );
  }

  // STEP 5: Projects
  if (step === 5) {
    const addPro = () => {
      const currentProjects = data.projects || [];
      setData({
        ...data, 
        projects: [...currentProjects, { name: "", techStack: "", github: "", description: "" }]
      });
    };

    const removePro = (index) => {
      const currentProjects = data.projects || [];
      setData({
        ...data, 
        projects: currentProjects.filter((_, i) => i !== index)
      });
    };

    const updatePro = (index, field, value) => {
      const currentProjects = data.projects || [];
      const updated = currentProjects.map((pro, i) =>
        i === index ? { ...pro, [field]: value } : pro
      );
      setData({ ...data, projects: updated });
    };

    return (
      <div className="flex flex-col gap-3">
        {(!data.projects || data.projects.length === 0) && (
          <p className="text-xs text-black/40 text-center py-3"> No projects added yet. Click below to add. </p>
        )}
        {(data.projects || []).map((pro, index) => (
          <EntryCard key={index} onRemove={() => removePro(index)}>
            <Input 
              label="Project Name" 
              placeholder="InterviewIQ" 
              value={pro.name} 
              onChange={(v) => updatePro(index, 'name', v)} 
            />
            <Input 
              label="Tech Stack" 
              placeholder="React, Node.js, MongoDB" 
              value={pro.techStack} 
              onChange={(v) => updatePro(index, 'techStack', v)} 
            />
            <Input 
              label="Github Link" 
              placeholder="://github.com" 
              value={pro.github} 
              onChange={(v) => updatePro(index, 'github', v)} 
            />
            <TextArea 
              label="Description" 
              placeholder="AI-powered interview preparation platform with mock interviews and resume builder." 
              value={pro.description} 
              onChange={(v) => updatePro(index, 'description', v)} 
            />
          </EntryCard>
        ))}

        <button
          type="button"
          onClick={addPro}
          className='flex items-center justify-center gap-1.5 w-full py-2.5 border border-dashed border-black/20 rounded-xl text-xs text-black/45 hover:border-black/40 hover:text-[#0A0A0A] transition-all'
        >
          <FiPlus size={13}/> Add Project
        </button>
      </div>
    );
  }

   // STEP 6: Education
  if (step === 6) {
    const addEdu = () => {
      const currentEducation = data.education || [];
      setData({
        ...data, 
        education: [...currentEducation, { institute: "", degree: "", duration: "", grade: "" }]
      });
    };

    const removeEdu = (index) => {
      const currentEducation = data.education || [];
      setData({
        ...data, 
        education: currentEducation.filter((_, i) => i !== index)
      });
    };

    const updateEdu = (index, field, value) => {
      const currentEducation = data.education || [];
      const updated = currentEducation.map((edu, i) =>
        i === index ? { ...edu, [field]: value } : edu
      );
      setData({ ...data, education: updated });
    };

    return (
      <div className="flex flex-col gap-3">
        {(!data.education || data.education.length === 0) && (
          <p className="text-xs text-black/40 text-center py-3"> No education details added yet. Click below to add. </p>
        )}
        {(data.education || []).map((edu, index) => (
          <EntryCard key={index} onRemove={() => removeEdu(index)}>
            <Input 
              label="School / University" 
              placeholder="IIT Delhi / Bundelkhand University" 
              value={edu.institute} 
              onChange={(v) => updateEdu(index, 'institute', v)} 
            />
            <Input 
              label="Degree / Course" 
              placeholder="B.Tech in Computer Science / BCA" 
              value={edu.degree} 
              onChange={(v) => updateEdu(index, 'degree', v)} 
            />
            <Input 
              label="Duration / Passing Year" 
              placeholder="2020 - 2024" 
              value={edu.duration} 
              onChange={(v) => updateEdu(index, 'duration', v)} 
            />
            <Input 
              label="Grade / CGPA / Percentage" 
              placeholder="8.5 CGPA or 82%" 
              value={edu.grade} 
              onChange={(v) => updateEdu(index, 'grade', v)} 
            />
          </EntryCard>
        ))}

        <button
          type="button"
          onClick={addEdu}
          className='flex items-center justify-center gap-1.5 w-full py-2.5 border border-dashed border-black/20 rounded-xl text-xs text-black/45 hover:border-black/40 hover:text-[#0A0A0A] transition-all'
        >
          <FiPlus size={13}/> Add Education
        </button>
      </div>
    );
  }




  return null;
}

export default ResumeForm;
