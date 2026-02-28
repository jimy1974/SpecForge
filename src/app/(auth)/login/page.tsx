import { AuthForm } from '@/components/auth/auth-form';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white tracking-tight">SpecForge</h1>
          <p className="text-zinc-400 text-sm mt-1">Sign in to your account</p>
        </div>
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
