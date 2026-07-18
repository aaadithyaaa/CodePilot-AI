import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, ArrowRight, FolderGit2, Gauge, ShieldCheck, Sparkles, Wand2, Download, Flame, Brain } from 'lucide-react';
import { motion } from 'framer-motion';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AppShell from '../components/AppShell';
import { Badge, Button, Card, severityTone, Skeleton } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

const STATUS_TONE = {
  completed: 'success',
  processing: 'warning',
  uploaded: 'neutral',
  failed: 'danger',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/projects')
      .then(({ data }) => {
        setProjects(data.projects);
        setError('');
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to load projects.');
      })
      .finally(() => setLoading(false));
  }, []);

  const completed = projects.filter((p) => p.status === 'completed');
  const avgQuality = completed.length
    ? Math.round(completed.reduce((sum, p) => sum + (p.codeQuality?.score || 0), 0) / completed.length)
    : 0;
  const avgSecurity = completed.length
    ? Math.round(completed.reduce((sum, p) => sum + (p.security?.score || 0), 0) / completed.length)
    : 0;

  const metrics = useMemo(() => {
    const base = projects.length || 1;
    const health = Math.round((avgQuality * 0.6) + (avgSecurity * 0.4));
    const duplicates = completed.length
      ? Math.round(completed.reduce((sum, p) => sum + (p.duplicates?.duplicatePercentage || 0), 0) / completed.length)
      : 0;

    return [
      { label: 'Repository Health', value: health || 0, hint: 'Composite score', icon: Gauge },
      { label: 'Maintainability', value: avgQuality || 0, hint: 'Code quality score', icon: Sparkles },
      { label: 'Security', value: avgSecurity || 0, hint: 'Risk-adjusted score', icon: ShieldCheck },
      { label: 'Duplication', value: duplicates || 0, hint: 'Average % duplicate code', icon: Flame },
      { label: 'Projects', value: projects.length, hint: `Across ${base} repo${base > 1 ? 's' : ''}`, icon: FolderGit2 },
      { label: 'AI Recommendations', value: completed.reduce((sum, p) => sum + (p.suggestions?.length || 0), 0), hint: 'Actionable insights', icon: Brain },
    ];
  }, [projects.length, avgQuality, avgSecurity, completed]);

  const trendData = useMemo(() => {
    return projects.slice(0, 8).reverse().map((p, index) => ({
      name: index + 1,
      quality: p.codeQuality?.score || 0,
      security: p.security?.score || 0,
      duplicates: p.duplicates?.duplicatePercentage || 0,
    }));
  }, [projects]);

  const languageData = useMemo(() => {
    const totals = new Map();

    projects.forEach((project) => {
      const languages = Array.isArray(project.overview?.languages) && project.overview.languages.length > 0
        ? project.overview.languages
        : (project.overview?.primaryLanguage ? [{ name: project.overview.primaryLanguage, percentage: 100 }] : []);

      if (!languages.length) return;

      const total = languages.reduce((sum, lang) => sum + (Number(lang.percentage) || 0), 0);
      const normalized = languages.map((lang) => {
        const value = Number(lang.percentage) || 0;
        const share = total > 0 ? (value / total) * 100 : (value > 0 ? value : 0);
        return { name: lang.name || 'Unknown', share };
      });

      normalized.forEach((lang) => {
        totals.set(lang.name, (totals.get(lang.name) || 0) + lang.share);
      });
    });

    return [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value], index) => ({
        name,
        value: Math.max(1, Math.round(value)),
        fill: ['#4F46E5', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'][index],
      }));
  }, [projects]);

  const statusData = useMemo(() => [
    { name: 'Completed', value: completed.length },
    { name: 'Processing', value: projects.filter((p) => p.status === 'processing').length },
    { name: 'Failed', value: projects.filter((p) => p.status === 'failed').length },
  ], [projects, completed.length]);

  if (loading) {
    return (
      <AppShell>
        <div className="relative px-4 py-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
          <Card className="p-6 md:p-8">
            <div className="space-y-3 max-w-2xl">
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-10 w-96 max-w-full" />
              <Skeleton className="h-5 w-4/5" />
            </div>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Card key={item} className="p-5 space-y-3">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-3 w-28" />
              </Card>
            ))}
          </div>
          <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
            <Card className="p-5 md:p-6"><Skeleton className="h-72 w-full" /></Card>
            <div className="space-y-6">
              <Card className="p-5"><Skeleton className="h-52 w-full" /></Card>
              <Card className="p-5"><Skeleton className="h-44 w-full" /></Card>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell>
        <div className="relative px-4 py-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <Card className="p-6 border-danger-dim bg-danger-dim/20 text-sm text-danger flex items-center justify-between gap-4">
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>Retry</Button>
          </Card>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="relative px-4 py-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="relative overflow-hidden p-6 md:p-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.14),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.1),transparent_24%)]" />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-subtle">Repository intelligence</p>
                <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-tight text-ink">
                  Welcome back, {user?.name?.split(' ')[0] || 'there'}.
                </h1>
                <p className="mt-3 max-w-2xl text-sm md:text-base leading-7 text-muted">
                  Your repositories are being monitored for health, security, duplication, and maintainability.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/upload"><Button variant="accent"><UploadCloud size={16} /> New analysis</Button></Link>
                <Link to="/history"><Button variant="secondary">Recent reports</Button></Link>
              </div>
            </div>
          </Card>
          <Card className="p-6 md:p-8">
            <p className="text-xs uppercase tracking-[0.24em] text-subtle">AI summary</p>
            <p className="mt-3 text-sm leading-7 text-muted">
              Your current repositories are healthy overall, with the biggest opportunities in reducing duplicated logic,
              tightening complex modules, and improving documentation consistency.
            </p>
            <div className="mt-5 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-dim text-accent text-xl font-semibold">
                {metrics[0]?.value || 0}
              </div>
              <div>
                <p className="text-sm font-medium text-ink">Health score</p>
                <p className="text-xs text-subtle">Across {projects.length} analyzed project{projects.length === 1 ? '' : 's'}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {metrics.map(({ label, value, hint, icon: Icon }, index) => (
            <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
              <Card className="p-5 hover:-translate-y-1 transition-transform">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-subtle">{label}</p>
                  <Icon size={16} className="text-accent" />
                </div>
                <p className="mt-3 text-3xl font-semibold text-ink">{value}</p>
                <p className="mt-1 text-xs text-muted">{hint}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
          <Card className="p-5 md:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Score trends</p>
                <h2 className="mt-1 text-lg font-semibold text-ink">Quality and security over time</h2>
              </div>
              <Sparkles size={16} className="text-accent" />
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="qualityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="securityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
                  <XAxis dataKey="name" tick={{ fill: 'var(--color-subtle)', fontSize: 12 }} />
                  <YAxis tick={{ fill: 'var(--color-subtle)', fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="quality" stroke="#4F46E5" fill="url(#qualityFill)" strokeWidth={2} />
                  <Area type="monotone" dataKey="security" stroke="#10B981" fill="url(#securityFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="p-5">
              <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Language mix</p>
              <div className="mt-4 h-52">
                {languageData.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={languageData} dataKey="value" innerRadius={52} outerRadius={78} paddingAngle={3}>
                          {languageData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {languageData.map((entry) => (
                        <div key={entry.name} className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-secondary px-2.5 py-1 text-[11px] text-text-secondary">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.fill }} />
                          <span className="font-medium text-text-primary">{entry.name}</span>
                          <span>{entry.value}%</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border bg-surface-secondary/70 text-sm text-text-secondary">
                    No language breakdown available yet.
                  </div>
                )}
              </div>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Status distribution</p>
              <div className="mt-4 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
                    <XAxis dataKey="name" tick={{ fill: 'var(--color-subtle)', fontSize: 12 }} />
                    <YAxis tick={{ fill: 'var(--color-subtle)', fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#4F46E5" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.7fr_1.3fr]">
          <Card className="p-5 md:p-6">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Quick actions</p>
            <div className="mt-4 space-y-3">
              {[
                ['Run new analysis', '/upload'],
                ['Review history', '/history'],
                ['Open profile', '/profile'],
                ['Adjust settings', '/settings'],
              ].map(([label, to]) => (
                <Link key={label} to={to} className="flex items-center justify-between rounded-2xl border border-line bg-paper px-4 py-3 text-sm font-medium text-ink hover:border-accent hover:shadow-sm transition-all">
                  {label} <ArrowRight size={15} className="text-subtle" />
                </Link>
              ))}
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Recent analyses</p>
                <h2 className="mt-1 text-lg font-semibold text-ink">Latest repository scans</h2>
              </div>
              <Download size={16} className="text-accent" />
            </div>

            {loading ? (
              <div className="mt-5 space-y-3">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : error ? (
              <Card className="mt-5 p-4 border-danger-dim bg-danger-dim/20 text-sm text-danger">{error}</Card>
            ) : projects.length === 0 ? (
              <Card className="mt-5 p-8 text-center">
                <FolderGit2 className="mx-auto text-subtle" size={28} />
                <p className="mt-3 text-sm font-medium text-ink">No projects yet</p>
                <p className="mt-1 text-sm text-muted">Upload a ZIP archive to run your first analysis.</p>
                <Link to="/upload" className="inline-block mt-4"><Button variant="primary" size="sm">Upload a project</Button></Link>
              </Card>
            ) : (
              <div className="mt-5 space-y-3">
                {projects.slice(0, 4).map((p) => (
                  <Link key={p._id} to={`/projects/${p._id}`} className="group block rounded-3xl border border-line bg-paper p-4 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-lg">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-medium text-ink truncate">{p.name}</p>
                        <p className="mt-1 text-xs text-subtle">{p.overview?.primaryLanguage || 'Analyzing…'} · {p.overview?.totalFiles ?? 0} files</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge>
                        {p.security?.riskLevel && <Badge tone={severityTone(p.security.riskLevel)}>{p.security.riskLevel}</Badge>}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
