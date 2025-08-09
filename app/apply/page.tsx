'use client';
import { useState } from 'react';

export default function Apply() {
  const [username, setUsername] = useState('');
  const [wallet, setWallet] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<null | {ok:boolean; error?:string; saved?:boolean}>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const r = await fetch('/api/secure', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ username, wallet, password })
      });
      const data = await r.json();
      setStatus(data);
      if (data.ok) setSubmitted(true);
    } catch (err:any) {
      setStatus({ ok:false, error:String(err) });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-black text-white grid place-items-center">
        <div className="text-center space-y-4 p-6">
          <img src="/logo.gif" alt="Logo" className="w-36 h-36 mx-auto pixelated" />
          <h1 className="font-special text-3xl">You are whitelisted, Fucking Degen.</h1>
          <a href="https://x.com/platypussnft" className="underline">Follow @platypussnft</a>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-cover bg-center flex items-center">
      <form onSubmit={onSubmit} className="relative z-10 flex flex-col space-y-4 max-w-md w-full mx-auto p-6">
        {/* Animated GIF logo (slightly bigger) */}
        <img src="/logo.gif" alt="Logo" className="w-36 h-36 mx-auto mb-3 pixelated" />

        <h1 className="font-special text-3xl font-bold text-center">SECURE YOUR WHITELIST</h1>

        <div className="flex justify-center space-x-3">
          <a href="https://x.com/platypussnft" target="_blank" className="px-4 py-2 rounded bg-gray-800 hover:bg-gray-700">Follow</a>
          <a href="https://x.com/yourtweet" target="_blank" className="px-4 py-2 rounded bg-gray-800 hover:bg-gray-700">Like &amp; RT</a>
        </div>

        <input
          value={username}
          onChange={e=>setUsername(e.target.value)}
          type="text"
          placeholder="DROP YOUR X USERNAME"
          className="bg-gray-900 px-4 py-3 rounded outline-none focus:ring-2 focus:ring-gray-600"
        />
        <input
          value={wallet}
          onChange={e=>setWallet(e.target.value)}
          type="text"
          placeholder="DROP YOUR ADDRESS (0x...)"
          className="bg-gray-900 px-4 py-3 rounded outline-none focus:ring-2 focus:ring-gray-600"
        />
        <input
          value={password}
          onChange={e=>setPassword(e.target.value)}
          type="password"
          placeholder="ENTER PASSWORD"
          className="bg-gray-900 px-4 py-3 rounded outline-none focus:ring-2 focus:ring-gray-600"
        />

        <button disabled={loading} type="submit" className="font-special px-4 py-3 rounded bg-green-600 hover:bg-green-500 disabled:opacity-50">
          {loading ? 'Securing…' : 'Secure'}
        </button>

        {status && (
          <div className={`text-sm mt-1 ${status.ok ? 'text-green-400' : 'text-red-400'}`}>
            {status.ok ? 'Success.' : `Error: ${status.error || 'Something went wrong'}`}
          </div>
        )}
      </form>
    </div>
  );
}
