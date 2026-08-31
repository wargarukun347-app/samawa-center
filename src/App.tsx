import { useEffect, useState } from "react";
import "./App.css";
import { supabase } from "./lib/supabase";
import EbookView from "./components/EbookView";

type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: "admin" | "user";
};

type Menu = "home" | "ebook";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeMenu, setActiveMenu] = useState<Menu>("home");

  useEffect(() => {
    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      checkUser();
    });

    return () => subscription.unsubscribe();
  }, []);

  async function checkUser() {
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    const { data: profileData, error } = await supabase
      .from("profiles")
      .select("id, email, full_name, role")
      .eq("id", data.user.id)
      .single();

    if (error) {
      setError("Profil pengguna tidak ditemukan.");
      setProfile(null);
    } else {
      setProfile(profileData as Profile);
    }

    setLoading(false);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    setError("");
    setLoginLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Email atau sandi salah.");
      setLoginLoading(false);
      return;
    }

    await checkUser();
    setLoginLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setProfile(null);
    setActiveMenu("home");
  }

  if (loading) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="logo-area">
            <div className="logo-placeholder">SC</div>
            <h1>SAMAWA CENTER</h1>
            <p>Memuat aplikasi...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="logo-area">
            <div className="logo-placeholder">SC</div>
            <h1>SAMAWA CENTER</h1>
            <p>Login Admin & User</p>
          </div>

          <form onSubmit={handleLogin}>
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label>Email</label>

              <div className="input-wrapper">
                <span>📧</span>

                <input
                  type="email"
                  placeholder="Masukkan email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Sandi</label>

              <div className="input-wrapper">
                <span>🔒</span>

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loginLoading}
            >
              {loginLoading ? "⏳ MEMPROSES..." : "🔐 MASUK"}
            </button>
          </form>

          <div className="login-footer">
            <p>© 2026 SAMAWA CENTER</p>
          </div>
        </div>
      </div>
    );
  }

  if (activeMenu === "ebook") {
    return (
      <div className="dashboard-page">
        <header className="dashboard-header">
          <div>
            <h1>📚 SAMAWA CENTER</h1>
            <p>Koleksi Ebook</p>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            🚪 Keluar
          </button>
        </header>

        <main className="dashboard-content">
          <EbookView onBack={() => setActiveMenu("home")} />
        </main>
      </div>
    );
  }

  if (profile.role === "admin") {
    return (
      <div className="dashboard-page">
        <header className="dashboard-header">
          <div>
            <h1>⚙️ SAMAWA CENTER</h1>
            <p>Admin Dashboard</p>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            🚪 Keluar
          </button>
        </header>

        <main className="dashboard-content">
          <div className="welcome-card">
            <h2>Selamat Datang, Admin 👋</h2>

            <p>
              Anda memiliki akses penuh ke seluruh sistem
              SAMAWA CENTER.
            </p>

            <strong>{profile.email}</strong>
          </div>

          <div className="menu-grid">
            <div className="menu-card">
              <div className="menu-icon">👥</div>
              <h3>Data User</h3>
              <p>Kelola pengguna.</p>
            </div>

            <div className="menu-card">
              <div className="menu-icon">📝</div>
              <h3>Konten</h3>
              <p>Kelola konten website.</p>
            </div>

            <div
              className="menu-card clickable"
              onClick={() => setActiveMenu("ebook")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setActiveMenu("ebook");
                }
              }}
            >
              <div className="menu-icon">📚</div>
              <h3>Ebook</h3>
              <p>Lihat koleksi ebook.</p>
            </div>

            <div className="menu-card">
              <div className="menu-icon">📊</div>
              <h3>Laporan</h3>
              <p>Lihat laporan sistem.</p>
            </div>

            <div className="menu-card">
              <div className="menu-icon">⚙️</div>
              <h3>Pengaturan</h3>
              <p>Pengaturan aplikasi.</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>🏠 SAMAWA CENTER</h1>
          <p>Halaman User</p>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          🚪 Keluar
        </button>
      </header>

      <main className="dashboard-content">
        <div className="welcome-card">
          <h2>Selamat Datang 👋</h2>

          <p>Selamat datang di SAMAWA CENTER.</p>

          <strong>{profile.email}</strong>
        </div>

        <div className="menu-grid">
          <div className="menu-card">
            <div className="menu-icon">🏠</div>
            <h3>Beranda</h3>
            <p>Halaman utama.</p>
          </div>

          <div className="menu-card">
            <div className="menu-icon">📢</div>
            <h3>Informasi</h3>
            <p>Informasi terbaru.</p>
          </div>

          <div
            className="menu-card clickable"
            onClick={() => setActiveMenu("ebook")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                setActiveMenu("ebook");
              }
            }}
          >
            <div className="menu-icon">📚</div>
            <h3>Ebook</h3>
            <p>Baca koleksi ebook SAMAWA.</p>
          </div>

          <div className="menu-card">
            <div className="menu-icon">👤</div>
            <h3>Profil</h3>
            <p>Data profil Anda.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
