import { pool } from './db.js'

const orase = ['Bucuresti', 'Cluj', 'Timisoara', 'Iasi', 'Brasov', 'Constanta', 'Sibiu', 'Oradea', 'Zalau', 'Arad']
const tari = ['Romania', 'Italia', 'Spania', 'Franta', 'Portugalia', 'Grecia']

const TOTAL = 200000
const LOT = 5000

for (let start = 1; start <= TOTAL; start += LOT) {
  const valori = []
  for (let i = start; i < start + LOT && i <= TOTAL; i++) {
    const oras = `${orase[i % orase.length]}-${i}`
    const tara = tari[i % tari.length]
    const zile = (i % 10) + 1
    const vizitat = i % 3 === 0 ? 1 : 0
    valori.push([oras, tara, zile, vizitat])
  }
  await pool.query(
    'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES ?',
    [valori]
  )
}

console.log('Gata: 200.000 de rânduri inserate.')
await pool.end()