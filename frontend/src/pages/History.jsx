import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, FolderGit2, Search, Download, PencilLine, Eye, ChevronDown, SlidersHorizontal } from 'lucide-react';
import AppShell from '../components/AppShell';
import { Badge, Button, Card, severityTone, Skeleton } from '../components/ui';
import api from '../lib/api';

const STATUS_TONE = {
  completed: 'success',
  processing: 'warning',
  uploaded: 'neutral',
  failed: 'danger',
};

export default function History() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const load = () => {
    api
      .get('/projects')
      .then(({ data }) => {
        setProjects(data.projects);
        setError('');
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to load project history.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    let next = [...projects];
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      next = next.filter((project) => project.name.toLowerCase().includes(q) || (project.overview?.primaryLanguage || '').toLowerCase().includes(q));
    }
    if (statusFilter !== 'all') {
      next = next.filter((project) => project.status === statusFilter);
    }
    next.sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return next;
  }, [projects, query, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  const rename = async (id, currentName) => {
    const nextName = window.prompt('Rename project', currentName);
    if (!nextName || nextName.trim() === currentName) return;
    const { data } = await api.patch(`/projects/${id}`, { name: nextName.trim() });
    setProjects((prev) => prev.map((project) => (project._id === id ? data.project : project)));
  };

  const remove = async (id) => {
    if (!confirm('Delete this project and its analysis? This cannot be undone.')) return;
    await api.delete(`/projects/${id}`);
    setProjects((prev) => prev.filter((p) => p._id !== id));
  };

  const downloadPdf = async (projectId, projectName) => {
    try {
      const { data, headers } = await api.get(`/projects/${projectId}/report`, { responseType: 'blob' });
      const contentDisposition = headers['content-disposition'] || '';
      const match = contentDisposition.match(/filename="?([^";]+)"?/i);
      const filename = match?.[1] || `${(projectName || 'codepilot').replace(/[^a-z0-9]+/gi, '-').replace(/(^-|-$)/g, '') || 'codepilot'}-report.pdf`;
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

  return (
    <AppShell>
      <div className="px-4 py-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-subtle">History</p>
            <h1 className="mt-2 text-3xl font-semibold text-ink">Analysis archive</h1>
            <p className="mt-2 text-sm text-muted">Every project you&apos;ve uploaded and analyzed, organized for fast review.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/upload"><Button variant="accent">New analysis</Button></Link>
            <Button variant="secondary" onClick={() => load()}>Refresh</Button>
          </div>
        </div>

        <Card className="p-4 md:p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-subtle">
            <SlidersHorizontal size={13} />
            View options
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
            <label className="space-y-2">
              <span className="text-xs font-medium text-subtle">Search</span>
              <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-3 transition-colors focus-within:border-accent/40 focus-within:ring-2 focus-within:ring-accent/15">
                <Search size={16} className="shrink-0 text-subtle" />
                <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search projects or language" className="w-full bg-transparent text-sm outline-none placeholder:text-subtle" />
              </div>
            </label>
            <label className="space-y-2">
              <span className="text-xs font-medium text-subtle">Status</span>
              <div className="relative">
                <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="w-full appearance-none rounded-2xl border border-line bg-paper px-4 py-3 pr-11 text-sm outline-none transition-colors focus:border-accent/40 focus:ring-2 focus:ring-accent/15">
                  <option value="all">All statuses</option>
                  <option value="completed">Completed</option>
                  <option value="processing">Processing</option>
                  <option value="uploaded">Uploaded</option>
                  <option value="failed">Failed</option>
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-subtle" />
              </div>
            </label>
            <label className="space-y-2">
              <span className="text-xs font-medium text-subtle">Sort by</span>
              <div className="relative">
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full appearance-none rounded-2xl border border-line bg-paper px-4 py-3 pr-11 text-sm outline-none transition-colors focus:border-accent/40 focus:ring-2 focus:ring-accent/15">
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="name">Name</option>
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-subtle" />
              </div>
            </label>
          </div>
        </Card>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : error ? (
          <Card className="p-6 border-danger-dim bg-danger-dim/20 text-sm text-danger">
            {error}
          </Card>
        ) : filtered.length === 0 ? (
          <Card className="p-10 text-center">
            <FolderGit2 className="mx-auto text-subtle" size={28} />
            <p className="mt-3 text-sm font-medium text-ink">No matching projects</p>
            <p className="mt-1 text-sm text-muted">Try adjusting your search or filters.</p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {pageItems.map((p) => (
              <Card key={p._id} className="p-5 hover:-translate-y-0.5 transition-transform">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <Link to={`/projects/${p._id}`} className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="h-12 w-12 rounded-2xl bg-accent-dim text-accent flex items-center justify-center shrink-0">
                      <FolderGit2 size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-ink truncate">{p.name}</p>
                      <p className="mt-1 text-sm text-muted">{new Date(p.createdAt).toLocaleString()} · {p.overview?.primaryLanguage || 'Analyzing…'} · {p.overview?.totalFiles ?? 0} files</p>
                    </div>
                  </Link>
                  <div className="flex flex-wrap items-center gap-2">
                    {p.security?.riskLevel && <Badge tone={severityTone(p.security.riskLevel)}>{p.security.riskLevel} risk</Badge>}
                    <Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge>
                    <Button variant="secondary" size="sm" onClick={() => downloadPdf(p._id, p.name)}><Download size={14} /> PDF</Button>
                    <Button variant="secondary" size="sm" onClick={() => rename(p._id, p.name)}><PencilLine size={14} /> Rename</Button>
                    <Link to={`/projects/${p._id}`}><Button variant="primary" size="sm"><Eye size={14} /> View</Button></Link>
                    <button onClick={() => remove(p._id)} className="inline-flex items-center justify-center rounded-full border border-line p-2 text-subtle hover:text-danger hover:border-danger/40 hover:bg-danger-dim transition-colors"><Trash2 size={15} /></button>
                  </div>
                </div>
              </Card>
            ))}

            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted">Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}</p>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</Button>
                <span className="text-sm text-muted">{page} / {totalPages}</span>
                <Button variant="secondary" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
