import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  ShieldAlert,
  Loader2,
  XCircle,
  Lightbulb,
  Check
} from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { cn } from "../lib/utils";

interface Question {
  id: string;
  question_text: string;
  points: number;
  explanation: string;
  options: { id: string; option_text: string; is_correct?: number }[];
}

interface Exam {
  id: string;
  title: string;
  duration: number;
  subject_name?: string;
  questions: Question[];
}

export default function ExamTaker() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState<Exam | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [violationCount, setViolationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewData, setReviewData] = useState<any>(null);
  const [isFetchingReview, setIsFetchingReview] = useState(false);

  // Anti-cheat: Track tab switching
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !submitted && !showSuccess) {
        setViolationCount(prev => prev + 1);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [submitted, showSuccess]);

  // Fetch Exam Data
  useEffect(() => {
    const fetchExam = async () => {
      try {
        const { data } = await axios.get(`/api/exams/${id}`, {
          headers: { Authorization: `Bearer ${useAuthStore.getState().token}` }
        });
        
        if (data.status !== 'published') {
          alert("This quiz is not yet published.");
          navigate("/dashboard");
          return;
        }

        const now = new Date();
        const start = new Date(data.start_time);
        const end = new Date(data.end_time);

        if (now < start) {
          alert(`This quiz starts on ${new Date(data.start_time).toLocaleString()}`);
          navigate("/dashboard");
          return;
        }

        if (now > end) {
          alert("This quiz session has ended.");
          navigate("/dashboard");
          return;
        }

        setExam(data);
        setTimeLeft(data.duration * 60);
      } catch (error) {
        console.error("Failed to fetch exam", error);
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchExam();
  }, [id, navigate]);

  // Timer logic
  useEffect(() => {
    if (!exam || submitted || showSuccess) return;
    
    if (timeLeft <= 0) {
      handleFinalSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, exam, submitted, showSuccess]);

  const handleSelectOption = (questionId: string, optionId: string) => {
    if (submitted || showSuccess) return;
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleFinalSubmit = async () => {
    if (submitted || isSubmitting) return;
    
    const confirmSubmit = window.confirm("Are you sure you want to submit your quiz?");
    if (!confirmSubmit && timeLeft > 0) return;

    setIsSubmitting(true);
    try {
      await axios.post(`/api/submissions/${id}/submit`, { answers }, {
        headers: { Authorization: `Bearer ${useAuthStore.getState().token}` }
      });
      setSubmitted(true);
      setShowSuccess(true);
    } catch (error) {
      alert("Failed to submit quiz. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startReview = async () => {
    setIsFetchingReview(true);
    try {
      const { data } = await axios.get(`/api/submissions/${id}/result`, {
        headers: { Authorization: `Bearer ${useAuthStore.getState().token}` }
      });
      setReviewData(data);
      setReviewMode(true);
      setCurrentQuestionIndex(0);
    } catch (error) {
      alert("Review data is not yet available.");
    } finally {
      setIsFetchingReview(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-slate-400 font-bold uppercase tracking-widest text-[11px]">Preparing Quiz Session...</p>
      </div>
    );
  }

  if (showSuccess && !reviewMode) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full bg-white border border-slate-200 rounded-[3rem] p-12 shadow-sm"
        >
          <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
            <CheckCircle2 className="w-12 h-12 text-emerald-500" />
          </div>
          <div className="space-y-3 mb-10">
            <h2 className="text-3xl font-bold text-slate-900">Quiz Submitted!</h2>
            <p className="text-slate-500 font-medium">
              Well done! Your answers have been successfully recorded. You can now review your results or return to the dashboard.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button 
              onClick={startReview}
              disabled={isFetchingReview}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-md"
            >
              {isFetchingReview ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
              Review My Answers
            </button>
            <button 
              onClick={() => navigate("/dashboard")}
              className="w-full py-4 bg-slate-100 text-slate-700 rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-slate-200 transition-all"
            >
              Back to Home
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  if (reviewMode && reviewData) {
    const currentQ = reviewData.questions[currentQuestionIndex];
    
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-50">
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 bg-blue-50 border border-blue-100 text-blue-600 text-[10px] font-bold uppercase tracking-widest rounded-full">
              Review Mode
            </div>
            <h1 className="text-lg font-bold text-slate-900">
              {exam?.title}
            </h1>
          </div>
          <button 
            onClick={() => navigate("/dashboard")}
            className="px-6 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold uppercase tracking-wider text-[11px] hover:bg-slate-200 transition-all"
          >
            End Review
          </button>
        </header>

        <main className="flex-1 max-w-6xl mx-auto w-full p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
             <div className="flex items-center justify-between text-slate-400 font-bold uppercase tracking-widest text-[10px]">
              <span>Question {currentQuestionIndex + 1} of {reviewData.questions.length}</span>
              <div>
                {currentQ.selected_option_id === currentQ.options.find((o: any) => o.is_correct)?.id ? (
                   <span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded">CORRECT (+{currentQ.points})</span>
                ) : (
                   <span className="text-red-500 bg-red-50 px-2 py-1 rounded">INCCORECT</span>
                )}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div 
                key={currentQuestionIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <h2 className="text-2xl font-bold text-slate-900 leading-tight">
                  {currentQ.question_text}
                </h2>
                
                <div className="grid grid-cols-1 gap-4">
                  {currentQ.options.map((option: any, i: number) => {
                    const isSelected = currentQ.selected_option_id === option.id;
                    const isCorrect = option.is_correct === 1;

                    return (
                      <div
                        key={option.id}
                        className={cn(
                          "flex items-center justify-between p-5 rounded-2xl border-2 transition-all",
                          isCorrect ? "bg-emerald-50 border-emerald-500 text-emerald-700" : 
                          isSelected ? "bg-red-50 border-red-500 text-red-700" :
                          "bg-white border-slate-100 text-slate-500"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm border",
                            isCorrect ? "bg-emerald-500 text-white border-emerald-400" :
                            isSelected ? "bg-red-500 text-white border-red-400" :
                            "bg-slate-50 border-slate-200"
                          )}>
                            {String.fromCharCode(65 + i)}
                          </div>
                          <span className="text-lg font-semibold">{option.option_text}</span>
                        </div>
                        <div>
                          {isCorrect && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                          {isSelected && !isCorrect && <XCircle className="w-6 h-6 text-red-500" />}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {currentQ.explanation && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-6 rounded-2xl bg-blue-50 border border-blue-100 flex gap-4"
                  >
                    <Lightbulb className="w-6 h-6 text-blue-600 shrink-0" />
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-blue-600 mb-1">Teacher's Explanation</h4>
                      <p className="text-slate-600 text-sm font-medium leading-relaxed">
                        {currentQ.explanation}
                      </p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between pt-8 border-t border-slate-200">
              <button 
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                className="px-6 py-3 rounded-xl bg-white border border-slate-200 font-bold text-slate-500 flex items-center gap-2 hover:bg-slate-50 transition-all disabled:opacity-30 text-xs uppercase tracking-wider"
              >
                <ChevronLeft className="w-5 h-5" /> Previous
              </button>

              <button 
                disabled={currentQuestionIndex === reviewData.questions.length - 1}
                onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                className="px-6 py-3 bg-blue-600 text-white font-bold uppercase tracking-wider text-xs rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md active:scale-95 disabled:opacity-30"
              >
                Next <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4">
             <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm sticky top-28">
              <h3 className="font-bold text-slate-400 uppercase tracking-widest text-[10px] mb-6">Quiz Overview</h3>
              <div className="grid grid-cols-4 gap-3">
                {reviewData.questions.map((q: any, i: number) => {
                  const isCorrect = q.selected_option_id === q.options.find((o: any) => o.is_correct)?.id;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQuestionIndex(i)}
                      className={cn(
                        "w-full aspect-square rounded-xl flex items-center justify-center font-bold text-xs transition-all border-2",
                        currentQuestionIndex === i ? "border-blue-600 scale-110 shadow-sm z-10" : "border-transparent",
                        isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                      )}
                    >
                      {i + 1}
                    </button>
                  )
                })}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <div className="p-4 rounded-xl bg-slate-50 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Final Score</p>
                  <p className="text-3xl font-bold text-blue-600">{reviewData.score} / {reviewData.total_marks}</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!exam) return null;

  const currentQuestion = exam.questions[currentQuestionIndex];
  const progress = ((Object.keys(answers).length) / exam.questions.length) * 100;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Exam Header */}
      <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="px-3 py-1 bg-blue-600 text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-sm">
            Secure Session
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-none mb-1">
              {exam.title}
            </h1>
            {exam.subject_name && <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{exam.subject_name}</span>}
          </div>
        </div>

        <div className="flex items-center gap-6">
           {violationCount > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 border border-red-100 rounded-lg text-[10px] font-bold uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4" />
              Alerts: {violationCount}
            </div>
          )}

          <div className={cn(
            "flex items-center gap-2 px-5 py-2 rounded-xl border font-bold shadow-inner transition-all",
            timeLeft < 60 ? "bg-red-50 border-red-200 text-red-600 animate-pulse" : "bg-white border-slate-200 text-slate-700"
          )}>
            <Clock className={cn("w-4 h-4", timeLeft < 60 ? "text-red-500" : "text-blue-500")} />
            <span className="text-xl font-mono tracking-tighter">{formatTime(timeLeft)}</span>
          </div>

          <button 
            onClick={handleFinalSubmit}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-blue-700 transition-all shadow-md active:scale-95"
          >
            Submit Quiz
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-slate-200">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-blue-600" 
        />
      </div>

      <main className="flex-1 max-w-6xl mx-auto w-full p-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Side: Question area */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-8">
            <span>Question {currentQuestionIndex + 1} of {exam.questions.length}</span>
            <span className="px-2 py-1 bg-slate-100 rounded text-slate-600">{currentQuestion.points} Points</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex-1 space-y-10"
            >
              <h2 className="text-2xl font-bold text-slate-900 leading-tight">
                {currentQuestion.question_text}
              </h2>
              
              <div className="grid grid-cols-1 gap-4">
                {currentQuestion.options.map((option, i) => (
                  <button
                    key={option.id}
                    onClick={() => handleSelectOption(currentQuestion.id, option.id)}
                    className={cn(
                      "flex items-center justify-between p-6 rounded-2xl border-2 transition-all text-left",
                      answers[currentQuestion.id] === option.id 
                        ? "bg-blue-50 border-blue-500 text-blue-700 shadow-sm" 
                        : "bg-white border-slate-100 text-slate-600 hover:border-blue-200"
                    )}
                  >
                    <div className="flex items-center gap-6">
                      <div className={cn(
                        "w-11 h-11 rounded-xl flex items-center justify-center font-bold text-lg border transition-all",
                        answers[currentQuestion.id] === option.id 
                          ? "bg-blue-600 text-white border-blue-500" 
                          : "bg-slate-50 border-slate-200"
                      )}>
                        {String.fromCharCode(65 + i)}
                      </div>
                      <span className="text-xl font-semibold tracking-tight">{option.option_text}</span>
                    </div>
                    {answers[currentQuestion.id] === option.id && (
                      <Check className="w-6 h-6 text-blue-600" />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Nav Controls */}
          <div className="flex items-center justify-between mt-auto pt-10 border-t border-slate-200">
            <button 
              disabled={currentQuestionIndex === 0}
              onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
              className="px-6 py-3 rounded-xl bg-white border border-slate-200 font-bold text-slate-500 flex items-center gap-2 hover:bg-slate-50 transition-all disabled:opacity-30 uppercase tracking-widest text-xs"
            >
              <ChevronLeft className="w-5 h-5" /> Previous
            </button>

            <button 
              onClick={() => currentQuestionIndex < exam.questions.length - 1 ? setCurrentQuestionIndex(prev => prev + 1) : handleFinalSubmit()}
              className="px-8 py-3 bg-blue-600 text-white font-bold uppercase tracking-widest text-xs rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md active:scale-95"
            >
              {currentQuestionIndex < exam.questions.length - 1 ? (
                <>Next <ChevronRight className="w-5 h-5" /></>
              ) : (
                <>Finish Quiz</>
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Navigation Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm sticky top-28">
            <h3 className="font-bold text-slate-400 uppercase tracking-widest text-[10px] mb-6">Question Palette</h3>
            
            <div className="grid grid-cols-4 gap-3">
              {exam.questions.map((q, i) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIndex(i)}
                  className={cn(
                    "w-full aspect-square rounded-xl flex items-center justify-center font-bold text-xs transition-all border-2",
                    currentQuestionIndex === i 
                      ? "bg-blue-600 border-blue-600 text-white scale-110 shadow-md z-10" 
                      : answers[q.id] 
                        ? "bg-blue-50 border-blue-200 text-blue-600" 
                        : "bg-slate-50 border-slate-100 text-slate-400 hover:border-slate-300"
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            
            <div className="mt-8 pt-8 border-t border-slate-100 space-y-4">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                <span className="text-slate-400">Answered</span>
                <span className="text-slate-900">{Object.keys(answers).length} / {exam.questions.length}</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-blue-600"
                />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-amber-50 border border-amber-100 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
            <div className="space-y-1">
              <h4 className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Anti-Cheat Alert</h4>
              <p className="text-[10px] text-amber-600 font-medium leading-relaxed italic">
                Switching tabs or windows is recorded and your teacher will be notified. Keep your browser active on this page.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
