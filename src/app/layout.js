import { Inter } from 'next/font/google';
import Navbar from '@/components/Navbar';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'RedditClone - The Front Page',
  description: 'A modern, beautiful Next.js Reddit Clone',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen text-gray-900 bg-[#f4f6f8] relative`}>
        {/* Modern subtle ambient background gradients */}
        <div className="fixed inset-0 -z-10 h-full w-full bg-white bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none"></div>
        <div className="fixed inset-0 -z-10 h-full w-full bg-gradient-to-tr from-transparent via-orange-500/5 to-transparent pointer-events-none"></div>
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
