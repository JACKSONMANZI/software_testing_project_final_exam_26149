import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search, RefreshCw, MapPin } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Modal from "../components/Modal";
import { Feedback } from "../components/Feedback";
import { caregiverApi, zoneApi, careSkillApi } from "../services/homeCareService";
import { getErrorMessage } from "../services/api";

export default function Caregivers() {
  const [rows,setRows]=useState([]), [zones,setZones]=useState([]), [skills,setSkills]=useState([]);
  const [loading,setLoading]=useState(true), [error,setError]=useState(""), [success,setSuccess]=useState("");
  const [query,setQuery]=useState(""), [modal,setModal]=useState(""), [editing,setEditing]=useState(null), [saving,setSaving]=useState(false);
  const [form,setForm]=useState({firstName:"",lastName:"",phone:"",zoneId:"",skillIds:[]}), [zoneChoice,setZoneChoice]=useState("");

  const load=async()=>{setLoading(true);setError("");try{
    const [c,z,s]=await Promise.all([caregiverApi.list(),zoneApi.list(),careSkillApi.list()]);
    setRows(c.data);setZones(z.data);setSkills(s.data);
  }catch(e){setError(getErrorMessage(e));}finally{setLoading(false);}};
  useEffect(()=>{load();},[]);
  const filtered=useMemo(()=>rows.filter(r=>`${r.firstName} ${r.lastName} ${r.phone} ${r.zone?.name||""}`.toLowerCase().includes(query.toLowerCase())),[rows,query]);
  const openCreate=()=>{setEditing(null);setForm({firstName:"",lastName:"",phone:"",zoneId:"",skillIds:[]});setModal("form");setError("");};
  const openEdit=(r)=>{setEditing(r);setForm({firstName:r.firstName||"",lastName:r.lastName||"",phone:r.phone||"",zoneId:"",skillIds:[]});setModal("form");setError("");};
  const submit=async e=>{e.preventDefault();setSaving(true);setError("");try{
    const payload={firstName:form.firstName.trim(),lastName:form.lastName.trim(),phone:form.phone.trim()};
    if(!editing){payload.zone=form.zoneId?{id:form.zoneId}:null;payload.careSkills=form.skillIds.map(id=>({id}));await caregiverApi.create(payload);setSuccess("Caregiver created successfully.");}
    else {await caregiverApi.update(editing.id,payload);setSuccess("Caregiver details updated. Use Assign zone to change the caregiver's zone.");}
    setModal("");await load();
  }catch(e){setError(getErrorMessage(e));}finally{setSaving(false);}};
  const remove=async r=>{if(!window.confirm(`Delete ${r.firstName} ${r.lastName}?`))return;try{await caregiverApi.remove(r.id);setSuccess("Caregiver deleted.");await load();}catch(e){setError(getErrorMessage(e));}};
  const assign=async e=>{e.preventDefault();setSaving(true);try{const z=zones.find(x=>x.id===zoneChoice);if(!z)throw new Error("Select a zone.");await caregiverApi.assignZone(editing.id,z.zoneNumber);setSuccess("Caregiver zone updated.");setModal("");await load();}catch(e){setError(getErrorMessage(e));}finally{setSaving(false);}};
  return <div className="page-wrap">
    <PageHeader title="Caregivers" subtitle="Manage care professionals, their skills and zone assignments." action={<button className="btn btn-primary" onClick={openCreate}><Plus size={17}/> Add caregiver</button>}/>
    <Feedback error={error} success={success}/>
    <section className="panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search caregivers..." value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="toolbar-right"><span className="muted">{filtered.length} records</span><button className="btn btn-light btn-sm" onClick={load}><RefreshCw size={15}/> Refresh</button></div></div>
    {loading?<div className="loading-state">Loading caregivers...</div>:filtered.length===0?<div className="empty-state"><strong>No caregivers found</strong><span>Add a caregiver to get started.</span></div>:
    <div className="table-scroll"><table><thead><tr><th>CAREGIVER</th><th>PHONE</th><th>ZONE</th><th>CARE SKILLS</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}>
      <td><strong>{r.firstName} {r.lastName}</strong><small className="cell-sub">{r.id}</small></td><td>{r.phone||"—"}</td><td>{r.zone?<span className="pill blue">Zone {r.zone.zoneNumber} · {r.zone.name}</span>:<span className="pill gray">Unassigned</span>}</td>
      <td>{r.careSkills?.length?r.careSkills.map(s=>s.name).join(", "):"—"}</td><td><div className="row-actions"><button className="icon-btn" title="Assign zone" onClick={()=>{setEditing(r);setZoneChoice("");setModal("zone");}}><MapPin size={16}/></button><button className="icon-btn edit" title="Edit" onClick={()=>openEdit(r)}><Pencil size={16}/></button><button className="icon-btn delete" title="Delete" onClick={()=>remove(r)}><Trash2 size={16}/></button></div></td>
    </tr>)}</tbody></table></div>}</section>
    {modal==="form"&&<Modal title={editing?"Edit caregiver":"Add caregiver"} onClose={()=>setModal("")} wide><form className="form-body" onSubmit={submit}>
      <div className="form-grid"><label className="field"><span>First name *</span><input required value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})}/></label><label className="field"><span>Last name *</span><input required value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})}/></label><label className="field"><span>Phone *</span><input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label>
      {!editing&&<label className="field"><span>Initial zone</span><select value={form.zoneId} onChange={e=>setForm({...form,zoneId:e.target.value})}><option value="">No zone assigned</option>{zones.filter(z=>!rows.some(r=>r.zone?.id===z.id)).map(z=><option key={z.id} value={z.id}>Zone {z.zoneNumber} · {z.name}</option>)}</select></label>}</div>
      {!editing&&<div className="field"><span>Care skills</span><div className="check-grid">{skills.map(s=><label key={s.id} className="check-option"><input type="checkbox" checked={form.skillIds.includes(s.id)} onChange={e=>setForm({...form,skillIds:e.target.checked?[...form.skillIds,s.id]:form.skillIds.filter(id=>id!==s.id)})}/>{s.name}</label>)}</div></div>}
      {editing&&<p className="hint">Your backend update endpoint changes the caregiver's name and phone only. Zone assignment is handled separately.</p>}
      <div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setModal("")}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving?"Saving...":editing?"Save changes":"Create caregiver"}</button></div>
    </form></Modal>}
    {modal==="zone"&&<Modal title={`Assign zone to ${editing?.firstName||""} ${editing?.lastName||""}`} onClose={()=>setModal("")}><form className="form-body" onSubmit={assign}><label className="field"><span>Available zone *</span><select required value={zoneChoice} onChange={e=>setZoneChoice(e.target.value)}><option value="">Select a free zone</option>{zones.filter(z=>!rows.some(r=>r.id!==editing?.id&&r.zone?.id===z.id)).map(z=><option key={z.id} value={z.id}>Zone {z.zoneNumber} · {z.name}</option>)}</select></label><p className="hint">A zone can be assigned to only one caregiver. The backend checks this rule too.</p><div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setModal("")}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving?"Assigning...":"Assign zone"}</button></div></form></Modal>}
  </div>;
}
