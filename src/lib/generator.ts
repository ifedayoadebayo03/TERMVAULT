export function generatePassword(length: number = 16, useUppercase: boolean = true, useNumbers: boolean = true, useSymbols: boolean = true): string {
  const lowercase = "abcdefghijklmnopqrstuvwxyz";
  const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const numbers = "0123456789";
  const symbols = "!@#$%^&*()_+~`|}{[]:;?><,./-=";

  let chars = lowercase;
  if (useUppercase) chars += uppercase;
  if (useNumbers) chars += numbers;
  if (useSymbols) chars += symbols;

  let password = "";
  const randomValues = new Uint32Array(length);
  window.crypto.getRandomValues(randomValues);

  for (let i = 0; i < length; i++) {
    password += chars[randomValues[i] % chars.length];
  }

  return password;
}

export function calculateEntropy(password: string): number {
  if (!password) return 0;
  
  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 32;

  if (poolSize === 0) return 0;

  const entropy = password.length * Math.log2(poolSize);
  return Math.round(entropy * 10) / 10;
}

export function getEntropyLabel(entropy: number): { label: string; color: string } {
  if (entropy < 40) return { label: "WEAK", color: "text-red-500" };
  if (entropy < 60) return { label: "MODERATE", color: "text-yellow-500" };
  if (entropy < 80) return { label: "STRONG", color: "text-green-500" };
  return { label: "EXTREME", color: "text-purple-500" };
}
