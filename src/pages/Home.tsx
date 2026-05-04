import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { GraduationCap, ShieldCheck, Zap, BarChart3, Users, Clock, ArrowRight } from "lucide-react";
import { cn } from "../lib/utils";

export default function Home() {
  return (
    <div className="relative overflow-hidden bg-white text-slate-900">
      {/* Decorative Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/50 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100/50 blur-[120px] rounded-full pointer-events-none" />

      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
            <GraduationCap className="text-white w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              AceQuiz <span className="text-blue-600">KG</span>
            </span>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold leading-none mt-1">School Portal</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-500">
          <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
          <a href="#about" className="hover:text-blue-600 transition-colors">About</a>
          <a href="#pricing" className="hover:text-blue-600 transition-colors">Pricing</a>
        </div>

        <div className="flex items-center gap-6">
          <Link to="/login" className="px-8 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-md shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95">
            Sign In
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-32 px-8 max-w-7xl mx-auto relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-blue-100 bg-blue-50 text-blue-600 text-[11px] font-bold uppercase tracking-wider mb-6">
            Everything for Modern Schooling
          </span>
          <h1 className="text-5xl md:text-7xl font-bold text-slate-900 mb-8 leading-[1.1] tracking-tight">
            Quizzing made <br />
            <span className="text-blue-600">effortless for KG.</span>
          </h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
            The most intuitive online quiz platform for schools. Simple for students, powerful for teachers, and perfectly organized for admins.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/login" className="group px-10 py-4 bg-blue-600 text-white rounded-2xl flex items-center gap-2 font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 active:scale-95">
              Get Started Now <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="px-10 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all text-slate-600">
              Learn More
            </button>
          </div>
        </motion.div>

        {/* Dashboard Preview */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-24 relative max-w-5xl mx-auto"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10" />
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-2xl">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm aspect-video overflow-hidden flex flex-col">
              <div className="h-14 border-b border-slate-100 flex items-center px-6 gap-2 bg-slate-50/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-slate-200" />
                  <div className="w-3 h-3 rounded-full bg-slate-200" />
                  <div className="w-3 h-3 rounded-full bg-slate-200" />
                </div>
                <div className="ml-auto flex gap-4">
                  <div className="h-2.5 w-16 bg-slate-200 rounded-full" />
                  <div className="h-2.5 w-10 bg-slate-200 rounded-full" />
                </div>
              </div>
              <div className="p-10 flex-1 grid grid-cols-12 gap-8">
                <div className="col-span-3 space-y-4">
                  <div className="h-10 w-full bg-blue-100 rounded-xl" />
                  <div className="h-10 w-3/4 bg-slate-50 rounded-xl" />
                  <div className="h-10 w-full bg-slate-50 rounded-xl" />
                </div>
                <div className="col-span-9 grid grid-cols-2 gap-8">
                  <div className="h-full bg-white rounded-2xl border border-slate-100 p-8 space-y-6 shadow-sm">
                    <div className="flex justify-between items-center">
                      <div className="h-4 w-24 bg-slate-100 rounded-full" />
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                        <Zap className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="h-16 w-full bg-blue-50/50 border border-blue-50 rounded-2xl" />
                  </div>
                  <div className="h-full bg-white rounded-2xl border border-slate-100 p-8 space-y-6 shadow-sm">
                     <div className="flex justify-between items-center">
                      <div className="h-4 w-24 bg-slate-100 rounded-full" />
                      <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                        <Users className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="h-16 w-full bg-indigo-50/50 border border-indigo-50 rounded-2xl" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 px-8 max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">Everything you need to <span className="text-blue-600">Succeed.</span></h2>
          <p className="text-slate-500 font-medium">Simplified for early education, powerful enough for any school.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: ShieldCheck, title: "Secure Sessions", desc: "Built-in anti-cheat technology monitors student activity during quizzes.", color: "blue" },
            { icon: Zap, title: "AI Assistant", desc: "Generate professional quizzes in seconds with our integrated Gemini AI.", color: "indigo" },
            { icon: BarChart3, title: "Deep Analytics", desc: "Comprehensive reports help you track progress and identify learning gaps.", color: "emerald" },
            { icon: Users, title: "User Management", desc: "Easily manage students, teachers, and school data in one place.", color: "amber" },
            { icon: Clock, title: "Real-time Ready", desc: "Live monitoring allows teachers to see progress as it happens.", color: "blue" },
            { icon: GraduationCap, title: "KG Focused", desc: "Clean UI designed specifically for younger students and educators.", color: "indigo" },
          ].map((feat, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -5 }}
              className="p-8 rounded-3xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-all group"
            >
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center mb-6 border",
                feat.color === 'blue' && "bg-blue-50 text-blue-600 border-blue-100",
                feat.color === 'indigo' && "bg-indigo-50 text-indigo-600 border-indigo-100",
                feat.color === 'emerald' && "bg-emerald-50 text-emerald-600 border-emerald-100",
                feat.color === 'amber' && "bg-amber-50 text-amber-600 border-amber-100"
              )}>
                <feat.icon className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-900">{feat.title}</h3>
              <p className="text-slate-500 leading-relaxed font-medium text-sm">{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-100 text-center text-slate-500">
        <p className="font-bold uppercase tracking-widest text-xs mb-3">AceQuiz KG Portal</p>
        <p className="text-xs">&copy; 2026 School Educations System • Modern School Solution</p>
      </footer>
    </div>
  );
}
