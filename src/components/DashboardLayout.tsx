import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut, 
  Bell,
  Menu,
  X,
  User,
  GraduationCap,
  ShieldCheck,
  Search,
  Command
} from "lucide-react";
import { useAuthStore } from "../lib/store";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import ThemeToggle from "./ThemeToggle";

interface NavItem {
  label: string;
  href: string;
  icon: any;
  roles: string[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["student", "teacher", "admin", "super_admin"] },
  { label: "My Exams", href: "/exams", icon: FileText, roles: ["student", "teacher"] },
  { label: "Users", href: "/users", icon: ShieldCheck, roles: ["teacher", "admin", "super_admin"] },
  { label: "Subjects", href: "/subjects", icon: BookOpen, roles: ["teacher", "admin", "super_admin"] },
  { label: "Analytics", href: "/analytics", icon: BarChart3, roles: ["teacher", "admin", "super_admin"] },
  { label: "Schools", href: "/schools", icon: GraduationCap, roles: ["super_admin"] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["student", "teacher", "admin", "super_admin"] },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  if (!user) return null;

  const filteredNav = navItems.filter(item => item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className={cn(
          "bg-white border-r border-slate-200 flex flex-col relative z-30 transition-all duration-300 shadow-sm",
          !isSidebarOpen && "pointer-events-none border-none overflow-hidden"
        )}
      >
        <div className="p-8 flex items-center justify-between">
          <Link to="/" className={cn("flex items-center gap-3 transition-all duration-500", !isSidebarOpen && "scale-75 translate-x-[-10px]")}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shrink-0 shadow-md">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            {isSidebarOpen && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">AceQuiz <span className="text-blue-600">KG</span></h1>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400 mt-1">School Portal</p>
              </motion.div>
            )}
          </Link>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 scrollbar-hide overflow-y-auto">
          {filteredNav.map((item) => {
            const isActive = location.pathname === item.href || (item.href === "/dashboard" && location.pathname.startsWith("/dashboard"));
            return (
              <Link
                key={item.label}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all group relative",
                  isActive 
                    ? "bg-blue-50 text-blue-600 border border-blue-100" 
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                <item.icon className={cn("w-5 h-5 shrink-0 transition-all group-hover:scale-105", isActive && "text-blue-600")} />
                {isSidebarOpen && <span className={cn("font-semibold text-sm", isActive ? "text-blue-600" : "")}>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 mt-auto space-y-4">
          <button 
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl w-full text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all font-semibold text-sm",
              !isSidebarOpen && "justify-center"
            )}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {isSidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0 relative z-20 shadow-sm">
          <div className="flex items-center gap-4 flex-1">
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 hover:text-blue-600 transition-all active:scale-95"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="relative max-w-xs w-full hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-1.5 text-sm font-medium outline-none focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative text-slate-500 hover:text-blue-600 transition-colors p-2 rounded-lg hover:bg-slate-50">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full border-2 border-white" />
            </button>
            
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="text-right hidden sm:block leading-tight">
                <p className="text-sm font-bold text-slate-900">{user.full_name}</p>
                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">{user.role.replace('_', ' ')}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-xs font-bold text-blue-600">
                {user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase() : "U"}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
