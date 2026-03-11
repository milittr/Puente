import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

export function SignupPage() {
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const result = await signUp(email, password, name);
      if (result.error) {
        setError(result.error);
      } else {
        navigate('/dashboard');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex overflow-hidden bg-stone-50">
      {/* Left — decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-orange-800 items-center justify-center p-12">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/3 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-black/5 rounded-full translate-y-1/3 -translate-x-1/3" />

        <div className="relative max-w-md text-white space-y-6">
          <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center">
            <span className="font-brand italic text-white text-2xl leading-none">P</span>
          </div>
          <h2 className="font-serif text-3xl leading-tight">
            Built for the way<br />designers work.
          </h2>
          <p className="text-orange-100 leading-relaxed">
            Track every phase, manage every approval, and keep your entire team aligned, from concept to close-out.
          </p>
          <div className="space-y-3 pt-2">
            {[
              'Real-time project alignment',
              'Streamlined approval workflows',
              'Budget & timeline visibility',
            ].map((item) => (
              <div key={item} className="flex items-center space-x-3">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm text-orange-50">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md space-y-8 landing-fade-in">
          <div>
            <Link
              to="/"
              className="inline-flex items-center text-sm text-stone-500 hover:text-stone-700 transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back to home
            </Link>

            {/* Mobile logo */}
            <div className="flex items-center space-x-2.5 lg:hidden mb-8">
              <div className="w-8 h-8 rounded-lg bg-orange-800 flex items-center justify-center">
                <span className="font-brand italic text-white text-base leading-none">P</span>
              </div>
              <span className="font-brand text-lg text-stone-900 tracking-tight italic">
                Puente<span className="text-orange-800">.</span>
              </span>
            </div>

            <h1 className="font-serif text-2xl text-stone-900 tracking-tight">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-stone-500">
              Get started with Puente, free for your first project.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="px-4 py-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-stone-500 uppercase tracking-wide">
                Full name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full px-4 py-2.5 rounded-md border border-stone-200 bg-white text-stone-900 placeholder-stone-400 focus:ring-2 focus:ring-orange-800/20 focus:border-orange-800 outline-none transition-all text-sm"
                autoComplete="name"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-stone-500 uppercase tracking-wide">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@studio.com"
                className="w-full px-4 py-2.5 rounded-md border border-stone-200 bg-white text-stone-900 placeholder-stone-400 focus:ring-2 focus:ring-orange-800/20 focus:border-orange-800 outline-none transition-all text-sm"
                autoComplete="email"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-stone-500 uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-md border border-stone-200 bg-white text-stone-900 placeholder-stone-400 focus:ring-2 focus:ring-orange-800/20 focus:border-orange-800 outline-none transition-all text-sm pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {/* Password strength indicator */}
              {password.length > 0 && (
                <div className="space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => {
                      const strength =
                        (password.length >= 6 ? 1 : 0) +
                        (/[A-Z]/.test(password) ? 1 : 0) +
                        (/[0-9]/.test(password) ? 1 : 0) +
                        (/[^A-Za-z0-9]/.test(password) ? 1 : 0);
                      const colors = ['bg-red-400', 'bg-amber-400', 'bg-yellow-400', 'bg-green-400'];
                      return (
                        <div
                          key={level}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            level <= strength ? colors[strength - 1] : 'bg-stone-200'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <p className="text-xs text-stone-400">
                    {(() => {
                      const s =
                        (password.length >= 6 ? 1 : 0) +
                        (/[A-Z]/.test(password) ? 1 : 0) +
                        (/[0-9]/.test(password) ? 1 : 0) +
                        (/[^A-Za-z0-9]/.test(password) ? 1 : 0);
                      return ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][s];
                    })()}
                  </p>
                </div>
              )}
              {password.length === 0 && (
                <p className="text-xs text-stone-400">Minimum 6 characters</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-stone-500 uppercase tracking-wide">
                Confirm password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-md border border-stone-200 bg-white text-stone-900 placeholder-stone-400 focus:ring-2 focus:ring-orange-800/20 focus:border-orange-800 outline-none transition-all text-sm"
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center py-2.5 px-4 bg-orange-800 hover:bg-orange-900 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium rounded-md transition-all text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating account…
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="relative flex items-center justify-center my-2">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-stone-200" /></div>
            <span className="relative bg-white px-3 text-xs text-stone-400">or</span>
          </div>

          <button type="button" className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-md border border-stone-200 bg-white text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Sign up with Google
          </button>

          <p className="text-center text-sm text-stone-500">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-orange-800 hover:text-orange-900 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
