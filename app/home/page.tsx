import { auth } from '@clerk/nextjs/server';
import HomeClient from './HomeClient';

export default async function HomePage() {
  const { isAuthenticated, redirectToSignIn } = await auth();

  if (!isAuthenticated) {
    return redirectToSignIn({ returnBackUrl: '/home' });
  }

  return <HomeClient />;
}