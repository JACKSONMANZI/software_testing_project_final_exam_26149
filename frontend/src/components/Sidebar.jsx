import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Heart, MapPin, Users, UserRound,
  CalendarDays, ClipboardList, Activity
} from "lucide-react";

const links = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Care Skills", to: "/care-skills", icon: Heart },
  { label: "Zones", to: "/zones", icon: MapPin },
  { label: "Caregivers", to: "/caregivers", icon: Users },
  { label: "Care Recipients", to: "/care-recipients", icon: UserRound },
  { label: "Home Visits", to: "/home-visits", icon: CalendarDays },
  { label: "Care Notes", to: "/care-notes", icon: ClipboardList }
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Heart size={22} fill="currentColor" /></div>
        <div><strong>Home Care</strong><span>CONNECT</span></div>
      </div>
      <div className="side-caption">WORKSPACE</div>
      <nav className="side-nav">
        {links.map(({ label, to, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <Icon size={19} strokeWidth={1.9} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="online-dot" />
        <div><strong>System online</strong><span>Home Care Connect</span></div>
      </div>
    </aside>
  );
}
