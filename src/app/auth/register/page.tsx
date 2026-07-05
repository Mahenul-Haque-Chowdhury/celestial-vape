import { AuthForm } from '@/components/auth/AuthForm';

export default function RegisterPage() {
  return (
    <section className="px-4 py-14">
      <AuthForm mode="register" />
    </section>
  );
}
