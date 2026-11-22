import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ owner: string; name: string }> }
) {
  const { owner, name } = await params;
  
  const { searchParams } = new URL(req.url);
  const contributorParam = searchParams.get('contributorId');
  // Reject malformed ids up front: binding a non-numeric string to an integer
  // column throws a DB error and used to surface as an opaque 500.
  const contributorId = contributorParam !== null ? Number(contributorParam) : null;
  if (contributorId !== null && (!Number.isInteger(contributorId) || contributorId <= 0)) {
    return NextResponse.json({ error: 'Invalid contributorId' }, { status: 400 });
  }

  try {
    // Public analytics endpoint: only serve public (non-installation) repos or
    // repos explicitly shared by their owner. Installation-tracked repos may be
    // private and must not be exposed here.
    const repoQuery = await sql`
      SELECT id FROM repositories
      WHERE owner = ${owner} AND name = ${name}
        AND (installation_id IS NULL OR public_enabled = true)
        AND is_active = true
    `;
    if (repoQuery.length === 0) return NextResponse.json({ error: 'Repo not found' }, { status: 404 });
    const repoId = repoQuery[0].id;

    let events;
    if (contributorId) {
      events = await sql`
        SELECT e.id, e.event_type, e.payload, e.created_at, e.classification, e.classified_at, e.diff_facts,
               c.username, c.avatar_url
        FROM github_events e
        JOIN github_contributors c ON e.contributor_id = c.id
        WHERE e.repo_id = ${repoId} AND e.contributor_id = ${contributorId}
        ORDER BY e.created_at DESC
        LIMIT 100
      `;
    } else {
      events = await sql`
        SELECT e.id, e.event_type, e.payload, e.created_at, e.classification, e.classified_at, e.diff_facts,
               c.username, c.avatar_url
        FROM github_events e
        JOIN github_contributors c ON e.contributor_id = c.id
        WHERE e.repo_id = ${repoId}
          AND c.username NOT ILIKE '%[bot]%'
        ORDER BY e.created_at DESC
        LIMIT 100
      `;
    }

    return NextResponse.json({ events });
  } catch (error) {
    console.error('Failed to fetch events:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
