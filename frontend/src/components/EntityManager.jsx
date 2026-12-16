import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search, RefreshCw } from "lucide-react";
import PageHeader from "./PageHeader";
import Modal from "./Modal";
import { Feedback } from "./Feedback";
import { getErrorMessage } from "../services/api";

export default function EntityManager({
  title, subtitle, api, fields, columns, searchKeys, toPayload = (v) => v,
  fromRecord = (r) => r, createLabel = "Add new", extraActions
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true); setError("");
    try { const res = await api.list(); setItems(Array.isArray(res.data) ? res.data : []); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => (searchKeys || columns.map(c => c.key)).some((key) => {
      const value = key.split(".").reduce((v, k) => v?.[k], item);
      return String(value ?? "").toLowerCase().includes(q);
    }));
  }, [items, query, searchKeys, columns]);

  const openCreate = () => {
    setEditing(null); setForm(Object.fromEntries(fields.map(f => [f.name, f.defaultValue ?? ""])));
    setError(""); setSuccess(""); setModal(true);
  };
  const openEdit = (item) => {
    setEditing(item); setForm(fromRecord(item)); setError(""); setSuccess(""); setModal(true);
  };
  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const payload = toPayload(form, editing);
      if (editing) await api.update(editing.id, payload); else await api.create(payload);
      setModal(false); setSuccess(editing ? "Record updated successfully." : "Record created successfully.");
      await load();
    } catch (e) { setError(getErrorMessage(e)); }
    finally { setSaving(false); }
  };
  const remove = async (item) => {
    if (!window.confirm(`Delete this ${title.toLowerCase()} record? This action cannot be undone.`)) return;
    setError(""); setSuccess("");
    try { await api.remove(item.id); setSuccess("Record deleted successfully."); await load(); }
    catch (e) { setError(getErrorMessage(e)); }
  };

  return <div className="page-wrap">
    <PageHeader title={title} subtitle={subtitle} action={<>
      {extraActions}
      <button className="btn btn-primary" onClick={openCreate}><Plus size={17} />{createLabel}</button>
    </>} />
    <Feedback error={error} success={success} />
    <section className="panel">
      <div className="toolbar">
        <div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={`Search ${title.toLowerCase()}...`} /></div>
        <div className="toolbar-right"><span className="muted">{filtered.length} records</span><button className="btn btn-light btn-sm" onClick={load}><RefreshCw size={15}/> Refresh</button></div>
      </div>
      {loading ? <div className="loading-state">Loading {title.toLowerCase()}...</div> :
       filtered.length === 0 ? <div className="empty-state"><div className="empty-icon">⌕</div><strong>No records found</strong><span>Add a record or change your search.</span></div> :
       <div className="table-scroll"><table><thead><tr>{columns.map(c => <th key={c.key}>{c.label}</th>)}<th className="actions-col">ACTIONS</th></tr></thead>
        <tbody>{filtered.map(item => <tr key={item.id}>{columns.map(c => <td key={c.key}>{c.render ? c.render(item) : c.key.split(".").reduce((v,k)=>v?.[k],item) ?? "—"}</td>)}
          <td><div className="row-actions"><button className="icon-btn edit" title="Edit" onClick={() => openEdit(item)}><Pencil size={16}/></button><button className="icon-btn delete" title="Delete" onClick={() => remove(item)}><Trash2 size={16}/></button></div></td>
        </tr>)}</tbody></table></div>}
    </section>
    {modal && <Modal title={editing ? `Edit ${title.slice(0,-1)}` : createLabel} onClose={() => setModal(false)}>
      <form className="form-body" onSubmit={submit}>
        {fields.map(field => <label className="field" key={field.name}><span>{field.label}{field.required && <b> *</b>}</span>
          {field.type === "textarea" ? <textarea required={field.required} rows={3} value={form[field.name] ?? ""} onChange={e=>setForm({...form,[field.name]:e.target.value})} placeholder={field.placeholder || ""}/> :
          field.type === "select" ? <select required={field.required} value={form[field.name] ?? ""} onChange={e=>setForm({...form,[field.name]:e.target.value})}><option value="">Select {field.label.toLowerCase()}</option>{field.options.map(o=><option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}</select> :
          <input type={field.type || "text"} required={field.required} min={field.min} value={form[field.name] ?? ""} onChange={e=>setForm({...form,[field.name]:e.target.value})} placeholder={field.placeholder || ""}/>}
        </label>)}
        <div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setModal(false)}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create record"}</button></div>
      </form>
    </Modal>}
  </div>;
}
