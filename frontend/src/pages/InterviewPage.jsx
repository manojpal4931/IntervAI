import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getInterview } from '../apis/interview.api';
import Step2interview from '../components/interview/Step2interview';

function InterviewPage({ user, setUser }) {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [interview, setInterview] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const response = await getInterview(id);
        const data = response?.interview;

        if (!data) {
          setLoading(false);
          return;
        }

        if (data.status === "completed") {
          navigate(`/interview/${id}/report`, { replace: true });
          return;
        }

        setInterview(data);
      } catch (error) {
        console.error("Failed to fetch interview:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className='min-h-screen bg-[#07000F] flex items-center justify-center'>
        <div className='w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin' />
      </div>
    );
  }

  if (!interview) {
    return (
      <div className='min-h-screen bg-[#07000F] text-white flex items-center justify-center'>
        Interview not found.
      </div>
    );
  }

  return (
    <Step2interview
      interviewData={{
        interviewId: interview._id,
        currentQuestion: interview.currentQuestion || 0,
        totalQuestions: interview.questions?.length || 0,
        question: interview.questions || [],
      }}
      user={user}
    />
  );
}

export default InterviewPage;
