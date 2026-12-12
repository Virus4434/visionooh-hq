// Encrypts YOUR lead list for the static site. Only the ciphertext is published; the list itself
// never goes online unencrypted. Keep the original CSV/JSON out of this repo.
//
// Usage: node scripts/encrypt-leads.mjs <leads.csv|leads.json> public/vault <ACCESS-CODE>
//
// Columns (CSV header or JSON keys, case-insensitive; missing ones are left blank):
//   Tier (A = Senior, B = Team, C = Mid-size), Sector, Company, Name, Title, Email,
//   EmailStatus, LinkedIn, City, State, Domain
// Rows whose Domain is a current client go in the "Current clients" folder.
import { readFileSync, writeFileSync } from 'fs'
import { webcrypto as crypto } from 'crypto'
import { gzipSync } from 'zlib'

const [file, out, code] = process.argv.slice(2)
if (!file || !out || !code) {
  console.error('Usage: node scripts/encrypt-leads.mjs <leads.csv|leads.json> public/vault <ACCESS-CODE>')
  process.exit(1)
}

function parseCsv(text) {
  const rows = []
  let row = [], cell = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (c === '"') q = false
      else cell += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(cell); cell = ''
      if (row.some(v => v !== '')) rows.push(row)
      row = []
    } else cell += c
  }
  row.push(cell)
  if (row.some(v => v !== '')) rows.push(row)
  const [head, ...body] = rows
  return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ''])))
}

const text = readFileSync(file, 'utf8').replace(/^﻿/, '')
const records = file.toLowerCase().endsWith('.json') ? JSON.parse(text) : parseCsv(text)
const get = (r, k) => {
  const key = Object.keys(r).find(x => x.toLowerCase().replace(/[\s_]/g, '') === k.toLowerCase())
  return key ? String(r[key] ?? '').trim() : ''
}

const CUR = new Set(['amul.com', 'amul.coop', 'dsgroup.com', 'motherdairy.com', 'vadilalgroup.com'])
const rows = records.map(r => {
  const d = get(r, 'Domain').toLowerCase().replace('www.', '')
  const tier = get(r, 'Tier') || 'B'
  const group = CUR.has(d) ? 'Current clients' : tier === 'C' ? 'Mid-size' : get(r, 'Sector') || 'FMCG'
  return [tier, group, get(r, 'Company'), get(r, 'Name'), get(r, 'Title'), get(r, 'Email'), get(r, 'EmailStatus'), get(r, 'LinkedIn'), [get(r, 'City'), get(r, 'State')].filter(Boolean).join(', ')]
})

const plain = gzipSync(Buffer.from(JSON.stringify({ cols: ['tier', 'group', 'company', 'name', 'title', 'email', 'status', 'linkedin', 'place'], rows, built: new Date().toISOString().slice(0, 10) })))
const dataKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt'])
const dataIv = crypto.getRandomValues(new Uint8Array(12))
const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: dataIv }, dataKey, plain))
const salt = crypto.getRandomValues(new Uint8Array(16))
const iter = 600000
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code.trim().toUpperCase()), 'PBKDF2', false, ['deriveKey'])
const kek = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt'])
const raw = new Uint8Array(await crypto.subtle.exportKey('raw', dataKey))
const wrapIv = crypto.getRandomValues(new Uint8Array(12))
const wrapped = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: wrapIv }, kek, raw))
const b64 = u => Buffer.from(u).toString('base64')
writeFileSync(`${out}/leads.bin`, cipher)
writeFileSync(`${out}/meta.json`, JSON.stringify({ v: 1, iter, salt: b64(salt), wrapIv: b64(wrapIv), wrapped: b64(wrapped), dataIv: b64(dataIv), count: rows.length }))
const senior = rows.filter(r => r[0] === 'A').length
const companies = new Set(rows.map(r => r[2].toLowerCase())).size
console.log(`Encrypted ${rows.length} people at ${companies} companies (${senior} senior).`)
console.log(`Now set LEADS in lib/content.ts to { people: ${rows.length}, companies: ${companies}, senior: ${senior} }`)
