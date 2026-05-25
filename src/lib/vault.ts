import { Credential, EncryptedVault } from '../types';
import { deriveKey, generateSalt, encryptData, decryptData, bufferToBase64, base64ToBuffer } from './crypto';

const VAULT_STORAGE_KEY = 'termvault_data';

export async function hasVault(): Promise<boolean> {
  return localStorage.getItem(VAULT_STORAGE_KEY) !== null;
}

export async function initVault(password: string): Promise<{ key: CryptoKey; salt: Uint8Array }> {
  const salt = await generateSalt();
  const key = await deriveKey(password, salt);
  
  // Save empty vault
  await saveVault([], key, salt);
  return { key, salt };
}

export async function unlockVault(password: string): Promise<{ credentials: Credential[]; key: CryptoKey; salt: Uint8Array }> {
  const rawData = localStorage.getItem(VAULT_STORAGE_KEY);
  if (!rawData) throw new Error("No vault found");

  const vault: EncryptedVault = JSON.parse(rawData);
  const salt = base64ToBuffer(vault.salt);
  const iv = base64ToBuffer(vault.iv);
  const cipher = base64ToBuffer(vault.cipher);

  const key = await deriveKey(password, salt);
  
  try {
    const decryptedJson = await decryptData(cipher, iv, key);
    const credentials: Credential[] = JSON.parse(decryptedJson);
    return { credentials, key, salt };
  } catch (e) {
    throw new Error("Invalid master password or corrupted vault");
  }
}

export async function saveVault(credentials: Credential[], key: CryptoKey, salt: Uint8Array): Promise<void> {
  const dataString = JSON.stringify(credentials);
  const { cipher, iv } = await encryptData(dataString, key);

  const encryptedVault: EncryptedVault = {
    salt: bufferToBase64(salt),
    iv: bufferToBase64(iv),
    cipher: bufferToBase64(cipher),
  };

  localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(encryptedVault));
}

export function destroyVault(): void {
  localStorage.removeItem(VAULT_STORAGE_KEY);
}
