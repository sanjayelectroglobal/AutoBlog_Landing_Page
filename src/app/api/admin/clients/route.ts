import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '../../../../lib/admin-auth';
import { readLeadsLog, recordLeadSubmission } from '../../../../lib/admin-store';

const SHEET_ID = '1whAWG4cE6ThP8wo3SY2ty_LTfT-AbdvMzDpyYzA6GM8';
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit?gid=0#gid=0`;
const SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`;

function parseCsv(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

export async function GET(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const q = (req.nextUrl.searchParams.get('q') || '').toLowerCase().trim();
  const sort = req.nextUrl.searchParams.get('sort') || 'desc';

  let headers: string[] = [];
  let rows: Array<{ id: string; rowNumber: number; values: string[]; record: Record<string, string> }> = [];
  let sheetTitle = 'AutoBlog Leads';
  let sourceMode: 'google_sheet' | 'local_log' = 'local_log';

  // Priority 1: Read JSON directly from Google Apps Script Webhook (doGet)
  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, { cache: 'no-store', redirect: 'follow' });
      const text = await res.text();
      if (res.ok && text.trim().startsWith('{')) {
        const json = JSON.parse(text);
        if (Array.isArray(json.headers) && Array.isArray(json.rows)) {
          sourceMode = 'google_sheet';
          if (json.title) sheetTitle = String(json.title);
          headers = json.headers.map((h: unknown) => String(h).trim());
          rows = json.rows
            .filter((r: unknown[]) => Array.isArray(r) && r.some((c) => String(c || '').trim() !== ''))
            .map((vals: unknown[], idx: number) => {
              const cleanVals = headers.map((_, hIdx) => {
                let s = String(vals[hIdx] ?? '').trim();
                if (s.startsWith("'")) s = s.slice(1);
                return s;
              });
              const record: Record<string, string> = {};
              headers.forEach((h, hIdx) => {
                record[h] = cleanVals[hIdx] ?? '';
              });
              return {
                id: `row_${idx + 2}`,
                rowNumber: idx + 2,
                values: cleanVals,
                record,
              };
            });
        }
      }
    } catch {
      // fall through to CSV export
    }
  }

  // Priority 2: Public CSV export if sheet is shared as "Anyone with the link can view"
  if (sourceMode !== 'google_sheet') {
    try {
      const res = await fetch(SHEET_CSV_URL, { cache: 'no-store' });
      const text = await res.text();
      if (res.ok && !text.trim().startsWith('<')) {
        const parsed = parseCsv(text).filter((r) => r.some((c) => c.trim() !== ''));
        if (parsed.length > 0) {
          sourceMode = 'google_sheet';
          headers = parsed[0];
          rows = parsed.slice(1).map((vals, idx) => {
            const cleanVals = vals.map((v) => (v.startsWith("'") ? v.slice(1) : v));
            const record: Record<string, string> = {};
            headers.forEach((h, hIdx) => {
              record[h] = cleanVals[hIdx] ?? '';
            });
            return {
              id: `row_${idx + 2}`,
              rowNumber: idx + 2,
              values: cleanVals,
              record,
            };
          });
        }
      }
    } catch {
      // fall through to local_log
    }
  }

  if (sourceMode === 'local_log') {
    headers = ['Timestamp', 'Name', 'Email', 'Mobile', 'Website', 'Message', 'Source'];
    const local = readLeadsLog();
    rows = local.map((l, idx) => {
      const values = [l.timestamp, l.name, l.email, l.mobile, l.website, l.message, l.source];
      const record: Record<string, string> = {};
      headers.forEach((h, hIdx) => {
        record[h] = values[hIdx] ?? '';
      });
      return {
        id: l.id,
        rowNumber: idx + 1,
        values,
        record,
      };
    });
  }

  const totalInSheet = rows.length;
  if (sort === 'desc' && sourceMode === 'google_sheet') {
    rows = [...rows].reverse();
  } else if (sort === 'asc' && sourceMode === 'local_log') {
    rows = [...rows].reverse();
  }

  if (q) {
    rows = rows.filter((row) =>
      row.values.some((cell) => cell.toLowerCase().includes(q))
    );
  }

  return NextResponse.json({
    title: sheetTitle,
    sheetId: SHEET_ID,
    sheetUrl: SHEET_URL,
    sourceMode,
    headers,
    rows,
    total: rows.length,
    totalInSheet,
    lastUpdated: new Date().toISOString(),
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const mobile = String(body?.mobile || '').trim();
    const website = String(body?.website || '').trim();
    const message = String(body?.message || '').trim();

    if (!name || !email || !mobile) {
      return NextResponse.json(
        { error: 'Name, email, and mobile are required.' },
        { status: 400 }
      );
    }

    const timestamp = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium',
    });

    const formattedMobile =
      mobile.startsWith('+') || mobile.startsWith('=') ? `'${mobile}` : mobile;

    let sheetSaved = false;
    const webhook = process.env.GOOGLE_SHEET_WEBHOOK_URL;
    if (webhook) {
      const sheetRes = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timestamp,
          name,
          email,
          mobile: formattedMobile,
          website: website || 'N/A',
          message: message || 'Manual Admin Entry',
          source: 'AutoBlog Admin Panel',
        }),
      });
      sheetSaved = sheetRes.ok;
    }

    recordLeadSubmission({
      name,
      email,
      mobile,
      website,
      message,
      source: 'admin',
      timestamp,
      sheetSaved,
      emailSent: false,
      dispatchMethod: 'manual',
    });

    return NextResponse.json({
      ok: true,
      sheetSaved,
      message: sheetSaved
        ? 'Client entry added to Google Sheet.'
        : 'Saved locally (Google Sheet webhook not reachable).',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to add client entry.' }, { status: 500 });
  }
}
