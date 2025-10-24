'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';

export default function Navbar() {
  const { isAuthenticated, user, clearAuth } = useAuthStore();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await api.post('/auth/signout');
      clearAuth();
      toast.success('Signed out successfully');
      router.push('/signin');
    } catch (error) {
      console.error('Sign out error:', error);
      clearAuth();
      router.push('/signin');
    }
  };

  return (
    <div className="navbar bg-base-100 shadow-md sticky top-0 z-50">
      
      <div className="flex-1">
        <div className="dropdown lg:hidden">
          <label tabIndex={0} className="btn btn-ghost">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </label>
          <ul 
            tabIndex={0} 
            className="menu menu-sm dropdown-content mt-3 p-2 shadow bg-base-100 rounded-box w-52"
          >
            <li><Link href="/">📝 All Posts</Link></li>
            {isAuthenticated && <li><Link href="/posts/create">✍️ Create Post</Link></li>}
          </ul>
        </div>

        <Link href="/" className="btn btn-ghost text-xl font-black tracking-wide">
          📝 PostHub
        </Link>
      </div>

      <div className="hidden lg:flex">
        <ul className="menu menu-horizontal px-1">
          <li><Link href="/">All Posts</Link></li>
          {isAuthenticated && <li><Link href="/posts/create">Create Post</Link></li>}
        </ul>
      </div>

      <div className="flex-none gap-3">
        {isAuthenticated ? (
          <div className="dropdown dropdown-end">
            <label tabIndex={0} className="btn btn-ghost btn-circle avatar placeholder">
              <div className="bg-primary text-primary-content rounded-full w-10">
                <span className="text-sm font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
            </label>
            <ul 
              tabIndex={0} 
              className="menu dropdown-content mt-3 p-3 shadow bg-base-100 rounded-box w-48"
            >
              <li className="text-sm text-gray-500 px-2 pointer-events-none">
                Hi, {user?.name}
              </li>
              <li>
                <button onClick={handleSignOut}>
                  🚪 Sign Out
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <div className="flex gap-2">
            <Link href="/signin" className="btn btn-ghost btn-sm">
              Sign In
            </Link>
            <Link href="/signup" className="btn btn-primary btn-sm">
              Sign Up
            </Link>
          </div>
        )}
      </div>

    </div>
  );
}
