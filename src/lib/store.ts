import { useState, useEffect, useCallback } from 'react';
import { Credential, EncryptedVault } from '../types';
import { deriveKey, generateSalt, encryptData, decryptData, bufferToBase64, base64ToBuffer } from './crypto';

const VAULT_STORAGE_KEY = 'termvault_data';

export function useVault() {
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [isNewVault, setIsNewVault] = useState<boolean>(true);
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Check if vault exists on mount
  useEffect(() => {
    const rawVault = localStorage.getItem(VAULT_STORAGE_KEY);
    if (rawVault) {
      setIsNewVault(false);
    }
  }, []);

  const saveVault = useCallback(async (creds: Credential[], key: CryptoKey) => {
    const salt = await generateSalt();
    const vaultKeyToUse = await window.crypto.subtle.exportKey('raw', key);
    
    // We re-derive to maintain the same salt/key semantics, or we just use salt from before.
    // Actually, generating a new salt means deriving a new key from the master password.
    // We don't store the master password in memory, only the derived key. 
    // If we only have the CryptoKey, we should preserve the salt used to generate it 
    // in order to verify later? No, PBKDF2 derives key from password+salt.
    // If we are saving, we should ideally use the same key we already have, 
    // encrypt the data with a new IV. The salt only matters when unlocking.
    
    // Since we only have the CryptoKey, we can just use a new IV.
    // But wait, the vault needs to store the salt so we can unlock it later!
    // So we must keep the salt in memory or re-save the existing one.
    throw new Error("Use commitVault instead to handle salt properly");
  }, []);

  return {
    isLocked,
    setIsLocked,
    isNewVault,
    setIsNewVault,
    vaultKey,
    setVaultKey,
    credentials,
    setCredentials,
    error,
    setError
  };
}
