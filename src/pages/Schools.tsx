import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { Building2, Plus, Search, Trash2, MapPin, Globe, Loader2, Landmark } from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { motion, AnimatePresence } from "motion/react";

interface School {
  id: string;
  name: string;
  address: string;
  status: string;
  subscription_plan: string;
}

export default function Schools() {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", address: "" });
  const { token } = useAuthStore();

  const fetchSchools = async () => {
    try {
      const { data } = await axios.get("/api/schools", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSchools(data);
    } catch (error) {
      console.error("Failed to fetch schools", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post("/api/schools", formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData({ name: "", address: "" });
      setShowModal(false);
      fetchSchools();
    } catch (error) {
      alert("Failed to establish institutional node");
    }
  };

  const filteredSchools = schools.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Institutional <span className="text-blue-600">Network</span>
            </h1>
            <p className="text-slate-500 font-medium text-sm">
              Manage schools and institutional infrastructure.
            </p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md shadow-blue-100 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Add New School
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6">
          <div className="flex items-center gap-4 mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Search institutions..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-sm font-medium outline-none focus:border-blue-500/50 transition-all text-slate-900"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSchools.map(school => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={school.id}
                  className="p-6 rounded-2xl bg-white border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all group relative shadow-sm"
                >
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 text-slate-300 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                      <Building2 className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 leading-tight">{school.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-600 text-[10px] font-bold border border-emerald-100">
                          {school.status || 'ACTIVE'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-start gap-3 text-slate-500">
                      <MapPin className="w-4 h-4 mt-0.5 text-blue-400" />
                      <span className="text-xs font-medium leading-relaxed">{school.address || "Address not provided"}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-500">
                      <Landmark className="w-4 h-4 text-blue-400" />
                      <span className="text-xs font-medium">Plan: {school.subscription_plan || "Standard"}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div className="text-[10px] font-bold text-slate-400 font-mono">ID: {school.id.slice(0, 8)}</div>
                    <button className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1 group/btn">
                      Dashboard <Globe className="w-3 h-3 group-hover/btn:rotate-12 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              ))}
              
              {filteredSchools.length === 0 && (
                <div className="col-span-full py-20 text-center">
                  <p className="text-slate-400 font-medium">No schools found matching your search.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl p-10 relative"
            >
              <div className="mb-8">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">Add New <span className="text-blue-600">School</span></h2>
                <p className="text-slate-500 text-xs font-medium">Register a new institution to the AceQuiz network.</p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">School Name</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. AceQuiz Primary School"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-bold outline-none focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-300"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Location / Address</label>
                  <textarea 
                    required
                    placeholder="e.g. 123 Education Lane, Dhaka"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-bold outline-none focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-300 h-28 resize-none"
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-4 rounded-xl border border-slate-200 text-xs font-bold uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-blue-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
                  >
                    Register School
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
