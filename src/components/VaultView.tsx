import React, { useState, useEffect } from 'react';
import { Credential } from '../types';
import { TuiButton } from './TuiButton';
import { TuiInput } from './TuiInput';
import { generatePassword, calculateEntropy, getEntropyLabel } from '../lib/generator';
import { saveVault } from '../lib/vault';
import * as OTPAuth from 'otpauth';

interface VaultViewProps {
  credentials: Credential[];
  vaultKey: CryptoKey;
  vaultSalt: Uint8Array;
  onUpdateCredentials: (creds: Credential[]) => void;
  onLock: () => void;
}

export function VaultView({ credentials, vaultKey, vaultSalt, onUpdateCredentials, onLock }: VaultViewProps) {
  const [view, setView] = useState<'list' | 'add' | 'view'>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAdd = async (newCred: Credential) => {
    const updated = [...credentials, newCred];
    await saveVault(updated, vaultKey, vaultSalt);
    onUpdateCredentials(updated);
    setView('list');
    showNotification('CREDENTIAL SAVED');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('DELETE ENTRY? [Y/n]')) return;
    const updated = credentials.filter(c => c.id !== id);
    await saveVault(updated, vaultKey, vaultSalt);
    onUpdateCredentials(updated);
    setView('list');
    showNotification('ENTRY PURGED');
  };

  return (
    <div className="min-h-screen flex flex-col p-4 sm:p-8 max-w-5xl mx-auto">
      <header className="bg-[#18181b] border border-[#27272a] px-4 py-2 flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div className="flex items-center gap-4">
          <span className="text-[#4ade80] font-bold text-lg tracking-wider">TERMVAULT v1.4.2</span>
          <span className="text-[#71717a] text-xs hidden sm:inline">|</span>
          <span className="text-xs text-[#a1a1aa] hidden sm:inline">SESSION: <span className="text-[#4ade80]">ENCRYPTED</span></span>
        </div>
        <div className="flex items-center gap-4 text-xs text-[#71717a] mt-2 sm:mt-0">
          <button onClick={onLock} className="text-[#ef4444] hover:text-[#f87171] font-bold transition-colors">
            [ LOCK_VAULT ]
          </button>
        </div>
      </header>

      {notification && (
        <div className="bg-[#4ade80] text-black border border-[#27272a] p-2 mb-6 text-xs font-bold uppercase tracking-wider animate-pulse">
          SYS_MSG: {notification}
        </div>
      )}

      <main className="flex-1">
        {view === 'list' && (
          <CredentialList 
            credentials={credentials} 
            onAdd={() => setView('add')}
            onSelect={(id) => { setSelectedId(id); setView('view'); }}
          />
        )}
        {view === 'add' && (
          <AddCredentialForm onSave={handleAdd} onCancel={() => setView('list')} />
        )}
        {view === 'view' && selectedId && (
          <ViewCredential 
            credential={credentials.find(c => c.id === selectedId)!}
            onBack={() => { setView('list'); setSelectedId(null); }}
            onDelete={() => handleDelete(selectedId)}
            showNotification={showNotification}
          />
        )}
      </main>
    </div>
  );
}

// Subcomponents

function CredentialList({ credentials, onAdd, onSelect }: { credentials: Credential[], onAdd: () => void, onSelect: (id: string) => void }) {
  const [search, setSearch] = useState('');

  const filtered = credentials.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-end">
        <TuiInput 
          placeholder="SEARCH..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:max-w-md"
        />
        <TuiButton onClick={onAdd}>+ ADD_ENTRY</TuiButton>
      </div>

      <div className="border border-[#27272a] bg-[#121212] overflow-hidden">
        <div className="grid grid-cols-12 gap-4 bg-[#18181b] text-[#71717a] border-b border-[#27272a] p-2 font-medium text-xs tracking-wider uppercase">
          <div className="col-span-5 sm:col-span-4 px-2">SERVICE</div>
          <div className="col-span-4 sm:col-span-4 px-2">USERNAME</div>
          <div className="col-span-3 sm:col-span-4 text-right sm:text-left px-2">ACTION</div>
        </div>
        
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-[#52525b] italic text-xs">
            [ NO ENTRIES FOUND ]
          </div>
        ) : (
          <div className="divide-y divide-[#27272a] min-h-[300px]">
            {filtered.map(c => (
              <div key={c.id} className="grid grid-cols-12 gap-4 p-2 hover:bg-[#1e1e1e] items-center text-xs">
                <div className="col-span-5 sm:col-span-4 px-2 text-white font-medium truncate">{c.name}</div>
                <div className="col-span-4 sm:col-span-4 px-2 text-[#a1a1aa] truncate">{c.username}</div>
                <div className="col-span-3 sm:col-span-4 flex justify-end sm:justify-start px-2">
                  <button onClick={() => onSelect(c.id)} className="text-[#4ade80] hover:text-white px-2 py-1 rounded bg-[#4ade80]/10 font-bold uppercase transition-colors">
                    [ VIEW ]
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AddCredentialForm({ onSave, onCancel }: { onSave: (c: Credential) => void, onCancel: () => void }) {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [totpSecret, setTotpSecret] = useState('');
  const [notes, setNotes] = useState('');

  const [pwdLength, setPwdLength] = useState(16);
  const entropy = calculateEntropy(password);
  const entropyStatus = getEntropyLabel(entropy);

  const handleGenerate = () => {
    setPassword(generatePassword(pwdLength));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || (!password && !totpSecret)) return;

    onSave({
      id: crypto.randomUUID(),
      name,
      username,
      password,
      totpSecret,
      notes,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  };

  return (
    <div className="border border-[#27272a] bg-[#121212] p-6">
      <div className="flex justify-between items-center mb-6 border-b border-[#27272a] pb-2">
        <h2 className="text-lg font-bold text-white tracking-wider">++ NEW_ENTRY</h2>
        <button onClick={onCancel} className="text-[#ef4444] hover:text-[#f87171] text-xs font-bold uppercase">[ CANCEL ]</button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <TuiInput label="SERVICE_NAME" value={name} onChange={e => setName(e.target.value)} required autoFocus />
          <TuiInput label="USERNAME" value={username} onChange={e => setUsername(e.target.value)} />
        </div>

        <div className="border border-[#27272a] bg-[#18181b] p-4 space-y-4">
          <TuiInput 
            label="PASSWORD" 
            type="text" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
          />
          
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end p-2 bg-[#121212] border border-[#27272a]">
            <div className="flex items-center gap-2 text-xs text-[#a1a1aa]">
              <label>GEN_LEN:</label>
              <input 
                type="number" 
                value={pwdLength} 
                onChange={(e) => setPwdLength(Number(e.target.value))}
                className="bg-transparent border-b border-[#52525b] w-12 outline-none text-center text-white focus:border-[#4ade80]"
                min="8" max="128"
              />
            </div>
            <TuiButton type="button" variant="ghost" onClick={handleGenerate}>GENERATE_RANDOM</TuiButton>
            
            {password && (
              <div className="mt-2 sm:mt-0 sm:ml-auto text-xs text-[#a1a1aa]">
                ENTROPY: <span className="text-white">{entropy} bits</span> <span className={`font-bold ml-1 ${entropyStatus.color === 'text-green-500' ? 'text-[#4ade80]' : entropyStatus.color === 'text-yellow-500' ? 'text-[#facc15]' : 'text-[#ef4444]'}`}>[{entropyStatus.label}]</span>
              </div>
            )}
          </div>
        </div>

        <TuiInput 
          label="TOTP_SECRET (BASE32)" 
          value={totpSecret} 
          onChange={e => setTotpSecret(e.target.value)} 
          placeholder="JBSWY3DPEHPK3PXP"
        />

        <div className="flex gap-4 pt-4 border-t border-[#27272a]">
          <TuiButton type="submit" disabled={!name}>SAVE_ENTRY</TuiButton>
        </div>
      </form>
    </div>
  );
}

function ViewCredential({ credential, onBack, onDelete, showNotification }: { credential: Credential, onBack: () => void, onDelete: () => void, showNotification: (m: string) => void }) {
  const [totpCode, setTotpCode] = useState('');
  const [totpProgress, setTotpProgress] = useState(0);

  const copyToClipboard = async (text: string, label: string) => {
    try {
      if (document.hasFocus()) {
        await navigator.clipboard.writeText(text);
        showNotification(`${label} COPIED (CLEARS IN 30S)`);
      } else {
         // fallback if unsecure
         const el = document.createElement('textarea');
         el.value = text;
         document.body.appendChild(el);
         el.select();
         document.execCommand('copy');
         document.body.removeChild(el);
         showNotification(`${label} COPIED (FALLBACK - CLEARS IN 30S)`);
      }

      // Auto-clear clipboard after 30 seconds.
      setTimeout(() => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText('').catch(() => {});
        } else {
          const el = document.createElement('textarea');
          el.value = '';
          document.body.appendChild(el);
          el.select();
          document.execCommand('copy');
          document.body.removeChild(el);
        }
      }, 30000);
    } catch {
      showNotification(`ERROR COPYING ${label}`);
    }
  };

  useEffect(() => {
    if (!credential.totpSecret) return;
    
    let isSubscribed = true;

    const updateTotp = () => {
      try {
        let secret = credential.totpSecret!.replace(/\\s+/g, '').toUpperCase();
        let totp = new OTPAuth.TOTP({
          issuer: credential.name,
          label: credential.username,
          algorithm: 'SHA1',
          digits: 6,
          period: 30,
          secret: OTPAuth.Secret.fromBase32(secret)
        });
        
        let token = totp.generate();
        let remaining = totp.period - (Math.floor(Date.now() / 1000) % totp.period);
        
        if (isSubscribed) {
          setTotpCode(token);
          setTotpProgress((remaining / totp.period) * 100);
        }
      } catch (e) {
        if (isSubscribed) setTotpCode('ERR_INVALID_SECRET');
      }
    };

    updateTotp();
    const interval = setInterval(updateTotp, 1000);
    return () => {
      isSubscribed = false;
      clearInterval(interval);
    };
  }, [credential.totpSecret]);

  return (
    <div className="border border-[#27272a] bg-[#121212] p-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6 border-b border-[#27272a] pb-2">
        <h2 className="text-lg font-bold text-white tracking-wider">** VIEW_ENTRY</h2>
        <div className="flex gap-4">
          <button onClick={onDelete} className="text-[#ef4444] hover:text-[#f87171] text-xs font-bold uppercase">[ DELETE ]</button>
          <button onClick={onBack} className="text-[#a1a1aa] hover:text-white text-xs font-bold uppercase">[ BACK ]</button>
        </div>
      </div>

      <div className="space-y-6 text-xs">
        <div className="grid grid-cols-[120px_1fr] gap-4 items-center border-b border-[#27272a] pb-4">
          <span className="text-[#71717a] uppercase font-medium">SERVICE:</span>
          <span className="font-bold text-base text-white">{credential.name}</span>
          
          <span className="text-[#71717a] uppercase font-medium">USERNAME:</span>
          <div className="flex justify-between items-center bg-[#18181b] border border-[#27272a] text-[#a1a1aa] px-2 py-1">
            <span>{credential.username || '-'}</span>
            {credential.username && (
              <button className="text-[10px] border border-[#3f3f46] px-2 py-1 hover:bg-[#27272a] text-white" onClick={() => copyToClipboard(credential.username!, 'USERNAME')}>COPY</button>
            )}
          </div>

          <span className="text-[#71717a] uppercase font-medium">PASSWORD:</span>
          <div className="flex justify-between items-center bg-[#18181b] border border-[#27272a] text-[#4ade80] px-2 py-1">
            <span className="blur-sm hover:blur-none transition-all cursor-pointer font-mono text-sm leading-none pt-1">
              {credential.password || '-'}
            </span>
            {credential.password && (
              <button className="text-[10px] bg-[#4ade80] text-black px-2 py-1 hover:bg-[#22c55e] font-bold uppercase" onClick={() => copyToClipboard(credential.password!, 'PASSWORD')}>COPY</button>
            )}
          </div>
        </div>

        {credential.totpSecret && (
          <div className="border border-[#27272a] bg-[#18181b] p-6 relative overflow-hidden flex flex-col items-center justify-center">
            <div className="text-[10px] text-[#71717a] mb-4 uppercase w-full text-center">TOTP AUTHENTICATOR</div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-4xl font-bold tracking-widest text-[#facc15]">{totpCode}</span>
            </div>
            
            <div className="w-full max-w-[200px] h-1 bg-[#27272a] rounded-full overflow-hidden mb-4">
              <div 
                className="h-full bg-[#facc15] transition-all duration-1000 linear" 
                style={{ width: `${totpProgress}%` }}
              />
            </div>

            <button className="text-[10px] border border-[#facc15] text-[#facc15] px-4 py-1 hover:bg-[#facc15] hover:text-black font-bold uppercase transition-colors" onClick={() => copyToClipboard(totpCode, 'TOTP')}>COPY_CODE</button>
            
            <div className="text-[9px] text-[#52525b] mt-4 uppercase">DEBUG_SECRET: {credential.totpSecret}</div>
          </div>
        )}
      </div>
    </div>
  );
}
