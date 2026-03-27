"use client";
import { useState, useEffect } from "react";
import TaskModal from "@/components/TaskModal";
import { registerUser, loginUser } from "@/services/userService";
import { fetchTasksForUser, createTask, updateTask, deleteTask, Task } from "@/services/taskService";

type AuthMode = "LOGIN" | "REGISTER";
type ViewMode = "DASHBOARD" | "PROJECTS" | "ADMIN";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("LOGIN");
  const [viewMode, setViewMode] = useState<ViewMode>("DASHBOARD");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("USER");
  const [userRole, setUserRole] = useState("USER");
  const [userId, setUserId] = useState("");
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Rehydrate session
  useEffect(() => {
    const savedSession = localStorage.getItem("taskflow_session");
    if (savedSession) {
      const parsed = JSON.parse(savedSession);
      setEmail(parsed.email);
      setFullName(parsed.fullName);
      setUserRole(parsed.role || "USER");
      setUserId(parsed.id);
      setIsAuthenticated(true);
    }
  }, []);

  const loadTasks = async () => {
    if (!userId) return;
    try {
      const data = await fetchTasksForUser(userId);
      setTasks(data || []);
    } catch (e: any) {
      console.error(e);
      alert("Sync failed. Ensure Task Service is online. " + e.message);
      setTasks([]);
    }
  };

  useEffect(() => {
    if (isAuthenticated && userId) {
      loadTasks();
    }
  }, [isAuthenticated, userId]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (authMode === "REGISTER") {
        const userData = await registerUser({ fullName, email, password, role });
        localStorage.setItem("taskflow_session", JSON.stringify({ 
           id: userData.id, 
           email: userData.email, 
           fullName: userData.fullName, 
           role: userData.role 
        }));
        setUserId(userData.id);
        setUserRole(userData.role);
        setFullName(userData.fullName);
      } else {
        const loggedUser = await loginUser({ email, password });
        localStorage.setItem("taskflow_session", JSON.stringify({ 
           id: loggedUser.id, 
           email: loggedUser.email, 
           fullName: loggedUser.fullName, 
           role: loggedUser.role 
        }));
        setUserId(loggedUser.id);
        setUserRole(loggedUser.role);
        setFullName(loggedUser.fullName);
      }
      setIsAuthenticated(true);
      setError("");
    } catch (err: any) {
      setError("Auth Error: " + err.message);
      alert("Invalid login or registration: " + err.message);
    }
  };

  const logout = () => {
    localStorage.removeItem("taskflow_session");
    setIsAuthenticated(false);
    setUserId("");
    setViewMode("DASHBOARD");
  };

  const handleSaveTask = async (task: Task) => {
    try {
      if (task.id && task.id.length > 3) {
         setTasks(tasks.map(t => t.id === task.id ? task : t));
         await updateTask(task.id, task);
      } else {
         const createdData = await createTask({ ...task, userId });
         setTasks([...tasks, createdData]);
      }
    } catch (e: any) {
      alert("Database failed to persist task: " + e.message);
    }
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const executeDelete = async (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
    try {
      await deleteTask(id);
    } catch(e) {}
  };

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen flex items-center justify-center p-8 bg-[#0a0f1e]">
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-10 rounded-3xl shadow-2xl w-full max-w-md">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 tracking-tight">
              TaskFlow
            </h1>
            <p className="text-white/40 mt-2 text-sm uppercase tracking-widest font-bold">Cloud Microservices</p>
          </div>
          
          {error && <p className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm mb-6 text-center">{error}</p>}

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === "REGISTER" && (
              <>
                <input 
                  type="text" 
                  placeholder="Full Name" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                />
                <select 
                  value={role} 
                  onChange={e => setRole(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none focus:ring-2 focus:ring-purple-500 transition-all appearance-none cursor-pointer">
                  <option value="USER" className="bg-slate-900">Standard User</option>
                  <option value="ADMIN" className="bg-slate-900">Administrator</option>
                </select>
              </>
            )}
            <input 
              type="email" 
              placeholder="Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
            
            <button 
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-black text-white hover:scale-[1.02] transition-transform shadow-lg shadow-purple-500/20">
              {authMode === "LOGIN" ? "SIGN IN" : "CREATE ACCOUNT"}
            </button>
          </form>

          <button 
            type="button"
            onClick={() => setAuthMode(authMode === "LOGIN" ? "REGISTER" : "LOGIN")}
            className="w-full mt-6 text-white/50 text-sm hover:text-white transition-colors">
            {authMode === "LOGIN" ? "New here? Register workspace" : "Existing workspace? Sign in"}
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#050811] text-white selection:bg-purple-500/30">
      <nav className="sticky top-0 z-50 bg-[#050811]/80 backdrop-blur-xl border-b border-white/5 px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center font-black text-xl">T</div>
          <div className="flex flex-col">
            <span className="font-black text-xl tracking-tighter">TASKFLOW</span>
            <span className="text-[10px] text-purple-400 font-bold uppercase tracking-widest">{userRole}</span>
          </div>
        </div>

        <div className="flex items-center gap-8">
           <button onClick={() => setViewMode("DASHBOARD")} className={`text-sm font-bold tracking-widest ${viewMode === "DASHBOARD" ? 'text-purple-400' : 'text-white/40 hover:text-white'}`}>DASHBOARD</button>
           {userRole === "ADMIN" && (
             <button onClick={() => setViewMode("ADMIN")} className={`text-sm font-bold tracking-widest px-4 py-2 border rounded-full transition-all ${viewMode === "ADMIN" ? 'bg-red-500/10 border-red-500/40 text-red-400' : 'border-white/10 text-white/40 hover:text-white hover:border-white/20'}`}>ADMIN</button>
           )}
           <div className="h-8 w-px bg-white/10"></div>
           <div className="flex flex-col items-end">
              <span className="text-xs font-black uppercase text-white/80">{fullName}</span>
              <button 
                onClick={logout}
                className="text-[10px] font-bold text-red-400/60 hover:text-red-400 uppercase tracking-widest transition-colors">
                Sign Out
              </button>
           </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-12">
         {viewMode === "DASHBOARD" ? (
           <>
             <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
                <div>
                   <h2 className="text-5xl font-black tracking-tight mb-2 uppercase">Your Workspace</h2>
                   <p className="text-white/40 font-medium">Synced with MongoDB Cloud Cluster</p>
                </div>
                <button 
                  onClick={() => { setEditingTask(null); setIsModalOpen(true); }}
                  className="px-8 py-4 bg-white text-black font-black rounded-2xl hover:bg-gray-200 transition-all flex items-center gap-3">
                  <span className="text-2xl leading-none">+</span> NEW TASK
                </button>
             </div>

             {tasks.length === 0 ? (
               <div className="py-32 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-[3rem]">
                 <span className="text-6xl mb-6">📂</span>
                 <p className="text-white/20 font-bold uppercase tracking-widest">No tasks found in cluster</p>
               </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {tasks.map(task => (
                    <div key={task.id} className="group bg-white/5 border border-white/10 p-8 rounded-[2rem] hover:bg-white/[0.08] hover:border-purple-500/30 transition-all flex flex-col min-h-[300px]">
                      <div className="flex justify-between items-center mb-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border ${
                          task.status === "COMPLETED" ? "bg-green-500/10 text-green-400 border-green-500/20" :
                          task.status === "IN_PROGRESS" ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                          "bg-orange-500/10 text-orange-400 border-orange-500/20"
                        }`}>
                          {task.status}
                        </span>
                        <div className="flex gap-2">
                          <button onClick={() => { setEditingTask(task); setIsModalOpen(true); }} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">✎</button>
                          <button onClick={() => task.id && executeDelete(task.id)} className="w-8 h-8 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500/20 transition-colors">✕</button>
                        </div>
                      </div>
                      <h3 className="text-2xl font-black mb-4 leading-tight group-hover:text-purple-400 transition-colors">{task.title}</h3>
                      <p className="text-white/40 text-sm leading-relaxed mb-8 flex-grow line-clamp-4">{task.description}</p>
                      <div className="flex items-center justify-between pt-6 border-t border-white/5">
                        <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest italic">{task.priority} Priority</span>
                        <span className="text-[10px] font-mono text-white/40">DB:{task.id?.slice(-6)}</span>
                      </div>
                    </div>
                  ))}
               </div>
             )}
           </>
         ) : (
           <div className="py-20 text-center bg-red-500/5 border border-red-500/10 rounded-[3rem]">
              <h2 className="text-6xl font-black text-red-500/20 mb-4 uppercase">Restricted Area</h2>
              <p className="text-white/40 font-bold uppercase tracking-widest">Admin Authorization Token Required</p>
           </div>
         )}
      </main>

      {isModalOpen && (
        <TaskModal initialData={editingTask} onClose={() => setIsModalOpen(false)} onSave={handleSaveTask} />
      )}
    </div>
  );
}
