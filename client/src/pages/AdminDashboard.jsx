import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  UserPlus,
  Settings,
  Sun,
  Moon,
  Calendar,
  Users,
  BarChart2,
  PlusCircle,
  RotateCw,
  ExternalLink,
  LogOut,
  Shield,
  ChevronRight,
  X,
  Eye,
  EyeOff,
  Trash2,
  KeyRound,
  AlertTriangle,
} from "lucide-react";

const SERVER_URL = "http://localhost:5000";

// ─── Sidebar ───────────────────────────────────────────────────────────────────
const Sidebar = ({ activePage, setActivePage, darkMode, toggleDarkMode }) => {
  const navItems = [
    { id: "home", icon: Home, label: "Home" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];
  const [isLight, setIsLight] = useState(false);
  const toggleTheme = () => {
    setIsLight(!isLight);
    document.documentElement.classList.toggle("light-mode");
  };

  return (
    <aside
      className="fixed left-0 top-0 h-full w-16 flex flex-col items-center py-6 gap-2 z-50 border-r"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      {/* Logo mark */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center mb-4 font-black text-xs"
        style={{
          backgroundColor: "var(--color-accent)",
          color: "var(--color-bg)",
          fontFamily: "'Roboto', sans-serif",
        }}
      >
        KS
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActivePage(id)}
            title={label}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
            style={{
              backgroundColor:
                activePage === id ? "var(--color-accent)" : "transparent",
              color:
                activePage === id ? "var(--color-bg)" : "var(--color-muted)",
            }}
          >
            <Icon size={18} />
          </button>
        ))}
      </nav>

      <button
        onClick={toggleTheme}
        className="w-10 h-10 rounded-xl flex items-center justify-center transition-all rounded-full bg-ky-surface border border-ky-border hover:border-ky-button-primary transition-all z-50 hover:scale-110 active:scale-95"
        style={{ color: "var(--color-muted)" }}
      >
        {isLight ? <Moon size={20} /> : <Sun size={20} />}
      </button>
    </aside>
  );
};

// ─── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, accent = false }) => (
  <div
    className="flex items-center gap-3 px-4 py-3 rounded-2xl border"
    style={{
      backgroundColor: accent ? "var(--color-accent)" : "var(--color-surface)",
      borderColor: accent ? "transparent" : "var(--color-border)",
      color: accent ? "var(--color-bg)" : "var(--color-text)",
      fontFamily: "'Roboto', sans-serif",
    }}
  >
    <div
      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
      style={{
        backgroundColor: accent ? "rgba(0,0,0,0.15)" : "var(--color-bg)",
        color: accent ? "var(--color-bg)" : "var(--color-accent)",
      }}
    >
      <Icon size={18} />
    </div>
    <div className="min-w-0">
      <p
        className="text-[10px] font-bold uppercase tracking-widest leading-none truncate"
        style={{
          opacity: accent ? 0.75 : undefined,
          color: accent ? "var(--color-bg)" : "var(--color-muted)",
        }}
      >
        {label}
      </p>
      <p className="text-xl font-black leading-tight mt-0.5">{value}</p>
    </div>
  </div>
);

// ─── Rerun Modal ───────────────────────────────────────────────────────────────
const RerunModal = ({ event, onClose, onConfirm, loading }) => {
  const [allowNew, setAllowNew] = useState(true);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className="w-full max-w-md rounded-3xl border p-8 shadow-2xl"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
          fontFamily: "'Roboto', sans-serif",
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2
            className="text-lg font-black uppercase tracking-tight"
            style={{ color: "var(--color-text)" }}
          >
            Reactivate Event
          </h2>
          <button onClick={onClose} style={{ color: "var(--color-muted)" }}>
            <X size={20} />
          </button>
        </div>

        <p
          className="text-sm font-medium mb-6"
          style={{ color: "var(--color-muted)" }}
        >
          Reactivating{" "}
          <span className="font-black" style={{ color: "var(--color-text)" }}>
            {event?.displayName || event?.name}
          </span>
          . Choose how previous registrations are handled.
        </p>

        <div
          className="rounded-2xl p-5 mb-6"
          style={{ backgroundColor: "var(--color-bg)" }}
        >
          <p
            className="text-xs font-black uppercase tracking-widest mb-4"
            style={{ color: "var(--color-muted)" }}
          >
            Allow new registrations?
          </p>
          <div className="flex gap-3">
            {[true, false].map((val) => (
              <button
                key={String(val)}
                onClick={() => setAllowNew(val)}
                className="flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all"
                style={{
                  backgroundColor:
                    allowNew === val
                      ? "var(--color-accent)"
                      : "var(--color-border)",
                  color:
                    allowNew === val ? "var(--color-bg)" : "var(--color-muted)",
                }}
              >
                {val ? "Yes" : "No"}
              </button>
            ))}
          </div>
          <p
            className="text-[10px] font-bold mt-3"
            style={{ color: "var(--color-muted)" }}
          >
            {allowNew
              ? "All guests may register again in the new session."
              : "Previously registered guests will remain locked."}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => onConfirm(allowNew)}
            disabled={loading}
            className="flex-1 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all disabled:opacity-50"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-bg)",
            }}
          >
            {loading ? "Processing..." : "Confirm Reactivation"}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-4 rounded-2xl font-bold text-sm border transition-all"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-muted)",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Password Modal ─────────────────────────────────────────────────────────────
const PasswordModal = ({ username, onClose, onConfirm }) => {
  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!pw1 || !pw2) return setError("Both fields are required.");
    if (pw1 !== pw2) return setError("Passwords do not match.");
    if (pw1.length < 6) return setError("Minimum 6 characters.");
    setError("");
    setLoading(true);
    await onConfirm(username, pw1);
    setLoading(false);
  };

  const inputStyle = {
    backgroundColor: "var(--color-bg)",
    borderColor: "var(--color-border)",
    color: "var(--color-text)",
    fontFamily: "'Roboto', sans-serif",
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className="w-full max-w-sm rounded-3xl border p-8 shadow-2xl"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
          fontFamily: "'Roboto', sans-serif",
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2
            className="text-lg font-black uppercase tracking-tight"
            style={{ color: "var(--color-text)" }}
          >
            Update Password
          </h2>
          <button onClick={onClose} style={{ color: "var(--color-muted)" }}>
            <X size={20} />
          </button>
        </div>
        <p
          className="text-xs font-bold mb-6"
          style={{ color: "var(--color-muted)" }}
        >
          Setting new password for{" "}
          <span style={{ color: "var(--color-accent)" }}>{username}</span>
        </p>

        <div className="space-y-3 mb-4">
          {[
            { val: pw1, set: setPw1, label: "New Password" },
            { val: pw2, set: setPw2, label: "Confirm Password" },
          ].map(({ val, set, label }) => (
            <div key={label} className="relative">
              <input
                type={show ? "text" : "password"}
                placeholder={label}
                value={val}
                onChange={(e) => set(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border text-sm outline-none focus:border-[var(--color-accent)] transition-colors pr-10"
                style={inputStyle}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: "var(--color-muted)" }}
              >
                {show ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          ))}
        </div>

        {error && (
          <p className="text-red-500 text-xs font-bold mb-4">{error}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all disabled:opacity-50"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "var(--color-bg)",
          }}
        >
          {loading ? "Saving..." : "Update Password"}
        </button>
      </div>
    </div>
  );
};

// ─── Remove Confirm Modal ──────────────────────────────────────────────────────
const RemoveModal = ({ username, onClose, onConfirm }) => {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    await onConfirm(username);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className="w-full max-w-sm rounded-3xl border p-8 shadow-2xl text-center"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
          fontFamily: "'Roboto', sans-serif",
        }}
      >
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
          style={{ backgroundColor: "rgba(239,68,68,0.1)", color: "#ef4444" }}
        >
          <AlertTriangle size={28} />
        </div>
        <h2
          className="text-lg font-black uppercase tracking-tight mb-2"
          style={{ color: "var(--color-text)" }}
        >
          Remove Admin?
        </h2>
        <p
          className="text-sm font-medium mb-8"
          style={{ color: "var(--color-muted)" }}
        >
          Are you sure you want to remove{" "}
          <span className="font-black text-red-400">{username}</span>? This
          action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="flex-1 py-4 rounded-2xl font-black text-sm uppercase tracking-wider disabled:opacity-50 transition-all"
            style={{ backgroundColor: "#ef4444", color: "#fff" }}
          >
            {loading ? "Removing..." : "Yes, Remove"}
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-4 rounded-2xl font-bold text-sm border transition-all"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-muted)",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
const AddAdminModal = ({ onClose, onConfirm }) => {
  const [username, setUsername] = useState("");
  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!username.trim()) return setError("Username is required.");
    if (!pw1 || !pw2) return setError("Both password fields are required.");
    if (pw1 !== pw2) return setError("Passwords do not match.");
    if (pw1.length < 6) return setError("Minimum 6 characters for password.");

    setError("");
    setLoading(true);
    await onConfirm(username.trim(), pw1);
    setLoading(false);
  };

  const inputStyle = {
    backgroundColor: "var(--color-bg)",
    borderColor: "var(--color-border)",
    color: "var(--color-text-base)",
    fontFamily: "'Roboto', sans-serif",
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div
        className="w-full max-w-sm rounded-[32px] border p-8 shadow-2xl animate-in zoom-in-95 duration-300"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
          fontFamily: "'Roboto', sans-serif",
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2
            className="text-lg font-black uppercase tracking-tight"
            style={{ color: "var(--color-text-base)" }}
          >
            Add New Admin
          </h2>
          <button
            onClick={onClose}
            className="hover:opacity-70 transition-opacity"
            style={{ color: "var(--color-text-muted)" }}
          >
            <X size={20} />
          </button>
        </div>

        <p
          className="text-xs font-bold mb-6"
          style={{ color: "var(--color-text-muted)" }}
        >
          Create a new administrator account with full system access.
        </p>

        <div className="space-y-3 mb-4">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
            className="w-full px-4 py-3 rounded-xl border text-sm outline-none focus:border-[var(--color-accent)] transition-colors placeholder:opacity-50"
            style={inputStyle}
          />

          {[
            { val: pw1, set: setPw1, label: "Password" },
            { val: pw2, set: setPw2, label: "Confirm Password" },
          ].map(({ val, set, label }) => (
            <div key={label} className="relative">
              <input
                type={show ? "text" : "password"}
                placeholder={label}
                value={val}
                onChange={(e) => set(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border text-sm outline-none focus:border-[var(--color-accent)] transition-colors pr-10 placeholder:opacity-50"
                style={inputStyle}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-70 transition-opacity"
                style={{ color: "var(--color-text-muted)" }}
              >
                {show ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          ))}
        </div>

        {error && (
          <p className="text-red-500 text-xs font-bold mb-4 bg-red-500/10 p-2 rounded-lg border border-red-500/20">
            {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all disabled:opacity-50 active:scale-[0.98] shadow-lg mt-2"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "var(--color-bg)",
          }}
        >
          {loading ? "Creating..." : "Create Account"}
        </button>
      </div>
    </div>
  );
};

// ─── Settings Page ─────────────────────────────────────────────────────────────
const SettingsPage = () => {
  const [users, setUsers] = useState([]);
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchUsers = () =>
    fetch(`${SERVER_URL}/api/admin/users`)
      .then((r) => r.json())
      .then(setUsers)
      .catch(console.error);

  useEffect(() => {
    fetchUsers();
  }, []);
  // 👇 2. ADD THE HANDLER FUNCTION
  const handleAddAdmin = async (newUsername, newPassword) => {
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: newUsername, password: newPassword }),
      });
      const data = await res.json();

      if (res.ok) {
        setIsAddModalOpen(false); // Close the modal
        fetchUsers(); // Refresh the table to show the new user
      } else {
        alert(data.error || "Failed to create new admin.");
      }
    } catch (err) {
      console.error(err);
      alert("Network Error: Could not reach the server.");
    }
  };

  const handleUpdatePassword = async (username, newPassword) => {
    const res = await fetch(`${SERVER_URL}/api/admin/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, newPassword }),
    });
    if (res.ok) {
      setPasswordTarget(null);
      alert("Password updated successfully.");
    } else {
      alert("Failed to update password.");
    }
  };

  const handleRemove = async (username) => {
    const res = await fetch(`${SERVER_URL}/api/admin/remove-user`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    const data = await res.json();
    if (res.ok) {
      setRemoveTarget(null);
      fetchUsers();
    } else {
      alert(data.error || "Failed to remove user.");
    }
  };

  const cellStyle = {
    color: "var(--color-muted)",
    borderColor: "var(--color-border)",
    fontFamily: "'Roboto', sans-serif",
  };

  return (
    <div className="min-h-full" style={{ fontFamily: "'Roboto', sans-serif" }}>
      {/* 👇 3. UPDATE THE HEADER TO INCLUDE THE BUTTON */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1
            className="text-2xl font-black uppercase tracking-tight mb-1"
            style={{ color: "var(--color-text-base)" }}
          >
            Settings
          </h1>
          <p
            className="text-xs font-bold"
            style={{ color: "var(--color-text-muted)" }}
          >
            Manage administrator accounts
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm uppercase tracking-widest transition-all active:scale-[0.98] shadow-sm hover:opacity-90"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "var(--color-bg)",
          }}
        >
          <UserPlus size={16} /> Add Admin
        </button>
      </div>

      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        {/* Table header */}
        <div
          className="flex px-6 py-3 border-b"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-bg)",
          }}
        >
          <p
            className="flex-1 text-[10px] font-black uppercase tracking-widest"
            style={{ color: "var(--color-muted)" }}
          >
            Username
          </p>
          <p
            className="w-48 text-[10px] font-black uppercase tracking-widest text-right"
            style={{ color: "var(--color-muted)" }}
          >
            Actions
          </p>
        </div>

        {/* Rows */}
        {users.length === 0 ? (
          <div
            className="px-6 py-10 text-center text-sm font-medium"
            style={{ color: "var(--color-muted)" }}
          >
            No admin accounts found.
          </div>
        ) : (
          users.map((u, i) => (
            <div
              key={u.id}
              className="flex items-center px-6 py-4 border-b last:border-0"
              style={{ borderColor: "var(--color-border)" }}
            >
              <div className="flex-1 flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black"
                  style={{
                    backgroundColor: "var(--color-accent)",
                    color: "var(--color-bg)",
                  }}
                >
                  {u.username[0].toUpperCase()}
                </div>
                <div>
                  <p
                    className="font-bold text-sm"
                    style={{ color: "var(--color-text)" }}
                  >
                    {u.username}
                  </p>
                  <p
                    className="text-[10px] font-medium"
                    style={{ color: "var(--color-muted)" }}
                  >
                    Created {new Date(u.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="w-48 flex gap-2 justify-end">
                <button
                  onClick={() => setPasswordTarget(u.username)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                  style={{
                    borderColor: "var(--color-border)",
                    color: "var(--color-muted)",
                  }}
                >
                  <KeyRound size={12} /> Update
                </button>
                <button
                  onClick={() => setRemoveTarget(u.username)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all hover:border-red-500 hover:text-red-500"
                  style={{
                    borderColor: "var(--color-border)",
                    color: "var(--color-muted)",
                  }}
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {isAddModalOpen && (
        <AddAdminModal
          onClose={() => setIsAddModalOpen(false)}
          onConfirm={handleAddAdmin}
        />
      )}
      {passwordTarget && (
        <PasswordModal
          username={passwordTarget}
          onClose={() => setPasswordTarget(null)}
          onConfirm={handleUpdatePassword}
        />
      )}
      {removeTarget && (
        <RemoveModal
          username={removeTarget}
          onClose={() => setRemoveTarget(null)}
          onConfirm={handleRemove}
        />
      )}
    </div>
  );
};

// ─── Home Page ─────────────────────────────────────────────────────────────────
const HomePage = ({ navigate }) => {
  const [oldEvents, setOldEvents] = useState([]);
  const [globalStats, setGlobalStats] = useState({
    totalEvents: 0,
    allTimeGuests: 0,
    avgTurnout: "—",
  });
  const [rerunTarget, setRerunTarget] = useState(null);
  const [rerunLoading, setRerunLoading] = useState(false);

  useEffect(() => {
    // Fetch old events
    fetch(`${SERVER_URL}/api/admin/old-events`)
      .then((r) => r.json())
      .then((data) => {
        const events = data.events || [];
        setOldEvents(events);
        setGlobalStats((prev) => ({ ...prev, totalEvents: events.length }));
      });

    // Fetch stats for all-time guests and turnout
    fetch(`${SERVER_URL}/api/admin/stats`)
      .then((r) => r.json())
      .then((data) => {
        setGlobalStats((prev) => ({
          ...prev,
          allTimeGuests: data.attendees ?? 0,
          avgTurnout: data.percentQuota != null ? `${data.percentQuota}%` : "—",
        }));
      });
  }, []);

  const handleConfirmRerun = async (allowNew) => {
    if (!rerunTarget) return;
    setRerunLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/rerun-old-event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: rerunTarget.name,
          allowNewRegistrations: allowNew,
        }),
      });
      if (res.ok) {
        navigate("/admin/event-monitor");
      } else {
        const err = await res.json();
        alert(err.error || "Rerun failed.");
      }
    } catch {
      alert("Server connection failed.");
    } finally {
      setRerunLoading(false);
      setRerunTarget(null);
    }
  };

  const statsCards = [
    {
      icon: Calendar,
      label: "Total Events Hosted",
      value: globalStats.totalEvents,
    },
    {
      icon: Users,
      label: "All-Time Guests",
      value: globalStats.allTimeGuests,
    },
    {
      icon: BarChart2,
      label: "Avg Turnout Rate",
      value: globalStats.avgTurnout,
    },
  ];

  return (
    <div className="space-y-5" style={{ fontFamily: "'Roboto', sans-serif" }}>
      {/* Row 1: Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-2xl font-black uppercase tracking-tight leading-none"
            style={{ color: "var(--color-text)" }}
          >
            System Hub
          </h1>
          <p
            className="text-xs font-medium mt-1"
            style={{ color: "var(--color-muted)" }}
          >
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* Row 2: Stat cards + Start New Event */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statsCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}

        {/* Start New Event — accent card */}
        <button
          onClick={() => navigate("/admin/setup")}
          className="flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all hover:scale-[1.02] active:scale-95"
          style={{
            backgroundColor: "var(--color-accent)",
            borderColor: "transparent",
            color: "var(--color-bg)",
            fontFamily: "'Roboto', sans-serif",
          }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: "rgba(0,0,0,0.15)" }}
          >
            <PlusCircle size={18} />
          </div>
          <div className="text-left min-w-0">
            <p
              className="text-[10px] font-bold uppercase tracking-widest leading-none"
              style={{ opacity: 0.75 }}
            >
              Quick Action
            </p>
            <p className="text-lg font-black leading-tight mt-0.5">
              Start Event
            </p>
          </div>
        </button>
      </div>

      {/* Row 3: Previous Events Table */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        {/* Table header row */}
        <div
          className="flex items-center px-6 py-3 border-b"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-bg)",
          }}
        >
          <p
            className="flex-1 text-[10px] font-black uppercase tracking-widest"
            style={{ color: "var(--color-muted)" }}
          >
            Event Name
          </p>
          <p
            className="w-36 text-[10px] font-black uppercase tracking-widest"
            style={{ color: "var(--color-muted)" }}
          >
            Event Date
          </p>
          <p
            className="w-44 text-[10px] font-black uppercase tracking-widest text-right"
            style={{ color: "var(--color-muted)" }}
          >
            Actions
          </p>
        </div>

        {/* Table body */}
        <div
          className="max-h-[380px] overflow-y-auto divide-y"
          style={{ borderColor: "var(--color-border)" }}
        >
          {oldEvents.length === 0 ? (
            <div
              className="px-6 py-12 text-center text-sm font-medium"
              style={{ color: "var(--color-muted)" }}
            >
              No previous events found.
            </div>
          ) : (
            oldEvents.map((ev, idx) => (
              <div
                key={idx}
                className="flex items-center px-6 py-4 hover:bg-[var(--color-hover,rgba(255,255,255,0.03))] transition-colors"
              >
                <div className="flex-1 min-w-0 pr-4">
                  <p
                    className="font-bold text-sm truncate"
                    style={{ color: "var(--color-text)" }}
                  >
                    {ev.displayName || ev.name}
                  </p>
                  <p
                    className="text-[10px] font-medium font-mono mt-0.5"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {ev.name}
                  </p>
                </div>
                <div
                  className="w-36 text-sm font-medium"
                  style={{ color: "var(--color-muted)" }}
                >
                  {ev.eventDate && ev.eventDate !== "Unknown"
                    ? ev.eventDate
                    : new Date(ev.createdAt).toLocaleDateString()}
                </div>
                <div className="w-44 flex gap-2 justify-end">
                  <button
                    onClick={() => setRerunTarget(ev)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                    style={{
                      borderColor: "var(--color-border)",
                      color: "var(--color-muted)",
                    }}
                  >
                    <RotateCw size={12} /> Reactivate
                  </button>
                  <button
                    onClick={() =>
                      navigate(
                        `/admin/event-monitor?event=${encodeURIComponent(ev.name)}&readonly=true`,
                      )
                    }
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                    style={{
                      borderColor: "var(--color-border)",
                      color: "var(--color-muted)",
                    }}
                  >
                    <ExternalLink size={12} /> Report
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {rerunTarget && (
        <RerunModal
          event={rerunTarget}
          onClose={() => setRerunTarget(null)}
          onConfirm={handleConfirmRerun}
          loading={rerunLoading}
        />
      )}
    </div>
  );
};

// ─── AdminDashboard (Root) ─────────────────────────────────────────────────────
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activePage, setActivePage] = useState("home");
  const [darkMode, setDarkMode] = useState(true);
  const [adminUser, setAdminUser] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem("adminUser");
    if (!user) navigate("/admin");
    else setAdminUser(JSON.parse(user));
  }, [navigate]);

  const toggleDarkMode = () => setDarkMode((d) => !d);

  return (
    <div
      className="min-h-screen flex"
      style={{
        backgroundColor: "var(--color-bg)",
        fontFamily: "'Roboto', sans-serif",
      }}
    >
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />

      {/* Main content — offset by sidebar width (w-16 = 64px) */}
      <main className="flex-1 ml-16 min-h-screen flex flex-col">
        {/* Top bar */}
        <div
          className="flex items-center justify-between px-8 py-4 border-b sticky top-0 z-40"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="text-[10px] font-black uppercase tracking-widest"
              style={{ color: "var(--color-muted)" }}
            >
              {activePage === "home" ? "System Hub" : "Settings"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black"
                style={{
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-bg)",
                }}
              >
                {adminUser?.username?.[0]?.toUpperCase() || "A"}
              </div>
              <span
                className="text-xs font-bold"
                style={{ color: "var(--color-muted)" }}
              >
                {adminUser?.username}
              </span>
            </div>
            <button
              onClick={() => {
                localStorage.clear();
                navigate("/admin");
              }}
              className="p-2 rounded-xl border transition-all hover:border-red-500 hover:text-red-500"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-muted)",
              }}
              title="Logout"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>

        {/* Page content */}
        <div className="flex-1 p-8">
          {activePage === "home" && <HomePage navigate={navigate} />}
          {activePage === "settings" && <SettingsPage />}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
