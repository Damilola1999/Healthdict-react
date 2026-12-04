import { API_BASE, request } from "./api";

export interface Appointment {
  _id: string;
  name: string;
  email: string;
  phone: string;
  type: string;
  notes: string;
  date: string; // YYYY-MM-DD
  time: string;
  status: "pending" | "confirmed" | "cancelled";
}

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface DocumentItem {
  _id: string;
  title: string;
  filename: string;
  size: number;
  createdAt: string;
}

// Admin API calls. Each takes the admin's token; a 401 means the session has ended.
export const adminDashboard = {
  listAppointments: (token: string, filter: { status?: string; date?: string }) =>
    request<{ appointments: Appointment[] }>("/api/admin/appointments", {
      token,
      params: { status: filter.status || undefined, date: filter.date || undefined },
    }),

  setAppointmentStatus: (token: string, id: string, status: Appointment["status"]) =>
    request(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ status }),
    }),

  deleteAppointment: (token: string, id: string) =>
    request(`/api/admin/appointments/${id}`, { method: "DELETE", token }),

  listMessages: (token: string, unreadOnly: boolean) =>
    request<{ messages: ContactMessage[]; unread: number }>("/api/admin/messages", {
      token,
      params: { unread: unreadOnly ? "true" : undefined },
    }),

  setMessageRead: (token: string, id: string, read: boolean) =>
    request(`/api/admin/messages/${id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ read }),
    }),

  deleteMessage: (token: string, id: string) =>
    request(`/api/admin/messages/${id}`, { method: "DELETE", token }),

  listDocuments: (token: string) =>
    request<{ documents: DocumentItem[] }>("/api/admin/documents", { token }),

  deleteDocument: (token: string, id: string) =>
    request(`/api/admin/documents/${id}`, { method: "DELETE", token }),
};

// Uploads need multipart form data, so they can't go through request() (which sends JSON).
export async function uploadDocument(token: string, title: string, file: File): Promise<void> {
  const form = new FormData();
  form.append("title", title);
  form.append("file", file);

  const res = await fetch(`${API_BASE}/api/admin/documents`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(data.message || "Upload failed."), { status: res.status });
  }
}

// request() puts the server's JSON body into the error text; pull out the message.
export function errorMessage(err: unknown): string {
  const e = err as Error;
  const match = e?.message?.match(/^API \d+: ([\s\S]*)$/);
  if (match) {
    try {
      const parsed = JSON.parse(match[1]);
      if (parsed.message) return parsed.message;
    } catch {
      /* not JSON */
    }
  }
  return e?.message || "Something went wrong.";
}

export function isUnauthorized(err: unknown): boolean {
  return (err as { status?: number })?.status === 401;
}
