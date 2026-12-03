import Link from "next/link";

export const metadata = { title: "Checking a dispensing pharmacy" };

export default function PharmacyChecks() {
  return <main className="rw-container rw-sub">
    <p className="rw-crumb"><Link href="/help/">Help center</Link> / Pharmacy checks</p>
    <h1>Checking a dispensing pharmacy</h1>
    <p className="rw-intro">Refillwell provides catalog listings and request tracking. Before purchasing prescription medicine, identify the pharmacy that would dispense it.</p>
    <div className="rw-decision-grid">
      <section><h2>Identify the pharmacy</h2><p>Ask for its registered name, physical address and licensing authority. Use the relevant regulator’s register to verify the details for your location.</p></section>
      <section><h2>Ask about prescription review</h2><p>Ask how the dispensing pharmacy checks prescriptions and how you can speak with its pharmacist. Keep prescriptions and personal medical information out of Refillwell’s catalog enquiry form.</p></section>
      <section><h2>For U.S. visitors</h2><p>The FDA provides a directory of state pharmacy boards and a guide to evaluating online pharmacies.</p><a href="https://www.fda.gov/drugs/besaferx-your-source-online-pharmacy-information/locate-state-licensed-online-pharmacy">Find a state pharmacy board</a><a href="https://www.fda.gov/drugs/besaferx-your-source-online-pharmacy-information/considering-online-pharmacy">Read the FDA guide</a></section>
    </div>
  </main>;
}
