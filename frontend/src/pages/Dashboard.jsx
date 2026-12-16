import { useEffect, useState } from "react";
import { Users, UserRound, MapPin, CalendarCheck, ClipboardList, Clock3, RefreshCw } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Feedback } from "../components/Feedback";
import { dashboardApi, homeVisitApi } from "../services/homeCareService";
import { getErrorMessage } from "../services/api";

const cards=[
 ["careRecipients","Care recipients",UserRound,"purple"],
 ["caregivers","Caregivers",Users,"blue"],
 ["freeZones","Free zones",MapPin,"green"],
 ["visitsToday","Visits today",CalendarCheck,"orange"],
 ["requested","Requested visits",Clock3,"pink"],
 ["careNotes","Care notes",ClipboardList,"teal"]
];
export default function Dashboard(){
 const [summary,setSummary]=useState(null),[visits,setVisits]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const load=async()=>{setLoading(true);setError("");try{const [s,v]=await Promise.all([dashboardApi.summary(),homeVisitApi.list()]);setSummary(s.data);setVisits(v.data);}catch(e){setError(getErrorMessage(e));}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const recent=[...visits].sort((a,b)=>String(b.visitDate).localeCompare(String(a.visitDate))).slice(0,6);
 return <div className="page-wrap"><PageHeader title="Dashboard" subtitle="A clear overview of your home-care operations." action={<button className="btn btn-light" onClick={load}><RefreshCw size={16}/> Refresh overview</button>}/><Feedback error={error}/>
 {loading?<div className="panel loading-state">Loading dashboard summary...</div>:<>
 <div className="stats-grid">{cards.map(([key,label,Icon,color])=><article className="stat-card" key={key}><div className={`stat-icon ${color}`}><Icon size={21}/></div><div><span>{label}</span><strong>{summary?.[key]??0}</strong></div></article>)}</div>
 <section className="panel dashboard-table"><div className="panel-heading"><div><h2>Recent home visits</h2><p>Latest scheduled visits in the system</p></div><span className="muted">{visits.length} total</span></div>
 {recent.length===0?<div className="empty-state"><strong>No home visits yet</strong><span>Scheduled home visits will appear here.</span></div>:<div className="table-scroll"><table><thead><tr><th>VISIT DATE</th><th>CARE RECIPIENT</th><th>CAREGIVER</th><th>CARE TYPE</th><th>STATUS</th></tr></thead><tbody>{recent.map(v=><tr key={v.id}><td>{v.visitDate}</td><td>{v.careRecipient?.firstName} {v.careRecipient?.lastName}</td><td>{v.caregiver?.firstName} {v.caregiver?.lastName}</td><td>{v.careType}</td><td><span className={`pill status-${String(v.status).toLowerCase()}`}>{v.status}</span></td></tr>)}</tbody></table></div>}
 </section></>}
 </div>;
}
