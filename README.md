# Secure Whitelist Site (Next.js + Tailwind)

Features:
- Headline: **SECURE YOUR WHITELIST**
- Buttons: **Follow** and **Like & RT**
- **X username** input (new, required)
- **Ethereum wallet** input (0x + 40 hex, required)
- **Password** input (required, rejects on wrong password)
- Saves to **Google Sheets** via Apps Script
- Uses **Special Elite** font via `next/font`
- Pixel-art logo used as **logo and page background**

## 1) Setup
```bash
npm i
cp .env.example .env.local
# OR edit the pre-filled .env.local if included
```

## 2) Google Sheet & Apps Script
Create a Sheet with headers: `timestamp | username | wallet | password_ok | ip`.

Apps Script (`Extensions -> Apps Script`) code:
```js
const TOKEN = 'REPLACE_WITH_RANDOM_LONG_TOKEN';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    if (data.token !== TOKEN) return ContentService.createTextOutput(JSON.stringify({ ok:false, error:'unauthorized' })).setMimeType(ContentService.MimeType.JSON);

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    const ts = new Date();
    sheet.appendRow([ts, data.username || '', data.wallet || '', data.password_ok ? 'TRUE' : 'FALSE', data.ip || '']);
    return ContentService.createTextOutput(JSON.stringify({ ok:true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok:false, error:String(err) })).setMimeType(ContentService.MimeType.JSON);
  }
}
```
Deploy: **Deploy -> New deployment -> Web app**, Execute as **Me**, access **Anyone**. Put the Web App URL into `APPS_SCRIPT_URL` and the same `TOKEN` into both your script and `.env.local` as `APPS_SCRIPT_TOKEN`.

## 3) Dev
```bash
npm run dev
```

## 4) Deploy to Vercel
- Import this repo in Vercel
- Add env vars:
  - `WHITELIST_PASSWORD` (e.g. `agent`)
  - `APPS_SCRIPT_URL` (from your Apps Script deployment)
  - `APPS_SCRIPT_TOKEN` (same `TOKEN` as in your script)
- Deploy

## Customization
- Replace `/public/logo.png` if you want a different asset
- Update X links in `app/apply/page.tsx`
```tsx
<a href="https://x.com/yourhandle">Follow</a>
<a href="https://x.com/yourtweet">Like & RT</a>
```


## ENS Support
- Users can paste **0x addresses** or an **ENS** like `vitalik.eth`.
- The server resolves ENS to an address using **viem** on **mainnet**.
- By default it uses the public RPC `https://cloudflare-eth.com`.  
  Optional: set `ETH_RPC_URL` in `.env.local` to your own RPC (Alchemy/Infura/etc.) for higher reliability.

## Multiple Passwords with Limited Uses (Google Sheets)
This project expects your Google Apps Script to manage passwords persistently in Sheets.

### Sheet Setup
- Main sheet (first tab) headers: `timestamp | username | wallet | password_ok | ip`
- Create a second tab named **Passwords** with headers:
```
password | remaining | active
```
Examples:
```
agent, 25, TRUE
alpha, 10, TRUE
beta, 5, FALSE
```

### Apps Script (paste in Extensions → Apps Script)
Replace your script with this and **Deploy → New deployment → Web app** (Execute as: Me, Access: Anyone).  
Set `TOKEN` to the same value as your `.env` `APPS_SCRIPT_TOKEN`.

```javascript
const TOKEN = 'REPLACE_WITH_YOUR_TOKEN'; // must match APPS_SCRIPT_TOKEN in your .env

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    if (data.token !== TOKEN) return json_({ ok:false, error:'unauthorized' });

    const op = String(data.op || 'submit');

    if (op === 'submit') {
      const username = (data.username || '').trim();
      const wallet = (data.wallet || '').trim();
      const password = (data.password || '').trim();
      const ip = data.ip || '';

      if (!username || !wallet || !password) {
        return json_({ ok:false, error:'missing fields' });
      }

      const ss = SpreadsheetApp.getActiveSpreadsheet();

      // --- validate/decrement password in Passwords sheet ---
      const passSheet = ss.getSheetByName('Passwords') || ss.insertSheet('Passwords');
      const passData = passSheet.getDataRange().getValues(); // header + rows
      if (passData.length < 2) return json_({ ok:false, error:'no passwords configured' });

      const header = passData[0];
      const idxPassword = header.indexOf('password');
      const idxRemaining = header.indexOf('remaining');
      const idxActive = header.indexOf('active');
      if (idxPassword === -1 || idxRemaining === -1 || idxActive === -1) {
        return json_({ ok:false, error:'Passwords sheet missing headers: password | remaining | active' });
      }

      let matchedRow = -1;
      for (let i = 1; i < passData.length; i++) {
        const row = passData[i];
        const p = String(row[idxPassword] || '').trim();
        const remaining = Number(row[idxRemaining] || 0);
        const active = String(row[idxActive]).toLowerCase() === 'true';
        if (p === password && active && remaining > 0) {
          matchedRow = i;
          break;
        }
      }
      if (matchedRow === -1) return json_({ ok:false, error:'invalid or expired password' });

      // decrement remaining
      const rowIndex = matchedRow + 1;              // 1-based row
      const remainingCol = idxRemaining + 1;        // 1-based col
      const currentRemaining = Number(passData[matchedRow][idxRemaining] || 0);
      passSheet.getRange(rowIndex, remainingCol).setValue(currentRemaining - 1);

      // --- append the submission to the first sheet ---
      const main = ss.getSheets()[0];
      main.appendRow([new Date(), username, wallet, 'TRUE', ip]);

      return json_({ ok:true });
    }

    return json_({ ok:false, error:'unknown op' });
  } catch (err) {
    return json_({ ok:false, error:String(err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
```

### Environment Variables
In your `.env.local` (and Vercel env):
```
APPS_SCRIPT_URL=YOUR_WEB_APP_URL
APPS_SCRIPT_TOKEN=YOUR_TOKEN         # must match TOKEN above
```
> Note: `WHITELIST_PASSWORD` is no longer used.

## Seed Passwords (from bundled file)
This project includes `data/passwords.seed.json` generated from your CSV.

To push them into your Google Sheet via Apps Script:
1) Ensure `.env.local` has your `APPS_SCRIPT_URL` and `APPS_SCRIPT_TOKEN`.
2) (Optional) Set `ADMIN_KEY=some_long_secret` in `.env.local`.
3) Run the dev server, then call:

**Local:**
```bash
curl -X POST "http://localhost:3000/api/seed?key=YOUR_ADMIN_KEY"
```

**Deployed:**
```bash
curl -X POST "https://YOUR_DOMAIN/api/seed?key=YOUR_ADMIN_KEY"
```

If `ADMIN_KEY` is not set, the endpoint will run without a key (not recommended for production).
# wl-site
