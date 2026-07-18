import { useEffect, useState } from 'react';
import { Download, BellRing, ShieldCheck, Trash2, LogOut, Palette, MonitorSmartphone, UserCircle2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import { Button, Card, Badge } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function Settings() {
  const { user, updateUser, theme, setTheme, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [emailNotifications, setEmailNotifications] = useState(user?.settings?.emailNotifications ?? true);
  const [privacyMode, setPrivacyMode] = useState(user?.settings?.privacy || 'standard');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordErr, setPasswordErr] = useState('');
  const [accountMsg, setAccountMsg] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setBio(user?.bio || '');
    setEmailNotifications(user?.settings?.emailNotifications ?? true);
    setPrivacyMode(user?.settings?.privacy || 'standard');
  }, [user]);

  const exportUserData = async () => {
    const { data } = await api.get('/users/export');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'codepilot-user-data.json';
    link.click();
    URL.revokeObjectURL(url);
    setAccountMsg('User data exported.');
  };

  const deleteAccount = async () => {
    if (!confirm('Delete your account and all analyzed projects? This cannot be undone.')) return;
    await api.delete('/users/account');
    logout();
    window.location.href = '/';
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const { data } = await api.put('/users/profile', { name, bio });
    updateUser(data.user);
    setProfileMsg('Profile updated.');
    setTimeout(() => setProfileMsg(''), 2500);
  };

  const savePreferences = async (overrides = {}) => {
    const payload = {
      theme,
      emailNotifications,
      privacy: privacyMode,
      ...overrides,
    };
    const { data } = await api.put('/users/settings', payload);
    updateUser(data.user);
    setAccountMsg('Preferences updated.');
    setTimeout(() => setAccountMsg(''), 2500);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordErr('');
    setPasswordMsg('');
    try {
      await api.put('/users/password', { currentPassword, newPassword });
      setPasswordMsg('Password updated.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPasswordErr(err.response?.data?.message || 'Unable to update password.');
    }
  };

  return (
    <AppShell>
      <div className="px-4 py-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-text-secondary">Settings</p>
            <h1 className="mt-2 text-3xl font-semibold text-text-primary">Control center</h1>
            <p className="mt-2 text-sm text-text-secondary">Appearance, security, notification and account controls.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="accent">{theme}</Badge>
            <Badge tone="success">Secure</Badge>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-5"><UserCircle2 className="text-accent" size={18} /><h2 className="font-semibold text-text-primary">Profile</h2></div>
            <form onSubmit={saveProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none focus:border-accent focus:ring-4 focus:ring-accent/10" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">Bio</label>
                <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} className="w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none focus:border-accent focus:ring-4 focus:ring-accent/10" />
              </div>
              <div className="flex items-center gap-3">
                <Button type="submit" variant="accent">Save profile</Button>
                {profileMsg && <span className="text-sm text-success">{profileMsg}</span>}
              </div>
            </form>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-5"><Palette className="text-accent" size={18} /><h2 className="font-semibold text-text-primary">Appearance</h2></div>
            <div className="grid gap-4 sm:grid-cols-3">
              {['light', 'dark', 'system'].map((mode) => (
                <button key={mode} onClick={() => {
                  setTheme(mode);
                  savePreferences({ theme: mode });
                }} type="button" className={`rounded-3xl border p-4 text-left transition ${theme === mode ? 'border-primary bg-surface-secondary shadow-sm' : 'border-border bg-card hover:border-primary/40'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium capitalize text-text-primary">{mode}</span>
                    <MonitorSmartphone size={16} className="text-text-secondary" />
                  </div>
                  <p className="mt-3 text-xs text-text-secondary leading-6">{mode === 'system' ? 'Follow the OS preference.' : `Use ${mode} mode.`}</p>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-5"><BellRing className="text-accent" size={18} /><h2 className="font-semibold text-text-primary">Notifications</h2></div>
            <label className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3">
              <div>
                <p className="text-sm font-medium text-text-primary">Email notifications</p>
                <p className="text-xs text-text-secondary mt-1">Receive analysis and security updates.</p>
              </div>
              <input type="checkbox" checked={emailNotifications} onChange={(e) => {
                setEmailNotifications(e.target.checked);
                savePreferences({ emailNotifications: e.target.checked });
              }} className="h-5 w-5 accent-[color:var(--color-accent)]" />
            </label>
            <div className="mt-5 flex items-center gap-3">
              <Button variant="accent" onClick={savePreferences}>Save notifications</Button>
              <Button variant="secondary" onClick={() => setEmailNotifications(true)}>Reset</Button>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-5"><ShieldCheck className="text-accent" size={18} /><h2 className="font-semibold text-text-primary">Privacy</h2></div>
            <select value={privacyMode} onChange={(e) => {
              setPrivacyMode(e.target.value);
              savePreferences({ privacy: e.target.value });
            }} className="w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none">
              <option value="standard">Standard privacy</option>
              <option value="enhanced">Enhanced privacy</option>
              <option value="strict">Strict privacy</option>
            </select>
            <p className="mt-4 text-sm leading-7 text-text-secondary">These preferences are synced to your account so they persist across devices and future sessions.</p>
          </Card>

          <Card className="p-6 xl:col-span-2">
            <div className="flex items-center gap-3 mb-5"><ShieldCheck className="text-accent" size={18} /><h2 className="font-semibold text-text-primary">Security & account</h2></div>
            <div className="grid gap-6 xl:grid-cols-2">
              <form onSubmit={changePassword} className="space-y-4">
                <h3 className="text-sm font-semibold text-text-primary">Change password</h3>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password" className="w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none focus:border-accent focus:ring-4 focus:ring-accent/10" />
                <input type="password" minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" className="w-full rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none focus:border-accent focus:ring-4 focus:ring-accent/10" />
                {passwordErr && <p className="text-sm text-danger">{passwordErr}</p>}
                <div className="flex items-center gap-3"><Button type="submit" variant="secondary">Update password</Button>{passwordMsg && <span className="text-sm text-success">{passwordMsg}</span>}</div>
              </form>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-text-primary">Sessions & export</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Button variant="secondary" onClick={exportUserData}><Download size={16} /> Export data</Button>
                  <Button variant="secondary" onClick={() => window.open('/dashboard', '_self')}><LogOut size={16} /> Active session</Button>
                </div>
                <div className="rounded-3xl border border-border bg-surface-secondary/80 p-4">
                  <p className="text-sm font-medium text-text-primary">Delete account</p>
                  <p className="mt-1 text-sm text-text-secondary leading-7">Removes your profile, project history, and reports from the workspace.</p>
                  <div className="mt-4 flex items-center gap-3">
                    <Button variant="danger" onClick={deleteAccount}><Trash2 size={16} /> Delete account</Button>
                    {accountMsg && <span className="text-sm text-success">{accountMsg}</span>}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
