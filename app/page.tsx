import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen grid place-items-center">
      <Link href="/apply" className="underline">Go to Application</Link>
    </main>
  );
}
