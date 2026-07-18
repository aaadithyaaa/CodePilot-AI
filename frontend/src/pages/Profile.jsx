import { useMemo, useState } from 'react';
import { Camera, Clock3, Shield, Sparkles, UploadCloud } from 'lucide-react';
import AppShell from '../components/AppShell';
import { Button, Card, Skeleton } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [avatarPreview, setAvatarPreview] = useState(user?.avatarUrl || '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const initials = useMemo(() => {
    if (avatarPreview) return '';
    return user?.avatarInitials || 'U';
  }, [avatarPreview, user]);

  const onAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const next = String(reader.result || '');
      setAvatarPreview(next);
      updateUser({ avatarUrl: next });
      setMessage('Avatar updated.');
      setTimeout(() => setMessage(''), 2200);
    };
    reader.readAsDataURL(file);
  };

  const syncProfile = async () => {
    setBusy(true);
    try {
      const { data } = await api.get('/users/profile');
      updateUser(data.user);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-subtle">Profile</p>
            <h1 className="mt-2 text-3xl font-semibold text-ink">Your workspace identity</h1>
            <p className="mt-2 text-sm text-muted max-w-2xl">
              Manage your visual identity, account details, and activity snapshot from one place.
            </p>
          </div>
          <Button variant="secondary" onClick={syncProfile} disabled={busy}>
            <Sparkles size={15} /> {busy ? 'Refreshing…' : 'Sync profile'}
          </Button>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
          <Card className="p-6 md:p-8 overflow-hidden relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.12),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.08),transparent_26%)]" />
            <div className="relative grid gap-6 lg:grid-cols-[220px_1fr]">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="relative">
                  <div className="h-36 w-36 rounded-[2rem] border border-line bg-canvas shadow-xl overflow-hidden flex items-center justify-center">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Avatar preview" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-3xl font-semibold text-ink">{initials}</span>
                    )}
                  </div>
                  <label className="absolute -right-2 -bottom-2 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-accent text-accent-ink shadow-lg shadow-accent/20">
                    <Camera size={16} />
                    <input type="file" accept="image/*" className="hidden" onChange={onAvatar} />
                  </label>
                </div>
                <div>
                  <p className="font-semibold text-ink">{user?.name}</p>
                  <p className="text-sm text-muted">{user?.email}</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Card className="p-4 bg-paper/80">
                  <p className="text-xs uppercase tracking-wide text-subtle">Account type</p>
                  <p className="mt-2 text-sm font-medium text-ink">{user?.role || 'Member'}</p>
                </Card>
                <Card className="p-4 bg-paper/80">
                  <p className="text-xs uppercase tracking-wide text-subtle">Theme</p>
                  <p className="mt-2 text-sm font-medium text-ink capitalize">{user?.settings?.theme || 'system'}</p>
                </Card>
                <Card className="p-4 bg-paper/80">
                  <p className="text-xs uppercase tracking-wide text-subtle">Joined</p>
                  <p className="mt-2 text-sm font-medium text-ink">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                  </p>
                </Card>
                <Card className="p-4 bg-paper/80">
                  <p className="text-xs uppercase tracking-wide text-subtle">Bio</p>
                  <p className="mt-2 text-sm font-medium text-ink">{user?.bio || 'No bio added yet.'}</p>
                </Card>
              </div>
            </div>
            {message && <p className="relative mt-5 text-sm text-success">{message}</p>}
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Recent activity</p>
              <div className="mt-4 space-y-3">
                {['Auth system fixed', 'Latest analysis downloaded', 'Profile synced', 'Theme adjusted'].map((item, index) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-2xl bg-accent-dim text-accent flex items-center justify-center shrink-0">
                      <Clock3 size={15} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink">{item}</p>
                      <p className="text-xs text-subtle">{index + 1} day{index ? 's' : ''} ago</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Workspace snapshot</p>
              <div className="mt-4 grid gap-3">
                {[
                  ['Security posture', 'Strong', Shield],
                  ['Repository coverage', 'High', Sparkles],
                  ['Avatar upload', avatarPreview ? 'Enabled' : 'Pending', UploadCloud],
                ].map(([label, value, Icon]) => (
                  <div key={label} className="flex items-center justify-between rounded-2xl border border-line bg-canvas/80 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-2xl bg-paper text-accent flex items-center justify-center border border-line">
                        <Icon size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-ink">{label}</p>
                        <p className="text-xs text-subtle">Current status</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-ink">{value}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-xs font-semibold tracking-[0.24em] uppercase text-subtle">Loading state</p>
              <div className="mt-4 space-y-3">
                <Skeleton className="h-5 w-3/5" />
                <Skeleton className="h-5 w-2/5" />
                <Skeleton className="h-28 w-full" />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}