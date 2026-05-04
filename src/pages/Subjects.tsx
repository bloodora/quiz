import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { BookOpen, Plus, Trash2, Search, Loader2 } from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { motion, AnimatePresence } from "motion/react";

interface Subject {
  id: string;
  name: string;
  class_id?: string;
}

export default function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const { token } = useAuthStore();

  const fetchSubjects = async () => {
    try {
      const { data } = await axios.get("/api/subjects", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubjects(data);
    } catch (error) {
      console.error("Failed to fetch subjects", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;
    try {
      await axios.post("/api/subjects", { name: newSubject }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewSubject("");
      setShowModal(false);
      fetchSubjects();
    } catch (error) {
      alert("Failed to add subject");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this subject?")) return;
    try {
      await axios.delete(`/api/subjects/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchSubjects();
    } catch (error) {
      alert("Failed to delete subject");
    }
  };

  const filteredSubjects = subjects.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Subject <span className="text-blue-600">Database</span>
            </h1>
            <p className="text-slate-500 font-medium text-sm">
              Manage academic subjects and curriculum structure.
            </p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md shadow-blue-100 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Add New Subject
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6">
          <div className="flex items-center gap-4 mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Search subjects..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-sm font-medium outline-none focus:border-blue-500/50 transition-all text-slate-900"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSubjects.map(subject => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={subject.id}
                  className="p-6 rounded-2xl bg-white border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all group relative shadow-sm"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <button 
                      onClick={() => handleDelete(subject.id)}
                      className="p-2 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">{subject.name}</h3>
                  <p className="text-xs text-slate-400 font-medium font-mono">ID: {subject.id.slice(0, 8)}</p>
                </motion.div>
              ))}
              
              {filteredSubjects.length === 0 && (
                <div className="col-span-full py-20 text-center">
                  <p className="text-slate-400 font-medium">No subjects found matching your search.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-8 relative"
            >
              <h2 className="text-xl font-bold text-slate-900 mb-6">Add New Subject</h2>
              
              <form onSubmit={handleAddSubject} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 ml-1">Subject Name</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Mathematics"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-medium outline-none focus:border-blue-500/50 transition-all text-slate-900"
                    value={newSubject}
                    onChange={e => setNewSubject(e.target.value)}
                    autoFocus
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-md shadow-blue-100 hover:bg-blue-700 transition-all"
                  >
                    Save Subject
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
