import { useCallback, useEffect, useState } from "react";
import { adminDashboard, errorMessage, isUnauthorized, type Appointment } from "../../services/adminDashboard";
import { useAuth } from "../../auth/useAuth";

const REFRESH_MS = 30000;

function formatDate(ymd: string) {
  return new Date(`${ymd}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AppointmentsPanel({ token }: { token: string }) {
  const { logout } = useAuth();
  const [items, setItems] = useState<Appointment[]>([]);
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState("");

  const load = useCallback(
    async (silent = false) => {
      try {
        const { appointments } = await adminDashboard.listAppointments(token, { status, date });
        setItems(appointments);
        setUpdated(new Date().toLocaleTimeString());
        setError("");
      } catch (err) {
        if (isUnauthorized(err)) return logout();
        if (!silent) setError(errorMessage(err));
      }
    },
    [token, status, date, logout],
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
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button type="button" onClick={() => load()}>Refresh</button>
        <span className="admin__meta">
          {items.length} appointment(s){updated && ` · updated ${updated}`}
        </span>
      </div>

      {error && <p className="admin__error" role="alert">{error}</p>}

      <div className="admin__tablewrap">
        <table className="admin__table">
          <thead>
            <tr>
              <th>When</th>
              <th>Name</th>
              <th>Contact</th>
              <th>Type</th>
              <th>Notes</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={7}>No appointments found.</td>
              </tr>
            )}
            {items.map((a) => (
              <tr key={a._id}>
                <td>
                  {formatDate(a.date)}
                  <br />
                  <b>{a.time}</b>
                </td>
                <td>{a.name}</td>
                <td>
                  {a.email}
                  <br />
                  {a.phone}
                </td>
                <td>{a.type}</td>
                <td>{a.notes || "—"}</td>
                <td>
                  <span className={`admin__badge admin__badge--${a.status}`}>{a.status}</span>
                </td>
                <td className="admin__actions">
                  {a.status !== "confirmed" && (
                    <button type="button" onClick={() => run(() => adminDashboard.setAppointmentStatus(token, a._id, "confirmed"))}>
                      Confirm
                    </button>
                  )}
                  {a.status !== "cancelled" && (
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => run(() => adminDashboard.setAppointmentStatus(token, a._id, "cancelled"))}
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      if (window.confirm("Delete this appointment? This cannot be undone.")) {
                        run(() => adminDashboard.deleteAppointment(token, a._id));
                      }
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
