import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FileText, Clock, Target, ChevronRight, Loader2, Plus, Calendar, BookOpen } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { format } from "date-fns";
import { cn } from "../lib/utils";

export default function ExamList() {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, token } = useAuthStore();

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const { data } = await axios.get("/api/exams", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setExams(data);
      } catch (error) {
        console.error("Failed to fetch exams", error);
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, [token]);

  const filteredExams = user?.role === "student" 
    ? exams.filter(e => e.status === "published")
    : exams;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Quiz Hall</h1>
            <p className="text-slate-500 font-medium">Browse and participate in active school quizzes.</p>
          </div>
          {(user?.role === "teacher" || user?.role === "admin" || user?.role === "super_admin") && (
            <Link to="/exams/new" className="px-6 py-3 bg-blue-600 text-white rounded-xl flex items-center gap-2 font-bold hover:bg-blue-700 transition-all shadow-md active:scale-95">
              <Plus className="w-5 h-5" />
              Create New Quiz
            </Link>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[11px]">Loading Available Quizzes...</p>
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="p-20 bg-white border border-slate-200 rounded-3xl text-center shadow-sm">
             <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
               <FileText className="w-10 h-10 text-slate-300" />
             </div>
             <h3 className="text-xl font-bold text-slate-900 mb-2">No Quizzes Found</h3>
             <p className="text-slate-500 max-w-sm mx-auto">The quiz hall is currently quiet. Check back later for new assignments.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam) => (
              <div 
                key={exam.id}
                className="group bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                    exam.status === "published" 
                      ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                      : "bg-amber-50 text-amber-600 border-amber-100"
                  )}>
                    {user?.role === "student" ? "Active" : exam.status}
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <BookOpen className="w-3.5 h-3.5" />
                    {exam.subject_name || "General"}
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors leading-tight">
                  {exam.title}
                </h3>
                
                <p className="text-slate-500 text-sm mb-8 line-clamp-2 leading-relaxed">
                  {exam.description || "Take this quiz to test your knowledge and track your learning progress."}
                </p>

                <div className="mt-auto pt-6 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                      <Clock className="w-4 h-4 text-blue-500/70" />
                      <span>{exam.duration} Minutes</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-bold text-indigo-600 uppercase tracking-tight">
                      <Target className="w-4 h-4" />
                      <span>{exam.total_marks} Marks</span>
                    </div>
                  </div>
                  
                  {user?.role === "student" ? (
                    <Link 
                      to={`/exam/${exam.id}`}
                      className="w-full py-3 bg-blue-600 text-white flex items-center justify-center gap-2 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-blue-700 transition-all shadow-md active:scale-[0.98]"
                    >
                      Start Quiz <ChevronRight className="w-4 h-4" />
                    </Link>
                  ) : (
                     <div className="flex items-center justify-between">
                       <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                         <Calendar className="w-3.5 h-3.5" />
                         {format(new Date(exam.created_at), "MMM d, yyyy")}
                       </div>
                       <div className="flex gap-2">
                         {exam.status === "draft" && (
                           <button 
                            onClick={async (e) => {
                              e.preventDefault();
                              try {
                                await axios.patch(`/api/exams/${exam.id}/status`, { status: 'published' }, {
                                  headers: { Authorization: `Bearer ${token}` }
                                });
                                setExams(exams.map(ex => ex.id === exam.id ? { ...ex, status: 'published' } : ex));
                              } catch (err) {
                                console.error("Failed to publish exam", err);
                              }
                            }}
                            className="px-3 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-blue-100 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                           >
                             Publish
                           </button>
                         )}
                         {exam.status === "published" && (
                           <button 
                            onClick={async (e) => {
                              e.preventDefault();
                              try {
                                await axios.patch(`/api/exams/${exam.id}/status`, { status: 'closed' }, {
                                  headers: { Authorization: `Bearer ${token}` }
                                });
                                setExams(exams.map(ex => ex.id === exam.id ? { ...ex, status: 'closed' } : ex));
                              } catch (err) {
                                console.error("Failed to close exam", err);
                              }
                            }}
                            className="px-3 py-1.5 bg-amber-50 text-amber-600 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-amber-100 hover:bg-amber-600 hover:text-white transition-all shadow-sm"
                           >
                             Close
                           </button>
                         )}
                       </div>
                     </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
