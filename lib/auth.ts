import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export async function requireAuthenticatedUser(redirectPath: string): Promise<{
  clerkUserId: string;
}> {
  const { userId } = await auth();

  if (!userId) {
    redirect(`/sign-in?redirect_url=${encodeURIComponent(redirectPath)}`);
  }

  return { clerkUserId: userId };
}
