import { useCallback, useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { api } from './api'

export function Dashboard() {
  const user = useOutletContext()
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api('/posts?per_page=100').then(setPosts).catch(e => setError(e.message)) }, [])
  return (
    <>
      <h1>Welcome{user && `, ${user.name}`}</h1>
      {error && <p className="error">{error}</p>}
      {posts && (
        <>
          <p className="total"><b>{posts.length === 100 ? '100+' : posts.length}</b> posts</p>
          <h2>Latest posts</h2>
          {posts.length === 0 && <p>No posts yet. <Link to="/posts">Write your first one</Link>.</p>}
          <ul className="rows">
            {posts.slice(0, 5).map(p => (
              <li key={p.id}><span>{p.title}</span><small>{new Date(p.created_at).toLocaleDateString()}</small></li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

const blank = { title: '', body: '' }

export function Posts() {
  const [posts, setPosts] = useState([])
  const [page, setPage] = useState(1)
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')

  const load = useCallback(
    () => api(`/posts?page=${page}&per_page=10`).then(setPosts).catch(e => setError(e.message)),
    [page])
  useEffect(() => { load() }, [load])

  async function run(fn) {
    setError('')
    try { await fn(); await load() } catch (e) { setError(e.message) }
  }
  function save(e) {
    e.preventDefault()
    run(async () => {
      const { id, title, body } = form
      await api(id ? `/posts/${id}` : '/posts', { method: id ? 'PUT' : 'POST', body: { title, body } })
      setForm(blank)
    })
  }
  const field = name => ({ value: form[name], required: true, onChange: e => setForm({ ...form, [name]: e.target.value }) })

  return (
    <>
      <h1>Posts</h1>
      <form className="editor" onSubmit={save}>
        <label>Title<input {...field('title')} maxLength={255} /></label>
        <label>Content<textarea rows="4" {...field('body')} /></label>
        <div>
          <button>{form.id ? 'Save changes' : 'Add post'}</button>
          {form.id && <button type="button" className="ghost" onClick={() => setForm(blank)}>Cancel</button>}
        </div>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <ul className="rows">
        {posts.map(p => (
          <li key={p.id}>
            <span>{p.title}</span>
            <button className="ghost" onClick={() => setForm(p)}>Edit</button>
            <button className="ghost" onClick={() => window.confirm(`Delete "${p.title}"?`) &&
              run(async () => { await api(`/posts/${p.id}`, { method: 'DELETE' }); if (form.id === p.id) setForm(blank) })}>Delete</button>
          </li>
        ))}
      </ul>
      <div className="pager">
        <button className="ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page}</span>
        <button className="ghost" disabled={posts.length < 10} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </>
  )
}
