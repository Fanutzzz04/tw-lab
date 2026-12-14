import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

router.get('/raport', async (req, res) => {
  const { metoda } = req.query

  if (metoda) {
    const [randuri] = await pool.query(
      `SELECT metoda, cale, COUNT(*) AS cereri, ROUND(AVG(durata_ms), 1) AS medie_ms
       FROM jurnal
       WHERE metoda = ?
       GROUP BY metoda, cale
       ORDER BY cereri DESC`,
      [metoda]
    )
    return res.json(randuri)
  }

  const [randuri] = await pool.query(
    `SELECT metoda, cale, COUNT(*) AS cereri, ROUND(AVG(durata_ms), 1) AS medie_ms
     FROM jurnal
     GROUP BY metoda, cale
     ORDER BY cereri DESC`
  )
  res.json(randuri)
})

export default router