// Corre todas las pruebas de Jest en cuatro zonas horarias: el resultado no debe depender de la del equipo
import { spawnSync } from 'node:child_process'
import process from 'node:process'

const ZONAS = ['UTC', 'America/Santiago', 'Asia/Tokyo', 'Pacific/Honolulu']
let fallas = 0

for (const zona of ZONAS) {
  const { status } = spawnSync('npx', ['jest', '--silent'], { stdio: 'ignore', env: { ...process.env, TZ: zona }, shell: true })
  process.stdout.write(`${zona}: ${status === 0 ? 'pasan' : `FALLAN (para ver el detalle: TZ=${zona} npx jest)`}\n`)
  if (status !== 0) fallas += 1
}

process.exit(fallas === 0 ? 0 : 1)
