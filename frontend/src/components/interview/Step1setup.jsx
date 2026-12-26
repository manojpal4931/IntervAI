
import React, { useState } from "react";
import { motion } from "motion/react";
import { useDispatch, useSelector } from "react-redux";
import {
  FiArrowLeft,
  FiArrowRight,
  FiBriefcase,
  FiCheck,
  FiCheckCircle,
  FiFileText,
  FiUpload,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useCoins } from "../../apis/user.api";
import api from "../../apis/api";
import { setResume } from "../../redux/resumeSlice";
import { startInterview } from "../../apis/interview.api";

function Step1setup({ user, setUser }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { resume } = useSelector((state) => state.resume);

  const [role, setRole] = useState("");
  const [type, setType] = useState("technical");
  const [useResume, setUseResume] = useState(!!resume);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [starting, setStarting] = useState(false);

  // Safely Update User Coins
  const updateUserCoins = (coinResponse) => {
    if (
      typeof setUser === "function" &&
      coinResponse?.interviewCoin !== undefined
    ) {
      setUser((prev) => ({
        ...prev,
        interviewCoin: coinResponse.interviewCoin,
      }));
    }
  };

  // Upload Resume
  const uploadResume = async () => {
    if (!file) {
      alert("Please select a PDF file.");
      return;
    }

    if (file.type !== "application/pdf") {
      alert("Only PDF files are allowed.");
      return;
    }

    if (uploading) return;

    setUploading(true);

    try {
      // Deduct Resume Scorer Coins
      const coinResponse = await useCoins({
        coins: 5,
        action: "resume-scorer",
      });

      if (!coinResponse) {
        throw new Error("Failed to use coins.");
      }

      updateUserCoins(coinResponse);

      // Prepare Resume FormData
      const formData = new FormData();
      formData.append("resume", file);

      // Upload Resume API
      const response = await api.post(
        "/api/resume/upload",
        formData
      );

      const resumeData = response?.data?.data;

      if (!resumeData) {
        throw new Error("Resume upload response is invalid.");
      }

      // Save Resume in Redux
      dispatch(setResume(resumeData));

      setFile(null);

      alert("Resume uploaded successfully!");
    } catch (error) {
      console.error(
        "Resume Upload Error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
          error.message ||
          "Resume upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  // Start Interview
  const start = async () => {
    if (starting) return;

    if (!role.trim()) {
      alert("Please enter your target role.");
      return;
    }

    if (useResume && !resume) {
      alert("Please upload your resume first.");
      return;
    }

    setStarting(true);

    try {
      // Start Interview API
      const response = await startInterview({
        role: role.trim(),
        type,
        useResume,
        resume,
      });

      if (!response?.interviewId) {
        throw new Error("Interview could not be started.");
      }

      // Deduct Interview Coins
      const coinResponse = await useCoins({
        coins: 10,
        action: "Start-Interview",
      });

      if (!coinResponse) {
        throw new Error("Failed to use interview coins.");
      }

      updateUserCoins(coinResponse);

      // Navigate to Interview
      navigate(`/interview/${response.interviewId}`);
    } catch (error) {
      console.error(
        "Start Interview Error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
          error.message ||
          "Failed to start interview. Please try again."
      );
    } finally {
      setStarting(false);
    }
  };

  const features = [
    "Personalized AI Questions",
    "Resume Based Interview",
    "Detailed Performance Report",
    "Real Interview Experience",
  ];

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-3 sm:p-5">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-4xl bg-[#0E1016] border border-white/10 rounded-2xl sm:rounded-[24px] overflow-hidden grid grid-cols-1 sm:grid-cols-[40%_60%] shadow-[0_0_60px_rgba(255,255,255,0.03)]"
      >
        <div className="p-5 sm:p-7 border-b sm:border-b-0 sm:border-r border-white/5 flex flex-col justify-start gap-4">
          <div>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition px-3 py-1.5 cursor-pointer text-zinc-300"
            >
              <FiArrowLeft size={12} />
              <span className="text-xs">Back</span>
            </button>

            <h2 className="mt-4 text-xl sm:text-2xl font-bold text-white leading-snug">
              Welcome back, <br />
              {user?.name || "there"}
            </h2>

            <p className="mt-2 text-xs sm:text-sm leading-6 text-zinc-400">
              Practice realistic AI interviews, receive instant feedback, and
              improve before your next job interview.
            </p>
          </div>

          <div className="space-y-2 sm:space-y-3">
            {features.map((item, index) => (
              <motion.div
                key={index}
                whileHover={{ x: 4 }}
                className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3"
              >
                <div className="w-7 h-7 shrink-0 rounded-lg bg-white flex items-center justify-center">
                  <FiCheck className="text-black" size={13} />
                </div>

                <span className="text-xs sm:text-sm text-zinc-300">
                  {item}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-7 flex flex-col justify-start gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-white">
              Start Interview
            </h2>

            <p className="mt-1 text-xs text-zinc-500">
              Configure your interview preferences.
            </p>
          </div>

          <div className="mt-5 flex-1 space-y-4 overflow-y-auto">
            <div>
              <label className="text-xs font-medium text-zinc-400">
                Target Role
              </label>

              <div className="mt-1.5 relative">
                <FiBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />

                <input
                  type="text"
                  onChange={(e) => setRole(e.target.value)}
                  value={role}
                  placeholder="Backend Developer"
                  className="w-full h-11 rounded-xl bg-[#17181E] border border-white/10 pl-10 pr-4 text-sm text-white outline-none focus:border-white/30 transition"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-400">
                Interview Type
              </label>

              <div className="mt-1.5 flex rounded-xl bg-[#17181E] p-1 border border-white/10">
                {["technical", "hr"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setType(item)}
                    className={`flex-1 h-9 rounded-lg text-xs sm:text-sm font-medium capitalize transition-all cursor-pointer flex items-center justify-center ${
                      type === item
                        ? "bg-white text-black"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#17181E] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-medium text-white">
                    Use Resume
                  </h2>

                  <p className="mt-0.5 text-xs text-zinc-500">
                    AI will personalize questions using your resume.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setUseResume(!useResume)}
                  className={`relative shrink-0 w-12 h-7 rounded-full transition cursor-pointer ${
                    useResume ? "bg-white" : "bg-zinc-700"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-6 h-6 rounded-full bg-black transition-all ${
                      useResume ? "left-[22px]" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
            </div>

            {resume && useResume && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-xl border border-green-500/20 bg-green-500/5 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 shrink-0 rounded-lg bg-green-500 flex items-center justify-center">
                    <FiFileText size={15} className="text-white" />
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-white">
                      {resume?.name || "Resume Attached"}
                    </h3>

                    <p className="text-xs text-green-400">
                      Ready for personalized {resume?.suggestedRole} interview
                    </p>
                  </div>

                  <FiCheckCircle
                    size={18}
                    className="text-green-400 shrink-0 ml-auto"
                  />
                </div>
              </motion.div>
            )}

            {useResume && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-xl border-2 border-dashed border-white/10 bg-[#17181E] p-4"
              >
                <label className="cursor-pointer flex flex-col items-center">
                  <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center">
                    <FiUpload size={20} className="text-black" />
                  </div>

                  <h3 className="mt-3 text-sm font-semibold text-white">
                    Upload Resume
                  </h3>

                  <p className="mt-1 text-xs text-zinc-500 text-center">
                    {resume
                      ? "Resume detected. Upload a new resume anytime to update your interview questions."
                      : "Upload your resume to generate personalized interview questions."}
                  </p>

                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,application/pdf"
                    disabled={uploading}
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        setFile(e.target.files[0]);
                      }
                    }}
                  />
                </label>

                {file && (
                  <div className="mt-4">
                    <div className="rounded-lg bg-black/20 border border-white/10 p-2.5">
                      <p className="text-xs text-zinc-300 truncate">
                        {file.name}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={uploadResume}
                      disabled={uploading}
                      className="mt-3 w-full h-10 rounded-xl bg-white text-black text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
                    >
                      {uploading ? "Uploading..." : "Upload"}
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </div>

          <motion.button
            type="button"
            onClick={start}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            disabled={
              !role.trim() ||
              starting ||
              (useResume && !resume)
            }
            className="mt-5 h-12 rounded-xl bg-white text-black text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-40 transition"
          >
            {starting ? (
              "Starting Interview..."
            ) : (
              <>
                Start Interview <FiArrowRight size={15} />
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

export default Step1setup;
