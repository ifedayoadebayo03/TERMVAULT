export interface Credential {
  id: string;
  name: string;
  username: string;
  password?: string;
  totpSecret?: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface EncryptedVault {
  salt: string;    // Base64
  iv: string;      // Base64
  cipher: string;  // Base64
}
