import { useState, useEffect } from "react"
import "./App.css"

const API = "https://ctrip.electrosoftwares.com"

function api(path, token) {
  return fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then((r) => (r.ok ? r.json() : []))
}

// ─── Login ──────────────────────────────────

function Login({ onLogin, onGoRegister }) {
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
        <div className="auth-links">
          <button type="button" className="link-btn" onClick={onGoRegister}>Criar conta</button>
        </div>
      </div>
    </div>
  )
}

// ─── Register ───────────────────────────────

function Register({ onGoLogin }) {
  const [mode, setMode] = useState("passenger")
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", nif: "", address: "", responsible_name: "", responsible_id_document: "", company_type: "bus_operator" })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  function set(key, val) { setForm((f) => ({ ...f, [key]: val })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)
    try {
      const url = mode === "passenger" ? `${API}/auth/register` : `${API}/companies/register`
      const body = mode === "passenger"
        ? { name: form.name, email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password, phone: form.phone, nif: form.nif, address: form.address, responsible_name: form.responsible_name, responsible_id_document: form.responsible_id_document, company_type: form.company_type }
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Erro ao registar")
      setSuccess(mode === "passenger" ? "Conta criada! Podes fazer login." : "Empresa registada! Aguarda aprovação do administrador.")
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card register-card">
        <h1>C-Trip</h1>
        <p className="subtitle">Criar conta</p>

        <div className="toggle-mode">
          <button className={`toggle-btn ${mode === "passenger" ? "active" : ""}`} onClick={() => setMode("passenger")}>Passageiro</button>
          <button className={`toggle-btn ${mode === "company" ? "active" : ""}`} onClick={() => setMode("company")}>Empresa</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>{mode === "company" ? "Nome da empresa" : "Nome completo"}</label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} required />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} required />
          </div>

          {mode === "company" && (
            <>
              <div className="field">
                <label>Telefone</label>
                <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+244 9XX XXX XXX" required />
              </div>
              <div className="field">
                <label>NIF</label>
                <input value={form.nif} onChange={(e) => set("nif", e.target.value)} required />
              </div>
              <div className="field">
                <label>Endereço</label>
                <input value={form.address} onChange={(e) => set("address", e.target.value)} required />
              </div>
              <div className="field">
                <label>Nome do responsável</label>
                <input value={form.responsible_name} onChange={(e) => set("responsible_name", e.target.value)} required />
              </div>
              <div className="field">
                <label>Documento de identidade</label>
                <input value={form.responsible_id_document} onChange={(e) => set("responsible_id_document", e.target.value)} placeholder="BI / Passaporte" required />
              </div>
              <div className="field">
                <label>Tipo de empresa</label>
                <select value={form.company_type} onChange={(e) => set("company_type", e.target.value)}>
                  <option value="bus_operator">Operador de autocarros</option>
                  <option value="travel_agency">Agência de viagens</option>
                </select>
              </div>
            </>
          )}

          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}
          <button type="submit" disabled={loading}>{loading ? "A registar..." : "Criar conta"}</button>
        </form>

        <div className="auth-links">
          <button type="button" className="link-btn" onClick={onGoLogin}>Já tenho conta</button>
        </div>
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
  const [page, setPage] = useState("login")

  function handleLogout() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
    setPage("login")
  }

  if (user) return <Dashboard user={user} onLogout={handleLogout} />
  if (page === "register") return <Register onGoLogin={() => setPage("login")} />
  return <Login onLogin={(data) => setUser(data.user)} onGoRegister={() => setPage("register")} />
}
