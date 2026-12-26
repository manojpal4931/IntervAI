
import React, { useState, useEffect, useRef } from "react";
import malevideo from "../../assets/male-ai.mp4";
import femalevideo from "../../assets/female-ai.mp4";
import { AnimatePresence, motion } from "motion/react";
import {
  FiArrowRight,
  FiCamera,
  FiCameraOff,
  FiClock,
  FiCode,
  FiMessageSquare,
  FiMic,
  FiMicOff,
} from "react-icons/fi";
import CodeEditor from "./CodeEditor";
import Timer from "./Timer";
import { submitAnswer } from "../../apis/interview.api";
import { useNavigate } from "react-router-dom";

function Step2interview({ interviewData, user }) {
  const navigate = useNavigate();

  const [question, setQuestion] = useState(interviewData?.question || []);
  const [currentIndex, setCurrentIndex] = useState(
    interviewData?.currentQuestion || 0,
  );
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(
    interviewData?.question?.[0]?.timer || interviewData?.question?.timer || 60,
  );
  const [timerActive, setTimerActive] = useState(true);

  const [micOn, setMicOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);

  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [subtitle, setSubtitle] = useState("");
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [voiceGender, setVoiceGender] = useState("female");
  const introSpokenRef = useRef(false);

  const aiVideoRef = useRef(null);
  const userVideoRef = useRef(null);
  const recognitionRef = useRef(null);
  const streamRef = useRef(null);

  const videoSource = voiceGender === "female" ? femalevideo : malevideo;

  // FIX 1: Total questions fixed to 5
  const totalQuestions = 6;
  const progress = Math.min(
    ((currentIndex + 1) / totalQuestions) * 100,
    100,
  );

  const showMicon = micOn && !isAIPlaying;
  const currentQuestion = question?.[currentIndex];

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (e) => {
      const text = Array.from(e.results)
        .map((res) => res[0].transcript)
        .join("");
      setAnswer(text);
    };

    rec.onerror = () => {
      setMicOn(false);
    };

    recognitionRef.current = rec;

    return () => {
      rec.abort();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const startMic = () => {
    try {
      recognitionRef.current?.start();
    } catch (err) {}
  };

  const stopMic = () => {
    try {
      recognitionRef.current?.stop();
    } catch (err) {}
  };

  const toggleMic = () => {
    if (micOn) {
      stopMic();
      setMicOn(false);
    } else {
      startMic();
      setMicOn(true);
    }
  };

  const toggleCamera = async () => {
    if (cameraOn) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraOn(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        streamRef.current = stream;
        setCameraOn(true);
        setTimeout(() => {
          if (userVideoRef.current) userVideoRef.current.srcObject = stream;
        }, 100);
      } catch (error) {
        setCameraOn(false);
      }
    }
  };

  const handleSubmitCode = (code) => {
    setAnswer((prev) => {
      const separator = prev.trim() ? "\n\n--- Code ---\n" : "--- Code ---\n";
      return prev + separator + code;
    });
    setCodeOpen(false);
  };

  useEffect(() => {
    if (timeLeft <= 0 || !timerActive) return;
    const t = setInterval(() => setTimeLeft((p) => p - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft, timerActive]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;

    const load = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;

      const female = voices.find((v) => /zira|samantha|female/i.test(v.name));
      const male = voices.find((v) => /david|mark|male/i.test(v.name));

      if (female) {
        setSelectedVoice(female);
        setVoiceGender("female");
      } else if (male) {
        setSelectedVoice(male);
        setVoiceGender("male");
      } else {
        setSelectedVoice(voices[0]);
        setVoiceGender("female");
      }
    };

    load();
    window.speechSynthesis.onvoiceschanged = load;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speakText = (text) => {
    return new Promise((resolve) => {
      window.speechSynthesis.cancel();

      setTimeout(() => {
        const utter = new SpeechSynthesisUtterance(
          text.replace(/,/g, ", ... ").replace(/\./g, ", ... "),
        );
        utter.voice = selectedVoice;
        utter.rate = 0.92;
        utter.pitch = 1.05;
        utter.volume = 1;

        utter.onstart = () => {
          setIsAIPlaying(true);
          stopMic();
          aiVideoRef.current?.play();
        };

        utter.onend = () => {
          aiVideoRef.current?.pause();
          setIsAIPlaying(false);
          if (micOn) startMic();
          setTimeout(() => {
            setSubtitle("");
            resolve();
          }, 300);
        };

        utter.onerror = () => {
          setIsAIPlaying(false);
          setSubtitle("");
          resolve();
        };

        setSubtitle(text);
        window.speechSynthesis.speak(utter);
      }, 150);
    });
  };

  useEffect(() => {
    if (!selectedVoice || introSpokenRef.current || !currentQuestion?.question)
      return;

    if (currentIndex !== 0) {
      introSpokenRef.current = true;
      return;
    }

    const runIntro = async () => {
      introSpokenRef.current = true;

      const firstName = user?.name ? user.name.split(" ")[0] : "Candidate";

      await new Promise((r) => setTimeout(r, 1200));
      await speakText(`Welcome ${firstName}! Let's begin your interview.`);
      await new Promise((r) => setTimeout(r, 900));
      await speakText(currentQuestion.question);
    };

    runIntro();
  }, [selectedVoice, currentQuestion, currentIndex, user?.name]);

  useEffect(() => {
    if (!selectedVoice || !introSpokenRef.current || currentIndex === 0) return;

    const speakQuestion = async () => {
      await new Promise((r) => setTimeout(r, 900));
      if (currentQuestion?.question) {
        await speakText(currentQuestion.question);
      }
    };

    speakQuestion();
  }, [currentIndex, selectedVoice]);

  useEffect(() => {
    if (!interviewData) return;

    const questionsList = interviewData.question || [];
    const activeIdx = interviewData.currentQuestion || 0;

    setQuestion(questionsList);
    setCurrentIndex(activeIdx);
    setTimeLeft(questionsList[activeIdx]?.timer || 60);
  }, [interviewData]);

  useEffect(() => {
    const activeTimer = question?.[currentIndex]?.timer || 60;
    setTimeLeft(activeTimer);
    setTimerActive(true);
  }, [currentIndex, question]);

  useEffect(() => {
  if (timeLeft !== 0) return;

  const autoSubmit = async () => {
    await speakText("time is up, Submitting your answer now.");
    const finalAnswer = answer.trim() || "No answer provided. time over.";

    setLoading(true);
    setTimerActive(false);
    stopMic();

    try {
      const res = await submitAnswer({
        interviewId: interviewData?.interviewId,
        answer: finalAnswer,
      });

      if (!res) {
        setLoading(false);
        return;
      }

      // FIX 2: Navigate after submitting the 6th question
      if (res.completed || currentIndex + 1 >= 6) {
        await new Promise((r) => setTimeout(r, 700));
        await speakText(
          res.feedback?.feedback ||
            "Great Job! Interview is complete. Preparing your report now."
        );
        setLoading(false);
        navigate(`/interview/${interviewData.interviewId}/report`);
        return;
      }

      setFeedback(res.feedback);
      await new Promise((r) => setTimeout(r, 700));
      await speakText(
        res.feedback?.feedback ||
          "Noted your answer. Let's move to the next question."
      );

      if (Array.isArray(res.question) && res.question.length > 0) {
        setQuestion(res.question);
      }

      const nextIdx =
        typeof res.currentQuestion === "number"
          ? res.currentQuestion
          : currentIndex + 1;

      setCurrentIndex(nextIdx);
      setAnswer("");
      setFeedback(null);
    } catch (err) {
      console.error("Submit error:", err);
    } finally {
      setLoading(false);
    }
  };

  autoSubmit();
}, [timeLeft]);

  const submit = async () => {
    if (!answer.trim() || loading) return;

    setLoading(true);
    setTimerActive(false);
    stopMic();

    try {
      const res = await submitAnswer({
        interviewId: interviewData?.interviewId,
        answer,
      });

      if (!res) {
        setLoading(false);
        return;
      }

      // FIX 2: Navigate after submitting the 5th question
      if (res.completed || currentIndex + 1 >= 6) {
        await new Promise((r) => setTimeout(r, 700));
        await speakText(
          res.feedback?.feedback ||
            "Great Job! Interview is complete. Preparing your report now.",
        );
        setLoading(false);
        navigate(`/interview/${interviewData.interviewId}/report`);
        return;
      }

      setFeedback(res.feedback);
      await new Promise((r) => setTimeout(r, 700));
      await speakText(
        res.feedback?.feedback ||
          "Noted your answer. Let's move to the next question.",
      );

      if (Array.isArray(res.question) && res.question.length > 0) {
        setQuestion(res.question);
      }

      const nextIdx =
        typeof res.currentQuestion === "number"
          ? res.currentQuestion
          : currentIndex + 1;

      setCurrentIndex(nextIdx);
      setAnswer("");
      setFeedback(null);
    } catch (err) {
      console.error("Submit error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-3 sm:p-5">
      {codeOpen && (
        <CodeEditor
          onClose={() => setCodeOpen(false)}
          onSubmitCode={handleSubmitCode}
        />
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-5xl bg-[#0E1016] border border-white/10 rounded-2xl sm:rounded-[24px] overflow-hidden shadow-[0_0_60px_rgba(255,255,255,0.03)] grid lg:grid-cols-[36%_64%]"
      >
        <div className="flex flex-col border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-5 gap-3">
          <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
            <video
              src={videoSource}
              ref={aiVideoRef}
              muted
              playsInline
              preload="auto"
              loop
              className="w-full h-full object-cover"
            />

            {isAIPlaying && (
              <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm rounded-full px-2.5 py-1">
                <div className="flex gap-0.5 items-end h-3">
                  {[1, 2, 3].map((i) => (
                    <motion.div
                      key={i}
                      className="w-0.5 bg-white rounded-full"
                      animate={{ height: ["4px", "12px", "4px"] }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        delay: i * 0.15,
                      }}
                    />
                  ))}
                </div>
                <span className="text-[10px] text-white/80">AI Speaking</span>
              </div>
            )}
          </div>

          <div className="min-h-[52px] flex flex-col justify-center gap-1">
            <AnimatePresence>
              {subtitle && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2"
                >
                  <p className="text-xs text-white/65 leading-relaxed text-center">
                    {subtitle}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative rounded-xl overflow-hidden bg-[#17181E] border border-white/10 aspect-video flex items-center justify-center">
            {cameraOn ? (
              <>
                <video
                  ref={userVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5">
                  <span className="text-[10px] text-white/70">you</span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-14 h-14 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-xs text-white/35">
                  {user?.name?.split(" ")[0]}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center gap-1.5 pt-1">
            <div className="flex items-center justify-center gap-3">
              <motion.button
                onClick={toggleMic}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.93 }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${
                  showMicon
                    ? "bg-white/10 border-white/15 text-white"
                    : "bg-red-500/20 border-red-500/30 text-red-400"
                }`}
              >
                {showMicon ? <FiMic size={15} /> : <FiMicOff size={15} />}
              </motion.button>

              <motion.button
                onClick={toggleCamera}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.93 }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${
                  cameraOn
                    ? "bg-white/10 border-white/15 text-white"
                    : "bg-white/5 border-white/10 text-white/45 hover:text-white/70"
                }`}
              >
                {cameraOn ? <FiCamera size={15} /> : <FiCameraOff size={15} />}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.93 }}
                onClick={() => setCodeOpen(true)}
                className="w-10 h-10 rounded-xl flex items-center justify-center border bg-white/5 border-white/10 text-white/45 hover:text-white hover:border-white/20 transition-all"
              >
                <FiCode size={15} />
              </motion.button>
            </div>

            <div className="min-h-[14px] flex items-center justify-center">
              {micOn && isAIPlaying && (
                <span className="text-[10px] text-red-400/80">
                  Mic Paused - AI is speaking
                </span>
              )}
            </div>

            <span className="text-[10px] text-white/35 text-center">
              Coding question? Use{" "}
              <FiCode size={10} className="inline mt-0.5" /> to write &amp; add
              code
            </span>
          </div>
        </div>

        <div className="flex flex-col p-4 sm:p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-white">
                AI Interview
              </h2>
              <div className="flex items-center gap-2 text-zinc-500 text-xs mt-0.5">
                <FiClock size={11} />
                <span>{currentQuestion?.difficulty || "Not specified"}</span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5 min-w-[110px]">
              <Timer
                timeleft={timeLeft}
                totalTime={currentQuestion?.timer || 60}
              />
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative overflow-hidden rounded-xl bg-[#17181E] border border-white/8 p-4 sm:p-5 mb-4"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.04] via-transparent to-transparent pointer-events-none" />
            <div className="relative flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center shrink-0">
                <FiMessageSquare size={14} />
              </div>
              <p className="text-xs text-zinc-500">
                question{currentIndex + 1}
              </p>
            </div>

            <p className="relative text-white text-sm sm:text-base leading-7">
              {currentQuestion?.question || "Loading question..."}
            </p>
          </motion.div>

          <div className="mb-3">
            <div className="flex justify-between text-[10px] text-white/35 mb-1">
              <span>Progress</span>
              <span>
                {currentIndex + 1}/{totalQuestions}
              </span>
            </div>

            <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <label className="text-xs font-medium text-zinc-400 mb-1.5">
              Your Answer
            </label>
            <textarea
              onChange={(e) => setAnswer(e.target.value)}
              value={answer}
              rows={5}
              onKeyDown={(e) => {
                if (e.ctrlKey && e.key === "Enter") submit();
              }}
              placeholder="Write your answer here or speak if mic is on"
              className="flex-1 w-full rounded-xl bg-[#17181E] border border-white/10 p-4 text-sm text-white outline-none resize-none focus:border-white/25 transition placeholder-white/20"
            />
          </div>

          <div className="mt-3 min-h-[0px]">
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="rounded-xl border border-green-500/20 bg-green-500/5 p-4 max-h-40 overflow-y-auto"
                >
                  <p className="text-xs uppercase tracking-widest text-green-400 mb-2">
                    AI Feedback
                  </p>
                  <p className="text-sm text-zinc-300 leading-6">
                    {feedback.feedback}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/8">
            <span className="text-xs text-zinc-600 hidden sm:block">
              press{" "}
              <span className="mx-1 rounded bg-white/10 px-1.5 py-0.5 text-white text-[10px]">
                ctrl+Enter
              </span>{" "}
              to Submit
            </span>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={submit}
              disabled={loading || !answer.trim()}
              className="ml-auto h-10 min-w-[150px] justify-center px-5 rounded-xl bg-white text-black text-sm font-semibold flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              {loading ? (
                <>
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-black border-t-transparent animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Answer <FiArrowRight size={15} />
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default Step2interview;
