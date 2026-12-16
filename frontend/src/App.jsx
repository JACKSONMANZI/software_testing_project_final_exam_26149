import { Routes, Route, useLocation } from "react-router-dom";
import { Bell, CircleHelp } from "lucide-react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import CareSkills from "./pages/CareSkills";
import Zones from "./pages/Zones";
import Caregivers from "./pages/Caregivers";
import CareRecipients from "./pages/CareRecipients";
import HomeVisits from "./pages/HomeVisits";
import CareNotes from "./pages/CareNotes";

const titles={"/":"Dashboard","/care-skills":"Care Skills","/zones":"Zones","/caregivers":"Caregivers","/care-recipients":"Care Recipients","/home-visits":"Home Visits","/care-notes":"Care Notes"};
export default function App(){
 const location=useLocation();
 return <div className="app-shell"><Sidebar/><main className="main-area">
  <header className="topbar"><div className="topbar-mobile-title">{titles[location.pathname]||"Home Care Connect"}</div><div className="topbar-spacer"/><button className="top-icon" title="Help"><CircleHelp size={19}/></button><button className="top-icon" title="Notifications"><Bell size={19}/></button><div className="profile"><div className="avatar">A</div><div><strong>Administrator</strong><span>System manager</span></div></div></header>
  <div className="content"><Routes>
   <Route path="/" element={<Dashboard/>}/><Route path="/care-skills" element={<CareSkills/>}/><Route path="/zones" element={<Zones/>}/><Route path="/caregivers" element={<Caregivers/>}/><Route path="/care-recipients" element={<CareRecipients/>}/><Route path="/home-visits" element={<HomeVisits/>}/><Route path="/care-notes" element={<CareNotes/>}/>
   <Route path="*" element={<div className="panel empty-state"><strong>Page not found</strong></div>}/>
  </Routes></div>
 </main></div>;
}
