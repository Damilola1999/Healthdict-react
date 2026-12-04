import { useState } from "react";
import { paymentsApi } from "../../services/api";

export default function PayButton({
  email,
  name,
  plan,
  amountNaira,
}: {
  email: string;
  name: string;
  plan: string;
  amountNaira: number;
}) {
  const [loading, setLoading] =
    useState(false);
  const [error, setError] =
    useState("");

  const pay = async () => {
    setError("");
    setLoading(true);
    try {
      const res =
        await paymentsApi.initialize({
          email,
          name,
          plan,
          amount: amountNaira, // Naira; the backend converts to kobo
        });

      // Send the user to Paystack's hosted checkout
      window.location.href =
        res.authorization_url;
    } catch {
      setError(
        "Could not start payment. Please try again.",
      );
      setLoading(false);
    }
  };

   return (
    <>
      <button className="btn btn--primary" onClick={pay} disabled={loading}>
        {loading ? "Redirecting…" : `Pay ₦${amountNaira.toLocaleString()}`}
      </button>
      {error && <p className="form__status">{error}</p>}
    </>
  );
}



