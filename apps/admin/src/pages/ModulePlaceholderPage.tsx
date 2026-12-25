export function ModulePlaceholderPage({
  title,
  milestone,
  description,
}: {
  title: string;
  milestone: string;
  description: string;
}) {
  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">{title}</h1>
          <p className="cms-page-subtitle">{description}</p>
        </div>
        <span className="cms-role-pill">Scheduled: {milestone}</span>
      </div>
      <div className="cms-card">
        <p style={{ margin: 0, color: 'var(--nht-muted)' }}>
          This CMS module route is RBAC-protected and wired into the Admin Shell. Full CRUD and
          publishing workflows will be implemented in <strong>{milestone}</strong>.
        </p>
      </div>
    </div>
  );
}
