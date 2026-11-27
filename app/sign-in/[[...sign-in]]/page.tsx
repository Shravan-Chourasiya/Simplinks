import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-gray-900 p-4">
      <SignIn />
    </main>
  );
}
