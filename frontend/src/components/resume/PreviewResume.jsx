import React, { useRef, useState, useEffect } from 'react' // ERROR FIXED: useState aur useEffect import kiya
import ATSTemplate from './ATSTemplate';
import { FiArrowLeft } from 'react-icons/fi' // ERROR FIXED: Ek extra comma (,) hata diya
import DownloadBtn from './DownloadBtn'

function PreviewResume({data,onBack,user,setUser}) {
 const resumeRef = useRef(null);
 const [scale, setScale] = useState(1)

 useEffect(() => {
    const updateScale = () => {
        if(window.innerWidth < 640){
            setScale(0.42);   
        }else if(window.innerWidth < 768){
            setScale(0.58);
        } else if(window.innerWidth < 1024){
            setScale(0.72);
        }else{
            setScale(0.9);
        }   
    };

    updateScale();

    window.addEventListener("resize", updateScale);

    return () => // ERROR FIXED: Syntax spacing sahi ki
        window.removeEventListener("resize", updateScale);

 }, [])
 
 return (
    <div className='min-h-screen bg-white text-[#0A0A0A] '>
      {/* header */}
      <div className='sticky top-0 z-20 border-b border-black/8 bg-white/80 backdrop-blur-xl'>
        <div className='mx-auto flex max-w-7xl flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5'>
          <div>
              <h2 className='text-base font-bold sm:text-lg'>Resume Preview</h2>
              <p className='mt-0.5 text-[10px] text-gray-400 sm:text-xs'>
                  Review your resume before downloading
              </p>
          </div>

          <div className='flex items-center justify-between lg:justify-end gap-2.5'>
              <button onClick={onBack} className='flex h-8 items-center justify-center gap-1.5 rounded-lg border border-black/15 px-2 sm:px-2 text-xs text-black/40 transition hover:border-black/40 hover:text-[#0A0A0A]'>
                  <FiArrowLeft size={15}/>
                  <span className='hidden sm:block'>Back to Edit</span>
              </button>
              <DownloadBtn docRef={resumeRef} user={user} setUser={setUser}/>
          </div>
        </div>
      </div>

      {/* template */}
      <div className='overflow-auto bg-[#F8F9FA] px-3 py-4 sm:py-8'>
        <div className='mx-auto flex justify-center '>
          <div style={{transform:`scale(${scale})`, transformOrigin:"top center"}}>
            {/* ERROR FIXED: classname ko className kiya */}
            <div ref={resumeRef} className='rounded-md bg-white shadow-[0_0_50px_rgba(0,0,0,0.6)]'>
                <ATSTemplate data={data}/>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PreviewResume
