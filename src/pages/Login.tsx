import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Mail, Lock, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 800));
    const success = await login(email);
    if (success) navigate('/');
    else setError('Invalid credentials. Use a demo account below.');
    setIsLoading(false);
  };

  const accounts = [
    { email: 'user@emcs.local', label: 'User' },
    { email: 'spv@emcs.local', label: 'Supervisor' },
    { email: 'head@emcs.local', label: 'Dept Head' },
    { email: 'admin@emcs.local', label: 'Admin' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden font-sans">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-violet-600/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }}></div>
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }}></div>
      </div>

      {/* Card */}
      <div className="relative w-full max-w-[420px] mx-4 animate-scale-in">
        <div className="bg-white/[0.07] backdrop-blur-2xl rounded-3xl shadow-2xl shadow-black/20 border border-white/[0.08] overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500"></div>

          <div className="p-8 pt-10">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/30 ring-1 ring-white/10 transform rotate-3 hover:rotate-0 transition-transform duration-300">
                  <ShieldAlert size={36} className="text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-lg flex items-center justify-center ring-2 ring-slate-900">
                  <Sparkles size={12} className="text-white" />
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-extrabold text-center text-white mb-1 tracking-tight">Welcome to EMCS</h2>
            <p className="text-center text-indigo-300/60 mb-8 text-sm font-medium">Enterprise Material Control System</p>

            {error && (
              <div className="mb-6 flex items-center gap-2.5 p-3.5 bg-rose-500/10 text-rose-300 rounded-xl text-sm border border-rose-500/20 animate-fade-in">
                <AlertCircle size={16} className="shrink-0" />
                <p className="text-[13px]">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[12px] font-semibold text-indigo-200/50 mb-2 uppercase tracking-wider">Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-indigo-400 transition-colors"><Mail size={16} /></div>
                  <input type="email" required placeholder="name@emcs.local" value={email} onChange={e => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white/[0.06] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40 placeholder-slate-500 text-sm transition-all hover:bg-white/[0.08]" />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-indigo-200/50 mb-2 uppercase tracking-wider">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-indigo-400 transition-colors"><Lock size={16} /></div>
                  <input type="password" required placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white/[0.06] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40 placeholder-slate-500 text-sm transition-all hover:bg-white/[0.08]" />
                </div>
              </div>
              <button type="submit" disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 font-semibold rounded-xl text-sm px-5 py-3.5 transition-all disabled:opacity-60 shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 active:scale-[0.98] ring-1 ring-indigo-400/20 mt-2 cursor-pointer">
                {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Sign In <ArrowRight size={16} /></>}
              </button>
            </form>
          </div>

          <div className="px-8 py-5 bg-white/[0.03] border-t border-white/[0.06]">
            <p className="text-[11px] text-center text-slate-500 mb-3 font-semibold uppercase tracking-wider">Demo Accounts</p>
            <div className="flex justify-center gap-2 flex-wrap">
              {accounts.map(a => (
                <button key={a.email} onClick={() => setEmail(a.email)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${email === a.email ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'bg-white/[0.04] text-slate-400 border-white/[0.06] hover:border-indigo-500/30 hover:text-indigo-300'}`}>
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="text-center text-[10px] text-slate-600 mt-6 font-medium">EMCS v1.0 · SAP Business One Integration</p>
      </div>
    </div>
  );
}
