import React, { useState, useEffect } from 'react'; // 1. Added useState & useEffect
import { useNavigate, useParams } from 'react-router-dom';
import Step3report from '../components/interview/Step3report';
import { getInterview } from '../apis/interview.api';

function InterviewReport({ user, setUser }) {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await getInterview(id);
        const data = response?.interview;

        if (!data) {
          setLoading(false);
          return;
        }

        if (data.status !== "completed") {
          navigate(`/interview/${id}`, { replace: true });
          return;
        }

        setReport(data);
      } catch (error) {
        console.error("Failed to fetch interview:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchReport();
    }
  }, [id, navigate]);

  if (loading) {
    return (
      <div className='min-h-screen bg-[#07000F] flex items-center justify-center'>
        <div className='w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin' />
      </div>
    );
  }

  // 2. Added 'return' so Step3report doesn't render with null data
  if (!report) {
    return (
      <div className='min-h-screen bg-[#07000F] text-white flex items-center justify-center'>
        <p>Interview report not found.</p>
      </div>
    );
  }

  return (
    <Step3report
      user={user}
      setUser={setUser}
      report={report}
    />
  );
}

export default InterviewReport;
