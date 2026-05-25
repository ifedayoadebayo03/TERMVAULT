/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { hasVault, initVault, unlockVault } from './lib/vault';
import { Credential } from './types';
import { LockScreen } from './components/LockScreen';
import { VaultView } from './components/VaultView';

export default function App() {
  const [isLocked, setIsLocked] = useState(true);
  const [isNewVault, setIsNewVault] = useState(true);
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);
  const [vaultSalt, setVaultSalt] = useState<Uint8Array | null>(null);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    hasVault().then(exists => {
      setIsNewVault(!exists);
      setLoading(false);
    });
  }, []);

  const handleInit = async (password: string) => {
    const { key, salt } = await initVault(password);
    setVaultKey(key);
    setVaultSalt(salt);
    setCredentials([]);
    setIsLocked(false);
    setIsNewVault(false);
  };

  const handleUnlock = async (password: string) => {
    const { credentials: loadedCreds, key, salt } = await unlockVault(password);
    setVaultKey(key);
    setVaultSalt(salt);
    setCredentials(loadedCreds);
    setIsLocked(false);
  };

  const handleLock = () => {
    setVaultKey(null);
    setVaultSalt(null);
    setCredentials([]);
    setIsLocked(true);
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center font-mono animate-pulse">INIT_WORKSPACE...</div>;
  }

  if (isLocked) {
    return (
      <LockScreen 
        isNewVault={isNewVault} 
        onInit={handleInit} 
        onUnlock={handleUnlock} 
      />
    );
  }

  return (
    <VaultView 
      credentials={credentials} 
      vaultKey={vaultKey!} 
      vaultSalt={vaultSalt!}
      onUpdateCredentials={setCredentials}
      onLock={handleLock}
    />
  );
}
