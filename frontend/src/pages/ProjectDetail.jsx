import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Download, ShieldAlert, Sparkles, Copy, Gauge, FolderTree as FolderTreeIcon,
  BarChart3, Loader2, Brain, AlertTriangle, FileText, Layers3, Workflow, CircleDot,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, PolarGrid, PolarAngleAxis } from 'recharts';
import AppShell from '../components/AppShell';
import FolderTree from '../components/FolderTree';
import { Badge, Card, Button, ScoreRing, severityTone } from '../components/ui';
import api from '../lib/api';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Gauge },
  { id: 'structure', label: 'Structure', icon: FolderTreeIcon },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
  { id: 'quality', label: 'Code Quality', icon: Sparkles },
  { id: 'security', label: 'Security', icon: ShieldAlert },
  { id: 'duplicates', label: 'Duplicates', icon: Copy },
];

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let timeoutId;
    const fetchProject = async () => {
      try {
        const { data } = await api.get(`/projects/${id}`);
        setProject(data.project);
        setError('');
        setLoading(false);
        if (data.project.status === 'processing' || data.project.status === 'uploaded') {
          timeoutId = setTimeout(fetchProject, 2500);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load project details.');
        setLoading(false);
      }
    };
    fetchProject();
    return () => clearTimeout(timeoutId);
  }, [id]);

  if (loading) {
    return (
      <AppShell>
        <div className="p-8 flex items-center gap-2 text-muted text-sm">
          <Loader2 size={16} className="animate-spin" /> Loading project…
        </div>
      </AppShell>
    );
  }

  if (!project) {
    return (
      <AppShell>
        <div className="p-8 text-sm text-muted">{error || 'Project not found.'}</div>
      </AppShell>
    );
  }

  if (project.status === 'processing' || project.status === 'uploaded') {
    return (
      <AppShell>
        <div className="p-8 max-w-lg">
          <Link to="/dashboard" className="text-sm text-muted hover:text-ink inline-flex items-center gap-1 mb-6">
            <ArrowLeft size={14} /> Back to dashboard
          </Link>
          <Card className="p-8 text-center">
            <Loader2 className="mx-auto text-accent animate-spin" size={28} />
            <p className="mt-4 font-medium text-ink">Analyzing {project.name}…</p>
            <p className="text-sm text-muted mt-1">
              Scanning structure, quality, security and duplication. This page will update automatically.
            </p>
          </Card>
        </div>
      </AppShell>
    );
  }

  if (project.status === 'failed') {
    return (
      <AppShell>
        <div className="p-8 max-w-lg">
          <Link to="/dashboard" className="text-sm text-muted hover:text-ink inline-flex items-center gap-1 mb-6">
            <ArrowLeft size={14} /> Back to dashboard
          </Link>
          <Card className="p-8 text-center border-danger-dim">
            <p className="font-medium text-danger">Analysis failed</p>
            <p className="text-sm text-muted mt-1">{project.errorMessage || 'An unexpected error occurred.'}</p>
          </Card>
        </div>
      </AppShell>
    );
  }

  const { overview, statistics, codeQuality, security, duplicates, folderStructure, suggestions } = project;
  const riskMeter = Math.max(0, Math.min(100, Math.round((codeQuality?.score || 0) * 0.45 + (security?.score || 0) * 0.35 + (100 - (duplicates?.duplicatePercentage || 0)) * 0.2)));

  const handleDownloadPdf = async () => {
    try {
      const { data, headers } = await api.get(`/projects/${id}/report`, { responseType: 'blob' });
      const contentDisposition = headers['content-disposition'] || '';
      const match = contentDisposition.match(/filename="?([^";]+)"?/i);
      const filename = match?.[1] || `${(project.name || 'codepilot').replace(/[^a-z0-9]+/gi, '-').replace(/(^-|-$)/g, '') || 'codepilot'}-report.pdf`;
      const blob = new Blob([data], { type: headers['content-type'] || 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setError('');
    } catch (err) {
      if (err.response?.status === 401) return;
      const message = err.response?.status === 404
        ? 'The PDF report is not available for this project yet.'
        : 'Unable to download the PDF report right now.';
      setError(message);
    }
  };
  const healthBands = [
    { label: 'Quality', value: codeQuality?.score || 0 },
    { label: 'Security', value: security?.score || 0 },
    { label: 'Maintainability', value: codeQuality?.maintainabilityIndex || 0 },
  ];
  const languageChart = (overview?.languages || []).slice(0, 5).map((lang, index) => ({
    name: lang.name,
    value: lang.percentage,
    fill: ['#4F46E5', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'][index],
  }));
  const recommendationData = (suggestions || []).slice(0, 4).map((item, index) => ({
    label: item.title,
    score: 100 - index * 18,
  }));

  return (
    <AppShell>
      <div className="px-4 py-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="relative overflow-hidden p-6 md:p-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.14),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.1),transparent_24%)]" />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink mb-4">
                  <ArrowLeft size={14} /> Back to dashboard
                </Link>
                <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-subtle">Analysis report</p>
                <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-tight text-ink">{project.name}</h1>
                <p className="mt-3 text-sm md:text-base text-muted">
                  {overview?.primaryLanguage} · {overview?.totalFiles} files · {overview?.totalFolders} folders · {overview?.frameworks?.slice(0, 2).join(', ') || 'No framework detected'}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button variant="accent" onClick={handleDownloadPdf}><Download size={16} /> Download PDF</Button>
                <Button variant="secondary" onClick={() => window.print()}>Export report</Button>
              </div>
            </div>
          </Card>
          <Card className="p-6 md:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-subtle">Overall score</p>
                <h2 className="mt-1 text-lg font-semibold text-ink">Repository health</h2>
              </div>
              <Badge tone={security?.riskLevel === 'Critical' ? 'critical' : severityTone(security?.riskLevel || 'Low')}>
                {security?.riskLevel || 'Low'} risk
              </Badge>
            </div>
            <div className="mt-5 flex items-center gap-5">
              <ScoreRing score={riskMeter} size={120} label="Health" />
              <div className="space-y-2 text-sm text-muted">
                <p>Risk meter: <span className="font-semibold text-ink">{riskMeter}%</span></p>
                <p>Technical debt: <span className="font-semibold text-ink">{Math.max(0, 100 - riskMeter)}%</span></p>
                <p>Code smells: <span className="font-semibold text-ink">{codeQuality?.namingIssues?.length || 0 + (codeQuality?.longFunctions?.length || 0)}</span></p>
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Maintainability', codeQuality?.score || 0, Sparkles],
            ['Complexity', Math.round(codeQuality?.averageComplexity || 0), Workflow],
            ['Security', security?.score || 0, ShieldAlert],
            ['Duplicated code', `${duplicates?.duplicatePercentage || 0}%`, Copy],
          ].map(([label, value, Icon]) => (
            <Card key={label} className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-[0.24em] text-subtle">{label}</p>
                <Icon size={16} className="text-accent" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-ink">{value}</p>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-line pb-2 overflow-x-auto">
          {TABS.map(({ id: tid, label, icon: Icon }) => (
            <button
              key={tid}
              onClick={() => setTab(tid)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-200 ${
                tab === tid
                  ? 'bg-gradient-to-r from-accent to-accent-secondary text-accent-ink shadow-[0_0_0_1px_rgba(99,102,241,0.2),0_10px_24px_-12px_rgba(99,102,241,0.55)]'
                  : 'border border-line bg-paper text-muted hover:bg-canvas hover:text-ink'
              }`}
            >
              <Icon size={14} className={tab === tid ? 'text-accent-ink' : 'text-subtle group-hover:text-ink'} /> {label}
            </button>
          ))}
        </div>

        {tab === 'overview' && <OverviewTab overview={overview} quality={codeQuality} security={security} suggestions={suggestions} healthBands={healthBands} languageChart={languageChart} recommendationData={recommendationData} riskMeter={riskMeter} />}
        {tab === 'structure' && <StructureTab folderStructure={folderStructure} overview={overview} />}
        {tab === 'statistics' && <StatisticsTab statistics={statistics} overview={overview} />}
        {tab === 'quality' && <QualityTab quality={codeQuality} recommendationData={recommendationData} />}
        {tab === 'security' && <SecurityTab security={security} />}
        {tab === 'duplicates' && <DuplicatesTab duplicates={duplicates} />}
      </div>
    </AppShell>
  );
}

function OverviewTab({ overview, quality, security, suggestions, healthBands, languageChart, recommendationData, riskMeter }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr] cp-fade-up">
      <div className="space-y-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-subtle">Repository health</p>
              <h2 className="mt-1 text-lg font-semibold text-ink">How the AI scores this codebase</h2>
            </div>
            <Brain size={16} className="text-accent" />
          </div>
          <div className="mt-5 flex items-center gap-6">
            <ScoreRing score={riskMeter} size={126} label="Health" />
            <div className="flex-1 space-y-3">
              {healthBands.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">{item.label}</span>
                    <span className="font-semibold text-ink">{item.value}</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-canvas overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-secondary" style={{ width: `${Math.max(0, Math.min(100, item.value))}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-5 text-sm leading-7 text-muted">
            The repository is healthy overall, with the most immediate gains coming from reducing repeated logic,
            simplifying hot paths, and keeping security-sensitive code on a short review loop.
          </p>
        </Card>

        <Card className="p-6">
          <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">AI summary</p>
          <p className="mt-4 text-sm leading-7 text-muted">
            {suggestions?.[0]?.description || 'No AI summary available for this repository yet.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {(overview?.frameworks || []).concat(overview?.technologies || []).slice(0, 8).map((t) => (
              <Badge key={t} tone="accent">{t}</Badge>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-5 md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Language distribution</p>
            <Layers3 size={16} className="text-accent" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={languageChart} dataKey="value" innerRadius={64} outerRadius={96} paddingAngle={4}>
                  {languageChart.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Recommendations</p>
            <Sparkles size={16} className="text-accent" />
          </div>
          <div className="space-y-3">
            {(suggestions || []).slice(0, 4).map((s, i) => (
              <div key={i} className="rounded-3xl border border-line bg-canvas/70 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Badge tone={s.priority === 'High' ? 'danger' : s.priority === 'Medium' ? 'warning' : 'neutral'}>{s.priority}</Badge>
                    <p className="font-medium text-ink">{s.title}</p>
                  </div>
                  <CircleDot size={14} className="text-subtle" />
                </div>
                <p className="mt-2 text-sm leading-7 text-muted">{s.description}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StructureTab({ folderStructure, overview }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr] cp-fade-up">
      <Card className="p-6">
        <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Dependency graph</p>
        <div className="mt-5 space-y-3">
          {[(overview?.frameworks || []).concat(overview?.technologies || []).slice(0, 6) || []].flat().map((item, index) => (
            <div key={item} className="flex items-center gap-3 rounded-3xl border border-line bg-canvas/70 px-4 py-3">
              <div className="h-10 w-10 rounded-2xl bg-accent-dim text-accent flex items-center justify-center font-semibold">{index + 1}</div>
              <div>
                <p className="font-medium text-ink">{item}</p>
                <p className="text-xs text-subtle">Detected by stack analysis</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-6">
        <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle mb-4">Folder structure</p>
        <FolderTree tree={folderStructure} />
      </Card>
    </div>
  );
}

function StatisticsTab({ statistics, overview }) {
  const s = statistics || {};
  const statCards = [
    ['Total files', s.totalFiles],
    ['Total lines', s.totalLinesOfCode],
    ['Code lines', s.totalCodeLines],
    ['Comment lines', s.totalCommentLines],
    ['Blank lines', s.totalBlankLines],
    ['Comment ratio', `${s.commentRatio ?? 0}%`],
  ];
  const chartData = [
    { name: 'Code', value: s.totalCodeLines || 0 },
    { name: 'Comment', value: s.totalCommentLines || 0 },
    { name: 'Blank', value: s.totalBlankLines || 0 },
  ];
  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr] cp-fade-up">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map(([label, value]) => (
          <Card key={label} className="p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-subtle">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-ink">{value ?? '—'}</p>
          </Card>
        ))}
      </div>
      <Card className="p-5">
        <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle mb-4">Repository metrics</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--color-subtle)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--color-subtle)', fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[12, 12, 0, 0]} fill="#4F46E5" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card className="p-5 xl:col-span-2">
        <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle mb-4">Largest files</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {(s.largestFiles || []).map((f) => (
            <div key={f.path} className="rounded-3xl border border-line bg-canvas/70 p-4">
              <p className="mono text-[13px] text-ink truncate">{f.path}</p>
              <p className="mt-2 text-xs text-subtle">{f.lines} lines · {f.sizeBytes ? `${Math.round(f.sizeBytes / 1024)} KB` : '—'}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function QualityTab({ quality, recommendationData }) {
  const q = quality || {};
  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr] cp-fade-up">
      <Card className="p-6 flex items-center gap-8">
        <ScoreRing score={q.score || 0} size={104} label={`Grade ${q.grade || '-'}`} />
        <div className="grid grid-cols-2 gap-x-10 gap-y-3">
          <Stat label="Maintainability index" value={q.maintainabilityIndex} />
          <Stat label="Average complexity" value={q.averageComplexity} />
          <Stat label="Documentation score" value={`${q.documentationScore ?? 0}%`} />
          <Stat label="Naming issues" value={q.namingIssues?.length ?? 0} />
        </div>
      </Card>

      <Card className="p-6">
        <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle mb-4">Complexity trend</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={recommendationData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="label" tick={{ fill: 'var(--color-subtle)', fontSize: 12 }} />
              <Radar dataKey="score" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <IssueList title="High-complexity functions" items={q.complexFunctions} render={(f) => (
        <>
          <span className="mono text-[13px] text-ink">{f.functionName}</span>
          <span className="text-xs text-subtle">{f.file}:{f.line} · complexity {f.complexity}</span>
        </>
      )} />

      <IssueList title="Long functions (60+ lines)" items={q.longFunctions} render={(f) => (
        <>
          <span className="mono text-[13px] text-ink">{f.functionName}</span>
          <span className="text-xs text-subtle">{f.file}:{f.line} · {f.lines} lines</span>
        </>
      )} />

      <IssueList title="Naming issues" items={q.namingIssues} render={(f) => (
        <>
          <span className="text-[13px] text-ink">{f.issue}</span>
          <span className="text-xs text-subtle">{f.file}:{f.line}</span>
        </>
      )} />
    </div>
  );
}

function SecurityTab({ security }) {
  const sec = security || {};
  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr] cp-fade-up">
      <Card className="p-6 flex items-center gap-8">
        <ScoreRing score={sec.score || 0} size={104} label={sec.riskLevel} />
        <div>
          <p className="text-sm text-ink font-medium">{sec.totalIssues ?? 0} issue(s) detected</p>
          <p className="text-sm text-muted mt-1">Risk level: {sec.riskLevel || 'Low'}</p>
        </div>
      </Card>

      <Card className="p-6">
        <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle mb-4">Issue distribution</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={(sec.issues || []).reduce((acc, issue) => {
                const found = acc.find((entry) => entry.name === issue.severity);
                if (found) found.value += 1; else acc.push({ name: issue.severity, value: 1 });
                return acc;
              }, [])} dataKey="value" innerRadius={58} outerRadius={88}>
                {['#10B981', '#F59E0B', '#EF4444', '#8B5CF6'].map((fill) => <Cell key={fill} fill={fill} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="space-y-3 xl:col-span-2">
        {(sec.issues || []).length === 0 && (
          <Card className="p-6 text-center text-sm text-muted">No security issues detected in this scan.</Card>
        )}
        {(sec.issues || []).map((issue, i) => (
          <Card key={i} className="p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Badge tone={severityTone(issue.severity)}>{issue.severity}</Badge>
                <span className="text-sm font-medium text-ink">{issue.type}</span>
              </div>
              <span className="text-xs text-subtle mono">{issue.file}:{issue.line}</span>
            </div>
            <div className="mt-3 space-y-2 text-[13px] text-muted">
              <p><span className="font-medium text-ink">Severity:</span> {issue.severity || 'Low'}</p>
              <p><span className="font-medium text-ink">Issue Type:</span> {issue.type || 'Unknown'}</p>
              <p><span className="font-medium text-ink">File:</span> {issue.file || '—'}</p>
              <p><span className="font-medium text-ink">Line:</span> {issue.line || '—'}</p>
              <p><span className="font-medium text-ink">Description:</span> {issue.description || 'No description provided.'}</p>
              <p><span className="font-medium text-ink">Recommendation:</span> {issue.recommendation || 'No recommendation provided.'}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function DuplicatesTab({ duplicates }) {
  const d = duplicates || {};
  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr] cp-fade-up">
      <div className="grid gap-4">
        <Card className="p-5">
          <p className="text-xs text-subtle font-medium">Duplicate blocks</p>
          <p className="text-2xl font-semibold text-ink mt-1">{d.duplicateBlocks ?? 0}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-subtle font-medium">Duplicate percentage</p>
          <p className="text-2xl font-semibold text-ink mt-1">{d.duplicatePercentage ?? 0}%</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle mb-4">Risk explanation</p>
          <p className="text-sm leading-7 text-muted">
            Repeated blocks increase maintenance cost, create drift, and can hide bugs. Keeping the duplicate percentage low
            helps improve score stability and developer velocity.
          </p>
        </Card>
      </div>
      <div className="space-y-3">
        {(d.groups || []).length === 0 && (
          <Card className="p-6 text-center text-sm text-muted">No significant duplication detected.</Card>
        )}
        {(d.groups || []).map((g, i) => (
          <Card key={i} className="p-4">
            <p className="text-[13px] font-medium text-ink mb-2">{g.lines}-line block repeated {g.occurrences.length}×</p>
            <div className="space-y-1">
              {g.occurrences.map((o, j) => (
                <p key={j} className="text-xs text-subtle mono">{o.file}:{o.startLine}-{o.endLine}</p>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-xs text-subtle">{label}</p>
      <p className="text-sm font-medium text-ink mt-0.5">{value ?? '—'}</p>
    </div>
  );
}

function IssueList({ title, items, render }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-semibold tracking-wide text-subtle uppercase mb-3">{title}</p>
      {(!items || items.length === 0) ? (
        <p className="text-sm text-muted">None found.</p>
      ) : (
        <div className="divide-y divide-line">
          {items.map((it, i) => (
            <div key={i} className="flex items-center justify-between py-2">
              {render(it)}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
