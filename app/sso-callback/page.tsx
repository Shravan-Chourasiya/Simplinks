'use client';

import { HandleSSOCallback } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

export default function SSOCallbackPage() {
  const router = useRouter();

  return (
    <HandleSSOCallback
      navigateToApp={({ decorateUrl }) => {
        const url = decorateUrl('/');
        if (url.startsWith('http')) {
          window.location.assign(url);
        } else {
          router.replace(url);
        }
      }}
      navigateToSignIn={() => router.replace('/sign-in')}
      navigateToSignUp={() => router.replace('/sign-in')}
    />
  );
}
