import { FormEvent, useState } from 'react';
import { Eye, EyeOff, LogIn, ShoppingBasket, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function AuthView() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInError) {
          setError(signInError.message);
        }
      } else {
        const cleanName = displayName.trim();
        if (!cleanName) {
          setError('Please enter your name so your family knows who added items.');
          setLoading(false);
          return;
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              display_name: cleanName,
            },
          },
        });

        if (signUpError) {
          setError(signUpError.message);
        } else if (!data.session) {
          setInfoMessage(
            'Account created! Please check your email to confirm your account, or sign in once confirmed.'
          );
          setMode('signin');
        }
      }
    } catch {
      setError('Unable to connect right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 py-10 sm:px-6">
      <div className="w-full max-w-md rounded-3xl border border-[#E7E9E4] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#15803D]">
            <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#1A241E]">
              My Grocery List
            </h1>
            <p className="text-xs text-[#5C6B62]">
              Shared family shopping lists
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mt-6 flex items-center gap-1 rounded-xl bg-[#EEF2EE] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
              setInfoMessage('');
            }}
            className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              mode === 'signin'
                ? 'bg-white text-[#1A241E] shadow-xs'
                : 'text-[#526058] hover:text-[#1A241E]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setInfoMessage('');
            }}
            className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              mode === 'signup'
                ? 'bg-white text-[#1A241E] shadow-xs'
                : 'text-[#526058] hover:text-[#1A241E]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-display-name"
                className="block text-sm font-medium text-[#1A241E]"
              >
                Your name
              </label>
              <input
                id="auth-display-name"
                type="text"
                autoComplete="name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g., Mom, Dad, Alex"
                maxLength={50}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D8DDD8] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1A241E] placeholder-[#8A968E] transition-colors focus:border-[#16A34A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-[#1A241E]"
            >
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D8DDD8] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1A241E] placeholder-[#8A968E] transition-colors focus:border-[#16A34A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-[#1A241E]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="min-h-[46px] w-full rounded-xl border border-[#D8DDD8] bg-[#FAF9F6] py-2.5 pr-11 pl-4 text-sm text-[#1A241E] placeholder-[#8A968E] transition-colors focus:border-[#16A34A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#64746B] hover:bg-[#EEF2EE] hover:text-[#1A241E]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
            >
              {error}
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-xs font-medium text-[#15803D]"
            >
              {infoMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-[#16A34A]/20 transition-all duration-150 hover:bg-[#15803D] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
          >
            {mode === 'signin' ? (
              <>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? 'Signing in...' : 'Sign In to Family Lists'}</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? 'Creating account...' : 'Create Family Account'}</span>
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-xs leading-relaxed text-[#64746B]">
          All signed-in family members share the same grocery lists and can add,
          edit, and check off items together.
        </p>
      </div>
    </div>
  );
}
