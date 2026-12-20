import { NextResponse } from 'next/server';
import { getConfigStatus, getWorkspaceState } from '@/lib/server/store';

export async function GET() {
  const workspace = getWorkspaceState();
  const config = getConfigStatus();
  return NextResponse.json({ workspace, config });
}
