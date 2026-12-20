'use client';

export default function WorkspaceError() {
  return (
    <main role="alert" className="mx-auto max-w-xl p-8">
      <h1 className="text-xl font-bold">NIRNAY could not open the workspace</h1>
      <p>Reload to retry. If this continues, check server logs and storage permissions. Preserve existing workspace files.</p>
      <button className="mt-4 rounded bg-slate-900 p-3 text-white" onClick={() => window.location.reload()}>Reload workspace</button>
    </main>
  );
}
