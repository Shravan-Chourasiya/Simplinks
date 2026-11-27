'use client';

import { useState } from 'react';
import { useSignIn } from '@clerk/nextjs';
import { toast } from 'react-hot-toast';
import { ArrowRight, LoaderCircle } from 'lucide-react';

export default function GoogleSignInButton() {
  const { signIn } = useSignIn();
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    if (!signIn) return;

    setIsLoading(true);
    try {
      const { error } = await signIn.sso({
        strategy: 'oauth_google',
        redirectUrl: '/',
        redirectCallbackUrl: '/sso-callback',
      });

      if (error) {
        toast.error(error.message || 'Google sign-in failed');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Google sign-in failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={!signIn || isLoading}
      className="btn-secondary btn-accent inline-flex w-full items-center justify-center gap-2 md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? (
        <>
          <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          Connecting to Google…
        </>
      ) : (
        <>
          Continue with Google
          <ArrowRight size={16} aria-hidden="true" />
        </>
      )}
    </button>
  );
}
