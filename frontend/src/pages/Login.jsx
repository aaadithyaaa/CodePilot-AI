import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import Logo from '../components/Logo';
import { Button, Card } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:py-10 flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.08),transparent_26%),radial-gradient(circle_at_bottom_right,rgba(15,118,110,0.06),transparent_24%)]" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-6xl grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
        <Card className="hidden lg:flex flex-col justify-between overflow-hidden border-border bg-surface p-8 text-text-primary shadow-[0_20px_40px_-24px_rgba(15,23,42,0.16)]">
          <div>
            <Logo size={26} />
            <h1 className="mt-8 text-4xl font-semibold tracking-tight text-balance">Product-grade repository intelligence.</h1>
            <p className="mt-4 text-muted leading-7 text-balance">
              A polished AI SaaS surface for code analysis, report generation, and engineering insight.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ['Secure auth', ShieldCheck],
              ['Instant insights', Sparkles],
            ].map(([label, Icon]) => (
              <div key={label} className="rounded-3xl border border-line bg-canvas/70 p-4">
                <Icon size={18} className="text-accent" />
                <p className="mt-3 text-sm font-medium text-ink">{label}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 sm:p-8 lg:p-10">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-subtle">Welcome back</p>
              <h1 className="mt-2 text-3xl font-semibold text-ink">Sign in</h1>
            </div>
            <Logo size={24} showWordmark={false} />
          </div>
          <p className="mt-3 text-sm leading-7 text-muted">Access your dashboards, reports, and repository intelligence.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-2">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-line bg-paper px-4 py-3 text-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10"
                placeholder="Enter your email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-paper px-4 py-3 pr-12 text-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-ink"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="inline-flex items-center gap-2 text-muted">
                <input type="checkbox" className="accent-[color:var(--color-accent)]" /> Remember me
              </label>
              <a href="mailto:support@codepilot.ai" className="font-medium text-accent hover:underline">
                Forgot password?
              </a>
            </div>
            {error && <p className="rounded-2xl border border-danger-dim bg-danger-dim/30 px-4 py-3 text-sm text-danger">{error}</p>}
            <Button type="submit" variant="accent" className="w-full" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-accent hover:underline">
              Create one
            </Link>
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
