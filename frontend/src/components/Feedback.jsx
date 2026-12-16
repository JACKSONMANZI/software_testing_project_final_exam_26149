export function Feedback({ error, success }) {
  return <>
    {error && <div className="alert error" role="alert">{error}</div>}
    {success && <div className="alert success" role="status">{success}</div>}
  </>;
}
