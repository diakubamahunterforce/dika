import { useState, useEffect } from "react"
import "./App.css"

const API = "https://ctrip.electrosoftwares.com"

function api(path, token) {
  return fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then((r) => (r.ok ? r.json() : []))
}

// ─── Login ──────────────────────────────────

function Login({ onLogin }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Erro ao fazer login")
      localStorage.setItem("token", data.access_token)
      localStorage.setItem("user", JSON.stringify(data.user))
      onLogin(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>C-Trip</h1>
        <p className="subtitle">Painel de administração</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@ctrip.ao" required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" disabled={loading}>{loading ? "A entrar..." : "Entrar"}</button>
        </form>
      </div>
    </div>
  )
}

// ─── Stats Cards ────────────────────────────

function StatsCards({ stats }) {
  const cards = [
    { label: "Utilizadores", value: stats.users, color: "#38bdf8" },
    { label: "Empresas", value: stats.companies, color: "#a78bfa" },
    { label: "Rotas", value: stats.routes, color: "#34d399" },
    { label: "Cidades", value: stats.cities, color: "#fb923c" },
    { label: "Reservas", value: stats.bookings, color: "#f472b6" },
    { label: "Pagamentos", value: stats.payments, color: "#facc15" },
  ]
  return (
    <div className="stats-grid">
      {cards.map((c) => (
        <div className="stat-card" key={c.label} style={{ borderTopColor: c.color }}>
          <span className="stat-number" style={{ color: c.color }}>{c.value ?? "..."}</span>
          <span className="stat-label">{c.label}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Users Tab ──────────────────────────────

function UsersTab({ token }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api("/admin/users", token).then((d) => { setUsers(Array.isArray(d) ? d : []); setLoading(false) })
  }, [token])
  if (loading) return <p className="loading">A carregar utilizadores...</p>
  if (!users.length) return <p className="empty">Nenhum utilizador encontrado.</p>
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Nome</th><th>Email</th><th>Perfil</th><th>Activo</th><th>Criado</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
              <td>{u.is_active ? "Sim" : "Não"}</td>
              <td>{u.created_at?.slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Companies Tab ──────────────────────────

function CompaniesTab({ token }) {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api("/admin/companies", token).then((d) => { setCompanies(Array.isArray(d) ? d : []); setLoading(false) })
  }, [token])
  if (loading) return <p className="loading">A carregar empresas...</p>
  if (!companies.length) return <p className="empty">Nenhuma empresa encontrada.</p>
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Nome</th><th>Email</th><th>Tipo</th><th>Status</th><th>Criada</th></tr></thead>
        <tbody>
          {companies.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.email}</td>
              <td>{c.company_type || "-"}</td>
              <td><span className={`badge status-${c.status}`}>{c.status}</span></td>
              <td>{c.created_at?.slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Payments Tab ───────────────────────────

function PaymentsTab({ token }) {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api("/admin/payments", token).then((d) => { setPayments(Array.isArray(d) ? d : []); setLoading(false) })
  }, [token])
  if (loading) return <p className="loading">A carregar pagamentos...</p>
  if (!payments.length) return <p className="empty">Nenhum pagamento encontrado.</p>
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>ID</th><th>Montante</th><th>Método</th><th>Status</th><th>Data</th></tr></thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.payment_id}>
              <td className="mono">{p.payment_id.slice(0, 8)}</td>
              <td>{Number(p.amount).toLocaleString("pt-AO")} Kz</td>
              <td>{p.method}</td>
              <td><span className={`badge status-${p.status}`}>{p.status}</span></td>
              <td>{p.created_at?.slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Routes Tab ─────────────────────────────

function RoutesTab({ token }) {
  const [routes, setRoutes] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api("/routes/", token).then((d) => { setRoutes(Array.isArray(d) ? d : []); setLoading(false) })
  }, [token])
  if (loading) return <p className="loading">A carregar rotas...</p>
  if (!routes.length) return <p className="empty">Nenhuma rota encontrada.</p>
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Origem</th><th>Destino</th><th>Empresa</th><th>Preço</th><th>Status</th></tr></thead>
        <tbody>
          {routes.map((r) => (
            <tr key={r.id}>
              <td>{r.origin_city}</td>
              <td>{r.destination_city}</td>
              <td>{r.company_name || "-"}</td>
              <td>{Number(r.total_price || r.price || 0).toLocaleString("pt-AO")} Kz</td>
              <td><span className={`badge status-${r.is_active ? "active" : "inactive"}`}>{r.is_active ? "Activa" : "Inactiva"}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Audit Tab ──────────────────────────────

function AuditTab({ token }) {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api("/admin/audit-log", token).then((d) => { setLogs(Array.isArray(d) ? d : []); setLoading(false) })
  }, [token])
  if (loading) return <p className="loading">A carregar logs...</p>
  if (!logs.length) return <p className="empty">Nenhum evento de auditoria.</p>
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Evento</th><th>Descrição</th><th>Data</th></tr></thead>
        <tbody>
          {logs.map((l) => (
            <tr key={l.id}>
              <td><span className="badge badge-audit">{l.event_type}</span></td>
              <td>{l.description}</td>
              <td>{l.occurred_at?.slice(0, 16).replace("T", " ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Dashboard ──────────────────────────────

const TABS = [
  { key: "resumo", label: "Resumo" },
  { key: "users", label: "Utilizadores" },
  { key: "companies", label: "Empresas" },
  { key: "routes", label: "Rotas" },
  { key: "payments", label: "Pagamentos" },
  { key: "audit", label: "Auditoria" },
]

function Dashboard({ user, onLogout }) {
  const [tab, setTab] = useState("resumo")
  const [stats, setStats] = useState({})
  const token = localStorage.getItem("token")

  useEffect(() => {
    Promise.all([
      api("/admin/users", token),
      api("/admin/companies", token),
      api("/routes/", token),
      api("/cities/", token),
      api("/admin/payments", token),
    ]).then(([users, companies, routes, cities, payments]) => {
      setStats({
        users: Array.isArray(users) ? users.length : 0,
        companies: Array.isArray(companies) ? companies.length : 0,
        routes: Array.isArray(routes) ? routes.length : 0,
        cities: Array.isArray(cities) ? cities.length : 0,
        bookings: "-",
        payments: Array.isArray(payments) ? payments.length : 0,
      })
    })
  }, [token])

  return (
    <div className="dashboard">
      <header>
        <div className="header-left">
          <h2>C-Trip</h2>
          <span className="header-sep">|</span>
          <span className="header-role">Admin</span>
        </div>
        <div className="user-info">
          <div className="avatar">{user.name?.charAt(0).toUpperCase()}</div>
          <span>{user.name}</span>
          <button onClick={onLogout} className="btn-logout">Sair</button>
        </div>
      </header>

      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={`tab ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </nav>

      <main>
        {tab === "resumo" && (
          <div>
            <h3 className="section-title">Visão geral</h3>
            <StatsCards stats={stats} />
          </div>
        )}
        {tab === "users" && <UsersTab token={token} />}
        {tab === "companies" && <CompaniesTab token={token} />}
        {tab === "routes" && <RoutesTab token={token} />}
        {tab === "payments" && <PaymentsTab token={token} />}
        {tab === "audit" && <AuditTab token={token} />}
      </main>
    </div>
  )
}

// ─── App ────────────────────────────────────

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user")
    return saved ? JSON.parse(saved) : null
  })

  function handleLogout() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
  }

  if (!user) return <Login onLogin={(data) => setUser(data.user)} />
  return <Dashboard user={user} onLogout={handleLogout} />
}
