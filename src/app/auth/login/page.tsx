import { AuthForm } from '@/components/auth/AuthForm';

export default function LoginPage() {
  return (
    <section className="px-4 py-14">
      <AuthForm mode="login" />
    </section>
  );
}
