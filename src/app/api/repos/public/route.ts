import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { sql } from '@/lib/db';
import { getPublicRepository } from '@/lib/github-api';

type ExistingRepoRow = {
  id: number;
  owner: string;
  name: string;
  installation_id: number | null;
  added_by_user_id: number | null;
};

// Resolve an already-known repo for this request: 409 when it is managed by the
// GitHub App or claimed by someone else, otherwise re-activate/adopt it for the
// requesting user (an explicit re-add clears a previous user removal).
async function resolveExistingRepo(existing: ExistingRepoRow, userId: number | string) {
  // Installation-tracked repos are managed through the GitHub App, not the
  // public-add flow. Returning 409 (instead of a silent success) keeps the
  // user from "adding" a repo that will never appear under their public list.
  if (existing.installation_id !== null) {
    return NextResponse.json(
      {
        error:
          'This repository is already tracked via the GitHub App installation — manage it from your GitHub App settings',
      },
      { status: 409 }
    );
  }

  // Already claimed by a different user: do not hand them a false success.
  if (
    existing.added_by_user_id !== null &&
    Number(existing.added_by_user_id) !== Number(userId)
  ) {
    return NextResponse.json({ error: 'Already tracked by another user' }, { status: 409 });
  }

  // Same user (or a legacy row with no owner): make it visible again. A
  // previous explicit removal is cleared because the user is re-adding it.
  await sql`
    UPDATE repositories
    SET added_by_user_id = COALESCE(added_by_user_id, ${userId}),
        is_active = true,
        user_removed_at = NULL
    WHERE id = ${existing.id}
  `;

  return NextResponse.json({
    repoId: existing.id,
    owner: existing.owner,
    name: existing.name,
    alreadyExists: true,
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { owner, name } = await req.json();
    if (!owner || !name) {
      return NextResponse.json({ error: 'Owner and name are required' }, { status: 400 });
    }

    // Use getPublicRepository which properly falls back to unauthenticated or GITHUB_TOKEN header
    // to fetch public repository data without triggering 403 Forbidden errors.
    // Fetch first so the authoritative github_repo_id is known before any write.
    const githubRepoData = await getPublicRepository(owner, name);

    if (!githubRepoData) {
      // GitHub could not confirm the repo (rate limit, outage, or private). If a
      // row already exists for this owner/name we can still resolve the request
      // from the DB instead of failing with a misleading 404. Owner/name are
      // case-insensitive on GitHub, so compare them that way.
      const knownRepo = (await sql`
        SELECT id, owner, name, installation_id, added_by_user_id
        FROM repositories
        WHERE lower(owner) = lower(${owner})
          AND lower(name) = lower(${name})
        ORDER BY id ASC
        LIMIT 1
      `) as ExistingRepoRow[];

      if (knownRepo.length === 0) {
        return NextResponse.json(
          { error: 'Public repository not found on GitHub or is private' },
          { status: 404 }
        );
      }

      return resolveExistingRepo(knownRepo[0], session.user.id);
    }

    const { id: github_repo_id, owner: { login: fetchedOwner }, name: fetchedName } = githubRepoData;

    // The UNIQUE key is github_repo_id (owner/name casing varies between GitHub
    // and stored rows), so detect existing rows by id rather than by name.
    const existingRepo = (await sql`
      SELECT id, owner, name, installation_id, added_by_user_id
      FROM repositories
      WHERE github_repo_id = ${github_repo_id}
      LIMIT 1
    `) as ExistingRepoRow[];

    if (existingRepo.length > 0) {
      return resolveExistingRepo(existingRepo[0], session.user.id);
    }

    // Default branch fallback if not provided
    const defaultBranch = githubRepoData.default_branch || 'main';

    // Insert into repositories with installation_id = NULL, scoped to the user
    const newRepo = await sql`
      INSERT INTO repositories (github_repo_id, owner, name, default_branch, is_active, added_by_user_id)
      VALUES (${github_repo_id}, ${fetchedOwner}, ${fetchedName}, ${defaultBranch}, true, ${session.user.id})
      RETURNING id, owner, name
    `;

    return NextResponse.json({
      repoId: newRepo[0].id,
      owner: newRepo[0].owner,
      name: newRepo[0].name,
      alreadyExists: false,
    });

  } catch (error) {
    // Race with a concurrent add: report the conflict instead of a 500.
    if ((error as { code?: string } | null)?.code === '23505') {
      return NextResponse.json(
        { error: 'This repository is already tracked — refresh your dashboard to see it' },
        { status: 409 }
      );
    }
    console.error('Failed to add public repo:', error);
    return NextResponse.json({ error: 'Failed to add repository' }, { status: 500 });
  }
}
