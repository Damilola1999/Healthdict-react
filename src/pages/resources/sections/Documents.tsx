import { useCallback, useEffect, useState } from "react";
import { documentsApi, type DocumentItem } from "../../../services/api";
import { useAuth } from "../../../auth/useAuth";
import "./Documents.css";

function formatSize(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

// Lists the PDFs the admin has uploaded, with a download button for each.
export default function Documents({ token }: { token: string }) {
  const { logout } = useAuth();
  const [items, setItems] = useState<DocumentItem[]>([]);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await documentsApi.list(token);
      setItems(data.documents);
      setError("");
    } catch (err) {
      if ((err as { status?: number }).status === 401) return logout();
      setError("Could not load the documents. Please try again later.");
    }
  }, [token, logout]);

  useEffect(() => {
    load();
  }, [load]);

  async function download(doc: DocumentItem) {
    setDownloading(doc._id);
    try {
      const blob = await documentsApi.download(doc._id, token);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = doc.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      if ((err as { status?: number }).status === 401) return logout();
      setError("Could not download this file. Please try again.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <section className="docs" aria-labelledby="docs-title">
      <h2 id="docs-title" className="docs__title">Downloads</h2>
      {error && <p className="docs__error" role="alert">{error}</p>}
      {!error && items.length === 0 && <p className="docs__empty">No documents yet. Check back soon.</p>}
      <ul className="docs__list">
        {items.map((d) => (
          <li key={d._id} className="docs__item">
            <div>
              <b>{d.title}</b>
              <span className="docs__meta">
                {formatSize(d.size)} · {new Date(d.createdAt).toLocaleDateString("en-GB")}
              </span>
            </div>
            <button
              type="button"
              className="docs__button"
              onClick={() => download(d)}
              disabled={downloading === d._id}
            >
              {downloading === d._id ? "Downloading…" : "Download PDF"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
