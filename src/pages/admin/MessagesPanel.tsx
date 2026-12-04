import { useCallback, useEffect, useState } from "react";
import { adminDashboard, errorMessage, isUnauthorized, type ContactMessage } from "../../services/adminDashboard";
import { useAuth } from "../../auth/useAuth";

const REFRESH_MS = 30000;

export default function MessagesPanel({ token }: { token: string }) {
  const { logout } = useAuth();
  const [items, setItems] = useState<ContactMessage[]>([]);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState("");

  const load = useCallback(
    async (silent = false) => {
      try {
        const data = await adminDashboard.listMessages(token, unreadOnly);
        setItems(data.messages);
        setUnread(data.unread);
        setError("");
      } catch (err) {
        if (isUnauthorized(err)) return logout();
        if (!silent) setError(errorMessage(err));
      }
    },
    [token, unreadOnly, logout],
  );

  useEffect(() => {
    load();
    const id = setInterval(() => load(true), REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  async function run(action: () => Promise<unknown>) {
    try {
      await action();
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return logout();
      setError(errorMessage(err));
    }
  }

  return (
    <div className="admin__panel">
      <div className="admin__toolbar">
        <select value={unreadOnly ? "unread" : "all"} onChange={(e) => setUnreadOnly(e.target.value === "unread")}>
          <option value="all">All messages</option>
          <option value="unread">Unread only</option>
        </select>
        <button type="button" onClick={() => load()}>Refresh</button>
        <span className="admin__meta">
          {items.length} message(s){unread > 0 && ` · ${unread} unread`}
        </span>
      </div>

      {error && <p className="admin__error" role="alert">{error}</p>}

      {items.length === 0 && <p>No messages yet.</p>}

      {items.map((m) => (
        <article key={m._id} className={`admin__message ${m.read ? "" : "admin__message--unread"}`}>
          <div className="admin__message-head">
            <div>
              <b>{m.subject || "(no subject)"}</b>
              {!m.read && <span className="admin__badge admin__badge--pending">new</span>}
              <div className="admin__meta">
                {m.name} · {m.email}
                {m.phone && ` · ${m.phone}`} · {new Date(m.createdAt).toLocaleString("en-GB")}
              </div>
            </div>
            <div className="admin__actions">
              <button
                type="button"
                className="secondary"
                onClick={() => run(() => adminDashboard.setMessageRead(token, m._id, !m.read))}
              >
                {m.read ? "Mark unread" : "Mark read"}
              </button>
              <button
                type="button"
                className="danger"
                onClick={() => {
                  if (window.confirm("Delete this message? This cannot be undone.")) {
                    run(() => adminDashboard.deleteMessage(token, m._id));
                  }
                }}
              >
                Delete
              </button>
            </div>
          </div>
          <p className="admin__message-body">{m.message}</p>
        </article>
      ))}
    </div>
  );
}
