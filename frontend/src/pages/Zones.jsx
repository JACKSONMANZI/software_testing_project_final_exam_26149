import EntityManager from "../components/EntityManager";
import { zoneApi } from "../services/homeCareService";

export default function Zones() {
  return <EntityManager title="Zones" subtitle="Create and manage the geographical service zones." api={zoneApi}
    fields={[{name:"zoneNumber",label:"Zone number",type:"number",required:true,min:1},{name:"name",label:"Zone name",required:true,placeholder:"e.g. Kigali Central"}]}
    columns={[{key:"zoneNumber",label:"ZONE NO."},{key:"name",label:"ZONE NAME"},{key:"id",label:"RECORD ID"}]}
    searchKeys={["name","zoneNumber"]} />;
}
