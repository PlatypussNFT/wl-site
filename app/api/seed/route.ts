import { NextResponse, NextRequest } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';

export async function POST(req: NextRequest) {
  try {
    // Optional gate: require ADMIN_KEY if present
    const adminKey = process.env.ADMIN_KEY;
    const urlKey = req.nextUrl.searchParams.get('key') || '';
    if (adminKey && urlKey !== adminKey) {
      return NextResponse.json({ ok:false, error:'unauthorized' }, { status: 401 });
    }

    const scriptUrl = process.env.APPS_SCRIPT_URL;
    const scriptToken = process.env.APPS_SCRIPT_TOKEN;
    if (!scriptUrl || !scriptToken) {
      return NextResponse.json({ ok:false, error:'Missing APPS_SCRIPT_URL/APPS_SCRIPT_TOKEN' }, { status: 500 });
    }

    // Read the bundled seed json
    const filePath = path.join(process.cwd(), 'data', 'passwords.seed.json');
    const raw = await fs.readFile(filePath, 'utf-8');
    const items = JSON.parse(raw);

    // Post to Apps Script as "seed" op
    const res = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        op: 'seed',
        token: scriptToken,
        items
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok !== true) {
      return NextResponse.json({ ok:false, error: data?.error || 'Seed failed' }, { status: 400 });
    }
    return NextResponse.json({ ok:true, seeded: items.length });
  } catch (e:any) {
    return NextResponse.json({ ok:false, error: String(e) }, { status: 500 });
  }
}
