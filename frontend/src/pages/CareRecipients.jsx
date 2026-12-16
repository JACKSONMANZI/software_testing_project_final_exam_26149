import EntityManager from "../components/EntityManager";
import { recipientApi } from "../services/homeCareService";

const fields = [
  {name:"firstName",label:"First name",required:true},
  {name:"lastName",label:"Last name",required:true},
  {name:"nationalId",label:"National ID",required:true},
  {name:"phone",label:"Phone number",required:true},
  {name:"address",label:"Address",required:true}
];

export default function CareRecipients() {
  return <EntityManager title="Care Recipients" subtitle="Manage the people receiving home-care services." api={recipientApi}
    fields={fields}
    columns={[
      {key:"firstName",label:"FIRST NAME"},{key:"lastName",label:"LAST NAME"},
      {key:"nationalId",label:"NATIONAL ID"},{key:"phone",label:"PHONE"},
      {key:"address",label:"ADDRESS"}
    ]} searchKeys={["firstName","lastName","nationalId","phone","address"]} />;
}
