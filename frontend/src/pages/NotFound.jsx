import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Logo from '../components/Logo';
import { Button, Card } from '../components/ui';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-4">
      <Card className="w-full max-w-xl p-8 text-center cp-fade-up">
        <div className="flex justify-center mb-6">
          <Logo size={24} />
        </div>
        <p className="text-[11px] uppercase tracking-[0.3em] text-subtle font-semibold">404</p>
        <h1 className="mt-3 text-2xl font-semibold text-ink">Page not found</h1>
        <p className="mt-2 text-sm text-muted">
          The page you requested does not exist or has moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/dashboard">
            <Button variant="accent">
              <ArrowLeft size={16} /> Back to dashboard
            </Button>
          </Link>
          <Link to="/">
            <Button variant="secondary">Go home</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}