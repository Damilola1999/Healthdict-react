import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  adminDashboard,
  errorMessage,
  isUnauthorized,
  uploadDocument,
  type DocumentItem,
} from "../../services/adminDashboard";
import { useAuth } from "../../auth/useAuth";

function formatSize(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export default function DocumentsPanel({ token }: { token: string }) {
  const { logout } = useAuth();
  const [items, setItems] = useState<DocumentItem[]>([]);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await adminDashboard.listDocuments(token);
      setItems(data.documents);
      setError("");
    } catch (err) {
      if (isUnauthorized(err)) return logout();
      setError(errorMessage(err));
    }
  }, [token, logout]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setUploadMsg("Uploading…");
    try {
      await uploadDocument(token, title, file);
      setUploadMsg("Uploaded. Users can now download it.");
      setTitle("");
      setFile(null);
      (e.target as HTMLFormElement).reset();
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return logout();
      setUploadMsg(errorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this PDF? It will disappear from the users' page too.")) return;
    try {
      await adminDashboard.deleteDocument(token, id);
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return logout();
      setError(errorMessage(err));
    }
  }

  return (
    <div className="admin__panel">
      <form className="admin__upload" onSubmit={handleUpload}>
        <label>
          <span>Title (optional)</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} disabled={uploading} />
        </label>
        <label>
          <span>PDF file (max 10 MB)</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            disabled={uploading}
          />
        </label>
        <button type="submit" disabled={!file || uploading}>
          {uploading ? "Uploading…" : "Upload PDF"}
        </button>
        {uploadMsg && <p className="admin__meta">{uploadMsg}</p>}
      </form>

      {error && <p className="admin__error" role="alert">{error}</p>}

      <div className="admin__tablewrap">
        <table className="admin__table">
          <thead>
            <tr>
              <th>Title</th>
              <th>File</th>
              <th>Size</th>
              <th>Uploaded</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={5}>No documents yet.</td>
              </tr>
            )}
            {items.map((d) => (
              <tr key={d._id}>
                <td>{d.title}</td>
                <td>{d.filename}</td>
                <td>{formatSize(d.size)}</td>
                <td>{new Date(d.createdAt).toLocaleDateString("en-GB")}</td>
                <td className="admin__actions">
                  <button type="button" className="danger" onClick={() => handleDelete(d._id)}>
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
