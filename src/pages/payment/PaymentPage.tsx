import { useState } from "react";
import { useLocation } from "react-router-dom";
import PayButton from "./payment";
import "./PaymentPage.css";

const PLANS = [
  { name: "Basic", amountNaira: 60000 },
  { name: "Standard", amountNaira: 100000 },
  { name: "Premium", amountNaira: 150000 },
  { name: "Family", amountNaira: 200000 },
] as const;

// Name and email come from the booking form when the user arrives from it.
type PayerState = { name?: string; email?: string } | null;

export default function PaymentPage() {
  const location = useLocation();
  const payer = (location.state as PayerState) ?? {};
  const [planName, setPlanName] = useState<string>(PLANS[0].name);
  const [name, setName] = useState(payer.name ?? "");
  const [email, setEmail] = useState(payer.email ?? "");

  const plan = PLANS.find((p) => p.name === planName) ?? PLANS[0];
  const ready = name.trim() !== "" && email.trim() !== "";

  return (
    <section className="payment">
      <div className="payment__card">
        <h1 className="payment__title">Pay for your consultation</h1>

        <label className="payment__field">
          <span>Plan</span>
          <select value={planName} onChange={(e) => setPlanName(e.target.value)}>
            {PLANS.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name} — ₦{p.amountNaira.toLocaleString()}
              </option>
            ))}
          </select>
        </label>

        <label className="payment__field">
          <span>Full name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>

        <label className="payment__field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>

        {ready ? (
          <PayButton email={email.trim()} name={name.trim()} plan={plan.name} amountNaira={plan.amountNaira} />
        ) : (
          <p className="payment__hint">Enter your name and email to continue.</p>
        )}
      </div>
    </section>
  );
}
