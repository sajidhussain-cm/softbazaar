import SubscribersList from "../../../components/admin/SubscribersList";

export default function AdminSubscribersPage() {
  return (
    <>
      <h1>Subscribers</h1>
      <p className="admin-sub">
        The newsletter list. The site collects addresses only — sending
        happens from whichever mail service you connect later.
      </p>
      <SubscribersList />
    </>
  );
}
