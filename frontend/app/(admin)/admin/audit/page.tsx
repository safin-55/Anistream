import { serverApi, page } from '@/lib/server-api';
import type { AuditLog } from '@/lib/types';

export default async function AuditPage() {
  const logs = await serverApi<any>(
    '/admin/audit-logs?limit=50',
  ).then(page<AuditLog>);

  return (
    <div>
      <p className="eyebrow">Administration</p>

      <h1 className="mt-2 text-4xl font-black">
        Audit log
      </h1>

      <div className="surface mt-8 overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[var(--line)] text-xs uppercase text-[var(--lime)]">
            <tr>
              <th className="p-4">Action</th>
              <th className="p-4">Target</th>
              <th className="p-4">Actor</th>
              <th className="p-4">Time</th>
            </tr>
          </thead>

          <tbody>
            {logs.data.map((log) => (
              <tr
                key={log.id}
                className="border-b border-[var(--line)] last:border-0"
              >
                <td className="p-4">
                  {log.action}
                </td>

                <td className="p-4">
                  {log.targetType || 'system'} ·{' '}
                  {log.targetId?.slice(0, 8) || '—'}
                </td>

                <td className="p-4">
                  {log.actorId?.slice(0, 8) || 'system'}
                </td>

                <td className="p-4 muted">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}