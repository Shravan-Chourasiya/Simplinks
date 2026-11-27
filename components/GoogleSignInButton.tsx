'use client';

import { useState } from 'react';
import { useSignIn } from '@clerk/nextjs';
import { toast } from 'react-hot-toast';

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
        setIsLoading(false);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Google sign-in failed');
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={!signIn || isLoading}
      className="btn-secondary w-full md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? 'Connecting to Google…' : 'Continue with Google'}
    </button>
  );
}
