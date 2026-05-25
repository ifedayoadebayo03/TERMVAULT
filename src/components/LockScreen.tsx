import React, { useState, useEffect } from 'react';
import { TuiButton } from './TuiButton';
import { TuiInput } from './TuiInput';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

interface LockScreenProps {
  isNewVault: boolean;
  onUnlock: (password: string) => Promise<void>;
  onInit: (password: string) => Promise<void>;
}

export function LockScreen({ isNewVault, onUnlock, onInit }: LockScreenProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (isNewVault) {
      if (password.length < 8) {
        setError('Master password must be at least 8 characters');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
    }

    setLoading(true);
    try {
      if (isNewVault) {
        await onInit(password);
      } else {
        await onUnlock(password);
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed');
      setPassword('');
      setConfirmPassword('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0c0c0c]">
      <div className="border border-[#27272a] p-8 max-w-md w-full bg-[#121212] relative shadow-lg">
        <div className="absolute -top-3 left-4 bg-[#18181b] px-2 text-xs font-bold flex items-center gap-2 border border-[#27272a] text-[#a1a1aa]">
          {isNewVault ? <ShieldAlert size={14} className="text-[#facc15]" /> : <ShieldCheck size={14} className="text-[#4ade80]" />}
          TermVault_INIT
        </div>
        
        <div className="mb-6 text-center space-y-2">
          <pre className="text-[10px] leading-tight text-[#aa11aa]/0 hidden sm:block h-[50px]">
{/* Hidden ASCII, keeping structure */}
          </pre>
          <div className="text-4xl font-bold tracking-widest text-[#4ade80] mb-2 hidden sm:block mt-[-50px]">TERMVAULT</div>
          <p className="text-lg font-bold mt-4 text-white">
            {isNewVault ? 'INITIALIZE NEW VAULT' : 'VAULT SECURED'}
          </p>
          <p className="text-[#71717a] text-xs">
            {isNewVault 
              ? 'Create a strong master password. If lost, your data is gone forever.'
              : 'Enter master password to decrypt standard input.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <TuiInput
            label="MASTER PASSWORD"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            autoFocus
          />
          
          {isNewVault && (
            <TuiInput
              label="CONFIRM PASSWORD"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
            />
          )}

          {error && (
            <div className="bg-[#ef4444]/10 border border-[#ef4444] text-[#ef4444] p-2 text-xs uppercase">
              [!] ACCESS DENIED: {error}
            </div>
          )}

          <TuiButton type="submit" fullWidth disabled={loading || !password}>
            {loading ? 'DERIVING KEY...' : isNewVault ? 'INITIALIZE' : 'UNLOCK'}
          </TuiButton>
        </form>
      </div>
    </div>
  );
}
