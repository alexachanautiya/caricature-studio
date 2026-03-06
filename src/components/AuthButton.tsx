import React from 'react';
import { LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { signInWithGoogle, signOut } from '../firebase/auth';
import { useAuth } from '../hooks/useAuth';

export function AuthButton() {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (user) {
    return (
      <div className="flex items-center gap-3">
        {user.photoURL && (
          <img src={user.photoURL} alt="avatar" className="w-8 h-8 rounded-full border border-zinc-700" />
        )}
        <span className="text-sm text-zinc-400 hidden sm:block truncate max-w-[120px]">{user.displayName}</span>
        <button
          onClick={signOut}
          className="p-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-2xl transition-colors text-zinc-400 hover:text-white"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={signInWithGoogle}
      className="flex items-center gap-2 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-2xl transition-colors text-zinc-300 hover:text-white text-sm font-medium"
    >
      <UserIcon className="w-4 h-4" />
      Sign in with Google
    </button>
  );
}
