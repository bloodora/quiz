import React, { useState } from "react";
import { useAuthStore } from "../lib/store";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  User, Phone, Camera, ArrowRight, ShieldCheck, Sparkles, 
  GraduationCap, Hash, Layout, Users as UsersIcon, Clock, 
  MapPin, Heart, Globe, Calendar, UserPlus, Mail, Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function ProfileSetup() {
  const { user, token, setUser } = useAuthStore();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: user?.full_name || user?.name || "",
    phone: user?.phone || "",
    avatar: user?.avatar || "",
    student_id: user?.student_id || "",
    roll_number: user?.roll_number || "",
    registration_number: user?.registration_number || "",
    class: user?.class || "",
    section: user?.section || "",
    group_name: user?.group_name || "",
    shift: user?.shift || "",
    gender: user?.gender || "",
    dob: user?.dob || "",
    blood_group: user?.blood_group || "",
    religion: user?.religion || "",
    nationality: user?.nationality || "Bangladeshi",
    parent_name: user?.parent_name || "",
    parent_phone: user?.parent_phone || "",
    address: user?.address || ""
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3 && user?.role === 'student') {
      setStep(step + 1);
      return;
    }
    
    setLoading(true);
    try {
      await axios.post("/api/auth/update-profile", formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Update local store
      if (user) {
        setUser({ 
          ...user, 
          ...formData,
          profile_completed: true 
        });
      }
      
      navigate("/");
    } catch (error) {
      alert("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderField = (label: string, icon: any, name: string, type: string = "text", placeholder: string = "", required: boolean = true) => (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider">{label}</label>
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
          {React.createElement(icon, { className: "w-4 h-4" })}
        </div>
        <input 
          required={required}
          type={type}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-medium outline-none focus:border-blue-500/50 transition-all text-slate-900 placeholder:text-slate-300"
          placeholder={placeholder}
          value={(formData as any)[name]}
          onChange={e => setFormData({ ...formData, [name]: e.target.value })}
        />
      </div>
    </div>
  );

  const isStudent = user?.role === 'student';

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 antialiased selection:bg-blue-100 selection:text-blue-900">
      <motion.div 
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-10 relative z-10 shadow-xl overflow-hidden"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-blue-600 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <ShieldCheck className="w-4 h-4" /> Account Configuration
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Complete Your <span className="text-blue-600">Profile</span>
          </h1>
          <p className="text-slate-500 text-sm font-medium max-w-sm mx-auto">
            Please provide your details to activate your school portal account.
          </p>

          {isStudent && (
            <div className="flex items-center justify-center gap-3 mt-8">
              {[1, 2, 3].map(i => (
                <div 
                  key={i} 
                  className={`w-10 h-1.5 rounded-full transition-all duration-500 ${step >= i ? 'bg-blue-600 shadow-sm' : 'bg-slate-100'}`}
                />
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="flex justify-center">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-3xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-blue-400 shadow-inner">
                      {formData.avatar ? (
                        <img src={formData.avatar} className="w-full h-full object-cover" />
                      ) : (
                        <Camera className="w-10 h-10 text-slate-300 group-hover:text-blue-500 transition-colors" />
                      )}
                    </div>
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-48">
                      <input 
                        type="text"
                        placeholder="Avatar URL"
                        className="w-full bg-white border border-slate-200 rounded-full py-1.5 px-4 text-[10px] font-bold outline-none focus:border-blue-500 text-center text-slate-600 shadow-sm"
                        value={formData.avatar}
                        onChange={e => setFormData({ ...formData, avatar: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {renderField("Full Name", User, "full_name", "text", "e.g. John Doe")}
                  
                  {isStudent && (
                    <>
                      {renderField("Student ID", Hash, "student_id", "text", "SID-XXXX")}
                      {renderField("Roll Number", Layout, "roll_number", "text", "01")}
                      {renderField("Registration ID", ShieldCheck, "registration_number", "text", "REG-XXXX")}
                      {renderField("Class / Grade", GraduationCap, "class", "text", "Grade 1")}
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {step === 2 && isStudent && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6"
              >
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider">Gender</label>
                  <div className="relative group">
                    <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                    <select 
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-medium outline-none focus:border-blue-500/50 transition-all text-slate-900 appearance-none cursor-pointer"
                      value={formData.gender}
                      onChange={e => setFormData({ ...formData, gender: e.target.value })}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {renderField("Date of Birth", Calendar, "dob", "date")}
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider">Blood Group</label>
                  <div className="relative group">
                    <Heart className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-medium outline-none focus:border-blue-500/50 transition-all text-slate-900 appearance-none cursor-pointer"
                      value={formData.blood_group}
                      onChange={e => setFormData({ ...formData, blood_group: e.target.value })}
                    >
                      <option value="">Select Blood Group</option>
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                    </select>
                  </div>
                </div>

                {renderField("Religion", Sparkles, "religion", "text", "Optional", false)}
                {renderField("Nationality", Globe, "nationality", "text", "e.g. Bangladeshi")}
              </motion.div>
            )}

            {step === 3 && isStudent && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6"
              >
                 {renderField("Phone Number", Phone, "phone", "tel", "01XXX-XXXXXX")}
                 {renderField("Guardian Name", User, "parent_name", "text", "Parent's Name")}
                 {renderField("Guardian Phone", Phone, "parent_phone", "tel", "01XXX-XXXXXX")}
                 
                 <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider">Residential Address</label>
                  <div className="relative group">
                    <MapPin className="absolute left-4 top-4 w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                    <textarea 
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-4 text-sm font-medium outline-none focus:border-blue-500/50 transition-all text-slate-900 placeholder:text-slate-300 min-h-[100px] resize-none"
                      placeholder="Enter your full address..."
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pt-6 flex gap-3">
            {step > 1 && (
               <button 
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex-1 py-3.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-500 hover:bg-slate-50 transition-all"
              >
                Back
              </button>
            )}
            <button 
              disabled={loading}
              type="submit"
              className="flex-[2] bg-blue-600 text-white rounded-xl py-3.5 font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-md shadow-blue-100 disabled:opacity-50"
            >
              {loading ? "Updating..." : (
                <>
                  {step === (isStudent ? 3 : 1) ? "Finish Setup" : "Continue"} <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
           <div className="flex items-center gap-1.5 italic">
             <Info className="w-3 h-3" /> Secure Enrollment Session
           </div>
           <div>Portal ID: {user?.id.slice(0, 8)}</div>
        </div>
      </motion.div>
    </div>
  );
}

function Grid2X2Check(props: any) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M3 3h7v7H3z"/>
      <path d="M14 3h7v7h-7z"/>
      <path d="M14 14h7v7h-7z"/>
      <path d="M3 14h7v7H3z"/>
    </svg>
  );
}
