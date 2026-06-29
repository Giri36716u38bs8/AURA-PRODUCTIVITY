/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Play, 
  Pause, 
  RotateCcw, 
  Check, 
  Flame, 
  Clock, 
  Command, 
  TrendingUp, 
  Terminal, 
  Zap, 
  Layers, 
  Info,
  ChevronRight,
  User,
  Coffee
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  priority: 'High Risk' | 'Scheduled' | 'Autonomous';
  deadline: string;
  completed: boolean;
  explanation?: string;
}

interface LogEntry {
  time: string;
  text: string;
  type: 'ai' | 'user' | 'system';
}

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'Dashboard' | 'Autonomous Lab' | 'Insights' | 'Vault'>('Dashboard');
  
  // Tasks State (Initialized with the Design HTML mockup data)
  const [tasks, setTasks] = useState<Task[]>([
    { 
      id: '1', 
      title: 'Finalize Series-B Pitch Deck', 
      priority: 'High Risk', 
      deadline: '04:12:05', 
      completed: false,
      explanation: 'Critical for upcoming investor meetings. Requires immediate preparation.'
    },
    { 
      id: '2', 
      title: 'Quarterly Tax Audit Prep', 
      priority: 'Scheduled', 
      deadline: 'Tomorrow', 
      completed: false,
      explanation: 'Compliance requirement. Auto-blocked on Friday afternoon.'
    },
    { 
      id: '3', 
      title: 'Reschedule Dentist Appt', 
      priority: 'Autonomous', 
      deadline: 'AUTONOMOUS', 
      completed: false,
      explanation: 'Low-priority scheduling. Can be delegated to background AI agent.'
    }
  ]);

  // Logs State (Initialized with the Design HTML mockup logs)
  const [logs, setLogs] = useState<LogEntry[]>([
    { time: '14:20', text: 'Analyzing email sentiment from Sarah Jenkins. Flagged as urgent.', type: 'ai' },
    { time: '13:45', text: 'Optimized calendar for Friday. Gained 45min deep-work slot.', type: 'ai' },
    { time: '12:10', text: 'Auto-paid Utility Bill ($142.50). Confirmation saved to Vault.', type: 'ai' }
  ]);

  // Habits State
  const [habits, setHabits] = useState<boolean[]>([true, true, true, true, false]);
  const [streak, setStreak] = useState<number>(12);

  // Focus Score & Timer State
  const [focusScore, setFocusScore] = useState<number>(94);
  const [timerDuration, setTimerDuration] = useState<number>(1500); // 25 mins
  const [timeLeft, setTimeLeft] = useState<number>(1500);
  const [timerIsActive, setTimerIsActive] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // AI Recommendation State
  const [recommendation, setRecommendation] = useState<string>(
    "You've been in high-focus mode for 3 hours. I've blocked out 15 minutes for a transition walk before your next call."
  );

  // Form Inputs
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'High Risk' | 'Scheduled' | 'Autonomous'>('High Risk');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');

  // Terminal / AI Sync State
  const [aiStatus, setAiStatus] = useState<'ACTIVE' | 'SYNCHRONIZING' | 'OFFLINE'>('ACTIVE');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isRecommending, setIsRecommending] = useState<boolean>(false);
  const [terminalInput, setTerminalInput] = useState('');
  const [activeSyncReason, setActiveSyncReason] = useState<string>('');

  // Habit visualizer stats
  const habitDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  // Sync Log function helper
  const addLog = (text: string, type: 'ai' | 'user' | 'system' = 'ai') => {
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 5);
    setLogs(prev => [
      { time: timeStr, text, type },
      ...prev.slice(0, 9) // Keep last 10 logs for a crisp visual display
    ]);
  };

  // Timer Tick implementation
  useEffect(() => {
    if (timerIsActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Timer completed!
            clearInterval(timerRef.current!);
            setTimerIsActive(false);
            setFocusScore(s => s + 5);
            addLog("Completed 25-minute Deep Focus Session. Focus score increased by +5!", 'system');
            return 1500;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerIsActive]);

  // Format timer
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Toggle habit days and calculate streak
  const toggleHabitDay = (index: number) => {
    const updated = [...habits];
    updated[index] = !updated[index];
    setHabits(updated);

    // Dynamic streak calculator based on contiguous completed habits
    let count = 0;
    for (let i = 0; i < updated.length; i++) {
      if (updated[i]) count++;
    }
    // Set a base streak (12) + whatever completed count they have
    setStreak(8 + count);
    addLog(`Habit pulse updated for ${habitDays[index]}. current progress refreshed.`, 'system');
  };

  // Add Task
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      priority: newTaskPriority,
      deadline: newTaskDeadline.trim() || (newTaskPriority === 'Autonomous' ? 'AUTONOMOUS' : 'Tomorrow'),
      completed: false
    };

    setTasks(prev => [...prev, newTask]);
    addLog(`User scheduled new task: "${newTaskTitle}" [${newTaskPriority}]`, 'user');
    setNewTaskTitle('');
    setNewTaskDeadline('');
  };

  // Complete Task
  const toggleTaskCompleted = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextState = !t.completed;
        addLog(`Task "${t.title}" marked as ${nextState ? 'Completed' : 'Active'}`, nextState ? 'system' : 'user');
        return { ...t, completed: nextState };
      }
      return t;
    }));
  };

  // Delete Task
  const deleteTask = (id: string) => {
    const target = tasks.find(t => t.id === id);
    if (target) {
      addLog(`Task "${target.title}" permanently archived`, 'system');
    }
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // Delegate Task to AI autonomously
  const delegateTaskToAI = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        addLog(`Autonomous AI agent launched to process: "${t.title}"`, 'ai');
        // Simulated progress
        setTimeout(() => {
          addLog(`Autonomous execution complete for: "${t.title}". Action logs archived to Vault.`, 'ai');
          setTasks(current => current.map(ct => ct.id === id ? { ...ct, completed: true, deadline: 'DONE (AI)' } : ct));
        }, 3000);
        return { ...t, priority: 'Autonomous' as const, deadline: 'PROCESSING...' };
      }
      return t;
    }));
  };

  // Trigger server-side AI task prioritization using Gemini
  const prioritizeTasksWithAI = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setAiStatus('SYNCHRONIZING');
    addLog("Initiating Aura priority mapping. Synching local task schema with server-side Gemini intelligence...", "system");

    try {
      const response = await fetch('/api/prioritize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks })
      });

      if (!response.ok) {
        throw new Error('Server returned error status');
      }

      const data = await response.json();
      if (data.prioritizedTasks && Array.isArray(data.prioritizedTasks)) {
        // Map incoming IDs or match title to preserve actual completed states
        const updatedTasks = data.prioritizedTasks.map((t: any, idx: number) => {
          const original = tasks.find(ot => ot.title.toLowerCase() === t.title.toLowerCase()) || tasks[idx];
          return {
            id: original?.id || String(idx),
            title: t.title,
            priority: t.aiPriority,
            deadline: t.deadline || original?.deadline || 'Tomorrow',
            completed: original?.completed || false,
            explanation: t.explanation
          };
        });
        setTasks(updatedTasks);
        addLog("Gemini priority mapping successful. Workspace re-aligned automatically.", "ai");
      }
    } catch (err: any) {
      console.error(err);
      addLog(`AI prioritization query failed: ${err.message || 'Heuristics fallback activated'}.`, 'system');
      
      // Fallback heuristics
      const categories: ('High Risk' | 'Scheduled' | 'Autonomous')[] = ['High Risk', 'Scheduled', 'Autonomous'];
      setTasks(prev => prev.map((t, idx) => ({
        ...t,
        priority: categories[idx % categories.length],
        explanation: 'Prioritized via offline heuristics.'
      })));
    } finally {
      setIsSyncing(false);
      setAiStatus('ACTIVE');
    }
  };

  // Refresh proactive productivity recommendation using Gemini
  const refreshRecommendationWithAI = async () => {
    if (isRecommending) return;
    setIsRecommending(true);
    addLog("Querying neural agent for personalized productivity recommendations...", "system");

    try {
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks: tasks.filter(t => !t.completed),
          focusScore,
          habitStreak: streak
        })
      });

      if (!response.ok) {
        throw new Error('Recommendation query failed');
      }

      const data = await response.json();
      if (data.recommendation) {
        setRecommendation(data.recommendation);
        addLog("Productivity advice recalculated successfully.", "ai");
      }
    } catch (err: any) {
      console.error(err);
      // Fallback inspirational quote
      const quotes = [
        "You have several pending high-risk tasks. Focus strictly on finishing the Series-B Pitch Deck before starting minor tasks.",
        "Your focus score is excellent today. Balance your momentum by scheduling short blocks of restorative breathing.",
        "Aura detected a clear afternoon slot tomorrow. I recommend auto-blocking that for deep preparation on your Tax Audit."
      ];
      setRecommendation(quotes[Math.floor(Math.random() * quotes.length)]);
    } finally {
      setIsRecommending(false);
    }
  };

  // Handle Terminal command entry
  const handleTerminalCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const cmd = terminalInput.trim().toLowerCase();
    addLog(`CMD> ${terminalInput}`, 'user');
    setTerminalInput('');

    setTimeout(() => {
      if (cmd.includes('help')) {
        addLog("AURA CMD SHELL - commands: 'help', 'clear', 'focus', 'prioritize', 'streak', 'status'", 'system');
      } else if (cmd.includes('clear')) {
        setLogs([]);
        addLog("Terminal logs cleared.", "system");
      } else if (cmd.includes('focus')) {
        setTimeLeft(300); // Set to 5 min
        setTimerIsActive(true);
        addLog("Focus interval rescheduled to 5-minute express block. Launching timer...", "ai");
      } else if (cmd.includes('prioritize')) {
        prioritizeTasksWithAI();
      } else if (cmd.includes('streak')) {
        setStreak(s => s + 1);
        addLog("Incremented habit streak manually (+1d). Keep up the rhythm!", "system");
      } else if (cmd.includes('status')) {
        addLog(`System active. Score: ${focusScore}, Tasks: ${tasks.length} active, Sync: ${aiStatus}`, "system");
      } else {
        addLog(`Unknown directive: "${cmd}". Type "help" for a list of command scopes.`, 'system');
      }
    }, 400);
  };

  // Quick Action for Proactive recommendation
  const handleAcceptRecommendation = () => {
    addLog(`Accepted AI Recommendation: "${recommendation}"`, 'user');
    // Add a transition break task autonomously
    const breakTask: Task = {
      id: Date.now().toString(),
      title: 'Restorative Transition Break',
      priority: 'Autonomous',
      deadline: '15 mins',
      completed: false,
      explanation: 'Scheduled automatically upon accepting AI recommendations.'
    };
    setTasks(prev => [...prev, breakTask]);
    // Launch a short timer
    setTimeLeft(900); // 15 mins
    setTimerIsActive(true);
  };

  return (
    <div className="min-h-screen lg:w-full flex items-center justify-center bg-[#090b11] p-4 lg:p-8 font-sans antialiased text-slate-100">

      {/* Main Core App Shell Container with exact Artistic Flair Layout & constraints */}
      <div className="relative w-full max-w-[1024px] flex flex-col rounded-[48px] bg-gradient-to-br from-[#FF4D4D] via-[#FFD93D] to-[#4D96FF] p-6 lg:p-8 shadow-2xl transition-all duration-300">
        
        {/* Core Header Section */}
        <header className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 sm:mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center shadow-lg transform hover:rotate-90 transition-transform duration-500 cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-sm rotate-45"></div>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-black italic uppercase leading-none">Aura Productivity</h1>
              <p className="text-[10px] tracking-widest text-black/50 font-bold font-mono">INTELLIGENT COMMAND HUB</p>
            </div>
          </div>
          
          {/* Navigation Links */}
          <nav className="flex gap-4 sm:gap-6 text-xs font-black uppercase tracking-widest text-black/80">
            {(['Dashboard', 'Autonomous Lab', 'Insights', 'Vault'] as const).map(tab => (
              <span 
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  addLog(`Navigated to: ${tab} view.`, 'system');
                }}
                className={`pb-1 cursor-pointer transition-all duration-200 ${
                  activeTab === tab 
                    ? 'border-b-2 border-black text-black scale-105' 
                    : 'hover:text-black hover:scale-105 opacity-60'
                }`}
              >
                {tab}
              </span>
            ))}
          </nav>

          {/* AI Synchronization Indicator */}
          <div className="flex items-center gap-3 bg-black/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
            <span className="text-xs font-black text-black tracking-wider">
              AI SYNC: {isSyncing ? 'SYNCHRONIZING...' : aiStatus}
            </span>
            <div className={`w-2.5 h-2.5 rounded-full ${
              isSyncing 
                ? 'bg-amber-400 animate-spin border-t-2 border-transparent' 
                : aiStatus === 'ACTIVE' 
                  ? 'bg-green-400 animate-pulse' 
                  : 'bg-red-400'
            }`}></div>
          </div>
        </header>

        {/* Dynamic Navigation Content Area */}
        {activeTab === 'Dashboard' && (
          <div className="grid grid-cols-12 gap-6 flex-grow overflow-y-auto lg:overflow-visible dark-scrollbar pr-1">
            
            {/* Left Main Card: THE CRITICAL PATH (7 Columns) */}
            <div className="col-span-12 lg:col-span-7 bg-white/95 backdrop-blur-xl rounded-[40px] p-6 sm:p-8 shadow-xl flex flex-col border border-white/50 overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-3xl sm:text-4xl font-black text-black leading-none mb-1">THE CRITICAL PATH</h2>
                  <p className="text-black/60 font-semibold uppercase text-xs tracking-tighter flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-600 animate-bounce" /> AI Prioritization Engine
                  </p>
                </div>
                <div className="text-right flex flex-col items-end">
                  <span className="text-4xl sm:text-5xl font-black text-black/10 leading-none">01</span>
                </div>
              </div>

              {/* Task Adding Panel (Interactive Additions) */}
              <form onSubmit={handleAddTask} className="mb-4 bg-slate-100/80 p-3 rounded-2xl border border-black/5 flex flex-col sm:flex-row gap-2">
                <input 
                  type="text"
                  placeholder="Schedule a task..."
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  className="flex-1 bg-white text-black px-3 py-1.5 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-black border border-black/10"
                />
                <div className="flex gap-1.5">
                  <select
                    value={newTaskPriority}
                    onChange={e => setNewTaskPriority(e.target.value as any)}
                    className="bg-white text-black text-[10px] font-bold px-2 py-1 rounded-xl focus:outline-none border border-black/10"
                  >
                    <option value="High Risk">🔴 High Risk</option>
                    <option value="Scheduled">🔵 Scheduled</option>
                    <option value="Autonomous">🟡 Autonomous</option>
                  </select>
                  <button 
                    type="submit"
                    className="px-3 py-1 bg-black text-white hover:bg-slate-800 transition-colors rounded-xl text-xs font-black uppercase flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </form>

              {/* Task List container */}
              <div className="space-y-3 flex-grow overflow-y-auto max-h-[220px] lg:max-h-[280px] pr-1.5 pb-2">
                {tasks.length === 0 ? (
                  <div className="text-center py-8 text-black/40 font-medium">
                    No active priorities. Enjoy your open space!
                  </div>
                ) : (
                  tasks.map(task => (
                    <div 
                      key={task.id} 
                      className={`group relative p-4 rounded-3xl flex items-center justify-between transition-all duration-300 ${
                        task.completed 
                          ? 'bg-black/5 border border-black/10 opacity-55 line-through' 
                          : task.priority === 'High Risk'
                            ? 'bg-black text-white border border-red-500/30'
                            : task.priority === 'Scheduled'
                              ? 'bg-zinc-100/90 text-black border border-black/10'
                              : 'bg-yellow-50 text-black border border-yellow-400/40'
                      }`}
                    >
                      {/* Checkbox & Title */}
                      <div className="flex items-center gap-3 flex-1 min-w-0 pr-3">
                        <button 
                          onClick={() => toggleTaskCompleted(task.id)}
                          className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all duration-200 shrink-0 ${
                            task.completed 
                              ? 'bg-green-500 border-green-600 text-white' 
                              : task.priority === 'High Risk'
                                ? 'border-white/30 hover:border-red-500 bg-white/5 text-transparent hover:text-white'
                                : 'border-black/30 hover:border-black bg-black/5 text-transparent hover:text-black'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <div className="truncate">
                          <p className={`text-xs font-black uppercase tracking-widest ${
                            task.completed ? 'text-black/40' : task.priority === 'High Risk' ? 'text-red-400' : task.priority === 'Scheduled' ? 'text-blue-600' : 'text-yellow-600'
                          }`}>
                            {task.priority}
                          </p>
                          <h3 className={`text-base font-bold truncate ${task.completed ? 'text-slate-400' : task.priority === 'High Risk' ? 'text-white' : 'text-black'}`}>
                            {task.title}
                          </h3>
                          {task.explanation && !task.completed && (
                            <p className={`text-[10px] mt-0.5 truncate font-mono ${task.priority === 'High Risk' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                              {task.explanation}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Panel Actions */}
                      <div className="text-right flex items-center gap-2.5 shrink-0">
                        <div className="hidden sm:block">
                          <p className={`text-[10px] uppercase font-bold tracking-tighter ${task.priority === 'High Risk' ? 'text-white/40' : 'text-black/40'}`}>
                            Deadline
                          </p>
                          <p className={`text-sm font-mono font-bold ${task.priority === 'High Risk' ? 'text-white' : 'text-black'}`}>
                            {task.deadline}
                          </p>
                        </div>
                        
                        {/* Delegate to AI Button for standard tasks */}
                        {!task.completed && task.priority !== 'Autonomous' && (
                          <button 
                            onClick={() => delegateTaskToAI(task.id)}
                            className="px-2.5 py-1.5 bg-[#4D96FF]/10 text-xs font-bold rounded-full hover:bg-black/90 hover:text-white transition-all text-black border border-black/10 shrink-0"
                            title="Delegate task processing to background autonomous AI agent"
                          >
                            AI DELEGATE
                          </button>
                        )}

                        {/* Trash Button */}
                        <button 
                          onClick={() => deleteTask(task.id)}
                          className={`p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-500/10 text-red-500`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Engine Footer triggers */}
              <div className="mt-4 pt-3 border-t border-black/5 flex flex-col sm:flex-row gap-3 justify-between items-center text-xs">
                <div className="flex items-center gap-2 text-black/50 font-mono">
                  <Info className="w-4 h-4 text-black/60" />
                  <span>Interactive planner mapping with real-time feedback.</span>
                </div>
                <button 
                  onClick={prioritizeTasksWithAI}
                  disabled={isSyncing}
                  className="w-full sm:w-auto px-5 py-2.5 bg-black hover:bg-slate-800 disabled:opacity-50 text-white rounded-full text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition-all"
                >
                  <Sparkles className="w-4 h-4 text-yellow-400 animate-spin" />
                  {isSyncing ? 'SYNING WITH GEMINI...' : 'PRIORITIZE WITH GEMINI'}
                </button>
              </div>
            </div>

            {/* Right Card Top: AUTONOMOUS LOG (5 Columns) */}
            <div className="col-span-12 lg:col-span-5 bg-black text-white rounded-[40px] p-6 sm:p-8 flex flex-col h-[320px] lg:h-[400px] shadow-xl overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 border-2 border-yellow-400 rounded-full flex items-center justify-center shadow-lg shadow-yellow-400/10 glow-yellow">
                    <Terminal className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg uppercase tracking-wider">Autonomous Log</h3>
                    <p className="text-[9px] font-mono tracking-widest text-zinc-500">LIVE SYSTEM LOGSTREAM</p>
                  </div>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400 animate-pulse"></div>
              </div>

              {/* Logs Stream list */}
              <div className="space-y-4 font-mono text-xs opacity-90 flex-grow overflow-y-auto max-h-[160px] lg:max-h-[200px] pr-1.5 dark-scrollbar">
                {logs.map((log, index) => (
                  <div 
                    key={index} 
                    className={`border-l-2 pl-3 py-0.5 transition-all duration-300 ${
                      index === 0 ? 'border-yellow-400 bg-yellow-400/5' : 'border-white/15'
                    }`}
                  >
                    <p className="text-yellow-400 font-bold text-[10px] flex items-center gap-1">
                      {log.time} 
                      <span className="text-zinc-600 font-normal">|</span> 
                      <span className="uppercase text-[8px] tracking-widest bg-zinc-800 text-zinc-400 px-1 rounded">
                        {log.type}
                      </span>
                    </p>
                    <p className="text-zinc-300 text-xs mt-0.5 leading-relaxed">{log.text}</p>
                  </div>
                ))}
              </div>

              {/* Interactive Log Command Shell prompt */}
              <form onSubmit={handleTerminalCommand} className="mt-4 pt-3 border-t border-zinc-800 flex items-center gap-2">
                <span className="text-yellow-400 font-mono font-bold text-xs">CMD&gt;</span>
                <input 
                  type="text" 
                  placeholder="Ask agent, e.g., 'focus', 'prioritize'..." 
                  value={terminalInput}
                  onChange={e => setTerminalInput(e.target.value)}
                  className="flex-1 bg-transparent border-none text-xs font-mono text-zinc-200 placeholder-zinc-600 focus:outline-none"
                />
                <button type="submit" className="text-yellow-400 hover:text-white transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-4">
                <div className="h-1 w-full bg-white/10 rounded-full">
                  <div className="h-full w-3/4 bg-yellow-400 rounded-full"></div>
                </div>
                <p className="text-[10px] mt-1.5 uppercase font-semibold font-mono tracking-widest opacity-50 text-zinc-400">
                  Neural Engine Load: 72%
                </p>
              </div>
            </div>

            {/* Bottom Left Card: HABIT PULSE (3 Columns) */}
            <div className="col-span-12 sm:col-span-6 lg:col-span-3 bg-blue-600 text-white rounded-[40px] p-6 flex flex-col justify-between shadow-xl min-h-[220px] lg:min-h-[250px]">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest opacity-80 mb-1 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-400" /> Habit Pulse
                </h4>
                <p className="text-[10px] text-blue-200 uppercase font-semibold font-mono">Weekly Consistency</p>
              </div>
              
              {/* Daily Habit bars and togglers */}
              <div className="flex items-end gap-2.5 h-20 my-2">
                {habits.map((checked, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => toggleHabitDay(idx)}
                    className="flex-1 flex flex-col items-center gap-2 group cursor-pointer"
                  >
                    <div 
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        checked 
                          ? 'bg-white hover:bg-slate-100' 
                          : 'bg-white/20 hover:bg-white/40'
                      }`}
                      style={{ height: checked ? `${(idx + 1) * 20}%` : '20%' }}
                    ></div>
                    <span className="text-[10px] font-bold uppercase text-blue-200 group-hover:text-white transition-colors">
                      {habitDays[idx]}
                    </span>
                  </div>
                ))}
              </div>
              
              <div className="flex justify-between items-end border-t border-white/10 pt-2.5">
                <p className="text-2xl sm:text-3xl font-black italic tracking-tighter">STREAK: {streak}d</p>
                <span className="text-[9px] bg-white/10 px-2 py-0.5 rounded-full font-mono font-bold">CLICK TO LOG</span>
              </div>
            </div>

            {/* Bottom Mid Card: FOCUS SCORE & TIMER (2 Columns) */}
            <div className="col-span-12 sm:col-span-6 lg:col-span-2 bg-yellow-400 rounded-[40px] p-6 flex flex-col items-center justify-center text-center border border-black/10 shadow-xl min-h-[220px] lg:min-h-[250px]">
              <p className="text-xs font-black uppercase tracking-widest text-black/60 mb-2">Focus Core</p>
              
              <div className="relative flex items-center justify-center w-24 h-24 mb-2">
                {/* Score display */}
                <span className="text-5xl font-black text-black leading-none z-10">{focusScore}</span>
                {/* Circular timer ring progress */}
                <svg className="absolute w-24 h-24 -rotate-90">
                  <circle 
                    cx="48" 
                    cy="48" 
                    r="40" 
                    stroke="rgba(0,0,0,0.06)" 
                    strokeWidth="4" 
                    fill="transparent" 
                  />
                  <circle 
                    cx="48" 
                    cy="48" 
                    r="40" 
                    stroke="rgba(0,0,0,0.8)" 
                    strokeWidth="4" 
                    fill="transparent" 
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={(1 - timeLeft / timerDuration) * (2 * Math.PI * 40)}
                    className="transition-all duration-300"
                  />
                </svg>
              </div>

              {/* Pomodoro Timer HUD */}
              <div className="flex flex-col items-center gap-1 w-full">
                <p className="text-xs font-mono font-bold text-black/80">{formatTime(timeLeft)}</p>
                
                {/* Timer Controls */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setTimerIsActive(!timerIsActive)}
                    className="p-1 bg-black text-white hover:bg-slate-800 transition-colors rounded-full shadow"
                  >
                    {timerIsActive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-white" />}
                  </button>
                  <button 
                    onClick={() => {
                      setTimerIsActive(false);
                      setTimeLeft(1500);
                      addLog("Focus interval reset manually", "system");
                    }}
                    className="p-1 bg-black text-white hover:bg-slate-800 transition-colors rounded-full shadow"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <p className="text-[9px] font-black text-black bg-black/10 px-2.5 py-1 rounded-full mt-3 uppercase tracking-wider">
                +12% TODAY
              </p>
            </div>

            {/* Bottom Right Card: PROACTIVE RECOMMENDATION (7 Columns) */}
            <div className="col-span-12 lg:col-span-7 bg-white/60 backdrop-blur-md rounded-[40px] p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 shadow-xl border border-white/40">
              <div className="flex-grow">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <h3 className="text-xs font-black uppercase tracking-widest text-black/55">Proactive Recommendation</h3>
                  <button 
                    onClick={refreshRecommendationWithAI}
                    disabled={isRecommending}
                    className="px-2 py-1 bg-black/5 hover:bg-black/10 rounded-full text-[9px] font-mono font-bold text-black uppercase flex items-center gap-1"
                  >
                    <RotateCcw className={`w-3 h-3 ${isRecommending ? 'animate-spin' : ''}`} /> Refresh Recommendation
                  </button>
                </div>
                <p className="text-lg sm:text-xl font-bold text-black italic leading-snug">
                  "{isRecommending ? 'Recalculating advice based on task state...' : recommendation}"
                </p>
              </div>
              <button 
                onClick={handleAcceptRecommendation}
                className="h-16 w-16 bg-black text-white rounded-full flex items-center justify-center shadow-xl transform rotate-12 hover:rotate-0 hover:scale-110 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <span className="text-white font-black text-xs uppercase tracking-wider">Accept</span>
              </button>
            </div>

          </div>
        )}

        {/* Alternate Tab Views */}
        {activeTab === 'Autonomous Lab' && (
          <div className="bg-black/90 text-white rounded-[40px] p-6 sm:p-8 flex-grow flex flex-col border border-white/20">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-2xl font-black uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-6 h-6 text-yellow-400" /> Autonomous Lab
                </h3>
                <p className="text-xs text-zinc-400">Model: gemini-3.5-flash agent simulations</p>
              </div>
              <button 
                onClick={() => addLog("Simulated autonomous routine checks triggered", 'ai')}
                className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-black rounded-full text-xs font-black uppercase tracking-wider transition-all"
              >
                LAUNCH SIMULATOR
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-grow overflow-y-auto max-h-[350px] pr-2 dark-scrollbar">
              <div className="bg-zinc-900/80 p-5 rounded-3xl border border-zinc-800 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-base text-yellow-400 mb-1">E-Mail Co-Pilot</h4>
                  <p className="text-xs text-zinc-300 leading-relaxed">Runs continuous email parsing to identify critical tax requests and auto-generate draft replies.</p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-between items-center text-xs">
                  <span className="font-mono text-emerald-400">● RUNNING</span>
                  <button className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 rounded-full font-bold text-[10px]">CONFIG</button>
                </div>
              </div>

              <div className="bg-zinc-900/80 p-5 rounded-3xl border border-zinc-800 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-base text-yellow-400 mb-1">Calendar Optimizer</h4>
                  <p className="text-xs text-zinc-300 leading-relaxed">Heuristically scans your weekly tasks to auto-schedule deep-work intervals and shift social events.</p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-between items-center text-xs">
                  <span className="font-mono text-emerald-400">● RUNNING</span>
                  <button className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 rounded-full font-bold text-[10px]">CONFIG</button>
                </div>
              </div>

              <div className="bg-zinc-900/80 p-5 rounded-3xl border border-zinc-800 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-base text-yellow-400 mb-1">Financial Guard</h4>
                  <p className="text-xs text-zinc-300 leading-relaxed">Auto-resolves utility payments, processes tax Prep schedules, and backs up transaction records.</p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-between items-center text-xs">
                  <span className="font-mono text-zinc-500">○ COOLDOWN</span>
                  <button className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 rounded-full font-bold text-[10px]">RUN NOW</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Insights' && (
          <div className="bg-white/95 text-black rounded-[40px] p-6 sm:p-8 flex-grow flex flex-col border border-black/10 overflow-y-auto max-h-[480px]">
            <h3 className="text-2xl font-black uppercase tracking-wider mb-4 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-600" /> Productivity Insights
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-slate-50 p-5 rounded-3xl border border-black/5 text-center">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Total Completed Tasks</p>
                <p className="text-4xl font-black text-black mt-1">
                  {tasks.filter(t => t.completed).length}
                </p>
              </div>
              <div className="bg-slate-50 p-5 rounded-3xl border border-black/5 text-center">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Average Focus Score</p>
                <p className="text-4xl font-black text-blue-600 mt-1">92.4</p>
              </div>
              <div className="bg-slate-50 p-5 rounded-3xl border border-black/5 text-center">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Habit Consistency</p>
                <p className="text-4xl font-black text-emerald-600 mt-1">80%</p>
              </div>
              <div className="bg-slate-50 p-5 rounded-3xl border border-black/5 text-center">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Weekly Streak</p>
                <p className="text-4xl font-black text-orange-500 mt-1">{streak}d</p>
              </div>
            </div>

            <div className="bg-slate-50 p-5 rounded-3xl border border-black/5 flex-grow">
              <h4 className="font-bold text-sm text-zinc-700 mb-3 uppercase tracking-wider">Focus Momentum (Weekly Cycle)</h4>
              <div className="h-44 w-full flex items-end justify-between gap-4 pt-4">
                {[60, 75, 94, 82, 91, 100].map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full bg-blue-500/10 rounded-t-lg relative group h-32">
                      <div 
                        className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all duration-500"
                        style={{ height: `${val}%` }}
                      >
                        <span className="opacity-0 group-hover:opacity-100 absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-1.5 py-0.5 rounded font-mono transition-opacity">
                          {val}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-zinc-500">Day {idx + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Vault' && (
          <div className="bg-black/90 text-white rounded-[40px] p-6 sm:p-8 flex-grow flex flex-col border border-white/20">
            <h3 className="text-2xl font-black uppercase tracking-wider mb-4 flex items-center gap-2">
              <Zap className="w-6 h-6 text-yellow-400" /> Vault Storage
            </h3>
            <p className="text-xs text-zinc-400 mb-6">Fully encrypted, sandboxed local reports compiled by autonomous system nodes.</p>

            <div className="space-y-3 overflow-y-auto max-h-[300px] pr-2 dark-scrollbar">
              <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-sm">Series-B Pitch Outline.docx</h4>
                  <p className="text-[10px] text-zinc-400">Generated: Today, 14:15 | Encrypted</p>
                </div>
                <button className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs rounded-full font-bold">DECRYPT</button>
              </div>

              <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-sm">Quarterly Financial Prep Report.pdf</h4>
                  <p className="text-[10px] text-zinc-400">Generated: Yesterday, 12:00 | Audit Locked</p>
                </div>
                <button className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs rounded-full font-bold">DECRYPT</button>
              </div>

              <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-sm">Autonomous Utility Payment Receipt.pdf</h4>
                  <p className="text-[10px] text-zinc-400">Generated: June 28, 12:10 | Safe Backed</p>
                </div>
                <button className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs rounded-full font-bold">DECRYPT</button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Footer Details */}
        <footer className="mt-6 sm:mt-8 flex flex-col sm:flex-row justify-end items-center gap-4 border-t border-black/10 pt-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center font-bold text-xs text-black border border-black/5">
              <User className="w-4 h-4" />
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-black uppercase leading-none">Jameson D.</p>
              <p className="text-[10px] text-black/50 font-mono font-bold">Professional Plan</p>
            </div>
          </div>
        </footer>

      </div>
    </div>
  );
}
