import { NextRequest, NextResponse } from 'next/server';

// Strict Ethereum address format: 0x + 40 hex chars
const ETH_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;

export async function POST(req: NextRequest) {
  try {
    const { username, wallet, password } = await req.json();
    const ip = req.headers.get('x-forwarded-for') || 'unknown';

    const uname = String(username || '').trim();
    const w = String(wallet || '').trim();
    const pwd = String(password || '').trim();

    if (!uname) {
      return NextResponse.json({ ok:false, error:'X username required' }, { status: 400 });
    }
    if (!ETH_ADDRESS_REGEX.test(w)) {
      return NextResponse.json({ ok:false, error:'Invalid Ethereum address (use 0x...)' }, { status: 400 });
    }
    if (!pwd) {
      return NextResponse.json({ ok:false, error:'Password required' }, { status: 400 });
    }

    const scriptUrl = process.env.APPS_SCRIPT_URL;
    const scriptToken = process.env.APPS_SCRIPT_TOKEN;
    if (!scriptUrl || !scriptToken) {
      return NextResponse.json({ ok:false, error:'Server not configured (missing APPS_SCRIPT_URL/APPS_SCRIPT_TOKEN)' }, { status: 500 });
    }

    // Delegate to Apps Script: it will validate the password against the Passwords sheet,
    // decrement remaining uses, and append the submission row atomically.
    const res = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        op: 'submit',
        token: scriptToken,
        username: uname,
        wallet: w,
        password: pwd,
        ip
      })
    });

    const data = await res.json().catch(() => ({ ok:false }));
    if (!res.ok || !data.ok) {
      return NextResponse.json({ ok:false, error: data?.error || 'Submission failed' }, { status: 400 });
    }

    return NextResponse.json({ ok:true, saved:true });
  } catch (e:any) {
    return NextResponse.json({ ok:false, error:String(e) }, { status: 500 });
  }
}
