import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, RefreshCw, Search } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Modal from "../components/Modal";
import { Feedback } from "../components/Feedback";
import { homeVisitApi, recipientApi, caregiverApi } from "../services/homeCareService";
import { getErrorMessage } from "../services/api";

const statuses=["REQUESTED","ASSIGNED","VISITED","DECLINED"];
const nextStatuses={REQUESTED:["ASSIGNED","DECLINED"],ASSIGNED:["VISITED","DECLINED"],VISITED:[],DECLINED:[]};
const dateOnly=v=>v?String(v).slice(0,10):"—";
export default function HomeVisits(){
 const [rows,setRows]=useState([]),[recipients,setRecipients]=useState([]),[caregivers,setCaregivers]=useState([]);
 const [loading,setLoading]=useState(true),[error,setError]=useState(""),[success,setSuccess]=useState(""),[query,setQuery]=useState(""),[statusFilter,setStatusFilter]=useState("ALL");
 const [modal,setModal]=useState(false),[editing,setEditing]=useState(null),[saving,setSaving]=useState(false);
 const blank={visitDate:"",careType:"",hours:"1",careRecipientId:"",caregiverId:""};
 const [form,setForm]=useState(blank);
 const load=async()=>{setLoading(true);setError("");try{const [v,r,c]=await Promise.all([homeVisitApi.list(),recipientApi.list(),caregiverApi.list()]);setRows(v.data);setRecipients(r.data);setCaregivers(c.data);}catch(e){setError(getErrorMessage(e));}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const filtered=useMemo(()=>rows.filter(v=>(statusFilter==="ALL"||v.status===statusFilter)&&`${v.careType} ${v.careRecipient?.firstName||""} ${v.careRecipient?.lastName||""} ${v.caregiver?.firstName||""} ${v.caregiver?.lastName||""} ${v.status}`.toLowerCase().includes(query.toLowerCase())),[rows,statusFilter,query]);
 const openCreate=()=>{setEditing(null);setForm(blank);setModal(true);setError("");};
 const openEdit=v=>{setEditing(v);setForm({visitDate:dateOnly(v.visitDate),careType:v.careType||"",hours:String(v.hours??1),careRecipientId:v.careRecipient?.id||"",caregiverId:v.caregiver?.id||""});setModal(true);setError("");};
 const submit=async e=>{e.preventDefault();setSaving(true);setError("");try{const payload={visitDate:form.visitDate,careType:form.careType.trim(),hours:Number(form.hours),status:editing?.status||"REQUESTED",careRecipient:{id:form.careRecipientId},caregiver:{id:form.caregiverId}};if(editing){await homeVisitApi.update(editing.id,payload);setSuccess("Home visit updated.");}else{await homeVisitApi.create(payload);setSuccess("Home visit created.");}setModal(false);await load();}catch(e){setError(getErrorMessage(e));}finally{setSaving(false);}};
 const changeStatus=async(v,status)=>{if(!window.confirm(`Change visit status from ${v.status} to ${status}?`))return;try{await homeVisitApi.changeStatus(v.id,status);setSuccess(`Visit status changed to ${status}.`);await load();}catch(e){setError(getErrorMessage(e));}};
 const remove=async v=>{if(!window.confirm("Delete this home visit? Visits with care notes cannot be deleted."))return;try{await homeVisitApi.remove(v.id);setSuccess("Home visit deleted.");await load();}catch(e){setError(getErrorMessage(e));}};
 return <div className="page-wrap"><PageHeader title="Home Visits" subtitle="Schedule visits, assign caregivers and track visit progress." action={<button className="btn btn-primary" onClick={openCreate}><Plus size={17}/> Schedule visit</button>}/><Feedback error={error} success={success}/>
 <section className="panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search visits..." value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="toolbar-right"><select className="filter-select" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="ALL">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select><button className="btn btn-light btn-sm" onClick={load}><RefreshCw size={15}/> Refresh</button></div></div>
 {loading?<div className="loading-state">Loading home visits...</div>:filtered.length===0?<div className="empty-state"><strong>No home visits found</strong><span>Schedule a visit or adjust your filters.</span></div>:<div className="table-scroll"><table><thead><tr><th>DATE</th><th>CARE RECIPIENT</th><th>CAREGIVER</th><th>CARE TYPE</th><th>HOURS</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map(v=><tr key={v.id}><td>{dateOnly(v.visitDate)}</td><td><strong>{v.careRecipient?.firstName} {v.careRecipient?.lastName}</strong></td><td>{v.caregiver?`${v.caregiver.firstName} ${v.caregiver.lastName}`:"—"}</td><td>{v.careType}</td><td>{v.hours}</td><td><span className={`pill status-${String(v.status).toLowerCase()}`}>{v.status}</span></td><td><div className="row-actions"><button className="icon-btn edit" title="Edit visit" onClick={()=>openEdit(v)}><Pencil size={16}/></button>{nextStatuses[v.status]?.length>0&&<select className="mini-select" aria-label="Change visit status" defaultValue="" onChange={e=>{if(e.target.value)changeStatus(v,e.target.value);e.target.value="";}}><option value="">Move to...</option>{nextStatuses[v.status].map(s=><option key={s}>{s}</option>)}</select>}<button className="icon-btn delete" title="Delete visit" onClick={()=>remove(v)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>}</section>
 {modal&&<Modal title={editing?"Edit home visit":"Schedule home visit"} onClose={()=>setModal(false)} wide><form className="form-body" onSubmit={submit}><div className="form-grid">
 <label className="field"><span>Visit date *</span><input type="date" required value={form.visitDate} onChange={e=>setForm({...form,visitDate:e.target.value})}/></label>
 <label className="field"><span>Care type *</span><input required value={form.careType} onChange={e=>setForm({...form,careType:e.target.value})} placeholder="e.g. Elderly Care"/></label>
 <label className="field"><span>Hours *</span><input type="number" min="1" required value={form.hours} onChange={e=>setForm({...form,hours:e.target.value})}/></label>
 <label className="field"><span>Care recipient *</span><select required value={form.careRecipientId} onChange={e=>setForm({...form,careRecipientId:e.target.value})}><option value="">Select recipient</option>{recipients.map(r=><option key={r.id} value={r.id}>{r.firstName} {r.lastName} · {r.nationalId}</option>)}</select></label>
 <label className="field"><span>Caregiver *</span><select required value={form.caregiverId} onChange={e=>setForm({...form,caregiverId:e.target.value})}><option value="">Select caregiver</option>{caregivers.map(c=><option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}</select></label>
 </div>{editing&&<p className="hint">The current status ({editing.status}) is preserved here. Use the status control in the table to follow the allowed workflow.</p>}
 <div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setModal(false)}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving?"Saving...":editing?"Save changes":"Create visit"}</button></div></form></Modal>}
 </div>;
}
