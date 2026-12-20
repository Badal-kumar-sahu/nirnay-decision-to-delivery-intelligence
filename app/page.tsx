import NirnayWorkspace from '@/components/NirnayWorkspace';
import { getConfigStatus, getWorkspaceState } from '@/lib/server/store';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const initialWorkspace = getWorkspaceState();
  const initialConfig = getConfigStatus();

  return (
    <NirnayWorkspace
      initialWorkspace={initialWorkspace}
      initialConfig={initialConfig}
    />
  );
}
