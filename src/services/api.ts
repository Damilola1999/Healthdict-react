// services/api.ts
export const API_BASE =
  "https://healthdict-node-js.onrender.com";

type QueryValue =
  | string
  | number
  | boolean
  | undefined;

interface RequestOptions extends RequestInit {
  params?: Record<string, QueryValue>;
  token?: string;
}

export async function request<
  T = unknown,
>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    params,
    headers,
    token,
    ...init
  } = options;

  const url = new URL(
    `${API_BASE}${path}`,
  );
  if (params) {
    Object.entries(params).forEach(
      ([key, value]) => {
        if (
          value !== undefined &&
          value !== null
        ) {
          url.searchParams.set(
            key,
            String(value),
          );
        }
      },
    );
  }

  const res = await fetch(
    url.toString(),
    {
      ...init,
      headers: {
        "Content-Type":
          "application/json",
        ...(headers as Record<
          string,
          string
        >),
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
      },
    },
  );

  if (!res.ok) {
    // The backend sends { message } on errors. Use that message.
    const data = await res
      .json()
      .catch(() => ({}));
    throw Object.assign(
      new Error(
        data.message || res.statusText,
      ),
      {
        status: res.status,
      },
    );
  }

  if (res.status === 204)
    return undefined as T;
  return res.json() as Promise<T>;
}

const get = <T>(
  path: string,
  params?: Record<string, QueryValue>,
  token?: string,
) =>
  request<T>(path, {
    method: "GET",
    params,
    token,
  });

const post = <T>(
  path: string,
  body: unknown,
  token?: string,
) =>
  request<T>(path, {
    method: "POST",
    body: JSON.stringify(body),
    token,
  });

export const api = { get, post };

/* ---------- Appointments (public) ---------- */

export interface AppointmentPayload {
  name: string;
  email: string;
  phone: string;
  type: string; // "Weight Management" | "Medical Nutrition Therapy" | "Health Meal Planning" | "Nutrition Education"
  notes?: string;
  date: string; // YYYY-MM-DD, e.g. "2026-12-10"
  time: string; // "9:00 AM" ... "4:30 PM"
}

export interface AppointmentResponse {
  message: string;
  id: string;
}

export interface BookedTimesResponse {
  date: string;
  booked: string[];
}

export const appointmentsApi = {
  // Status 409 = that slot was just taken
  create: (
    payload: AppointmentPayload,
  ) =>
    post<AppointmentResponse>(
      "/api/appointments",
      payload,
    ),

  // Times already taken on a date, to grey them out
  bookedTimes: (date: string) =>
    get<BookedTimesResponse>(
      "/api/appointments/booked",
      { date },
    ),
};

/* ---------- Contact (public) ---------- */

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  subject?: string; // the "Service of Interest" value
  message: string;
}

export const contactApi = {
  submit: (payload: ContactPayload) =>
    post<{ message: string }>(
      "/api/contact",
      payload,
    ),
};

/* ---------- Payments (Paystack) ---------- */

export interface PaymentInitResponse {
  authorization_url: string;
  reference: string;
}

export interface PaymentVerifyResponse {
  paid: boolean;
  amountNaira?: number;
  split?: unknown;
}

export const paymentsApi = {
  // amount is in naira. name and plan are optional and not used by the backend.
  initialize: (payload: {
    email: string;
    amount: number;
    name?: string;
    plan?: string;
  }) =>
    post<PaymentInitResponse>(
      "/api/paystack/initialize",
      payload,
    ),

  // The backend returns 400 when the payment is not successful, so this throws in that case.
  verify: (reference: string) =>
    get<PaymentVerifyResponse>(
      `/api/paystack/verify/${encodeURIComponent(reference)}`,
    ),
};

/* ---------- Admin ---------- */

export interface AdminLoginResponse {
  token: string;
  email: string;
}

export const adminApi = {
  // 401 = wrong email or password, 429 = too many attempts
  login: (
    email: string,
    password: string,
  ) =>
    post<AdminLoginResponse>(
      "/api/admin/login",
      { email, password },
    ),
};

/* ---------- Patient accounts ---------- */

export interface PatientAuthResponse {
  token: string;
  name: string;
  email: string;
}

export const patientsApi = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
  }) =>
    post<PatientAuthResponse>(
      "/api/patients/register",
      payload,
    ),

  login: (payload: {
    email: string;
    password: string;
  }) =>
    post<PatientAuthResponse>(
      "/api/patients/login",
      payload,
    ),
};

/* ---------- Documents (patient login required) ---------- */

export interface DocumentItem {
  _id: string;
  title: string;
  filename: string;
  size: number;
  createdAt: string;
}

export const documentsApi = {
  list: (token: string) =>
    get<{ documents: DocumentItem[] }>(
      "/api/documents",
      undefined,
      token,
    ),

  // Returns the PDF as a Blob, so the login token can be sent
  download: async (
    id: string,
    token: string,
  ): Promise<Blob> => {
    const res = await fetch(
      `${API_BASE}/api/documents/${id}/download`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    if (!res.ok) {
      throw Object.assign(
        new Error(
          "Could not download this file.",
        ),
        {
          status: res.status,
        },
      );
    }
    return res.blob();
  },
};

export default api;
