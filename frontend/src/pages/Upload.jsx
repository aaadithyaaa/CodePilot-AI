import { useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileArchive, Loader2, ShieldCheck, FileType2, Clock3, Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import AppShell from '../components/AppShell';
import { Button, Card, Badge } from '../components/ui';
import api from '../lib/api';

export default function Upload() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | uploading | analyzing | error
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFile = (f) => {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith('.zip')) {
      setError('Only .zip project archives are supported.');
      return;
    }
    setError('');
    setFile(f);
    if (!projectName) setProjectName(f.name.replace(/\.zip$/i, ''));
  };

  const estimatedTime = useMemo(() => {
    if (!file) return '2-4 minutes';
    const sizeMb = file.size / 1024 / 1024;
    if (sizeMb < 1) return 'Under 1 minute';
    if (sizeMb < 10) return '1-2 minutes';
    return '2-5 minutes';
  }, [file]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a project ZIP file.');
      return;
    }
    setStatus('uploading');
    setError('');
    setProgress(0);

    const formData = new FormData();
    formData.append('project', file);
    formData.append('name', projectName || file.name);

    try {
      setTimeout(() => setStatus('analyzing'), 650);
      const { data } = await api.post('/projects/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (!event.total) return;
          setProgress(Math.round((event.loaded * 100) / event.total));
        },
      });
      navigate(`/projects/${data.project._id}`);
    } catch (err) {
      setStatus('error');
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    }
  };

  const busy = status === 'uploading' || status === 'analyzing';

  return (
    <AppShell>
      <div className="px-4 py-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr] items-start">
          <Card className="p-6 md:p-8 overflow-hidden relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.12),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.1),transparent_24%)]" />
            <div className="relative space-y-4">
              <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-subtle">New analysis</p>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-ink">Upload a repository ZIP and generate a premium report.</h1>
              <p className="max-w-xl text-sm md:text-base leading-7 text-muted">
                CodePilot will inspect the codebase, score health, identify risks, and prepare exportable insights.
              </p>

              <div className="grid gap-3 sm:grid-cols-3 pt-2">
                {[
                  ['Supported', '.zip archives', FileType2],
                  ['Security', 'Sanitized upload', ShieldCheck],
                  ['Estimate', estimatedTime, Clock3],
                ].map(([label, value, Icon]) => (
                  <div key={label} className="rounded-3xl border border-line bg-paper/80 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-subtle">{label}</p>
                        <p className="mt-2 font-medium text-ink">{value}</p>
                      </div>
                      <div className="h-10 w-10 rounded-2xl bg-accent-dim text-accent flex items-center justify-center"><Icon size={18} /></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-6 md:p-8">
            <form onSubmit={onSubmit} className="space-y-5">
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => inputRef.current?.click()}
                className={`group relative rounded-[2rem] border-2 border-dashed px-6 py-10 text-center cursor-pointer overflow-hidden transition-all ${
                  dragOver ? 'border-accent bg-accent-dim shadow-[0_12px_24px_-18px_rgba(37,99,235,0.34)]' : 'border-line hover:border-accent hover:bg-canvas'
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".zip"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                <motion.div animate={{ y: dragOver ? -4 : 0, scale: dragOver ? 1.03 : 1 }} className="flex flex-col items-center gap-3">
                  <div className="h-16 w-16 rounded-[1.5rem] bg-accent-dim text-accent flex items-center justify-center shadow-lg shadow-accent/10">
                    <UploadCloud size={26} />
                  </div>
                  {file ? (
                    <>
                      <p className="text-sm font-semibold text-ink">{file.name}</p>
                      <p className="text-xs text-subtle">{(file.size / 1024 / 1024).toFixed(2)} MB · click to replace</p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-ink">Drop your project .zip here</p>
                      <p className="text-xs text-subtle">or click to browse</p>
                    </>
                  )}
                </motion.div>
              </div>

              {file && (
                <Card className="p-4 bg-canvas/70">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-subtle">Repository summary</p>
                      <p className="mt-2 text-sm font-medium text-ink">{projectName || file.name.replace(/\.zip$/i, '')}</p>
                      <p className="mt-1 text-sm text-muted">Ready for upload and analysis.</p>
                    </div>
                    <Badge tone="accent">Zip validated</Badge>
                  </div>
                </Card>
              )}

              <div>
                <label className="block text-sm font-medium text-ink mb-2">Project name</label>
                <input
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="My Project"
                  className="w-full rounded-2xl border border-line bg-paper px-4 py-3 text-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10"
                />
              </div>

              {(status === 'uploading' || status === 'analyzing') && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-subtle">
                    <span>{status === 'uploading' ? 'Uploading' : 'Analyzing'}</span>
                    <span>{Math.min(progress || (status === 'analyzing' ? 100 : 0), 100)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-line overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-secondary transition-all" style={{ width: `${status === 'analyzing' ? 100 : progress}%` }} />
                  </div>
                </div>
              )}

              {error && <p className="rounded-2xl border border-danger-dim bg-danger-dim/30 px-4 py-3 text-sm text-danger">{error}</p>}

              <Button type="submit" variant="accent" className="w-full" disabled={busy}>
                {busy ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    {status === 'uploading' ? 'Uploading…' : 'Analyzing project…'}
                  </>
                ) : (
                  <>
                    Start analysis <ArrowRight size={16} />
                  </>
                )}
              </Button>

              <div className="grid grid-cols-2 gap-3 text-xs text-muted">
                <div className="rounded-2xl border border-line bg-canvas/70 p-3">ZIP only, max 200MB</div>
                <div className="rounded-2xl border border-line bg-canvas/70 p-3">Report generation included</div>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
