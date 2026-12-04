import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, X } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../auth/useAuth";

const NAV = [
  { label: "Home", to: "/#home" },
  { label: "About", to: "/#about" },
  { label: "Services", to: "/#services" },
  { label: "Testimonials", to: "/#testimonials" },
  { label: "Book", to: "/book-appointment" },
  { label: "Resources", to: "/resources" },
  { label: "Contact", to: "/contact" },
];

// "Log in" when signed out, "Log out" when signed in
function AuthButton() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  if (!session) {
    return (
      <Link to="/auth" className="btn btn--solid header__cta">
        Log in
      </Link>
    );
  }

  return (
    <button
      type="button"
      className="btn btn--solid header__cta"
      onClick={() => {
        logout();
        navigate("/");
      }}
    >
      Log out
    </button>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const { session } = useAuth();

  useEffect(() => {
    if (!hash) return;
    document.querySelector(hash)?.scrollIntoView();
  }, [pathname, hash]);

  return (
    <header className="header">
      <div className="container header__inner">
        <Logo />
        <nav className={`nav ${open ? "nav--open" : ""}`} aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={pathname === item.to ? "active" : ""}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          {session?.role === "admin" && (
            <Link to="/admin" className={pathname === "/admin" ? "active" : ""}>
              Admin
            </Link>
          )}
          {open && (
            <>
              <button className="icon-btn" aria-label="Search" onClick={() => setOpen(false)}>
                <Search size={20} />
              </button>
            </>
          )}
        </nav>
        <button className="icon-btn" aria-label="Search">
          <Search size={20} />
        </button>
        <AuthButton />
        <button
          className="icon-btn header__burger"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
