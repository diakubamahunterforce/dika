import { useState, useEffect } from "react"
import "./App.css"

const API_URL = "https://ctrip.electrosoftwares.com"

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
      const res = await fetch(`${API_URL}/auth/login`, {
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
        <p className="subtitle">Painel de gestão</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@exemplo.com"
              required
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" disabled={loading}>
            {loading ? "A entrar..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  )
}

function Dashboard({ user, onLogout }) {
  return (
    <div className="dashboard">
      <header>
        <h2>C-Trip</h2>
        <div className="user-info">
          <span>{user.name} ({user.role})</span>
          <button onClick={onLogout} className="btn-logout">Sair</button>
        </div>
      </header>
      <main>
        <div className="welcome">
          <h1>Bem-vindo, {user.name}</h1>
          <p>Email: {user.email}</p>
          <p>Perfil: {user.role}</p>
        </div>
      </main>
    </div>
  )
}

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

  if (!user) {
    return <Login onLogin={(data) => setUser(data.user)} />
  }

  return <Dashboard user={user} onLogout={handleLogout} />
}
