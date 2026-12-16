import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, RefreshCw, Search } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Modal from "../components/Modal";
import { Feedback } from "../components/Feedback";
import { careNoteApi, recipientApi, homeVisitApi } from "../services/homeCareService";
import { getErrorMessage } from "../services/api";

export default function CareNotes(){
 const [recipients,setRecipients]=useState([]),[visits,setVisits]=useState([]),[notes,setNotes]=useState([]);
 const [selected,setSelected]=useState(""),[loading,setLoading]=useState(false),[error,setError]=useState(""),[success,setSuccess]=useState(""),[query,setQuery]=useState("");
 const [modal,setModal]=useState(false),[saving,setSaving]=useState(false),[form,setForm]=useState({homeVisitId:"",activityName:"",observations:"",durationMinutes:""});
 const loadBase=async()=>{try{const [r,v]=await Promise.all([recipientApi.list(),homeVisitApi.list()]);setRecipients(r.data);setVisits(v.data);}catch(e){setError(getErrorMessage(e));}};
 useEffect(()=>{loadBase();},[]);
 const loadNotes=async(nationalId)=>{if(!nationalId){setNotes([]);return;}setLoading(true);setError("");try{const res=await careNoteApi.byRecipient(nationalId);setNotes(res.data||[]);}catch(e){setError(getErrorMessage(e));}finally{setLoading(false);}};
 const recipient=recipients.find(r=>r.id===selected);
 useEffect(()=>{if(recipient?.nationalId)loadNotes(recipient.nationalId);else setNotes([]);},[selected,recipients.length]);
 const visitedVisits=useMemo(()=>visits.filter(v=>v.status==="VISITED"&&v.careRecipient?.id===selected),[visits,selected]);
 const filtered=notes.filter(n=>`${n.activityName} ${n.observations}`.toLowerCase().includes(query.toLowerCase()));
 const submit=async e=>{e.preventDefault();setSaving(true);setError("");try{await careNoteApi.create(form.homeVisitId,{activityName:form.activityName.trim(),observations:form.observations.trim(),durationMinutes:Number(form.durationMinutes)});setSuccess("Care note created successfully.");setModal(false);setForm({homeVisitId:"",activityName:"",observations:"",durationMinutes:""});await loadNotes(recipient.nationalId);}catch(e){setError(getErrorMessage(e));}finally{setSaving(false);}};
 const remove=async n=>{if(!window.confirm("Delete this care note?"))return;try{await careNoteApi.remove(n.id);setSuccess("Care note deleted.");await loadNotes(recipient.nationalId);}catch(e){setError(getErrorMessage(e));}};
 return <div className="page-wrap"><PageHeader title="Care Notes" subtitle="Review care activities and observations recorded during completed visits." action={<button className="btn btn-primary" disabled={!selected||visitedVisits.length===0} onClick={()=>setModal(true)}><Plus size={17}/> Add care note</button>}/><Feedback error={error} success={success}/>
 <section className="panel"><div className="note-filter"><label className="field"><span>Select care recipient to view notes</span><select value={selected} onChange={e=>{setSelected(e.target.value);setSuccess("");}}><option value="">Choose a care recipient</option>{recipients.map(r=><option key={r.id} value={r.id}>{r.firstName} {r.lastName} · {r.nationalId}</option>)}</select></label>{selected&&<div className="note-recipient"><strong>{recipient?.firstName} {recipient?.lastName}</strong><span>{notes.length} care notes · {visitedVisits.length} completed visits available</span></div>}</div>
 {selected&&<div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search notes..." value={query} onChange={e=>setQuery(e.target.value)}/></div><button className="btn btn-light btn-sm" onClick={()=>loadNotes(recipient.nationalId)}><RefreshCw size={15}/> Refresh</button></div>}
 {!selected?<div className="empty-state"><strong>Select a care recipient</strong><span>Care notes are retrieved using the recipient's national ID.</span></div>:loading?<div className="loading-state">Loading care notes...</div>:filtered.length===0?<div className="empty-state"><strong>No care notes found</strong><span>Notes are only available for home visits with VISITED status.</span></div>:<div className="notes-grid">{filtered.map(n=><article className="note-card" key={n.id}><div className="note-card-top"><span className="pill status-visited">{n.notedDate||"Care note"}</span><button className="icon-btn delete" onClick={()=>remove(n)} title="Delete note"><Trash2 size={16}/></button></div><h3>{n.activityName}</h3><p>{n.observations}</p><div className="note-meta"><span>{n.durationMinutes} minutes</span><span>{n.homeVisit?.careType||"Home visit"}</span></div></article>)}</div>}
 </section>
 {modal&&<Modal title="Add care note" onClose={()=>setModal(false)} wide><form className="form-body" onSubmit={submit}><label className="field"><span>Completed home visit *</span><select required value={form.homeVisitId} onChange={e=>setForm({...form,homeVisitId:e.target.value})}><option value="">Select a visited appointment</option>{visitedVisits.map(v=><option key={v.id} value={v.id}>{v.visitDate} · {v.careType} · {v.caregiver?.firstName} {v.caregiver?.lastName}</option>)}</select></label>
 <label className="field"><span>Activity name *</span><input required value={form.activityName} onChange={e=>setForm({...form,activityName:e.target.value})} placeholder="e.g. Medication assistance"/></label>
 <label className="field"><span>Observations *</span><textarea rows="4" required value={form.observations} onChange={e=>setForm({...form,observations:e.target.value})} placeholder="Describe the care provided and observations..."/></label>
 <label className="field"><span>Duration (minutes) *</span><input type="number" min="1" required value={form.durationMinutes} onChange={e=>setForm({...form,durationMinutes:e.target.value})}/></label>
 <p className="hint">The backend automatically records today's date and links this note to the selected visit. Only VISITED home visits are accepted.</p>
 <div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setModal(false)}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving?"Saving...":"Save care note"}</button></div></form></Modal>}
 </div>;
}
