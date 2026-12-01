import { useState } from 'react'
import ProductArt from '../components/ProductArt.jsx'
import { money, pct } from '../data.js'
import { uploadImage } from '../store.js'

const EMPTY = { name: '', brand: 'LeonFit Lab', cat: '', price: '', old: '', flavor: '', size: '', servings: '', color: '#c9a15a', label: '', badge: '', desc: '', image: '', hidden: false, soldOut: false, flash: false, hero: false, colors: [], rating: 5, reviews: 0 }

function Form({ init, categories, onSave, onCancel, notify }) {
  const [f, setF] = useState(init)
  const [up, setUp] = useState(false)
  const [cut, setCut] = useState(true)
  const [err, setErr] = useState('')
  const [upc, setUpc] = useState(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const pick = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUp(true)
    try { const url = await uploadImage(file, { cutout: cut }); setF((x) => ({ ...x, image: url })) } catch (x) { notify(x.message, true) }
    setUp(false)
    e.target.value = ''
  }

  const colors = f.colors || []
  const setColor = (i, change) => setF((x) => ({ ...x, colors: (x.colors || []).map((c, j) => (j === i ? { ...c, ...change } : c)) }))
  const pickColor = async (i, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUpc(i)
    try { const url = await uploadImage(file, { cutout: cut }); setColor(i, { image: url }) } catch (x) { notify(x.message, true) }
    setUpc(null)
    e.target.value = ''
  }

  const submit = (e) => {
    e.preventDefault()
    const price = Number(f.price)
    const old = f.old === '' || f.old === null ? null : Number(f.old)
    if (!f.name.trim()) return setErr('Escribe el nombre del producto.')
    if (!f.cat) return setErr('Elige una categoría (créala primero en la pestaña Categorías).')
    if (!(price > 0)) return setErr('El precio debe ser mayor que 0.')
    if (old !== null && old <= price) return setErr('El precio anterior debe ser mayor que el precio actual (o déjalo vacío).')
    setErr('')
    const cleanColors = colors.map((c) => ({ name: String(c.name || '').trim(), image: c.image || '' })).filter((c) => c.name)
    onSave({ ...f, colors: cleanColors, name: f.name.trim(), price, old, servings: f.servings === '' || f.servings === null ? null : Number(f.servings), label: (f.label || f.name).slice(0, 8).toUpperCase(), badge: (f.badge || '').trim() || null })
  }

  const off = f.old && Number(f.old) > Number(f.price) ? Math.round((1 - f.price / f.old) * 100) : 0

  return (
    <form className="lfa-card lfa-form" onSubmit={submit}>
      <h2>{init.id ? 'Editar producto' : 'Nuevo producto'}</h2>
      <div className="lfa-split">
        <div className="lfa-fields">
          <label>Nombre *<input value={f.name} onChange={set('name')} placeholder="Whey Gold Standard" /></label>
          <div className="lfa-row">
            <label>Marca<input value={f.brand} onChange={set('brand')} /></label>
            <label>Categoría *
              <select value={f.cat} onChange={set('cat')}>
                <option value="">— elegir —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          </div>
          <div className="lfa-row">
            <label>Precio (COP) *<input type="number" min="0" value={f.price} onChange={set('price')} placeholder="189000" /></label>
            <label>Precio anterior (tachado)<input type="number" min="0" value={f.old ?? ''} onChange={set('old')} placeholder="Vacío = sin oferta" /></label>
          </div>
          {off > 0 && <p className="lfa-hint ok">Se mostrará con <b>-{off}%</b> de descuento.</p>}
          <div className="lfa-row">
            <label>Sabor / contenido<input value={f.flavor} onChange={set('flavor')} placeholder="Chocolate, 90 cápsulas…" /></label>
            <label>Presentación<input value={f.size} onChange={set('size')} placeholder="2 lb, 300 g…" /></label>
          </div>
          <div className="lfa-row">
            <label>Servicios<input type="number" min="0" value={f.servings ?? ''} onChange={set('servings')} /></label>
            <label>Etiqueta (insignia)<input value={f.badge ?? ''} onChange={set('badge')} placeholder="Más vendido, Nuevo…" /></label>
          </div>
          <div className="lfa-colors">
            <b>Sabores <small>(opcional: cada sabor con su propia foto)</small></b>
            {colors.map((c, i) => (
              <div className="lfa-colorrow" key={i}>
                {c.image ? <img src={c.image} alt="" /> : <span className="lfa-cover-empty">Sin foto</span>}
                <input value={c.name} onChange={(e) => setColor(i, { name: e.target.value })} placeholder="Ej. Chocolate" />
                <label className="lfa-btn sm">
                  {upc === i ? 'Subiendo…' : c.image ? 'Cambiar foto' : 'Subir foto'}
                  <input type="file" accept="image/*" hidden disabled={upc === i} onChange={(e) => pickColor(i, e)} />
                </label>
                <button type="button" className="lfa-btn sm danger" onClick={() => setF((x) => ({ ...x, colors: colors.filter((_, j) => j !== i) }))}>Quitar</button>
              </div>
            ))}
            <button type="button" className="lfa-btn sm" onClick={() => setF((x) => ({ ...x, colors: [...colors, { name: '', image: '' }] }))}>+ Agregar sabor</button>
            {colors.length > 0 && <p className="lfa-hint">En la tienda, al elegir un sabor cambia la foto del producto. Si un sabor no tiene foto, se muestra la foto principal.</p>}
          </div>
          <label>Descripción corta<textarea rows="3" value={f.desc} onChange={set('desc')} placeholder="Qué es y para qué sirve" /></label>
        </div>

        <div className="lfa-side">
          <b>Foto del producto</b>
          <div className="lfa-pic">
            <ProductArt color={f.color} label={(f.label || f.name || 'LEON').slice(0, 8).toUpperCase()} size={f.size} name={f.name} image={f.image} />
          </div>
          <label className="lfa-btn file">
            {up ? 'Subiendo…' : f.image ? 'Cambiar foto' : '📷 Subir foto'}
            <input type="file" accept="image/*" hidden onChange={pick} disabled={up} />
          </label>
          <div className="lfa-checks"><label><input type="checkbox" checked={cut} onChange={(e) => setCut(e.target.checked)} /> Quitar el fondo de la foto automáticamente</label></div>
          {f.image && <button type="button" className="lfa-link" onClick={() => setF({ ...f, image: '' })}>Quitar foto (usar dibujo)</button>}
          {!f.image && (
            <div className="lfa-row">
              <label>Texto del pote<input value={f.label} onChange={set('label')} maxLength="8" placeholder="WHEY" /></label>
              <label>Color<input type="color" value={f.color} onChange={set('color')} /></label>
            </div>
          )}
          <div className="lfa-checks">
            <label><input type="checkbox" checked={!f.hidden} onChange={(e) => setF({ ...f, hidden: !e.target.checked })} /> Visible en la tienda</label>
            <label><input type="checkbox" checked={!!f.soldOut} onChange={set('soldOut')} /> Agotado</label>
            <label><input type="checkbox" checked={!!f.flash} onChange={set('flash')} /> ⚡ Mostrar en el inicio como oferta</label>
            <label><input type="checkbox" checked={!!f.hero} onChange={set('hero')} /> 🦁 Mostrar en la portada (se mueve)</label>
          </div>
        </div>
      </div>
      {err && <p className="lfa-err">{err}</p>}
      <div className="lfa-actions">
        <button type="button" className="lfa-btn" onClick={onCancel}>Cancelar</button>
        <button className="lfa-btn gold" disabled={up || upc !== null}>Guardar producto</button>
      </div>
    </form>
  )
}

export default function ProductsTab({ store, commit, notify }) {
  const { products, categories } = store
  const [edit, setEdit] = useState(null)
  const [cat, setCat] = useState('todas')
  const [q, setQ] = useState('')

  const list = products.filter((p) => (cat === 'todas' || p.cat === cat) && (p.name + p.brand).toLowerCase().includes(q.toLowerCase()))
  const catName = (id) => categories.find((c) => c.id === id)?.name || '—'

  const save = async (p) => {
    const ok = await commit((d) => {
      if (p.id) return { ...d, products: d.products.map((x) => (x.id === p.id ? p : x)) }
      const id = Math.max(0, ...d.products.map((x) => x.id)) + 1
      return { ...d, products: [...d.products, { ...p, id }] }
    }, p.id ? 'Producto actualizado ✔' : 'Producto creado ✔')
    if (ok) setEdit(null)
  }
  const patch = (id, change, msg) => commit((d) => ({ ...d, products: d.products.map((x) => (x.id === id ? { ...x, ...change } : x)) }), msg)
  const remove = (p) => {
    if (!window.confirm(`¿Eliminar "${p.name}"? Se quitará también de los combos. No se puede deshacer.`)) return
    commit((d) => ({
      ...d,
      products: d.products.filter((x) => x.id !== p.id),
      combos: d.combos.map((c) => ({ ...c, items: c.items.filter((i) => i !== p.id) })).filter((c) => c.items.length > 0),
    }), 'Producto eliminado')
  }

  if (edit) return <Form init={edit} categories={categories} onSave={save} onCancel={() => setEdit(null)} notify={notify} />

  return (
    <>
      <div className="lfa-bar">
        <div><h2>Productos <small>({products.length})</small></h2></div>
        <button className="lfa-btn gold" onClick={() => setEdit({ ...EMPTY, cat: cat !== 'todas' ? cat : categories[0]?.id || '' })} disabled={!categories.length}>+ Nuevo producto</button>
      </div>
      {!categories.length && <p className="lfa-hint">Primero crea una categoría en la pestaña <b>Categorías</b>.</p>}
      <div className="lfa-filters">
        <input placeholder="Buscar producto…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="lfa-chips">
          {[{ id: 'todas', name: 'Todas' }, ...categories].map((c) => (
            <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>
              {c.name} <i>{c.id === 'todas' ? products.length : products.filter((p) => p.cat === c.id).length}</i>
            </button>
          ))}
        </div>
      </div>

      <div className="lfa-card lfa-tablewrap">
        <table className="lfa-table">
          <thead><tr><th></th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className={p.hidden ? 'dim' : ''}>
                <td className="th"><ProductArt color={p.color} label={p.label} size={p.size} name={p.name} image={p.image} glow={false} /></td>
                <td><b>{p.name}</b><small>{p.brand} · {p.flavor} · {p.size}</small></td>
                <td>{catName(p.cat)}</td>
                <td><b>{money(p.price)}</b>{p.old && <><s>{money(p.old)}</s><em className="pill">-{pct(p)}%</em></>}</td>
                <td>
                  {p.hidden && <span className="pill gray">Oculto</span>}
                  {p.soldOut && <span className="pill red">Agotado</span>}
                  {p.flash && <span className="pill gold">Oferta inicio</span>}
                  {p.hero && <span className="pill gold">Portada</span>}
                  {p.badge && <span className="pill">{p.badge}</span>}
                </td>
                <td className="acts">
                  <button className="lfa-btn sm" onClick={() => setEdit(p)}>Editar</button>
                  <button className="lfa-btn sm" onClick={() => patch(p.id, { hidden: !p.hidden }, p.hidden ? 'Ahora es visible' : 'Producto oculto')}>{p.hidden ? 'Mostrar' : 'Ocultar'}</button>
                  <button className="lfa-btn sm" onClick={() => patch(p.id, { soldOut: !p.soldOut }, p.soldOut ? 'Disponible de nuevo' : 'Marcado agotado')}>{p.soldOut ? 'Hay stock' : 'Agotar'}</button>
                  <button className="lfa-btn sm danger" onClick={() => remove(p)}>Eliminar</button>
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan="6" className="empty">No hay productos aquí todavía.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
