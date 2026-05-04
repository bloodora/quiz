import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Sparkles, Trash2, Save, Loader2, Wand2, PlusCircle, MessageSquareQuote, Check } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { generateMCQs, generateExplanation } from "../lib/ai";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";

interface Option {
  text: string;
  is_correct: boolean;
}

interface Question {
  text: string;
  points: number;
  explanation: string;
  options: Option[];
}

export default function ExamCreator() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("30");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [status, setStatus] = useState("published");
  const [subjectId, setSubjectId] = useState("");
  const [subjects, setSubjects] = useState<{id: string, name: string}[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [aiTopic, setAiTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [explainingIndex, setExplainingIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const { data } = await axios.get("/api/subjects", {
          headers: { Authorization: `Bearer ${useAuthStore.getState().token}` }
        });
        setSubjects(data);
        if (data.length > 0) setSubjectId(data[0].id);
      } catch (err) {
        console.error("Failed to fetch subjects", err);
      }
    };
    fetchSubjects();
  }, []);

  const addQuestion = () => {
    setQuestions([...questions, {
      text: "",
      points: 1,
      explanation: "",
      options: [
        { text: "", is_correct: true },
        { text: "", is_correct: false },
        { text: "", is_correct: false },
        { text: "", is_correct: false },
      ]
    }]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const newQuestions = [...questions];
    (newQuestions[index] as any)[field] = value;
    setQuestions(newQuestions);
  };

  const updateOption = (qIndex: number, oIndex: number, field: string, value: any) => {
    const newQuestions = [...questions];
    const option = newQuestions[qIndex].options[oIndex];
    (option as any)[field] = value;
    
    // Ensure only one correct option for now (basic MCQ)
    if (field === "is_correct" && value === true) {
      newQuestions[qIndex].options.forEach((opt, idx) => {
        if (idx !== oIndex) opt.is_correct = false;
      });
    }
    
    setQuestions(newQuestions);
  };

  const handleAiGenerate = async () => {
    if (!aiTopic) return;
    setIsGenerating(true);
    try {
      const generated = await generateMCQs(aiTopic, 5);
      const formatted = generated.map((q: any) => ({
        text: q.question_text,
        points: q.points || 1,
        explanation: q.explanation || "",
        options: q.options.map((opt: string, i: number) => ({
          text: opt,
          is_correct: i === q.correct_index
        }))
      }));
      setQuestions([...questions, ...formatted]);
    } catch (error) {
      alert("AI generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateExplanation = async (index: number) => {
    const q = questions[index];
    const correctOpt = q.options.find(o => o.is_correct);
    if (!q.text || !correctOpt?.text) {
      alert("Question text and a correct option are required to generate an explanation.");
      return;
    }

    setExplainingIndex(index);
    try {
      const exp = await generateExplanation(q.text, correctOpt.text);
      updateQuestion(index, "explanation", exp);
    } catch (error) {
      console.error(error);
    } finally {
      setExplainingIndex(null);
    }
  };

  const handleSave = async () => {
    if (!title || !questions.length) return;
    setIsSaving(true);
    try {
      const token = useAuthStore.getState().token;
      // 1. Create Exam
      const { data: examData } = await axios.post("/api/exams", {
        title,
        description,
        duration: parseInt(duration),
        total_marks: questions.reduce((sum, q) => sum + q.points, 0),
        subject_id: subjectId,
        start_time: startTime || new Date().toISOString(),
        end_time: endTime || new Date(Date.now() + 3600000 * 24).toISOString(), // Default to 24h later
        status: status
      }, { headers: { Authorization: `Bearer ${token}` } });

      // 2. Add Questions
      await axios.post(`/api/exams/${examData.id}/questions`, {
        questions: questions.map(q => ({
          text: q.text,
          points: q.points,
          explanation: q.explanation,
          options: q.options
        }))
      }, { headers: { Authorization: `Bearer ${token}` } });

      alert("Exam created successfully!");
      navigate("/dashboard");
    } catch (error) {
      alert("Failed to save exam.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
           <div>
            <h1 className="text-3xl font-bold text-slate-900">Quiz Creator</h1>
            <p className="text-slate-500 font-medium">Design professional quizzes for your students.</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving || !questions.length}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-blue-700 transition-all disabled:opacity-50 shadow-md active:scale-95"
          >
            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Quiz
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-8 space-y-8">
            <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-8">
              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 ml-1">Quiz Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Mathematics Weekly Quiz"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xl font-bold outline-none focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-300"
                />
              </div>
              <div className="space-y-2">
                 <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 ml-1">Description & Instructions</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide essential details and rules for students..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 h-32 outline-none focus:border-blue-500 transition-all text-slate-600 placeholder:text-slate-300"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Start Date/Time</label>
                  <input 
                    type="datetime-local" 
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-slate-700 font-semibold focus:border-blue-500 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">End Date/Time</label>
                  <input 
                    type="datetime-local" 
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-slate-700 font-semibold focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Duration (Min)</label>
                  <input 
                    type="number" 
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-blue-600 font-bold focus:border-blue-500 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Subject</label>
                  <select 
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-slate-700 font-bold focus:border-blue-500 transition-colors appearance-none"
                  >
                    <option value="" disabled>Select Subject</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Questions List */}
            <div className="space-y-6">
              {questions.map((q, qIndex) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={qIndex}
                  className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm relative group mb-6"
                >
                  <button 
                    onClick={() => removeQuestion(qIndex)}
                    className="absolute top-6 right-6 p-2.5 text-slate-400 hover:text-red-500 transition-all bg-slate-50 rounded-xl border border-slate-100 opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>

                  <div className="space-y-8">
                    <div className="flex items-start gap-4">
                       <span className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center font-bold shrink-0">{qIndex + 1}</span>
                       <div className="flex-1 space-y-2">
                         <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 ml-1">Question Text</label>
                         <input 
                          type="text"
                          value={q.text}
                          onChange={(e) => updateQuestion(qIndex, "text", e.target.value)}
                          placeholder="Type your question here..."
                          className="w-full bg-transparent border-none text-xl font-bold outline-none text-slate-900 placeholder:text-slate-200 tracking-tight"
                         />
                       </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {q.options.map((opt, oIndex) => (
                        <div 
                          key={oIndex}
                          className={cn(
                            "flex items-center gap-4 p-4 rounded-xl border-2 transition-all relative overflow-hidden",
                            opt.is_correct 
                              ? "bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm" 
                              : "bg-slate-50 border-slate-100 text-slate-600 hover:border-slate-200"
                          )}
                        >
                          <div className="relative shrink-0">
                            <input 
                              type="checkbox"
                              checked={opt.is_correct}
                              onChange={(e) => updateOption(qIndex, oIndex, "is_correct", e.target.checked)}
                              className="peer w-6 h-6 opacity-0 absolute inset-0 cursor-pointer z-10"
                            />
                            <div className={cn(
                                "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                opt.is_correct ? "bg-emerald-500 border-emerald-500" : "bg-white border-slate-200"
                            )}>
                              {opt.is_correct && <Check className="w-4 h-4 text-white" />}
                            </div>
                          </div>
                          <input 
                            type="text"
                            value={opt.text}
                            onChange={(e) => updateOption(qIndex, oIndex, "text", e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                            className="flex-1 bg-transparent border-none outline-none text-sm font-bold placeholder:text-slate-300"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                          <MessageSquareQuote className="w-3.5 h-3.5" /> Explanation (Optional)
                        </label>
                        <button 
                          onClick={() => handleGenerateExplanation(qIndex)}
                          disabled={explainingIndex === qIndex}
                          className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-blue-600 hover:text-blue-700 transition-colors"
                        >
                          {explainingIndex === qIndex ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                          AI Assistant
                        </button>
                      </div>
                      <textarea 
                        value={q.explanation}
                        onChange={(e) => updateQuestion(qIndex, "explanation", e.target.value)}
                        placeholder="Provide details on why this answer is correct..."
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm font-medium outline-none focus:border-blue-200 transition-all text-slate-600 placeholder:text-slate-300 h-24"
                      />
                    </div>
                  </div>
                </motion.div>
              ))}

              <button 
                onClick={addQuestion}
                className="w-full py-12 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 text-slate-400 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/50 transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:scale-110 transition-transform group-hover:bg-blue-600 group-hover:text-white">
                  <PlusCircle className="w-6 h-6" />
                </div>
                <span className="font-bold uppercase tracking-widest text-[11px]">Add New Question</span>
              </button>
            </div>
          </div>

          {/* AI Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-8 rounded-3xl bg-indigo-50 border border-indigo-100 shadow-sm space-y-6 relative overflow-hidden">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100 border border-indigo-200">
                  <Sparkles className="text-indigo-600 w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">AI Quiz Assistant</h3>
                  <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Powered by Gemini AI</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                Enter a topic or attach a lesson summary to automatically generate multiple-choice questions for your quiz.
              </p>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Topic Theme</label>
                  <input 
                    type="text" 
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="e.g., Photosynthesis"
                    className="w-full bg-white border border-indigo-200 rounded-xl p-4 outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all font-bold placeholder:text-slate-200 text-slate-700"
                  />
                </div>
                <button 
                  onClick={handleAiGenerate}
                  disabled={isGenerating || !aiTopic}
                  className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-widest text-[11px] flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-md disabled:opacity-50"
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                  Generate Questions
                </button>
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Quiz Statistics
              </h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Total Questions</span>
                  <span className="text-sm font-bold text-slate-900">{questions.length}</span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Total Marks</span>
                   <span className="text-sm font-bold text-blue-600">{questions.reduce((sum, q) => sum + q.points, 0)}</span>
                </div>
                <div className="flex justify-between items-center bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Ready Status</span>
                  <span className="text-[10px] font-bold uppercase text-emerald-600">Valid</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
