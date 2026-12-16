import EntityManager from "../components/EntityManager";
import { careSkillApi } from "../services/homeCareService";

export default function CareSkills() {
  return <EntityManager title="Care Skills" subtitle="Maintain the care services and skills your organization provides." api={careSkillApi}
    fields={[{name:"name",label:"Care skill name",required:true,placeholder:"e.g. Elderly Care"}]}
    columns={[{key:"name",label:"CARE SKILL"},{key:"id",label:"RECORD ID"}]}
    searchKeys={["name"]} />;
}
