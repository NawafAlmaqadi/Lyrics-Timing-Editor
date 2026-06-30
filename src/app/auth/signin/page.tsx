"use client";
import { signIn, getProviders } from "next-auth/react";
import { useEffect, useState } from "react";
export default function SignInPage() {
  const [providers, setProviders] = useState<any>({});
  useEffect(() => { getProviders().then(p => { if(p) setProviders(p); }); }, []);
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center"><div className="text-4xl">🎵</div><h1 className="text-2xl font-bold text-white mt-2">Sign in</h1></div>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-3">
          {Object.values(providers).map((p: any) => (
            <button key={p.id} onClick={() => signIn(p.id, { callbackUrl: "/projects" })}
              className="w-full py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl text-white text-sm font-medium">
              Continue with {p.name}
            </button>
          ))}
          {Object.keys(providers).length === 0 && <p className="text-gray-500 text-sm text-center">No OAuth providers configured in .env.local</p>}
        </div>
      </div>
    </div>
  );
}
