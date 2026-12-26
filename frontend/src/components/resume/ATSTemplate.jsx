import React from 'react'

function ATSTemplate({ data }) {
  const {
    name,
    email,
    phone,
    location,
    linkdin,
    github,
    summary,
    skills,
    projects = [],
    education = [],
    experience = [],
  } = data || {};

  const skillsList = skills
    ? skills.split(",").map((s) => s.trim()).filter(Boolean)
    : []

  const halfList = Math.ceil(skillsList.length / 2)
  const skillsCol1 = skillsList.slice(0, halfList)
  const skillsCol2 = skillsList.slice(halfList)

  const renderDes = (text) => {
    if (!text) return null;

    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    return (
      <ul className='mt-1 ml-4 list-disc p-0'>
        {lines.map((line, i) => (
          <li key={i} className='mb-[1px] text-[11px] leading-[1.6] text-black font-normal'>
            {line.replace(/^[-*]\s*/, "")}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div 
      className='box-border w-[210mm] min-h-[297mm] bg-white px-[18mm] py-[15mm] text-black antialiased' 
      style={{ fontFamily: "'Times New Roman', Times, serif" }}
    >
      <div className='mb-[10px] border-b-2 border-black pb-[10px] text-center'>
        <h2 className='text-2xl font-bold uppercase tracking-wide text-neutral-950'>
          {name || "YOUR NAME"}
        </h2>
        <div className='flex flex-wrap justify-center items-center text-[10.5px] text-black gap-x-1.5'>
          {[
            email,
            phone,
            location,
            linkdin ? `://linkedin.com{linkdin}` : null,
            github ? `github.com/${github}` : null,
          ].filter(Boolean).map((v, i, arr) => (
            <span key={i} className='whitespace-nowrap flex items-center'>
              {v}
              {i < arr.length - 1 && <span className='mx-1.5 text-gray-600'>|</span>}
            </span>
          ))}
        </div>
      </div>

      {summary && (
        <section className='mb-[13px]'>
          <h2 className='mt-0 mb-[9px] border-b-[1.5px] border-black pb-[3px] text-[11px] font-bold uppercase tracking-[0.14rem] text-neutral-950'>
            Professional Summary
          </h2>
          <p className='m-0 text-[11px] leading-[1.65] text-black font-normal'>{summary}</p>
        </section>
      )}

      {skillsList.length > 0 && (
        <section className='mb-[13px]'>
          <h2 className='mt-0 mb-[9px] border-b-[1.5px] border-black pb-[3px] text-[11px] font-bold uppercase tracking-[0.14rem] text-neutral-950'>
            Technical Skills
          </h2>
          <div className='grid grid-cols-2 gap-y-[2px] gap-x-[20px]'>
            <ul className='m-0 list-disc pl-4'>
              {skillsCol1.map((skill, i) => (
                <li key={i} className='text-[11px] leading-[1.7] text-neutral-900 font-normal capitalize'>
                  {skill}
                </li>
              ))}
            </ul>
            <ul className='m-0 list-disc pl-4'>
              {skillsCol2.map((skill, i) => (
                <li key={i} className='text-[11px] leading-[1.7] text-neutral-900 font-normal capitalize'>
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {experience.length > 0 && (
        <section className='mb-[13px]'>
          <h2 className='mt-0 mb-[9px] border-b-[1.5px] border-black pb-[3px] text-[11px] font-bold uppercase tracking-[0.14rem] text-neutral-950'>
            Work Experience
          </h2>
          {experience.map((exp, i) => (
            <div key={i} className='mb-[11px] break-inside-avoid print:break-inside-avoid'>
              <div className='flex items-baseline justify-between'>
                <span className='text-[12px] font-bold text-black'>
                  {exp.role || exp.position}
                </span>
                <span className='ml-2 whitespace-nowrap text-[10.5px] text-black'>
                  {exp.duration || exp.date}
                </span>
              </div>
              <div className='mb-[2px] text-[11px] italic text-black'>
                {exp.company}
              </div>
              {renderDes(exp.description)}
            </div>
          ))}
        </section>
      )}

      {projects.length > 0 && (
        <section className='mb-[13px]'>
          <h2 className='mt-0 mb-[9px] border-b-[1.5px] border-black pb-[3px] text-[11px] font-bold uppercase tracking-[0.14rem] text-neutral-950'>
            Projects
          </h2>
          {projects.map((proj, i) => (
            <div key={i} className='mb-[11px] break-inside-avoid print:break-inside-avoid'>
              <div className='flex items-baseline justify-between'>
                <span className='text-[12px] font-bold text-black'>
                  {proj.name} {proj.github && `(${proj.github})`}
                </span>
                <span className='ml-2 whitespace-nowrap text-[10.5px] text-black'>
                  {proj.duration || proj.date}
                </span>
                
              </div>
              {renderDes(proj.description)}
            </div>
          ))}
        </section>
      )}

         {education.length > 0 && (
        <section className='mb-[13px]'>
          <h2 className='mt-0 mb-[9px] border-b-[1.5px] border-black pb-[3px] text-[11px] font-bold uppercase tracking-[0.14rem] text-neutral-950'>
            Education
          </h2>
          {education.map((edu, i) => (
            <div key={i} className='mb-[6px] text-[11px]'>
              <div className='flex justify-between font-bold text-neutral-950'>
                <span>{edu.degree || edu.course}</span>
                <span>{edu.duration || edu.date}</span>
              </div>
              <div className='flex justify-between text-neutral-800 font-normal'>
                <span>{edu.institution || edu.college}</span>
                {edu.score && <span>Score: {edu.score}</span>}
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

export default ATSTemplate
