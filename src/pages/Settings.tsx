import { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuthStore } from "../lib/store";
import { 
  User, 
  Moon, 
  Sun, 
  Shield, 
  Bell, 
  Database, 
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Lock
} from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

export default function Settings() {
  const { user, theme, setTheme } = useAuthStore();
  const [activeTab, setActiveTab] = useState("profile");

  const tabs = [
    { id: "profile", label: "Identity Profile", icon: User },
    { id: "security", label: "Clearance & Security", icon: Shield },
    { id: "system", label: "System Interface", icon: Database },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Account <span className="text-blue-600">Settings</span></h1>
            <p className="text-slate-500 font-medium text-sm">Manage your profile, security, and application experience.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Nav */}
          <div className="lg:col-span-3 space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full px-5 py-4 rounded-xl flex items-center gap-4 transition-all font-bold text-sm border",
                  activeTab === tab.id 
                    ? "bg-blue-50 border-blue-100 text-blue-600 shadow-sm" 
                    : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                )}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-9">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-8 min-h-[500px]">
              {activeTab === "profile" && (
                <div className="space-y-10">
                   <div className="flex items-center gap-8 border-b border-slate-50 pb-10">
                      <div className="w-24 h-24 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden">
                        {user?.avatar ? (
                          <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-10 h-10 text-slate-400" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-2xl font-bold text-slate-900">{user?.full_name}</h2>
                        <p className="text-blue-600 font-bold uppercase text-xs tracking-wider">{user?.role} • Student ID: {user?.id.slice(0, 8)}</p>
                        <div className="flex items-center gap-2 mt-3 text-emerald-600 text-[11px] font-bold uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full w-fit border border-emerald-100">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verified Account
                        </div>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <InfoItem label="Email Address" value={user?.email} icon={Mail} />
                      <InfoItem label="Phone Number" value={user?.phone || "Not provided"} icon={Phone} />
                      <InfoItem label="Address" value={user?.address || "Not provided"} icon={MapPin} />
                      <InfoItem label="Date of Birth" value={user?.dob || "Not provided"} icon={Calendar} />
                   </div>
                </div>
              )}

              {activeTab === "security" && (
                <div className="space-y-8">
                   <div className="p-6 rounded-2xl bg-amber-50 border border-amber-100 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                        <Lock className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Passcode & Encryption</h3>
                        <p className="text-sm text-slate-600 leading-relaxed font-medium">Your account data is secured with institutional-grade protocols. Keep your password safe and update it regularly.</p>
                        <button className="mt-6 px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
                          Change Password
                        </button>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider">Account Protection</label>
                      <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-4">
                          <Bell className="w-5 h-5 text-blue-500" />
                          <span className="text-sm font-bold text-slate-700">Security Notifications</span>
                        </div>
                        <div className="w-12 h-6 bg-blue-600 rounded-full flex items-center justify-end p-1 cursor-pointer">
                          <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                        </div>
                      </div>
                   </div>
                </div>
              )}

              {activeTab === "system" && (
                <div className="space-y-8">
                  <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider">Appearance Theme</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <button 
                          onClick={() => setTheme("light")}
                          className={cn(
                            "p-6 rounded-2xl border-2 flex items-center gap-6 transition-all text-left group",
                            theme === "light" ? "bg-blue-50 border-blue-600 text-blue-700" : "bg-white border-slate-100 text-slate-400 hover:border-slate-200"
                          )}
                         >
                            <div className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                              theme === "light" ? "bg-blue-600 text-white" : "bg-slate-50 text-slate-400 group-hover:bg-slate-100"
                            )}>
                              <Sun className="w-6 h-6" />
                            </div>
                            <div>
                              <span className="text-sm font-bold block mb-0.5">Light Mode</span>
                              <span className="text-xs font-medium opacity-70 italic">Default AceQuiz White</span>
                            </div>
                         </button>
                         <button 
                          onClick={() => setTheme("dark")}
                          className={cn(
                            "p-6 rounded-2xl border-2 flex items-center gap-6 transition-all text-left group cursor-not-allowed",
                            theme === "dark" ? "bg-slate-900 border-blue-600 text-white" : "bg-white border-slate-100 text-slate-400 opacity-50"
                          )}
                         >
                            <div className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                              theme === "dark" ? "bg-blue-600 text-white" : "bg-slate-50 text-slate-400"
                            )}>
                              <Moon className="w-6 h-6" />
                            </div>
                            <div>
                              <span className="text-sm font-bold block mb-0.5">Dark Mode</span>
                              <span className="text-xs font-medium italic opacity-70">(Coming Soon)</span>
                            </div>
                         </button>
                      </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function InfoItem({ label, value, icon: Icon }: any) {
  return (
    <div className="space-y-1.5 group">
      <p className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider group-hover:text-blue-600 transition-colors">{label}</p>
      <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 group-hover:border-blue-100 transition-all">
        <Icon className="w-4 h-4 text-slate-400" />
        <p className="text-sm font-bold text-slate-800 truncate">{value}</p>
      </div>
    </div>
  );
}
