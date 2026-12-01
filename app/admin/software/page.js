import SoftwareManager from "../../../components/admin/SoftwareManager";

export default function AdminSoftwarePage() {
  return (
    <>
      <h1>Software</h1>
      <p className="admin-sub">
        Every title on the shelves. Hide a title to take it off the store
        without deleting it; star it to feature it on the home page.
      </p>
      <SoftwareManager />
    </>
  );
}
