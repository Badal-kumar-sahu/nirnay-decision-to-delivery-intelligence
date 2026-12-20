import { NextResponse } from 'next/server';
import { getConfigStatus, resetWorkspaceState } from '@/lib/server/store';

export async function POST() {
  const workspace = resetWorkspaceState();
  const config = getConfigStatus();
  return NextResponse.json({ workspace, config });
}
