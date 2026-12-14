import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import { jurnal } from './jurnal.js'
import statistici from './rute/statistici.js'
import jurnalRute from './rute/jurnal.js'

const app = express()

// Middleware de afișare în terminal (cerut în Fișa de laborator nr. 5)
app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

// La Exercițiul 4d (Punctul 5.3 din fișă), mută app.use(jurnal) ÎNAINTE de app.use(cors())
app.use(cors())
app.use(jurnal)
app.use(express.json())

// Exercițiul 1c: Ruta de ecou
app.all('/api/ecou/:id', (req, res) => {
  res.json({ params: req.params, query: req.query, body: req.body })
})

app.get('/api/destinatii/cautare', async (req, res) => {
  const { oras } = req.query
  if (!oras) {
    return res.status(400).json({ mesaj: 'Parametrul oras lipsește.' })
  }
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
    [oras]
  )
  res.json(randuri)
})


// Exercițiul 1b: Lista destinațiilor
app.get('/api/destinatii', async (req, res) => {
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id'
  )
  res.json(
    randuri.map((d) => ({
      ...d,
      id: String(d.id),
      vizitat: Boolean(d.vizitat),
    }))
  )
})

// Exercițiul 5a: Căutare exactă după oraș
app.get('/api/destinatii/caut', async (req, res) => {
  const oras = req.query.oras ?? ''
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
    [oras]
  )
  res.json(
    randuri.map((d) => ({
      ...d,
      id: String(d.id),
      vizitat: Boolean(d.vizitat),
    }))
  )
})

// Exercițiul 2: Adăugarea unei destinații
app.post('/api/destinatii', async (req, res) => {
  const { oras, tara, zile } = req.body

  const orasValid = typeof oras === 'string' && oras.trim().length > 0
  const taraValida = typeof tara === 'string' && tara.trim().length > 0
  const zileValide =
    typeof zile === 'number' && Number.isInteger(zile) && zile >= 1 && zile <= 30

  if (!orasValid || !taraValida || !zileValide) {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query(
    'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, ?)',
    [oras.trim(), tara.trim(), zile, false]
  )

  res.status(201).json({
    id: String(rezultat.insertId),
    oras: oras.trim(),
    tara: tara.trim(),
    zile,
    vizitat: false,
  })
})

// Exercițiul 3a: Marcarea ca vizitat / nevizitat
app.patch('/api/destinatii/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { vizitat } = req.body ?? {}

  if (!Number.isInteger(id) || id <= 0 || typeof vizitat !== 'boolean') {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query(
    'UPDATE destinatii SET vizitat = ? WHERE id = ?',
    [vizitat, id]
  )

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
    [id]
  )
  const actualizat = randuri[0]

  res.json({
    ...actualizat,
    id: String(actualizat.id),
    vizitat: Boolean(actualizat.vizitat),
  })
})

// Montarea routerelor externe
app.use('/api/statistici', statistici)
app.use('/api/jurnal', jurnalRute)

const PORT = Number(process.env.PORT) || 3000
app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`)
})