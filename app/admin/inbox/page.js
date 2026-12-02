import InboxList from "../../../components/admin/InboxList";

export default function AdminInboxPage() {
  return (
    <>
      <h1>Inbox</h1>
      <p className="admin-sub">
        Everything visitors send from the storefront form — software
        requests, problem reports and general reviews. Reply from your own
        mailbox; the address they left is in the From column.
      </p>
      <InboxList />
    </>
  );
}
