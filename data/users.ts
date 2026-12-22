import 'dotenv/config';

// Kullanıcı bilgileri .env dosyasından (veya CI'daki ortam değişkenlerinden) okunur.
// Örnek değerler için bkz. .env.example
function env(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} ortam değişkeni tanımlı değil. .env.example dosyasını .env olarak kopyalayıp doldurun.`
    );
  }
  return value;
}

export const PASSWORD = env('SAUCE_PASSWORD');

export const USERS = {
  standard: env('SAUCE_STANDARD_USER'),
  lockedOut: env('SAUCE_LOCKED_OUT_USER'),
  problem: env('SAUCE_PROBLEM_USER'),
  performanceGlitch: env('SAUCE_PERFORMANCE_GLITCH_USER'),
  error: env('SAUCE_ERROR_USER'),
  visual: env('SAUCE_VISUAL_USER'),
};
