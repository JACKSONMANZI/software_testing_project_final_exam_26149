export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="page-header">
      <div><div className="eyebrow">HOME CARE CONNECT</div><h1>{title}</h1><p>{subtitle}</p></div>
      {action && <div className="header-actions">{action}</div>}
    </div>
  );
}
