import { useState } from "react";
import { useAuth } from "../../auth/useAuth";
import AppointmentsPanel from "./AppointmentsPanel";
import MessagesPanel from "./MessagesPanel";
import DocumentsPanel from "./DocumentsPanel";
import "./AdminDashboard.css";

type Tab = "appointments" | "messages" | "documents";

const TABS: { key: Tab; label: string }[] = [
  { key: "appointments", label: "Appointments" },
  { key: "messages", label: "Messages" },
  { key: "documents", label: "Documents" },
];

export default function AdminDashboard() {
  const { session } = useAuth();
  const [tab, setTab] = useState<Tab>("appointments");

  // Route guard in App.tsx makes sure only admins reach this page.
  if (!session) return null;

  return (
    <section className="admin">
      <h1 className="admin__title">Admin dashboard</h1>
      <p className="admin__meta">Signed in as {session.email}</p>

      <div className="admin__tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`admin__tab ${tab === t.key ? "admin__tab--active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "appointments" && <AppointmentsPanel token={session.token} />}
      {tab === "messages" && <MessagesPanel token={session.token} />}
      {tab === "documents" && <DocumentsPanel token={session.token} />}
    </section>
  );
}
