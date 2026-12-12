// ToolMedha additions: tools for students, application forms and everyday Indian use.
// Every tool runs in the browser. Results are files or plain text, like the other engines.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

/* ---------------- shared helpers ---------------- */
const field = (name, label, value, type = 'number', extra = {}) => ({ name, label, type, default: value, ...extra })
const text = (name, label, value = '') => field(name, label, value, 'text')
const area = (name, label, value = '') => field(name, label, value, 'textarea')
const choice = (name, label, options, value = options[0]) => field(name, label, value, 'select', { options })
const check = (name, label, value = false) => field(name, label, value, 'checkbox')
const fileField = (label, accept, multiple = false, name = 'files') => ({ name, label, type: 'file', accept, multiple, required: true })
const lines = values => Object.entries(values).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => `${k}: ${v}`).join('\n')
const fail = message => { throw new Error(message) }
const num = (value, label, { min = -Infinity, max = Infinity, integer = false } = {}) => {
  const n = Number(value)
  if (value === '' || value == null || !Number.isFinite(n)) fail(`Enter a valid ${label.toLowerCase()}.`)
  if (n < min || n > max) fail(`${label} must be between ${min} and ${max}.`)
  if (integer && !Number.isInteger(n)) fail(`${label} must be a whole number.`)
  return n
}
const fmt = (value, digits = 2) => Number(value).toLocaleString('en-IN', { maximumFractionDigits: digits, minimumFractionDigits: 0 })
const rupees = value => '₹' + Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
const stem = name => String(name || 'file').replace(/\.[^.]+$/, '') || 'file'
const mm = value => value * 72 / 25.4 // millimetres to PDF points
const requireFiles = (files, label = 'a file') => files?.length ? files : fail(`Choose ${label}.`)

async function decode(file) {
  try { return await createImageBitmap(file, { imageOrientation: 'from-image' }) }
  catch { fail(`${file.name} could not be opened. Use a JPG, PNG or WebP image.`) }
}
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h))
  return c
}
const toBlob = (c, type = 'image/jpeg', quality = .92) => new Promise((resolve, reject) =>
  c.toBlob(b => b ? resolve(b) : reject(new Error('The browser could not encode this image.')), type, quality))
// Draw an image into a box: "cover" crops to fill, "contain" fits with white space, "stretch" distorts.
function drawInto(ctx, image, x, y, w, h, mode = 'cover') {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip()
  if (mode === 'stretch') ctx.drawImage(image, x, y, w, h)
  else {
    const k = (mode === 'contain' ? Math.min : Math.max)(w / image.width, h / image.height)
    const dw = image.width * k, dh = image.height * k
    ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  }
  ctx.restore()
}
// Write the print resolution into a JPEG's JFIF header, adding the header if it is missing.
export function setJpegDpi(bytes, dpi) {
  const d = Math.max(1, Math.min(65535, Math.round(dpi)))
  if (bytes[0] !== 0xFF || bytes[1] !== 0xD8) fail('This file is not a JPEG image.')
  const jfif = bytes[2] === 0xFF && bytes[3] === 0xE0 && String.fromCharCode(...bytes.subarray(6, 11)) === 'JFIF\0'
  if (jfif) {
    const out = bytes.slice()
    out[13] = 1; out[14] = d >> 8; out[15] = d & 255; out[16] = d >> 8; out[17] = d & 255
    return out
  }
  const app0 = new Uint8Array([0xFF, 0xE0, 0, 16, 0x4A, 0x46, 0x49, 0x46, 0, 1, 1, 1, d >> 8, d & 255, d >> 8, d & 255, 0, 0])
  const out = new Uint8Array(bytes.length + app0.length)
  out.set(bytes.subarray(0, 2)); out.set(app0, 2); out.set(bytes.subarray(2), 2 + app0.length)
  return out
}
async function jpegWithDpi(c, dpi, quality = .92) {
  return new Blob([setJpegDpi(new Uint8Array(await (await toBlob(c, 'image/jpeg', quality)).arrayBuffer()), dpi)], { type: 'image/jpeg' })
}
async function embedImage(pdf, file) {
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (bytes[0] === 0xFF && bytes[1] === 0xD8) return pdf.embedJpg(bytes)
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return pdf.embedPng(bytes)
  const image = await decode(file), c = canvas(image.width, image.height)
  c.getContext('2d').drawImage(image, 0, 0)
  return pdf.embedPng(new Uint8Array(await (await toBlob(c, 'image/png')).arrayBuffer()))
}
const pdfResult = async (name, pdf, extra = {}) => ({ name, blob: new Blob([await pdf.save()], { type: 'application/pdf' }), ...extra })

// Same paper-cleaning approach as the Application Kit: estimate paper brightness per block,
// then whiten paper and darken ink relative to the paper around each pixel.
function cleanPaper(ctx, w, h, mode) {
  const d = ctx.getImageData(0, 0, w, h), a = d.data, n = w * h, lum = new Float32Array(n)
  for (let i = 0, j = 0; j < n; i += 4, j++) lum[j] = a[i] * .299 + a[i + 1] * .587 + a[i + 2] * .114
  const bs = Math.max(8, Math.round(Math.min(w, h) / 10)), bw = Math.ceil(w / bs), bh = Math.ceil(h / bs), bg = new Float32Array(bw * bh)
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    const vals = []
    for (let y = by * bs; y < Math.min(h, by * bs + bs); y += 2) for (let x = bx * bs; x < Math.min(w, bx * bs + bs); x += 2) vals.push(lum[y * w + x])
    vals.sort((p, q) => p - q)
    bg[by * bw + bx] = Math.max(60, vals[Math.floor(vals.length * .9)] ?? 255)
  }
  const at = (x, y) => {
    const fx = Math.min(bw - 1, Math.max(0, x / bs - .5)), fy = Math.min(bh - 1, Math.max(0, y / bs - .5))
    const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(bw - 1, x0 + 1), y1 = Math.min(bh - 1, y0 + 1), tx = fx - x0, ty = fy - y0
    return (bg[y0 * bw + x0] * (1 - tx) + bg[y0 * bw + x1] * tx) * (1 - ty) + (bg[y1 * bw + x0] * (1 - tx) + bg[y1 * bw + x1] * tx) * ty
  }
  for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j++) {
    const i = j * 4, r = lum[j] / at(x, y)
    if (mode === 'Black and white') { const v = r > .78 ? 255 : 0; a[i] = a[i + 1] = a[i + 2] = v; continue }
    if (r > .88) { a[i] = a[i + 1] = a[i + 2] = 255; continue }
    const k = Math.pow(Math.max(0, (r - .4) / .48), 1.3)
    if (mode === 'Grayscale') { const v = 255 * k; a[i] = a[i + 1] = a[i + 2] = v; continue }
    for (let c = 0; c < 3; c++) a[i + c] = Math.min(255, Math.max(0, a[i + c] * (1 - k) * .85 + 255 * k))
  }
  ctx.putImageData(d, 0, 0)
}

/* ---------------- dates ---------------- */
function parseDate(raw, label) {
  const s = String(raw || '').trim()
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s), y, mo, d
  if (m) [, y, mo, d] = m.map(Number)
  else if ((m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s))) [, d, mo, y] = m.map(Number)
  else fail(`Enter ${label} as DD-MM-YYYY or YYYY-MM-DD.`)
  const date = new Date(Date.UTC(y, mo - 1, d))
  if (date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) fail(`${label} is not a real date.`)
  return date
}
const showDate = date => `${String(date.getUTCDate()).padStart(2, '0')}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${date.getUTCFullYear()}`
function ageBetween(birth, on) {
  if (on < birth) fail('The "as on" date is before the date of birth.')
  let years = on.getUTCFullYear() - birth.getUTCFullYear(), months = on.getUTCMonth() - birth.getUTCMonth(), days = on.getUTCDate() - birth.getUTCDate()
  if (days < 0) { months--; days += new Date(Date.UTC(on.getUTCFullYear(), on.getUTCMonth(), 0)).getUTCDate() }
  if (months < 0) { years--; months += 12 }
  return { years, months, days }
}
const shiftYears = (date, years) => {
  const out = new Date(Date.UTC(date.getUTCFullYear() + years, date.getUTCMonth(), date.getUTCDate()))
  if (out.getUTCMonth() !== date.getUTCMonth()) out.setUTCDate(0) // 29 Feb in a non-leap year
  return out
}

/* ---------------- Indian number words ---------------- */
const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
const below100 = n => n < 20 ? ones[n] : tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : '')
const below1000 = n => (n >= 100 ? ones[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' : '') : '') + (n % 100 ? below100(n % 100) : '')
export function indianWords(value) {
  let n = Math.floor(Math.abs(value))
  if (n === 0) return 'zero'
  if (n > 99_99_99_99_99_999) fail('Use a number below one lakh crore crore.')
  const parts = []
  const crore = Math.floor(n / 1e7); n %= 1e7
  if (crore) parts.push((crore >= 1000 ? indianWords(crore) : below1000(crore)) + ' crore')
  const lakh = Math.floor(n / 1e5); n %= 1e5
  if (lakh) parts.push(below100(lakh) + ' lakh')
  const thousand = Math.floor(n / 1000); n %= 1000
  if (thousand) parts.push(below100(thousand) + ' thousand')
  if (n) parts.push(below1000(n))
  return (value < 0 ? 'minus ' : '') + parts.join(' ')
}
export const indianDigits = value => Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })

/* ---------------- tools ---------------- */
export const extras = {
  'cgpa-to-percentage': {
    fields: [
      choice('direction', 'Convert', ['CGPA → percentage', 'Percentage → CGPA']),
      field('value', 'CGPA or percentage', 8.2, 'number', { min: 0, step: 'any' }),
      choice('formula', 'Formula', ['CGPA × 9.5 (CBSE and many universities)', '(CGPA − 0.75) × 10', '(CGPA − 0.5) × 10', 'CGPA × 10', '4-point scale: CGPA ÷ 4 × 100', 'Custom multiplier']),
      field('multiplier', 'Custom multiplier (only for "Custom multiplier")', 9.5, 'number', { step: 'any' }),
    ],
    run({ direction, value, formula, multiplier }) {
      const v = num(value, 'Value', { min: 0 })
      const toPct = {
        'CGPA × 9.5 (CBSE and many universities)': [c => c * 9.5, p => p / 9.5, 10],
        '(CGPA − 0.75) × 10': [c => (c - .75) * 10, p => p / 10 + .75, 10],
        '(CGPA − 0.5) × 10': [c => (c - .5) * 10, p => p / 10 + .5, 10],
        'CGPA × 10': [c => c * 10, p => p / 10, 10],
        '4-point scale: CGPA ÷ 4 × 100': [c => c / 4 * 100, p => p / 100 * 4, 4],
        'Custom multiplier': [c => c * num(multiplier, 'Multiplier', { min: .01 }), p => p / num(multiplier, 'Multiplier', { min: .01 }), 10],
      }[formula] || fail('Choose a formula.')
      const [forward, back, scale] = toPct
      if (direction === 'CGPA → percentage') {
        if (v > scale) fail(`A CGPA on this scale can't be more than ${scale}.`)
        const pct = Math.max(0, forward(v))
        return lines({ CGPA: `${fmt(v)} / ${scale}`, Percentage: fmt(pct) + '%', Formula: formula.replace(/ \(.*\)$/, ''), Note: 'Use the formula printed on your marksheet, transcript or university rules.' })
      }
      if (v > 100) fail('A percentage can\'t be more than 100.')
      const cgpa = Math.min(scale, Math.max(0, back(v)))
      return lines({ Percentage: fmt(v) + '%', CGPA: `${fmt(cgpa)} / ${scale}`, Formula: formula.replace(/ \(.*\)$/, ''), Note: 'Use the formula printed on your marksheet, transcript or university rules.' })
    },
  },

  'marks-percentage': {
    fields: [
      area('marks', 'One subject per line: name | marks obtained | maximum marks', 'English | 88 | 100\nMathematics | 95 | 100\nScience | 91 | 100\nSocial Science | 84 | 100\nHindi | 79 | 100\nComputer | 97 | 100'),
      field('best', 'Count only the best N subjects (0 = all)', 0, 'number', { min: 0, step: 1 }),
    ],
    run({ marks, best }) {
      const rows = String(marks || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).map((line, i) => {
        const parts = line.split(/\s*[|,\t]\s*/)
        const [name, got, max] = parts.length >= 3 ? parts : [`Subject ${i + 1}`, ...parts]
        const g = Number(got), m = Number(max ?? 100)
        if (!Number.isFinite(g) || !Number.isFinite(m) || m <= 0) fail(`Line ${i + 1} needs: name | marks obtained | maximum marks.`)
        if (g < 0 || g > m) fail(`Line ${i + 1}: marks obtained must be between 0 and ${m}.`)
        return { name: name.trim(), got: g, max: m, pct: g / m * 100 }
      })
      if (!rows.length) fail('Enter at least one subject.')
      const n = num(best, 'Best N', { min: 0, integer: true })
      const counted = n ? [...rows].sort((a, b) => b.pct - a.pct).slice(0, n) : rows
      const got = counted.reduce((s, r) => s + r.got, 0), max = counted.reduce((s, r) => s + r.max, 0)
      const table = rows.map(r => `${counted.includes(r) ? '✓' : ' '} ${r.name}: ${fmt(r.got)} / ${fmt(r.max)} (${fmt(r.pct)}%)`).join('\n')
      return `${table}\n\n` + lines({
        'Subjects counted': `${counted.length} of ${rows.length}`, 'Total marks': `${fmt(got)} / ${fmt(max)}`,
        Percentage: fmt(got / max * 100) + '%', 'Average per subject': fmt(counted.reduce((s, r) => s + r.pct, 0) / counted.length) + '%',
      })
    },
  },

  'exam-age-eligibility': {
    fields: [
      text('birth', 'Date of birth (DD-MM-YYYY)', '15-08-2003'),
      text('on', 'Age counted as on (date given in the notice)', '01-08-2027'),
      field('min', 'Minimum age (0 = none)', 18, 'number', { min: 0, step: 1 }),
      field('max', 'Maximum age (0 = none)', 27, 'number', { min: 0, step: 1 }),
      field('relax', 'Extra years allowed for your category (from the notice)', 0, 'number', { min: 0, step: 1 }),
    ],
    run({ birth, on, min, max, relax }) {
      const b = parseDate(birth, 'Date of birth'), o = parseDate(on, 'The "as on" date')
      const { years, months, days } = ageBetween(b, o)
      const lo = num(min, 'Minimum age', { min: 0, integer: true }), hi = num(max, 'Maximum age', { min: 0, integer: true }), extra = num(relax, 'Extra years', { min: 0, max: 30, integer: true })
      const upper = hi ? hi + extra : 0
      // Born on or before this date to be at least `lo`; born after this date to be no older than `upper`.
      const latest = lo ? shiftYears(o, -lo) : null
      const earliest = upper ? new Date(shiftYears(o, -(upper + 1)).getTime() + 86400000) : null
      const okMin = !latest || b <= latest, okMax = !earliest || b >= earliest
      return lines({
        'Age on that date': `${years} years, ${months} months, ${days} days`,
        'Age limit': `${lo || 'no minimum'} to ${upper ? upper + (extra ? ` (${hi} + ${extra} relaxation)` : '') : 'no maximum'}`,
        Result: okMin && okMax ? '✓ Eligible by age' : okMin ? '✕ Too old for this limit' : '✕ Too young for this limit',
        'Allowed dates of birth': `${earliest ? showDate(earliest) : 'any'} to ${latest ? showDate(latest) : 'any'} (both included)`,
        Note: 'Notices word age limits differently. Check the exact "born not before / not after" dates in your notice.',
      })
    },
  },

  'passport-photo-sheet': {
    fields: [
      fileField('Photo', 'image/*'),
      choice('size', 'Photo size', ['35 × 45 mm (Indian passport, most forms)', '51 × 51 mm (2 × 2 in, US visa)', '25 × 35 mm (stamp size)', '30 × 40 mm', 'Custom']),
      field('cw', 'Custom width (mm)', 35, 'number', { min: 10, max: 150 }),
      field('ch', 'Custom height (mm)', 45, 'number', { min: 10, max: 150 }),
      choice('paper', 'Print on', ['4 × 6 in photo paper (10 × 15 cm)', 'A4 sheet', '5 × 7 in photo paper']),
      field('copies', 'Copies (0 = fill the sheet)', 0, 'number', { min: 0, max: 60, step: 1 }),
      check('lines', 'Thin cut lines', true),
    ],
    async run({ files, size, cw, ch, paper, copies, lines: cut }) {
      const [file] = requireFiles(files, 'a photo')
      const image = await decode(file)
      const [pw, ph] = { '35 × 45 mm (Indian passport, most forms)': [35, 45], '51 × 51 mm (2 × 2 in, US visa)': [51, 51], '25 × 35 mm (stamp size)': [25, 35], '30 × 40 mm': [30, 40] }[size]
        || [num(cw, 'Custom width', { min: 10, max: 150 }), num(ch, 'Custom height', { min: 10, max: 150 })]
      const [sw, sh] = { 'A4 sheet': [210, 297], '5 × 7 in photo paper': [127, 178] }[paper] || [101.6, 152.4]
      const dpi = 300, px = v => Math.round(v / 25.4 * dpi), margin = 4, gap = 2
      const fit = (W, H) => [Math.floor((W - 2 * margin + gap) / (pw + gap)), Math.floor((H - 2 * margin + gap) / (ph + gap))]
      let [cols, rows] = fit(sw, sh), [W, H] = [sw, sh]
      const [rc, rr] = fit(sh, sw)
      if (rc * rr > cols * rows) { [cols, rows, W, H] = [rc, rr, sh, sw] } // landscape fits more
      const capacity = cols * rows
      if (!capacity) fail('That photo size does not fit on this paper.')
      const count = num(copies, 'Copies', { min: 0, max: 60, integer: true }) || capacity
      if (count > capacity) fail(`Only ${capacity} photos of this size fit on this paper.`)
      const c = canvas(px(W), px(H)), ctx = c.getContext('2d')
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
      const ox = (W - (cols * pw + (cols - 1) * gap)) / 2, oy = (H - (rows * ph + (rows - 1) * gap)) / 2
      ctx.imageSmoothingQuality = 'high'
      for (let i = 0; i < count; i++) {
        const x = ox + (i % cols) * (pw + gap), y = oy + Math.floor(i / cols) * (ph + gap)
        drawInto(ctx, image, px(x), px(y), px(pw), px(ph), 'cover')
        if (cut) { ctx.strokeStyle = '#9aa3b2'; ctx.lineWidth = 1; ctx.strokeRect(px(x) - .5, px(y) - .5, px(pw) + 1, px(ph) + 1) }
      }
      const jpg = await jpegWithDpi(c, dpi, .93)
      const pdf = await PDFDocument.create(), embedded = await pdf.embedJpg(new Uint8Array(await jpg.arrayBuffer()))
      pdf.addPage([mm(W), mm(H)]).drawImage(embedded, { x: 0, y: 0, width: mm(W), height: mm(H) })
      const note = `${count} photos of ${pw} × ${ph} mm on ${paper.replace(/ \(.*\)$/, '')}. Print at 100% scale ("Actual size"), not "Fit to page".`
      return [
        { name: `${stem(file.name)}-photo-sheet.jpg`, blob: jpg, text: note },
        await pdfResult(`${stem(file.name)}-photo-sheet.pdf`, pdf),
      ]
    },
  },

  'id-card-print': {
    fields: [
      fileField('Front and back of the card (choose the front first)', 'image/*', true),
      choice('size', 'Card size', ['Standard ID card 85.6 × 54 mm (Aadhaar, PAN, driving licence, ATM)', 'Voter ID / older cards 95 × 65 mm']),
      choice('copies', 'Copies on the page', ['1', '2', '3', '4']),
      check('lines', 'Thin cut lines', true),
    ],
    async run({ files, size, copies, lines: cut }) {
      const list = requireFiles(files, 'the card images')
      if (list.length > 2) fail('Choose one image for the front and one for the back.')
      const [cw, ch] = size.startsWith('Standard') ? [85.6, 53.98] : [95, 65]
      const pdf = await PDFDocument.create(), page = pdf.addPage([mm(210), mm(297)])
      const images = []
      for (const file of list) {
        const bitmap = await decode(file), landscape = bitmap.width >= bitmap.height
        const c = canvas(landscape ? 1012 : 638, landscape ? 638 : 1012), ctx = c.getContext('2d')
        if (!landscape) { ctx.translate(c.width, 0); ctx.rotate(Math.PI / 2) } // turn portrait photos so the card lies flat
        drawInto(ctx, bitmap, 0, 0, landscape ? c.width : c.height, landscape ? c.height : c.width, 'stretch')
        const out = canvas(1012, 638); out.getContext('2d').drawImage(c, 0, 0, 1012, 638)
        images.push(await pdf.embedJpg(new Uint8Array(await (await toBlob(out, 'image/jpeg', .92)).arrayBuffer())))
      }
      const n = Number(copies) || 1, gap = 8, top = 20
      const rowW = images.length * cw + (images.length - 1) * gap, x0 = (210 - rowW) / 2
      if (top + n * ch + (n - 1) * gap > 287) fail('That many copies do not fit on one A4 page.')
      for (let r = 0; r < n; r++) images.forEach((img, i) => {
        const x = x0 + i * (cw + gap), y = 297 - top - (r + 1) * ch - r * gap
        page.drawImage(img, { x: mm(x), y: mm(y), width: mm(cw), height: mm(ch) })
        if (cut) page.drawRectangle({ x: mm(x), y: mm(y), width: mm(cw), height: mm(ch), borderColor: rgb(.6, .64, .7), borderWidth: .4 })
      })
      return [await pdfResult('id-card-print.pdf', pdf, { text: `${images.length === 2 ? 'Front and back' : 'One side'} at real card size (${cw} × ${ch} mm), ${n} cop${n > 1 ? 'ies' : 'y'} on A4. Print at 100% scale ("Actual size").` })]
    },
  },

  'resume-builder': {
    fields: [
      text('name', 'Full name', 'Your Name'),
      text('title', 'Headline', 'B.Tech Computer Science · Software developer'),
      text('contact', 'Contact line', 'you@example.com · +91 90000 00000 · Your city'),
      text('links', 'Links (optional)', 'linkedin.com/in/your-profile · github.com/your-name'),
      area('summary', 'Summary', 'Final-year computer science student who builds fast, privacy-friendly web tools. Comfortable with JavaScript, React and Python.'),
      area('experience', 'Experience: a line "Role | Organisation | Dates", then "- point" lines', 'Software Intern | Example Technologies | May 2026 – Jul 2026\n- Built a document upload checker used by 2,000 applicants\n- Cut PDF processing time by 60% by moving work to the browser'),
      area('education', 'Education: "Degree | Institution | Year | Score", one per line', 'B.Tech, Computer Science | JNTU Hyderabad | 2027 | CGPA 8.4\nIntermediate (MPC) | Board of Intermediate Education, Telangana | 2023 | 96%'),
      area('projects', 'Projects (optional): a line "Name | Link", then "- point" lines', 'ToolMedha | toolmedha.example\n- Browser tools that make exam uploads fit portal size limits'),
      text('skills', 'Skills (comma separated)', 'JavaScript, React, Python, SQL, Git, Figma'),
      choice('accent', 'Accent colour', ['Violet', 'Navy', 'Teal', 'Black']),
    ],
    async run(values) {
      if (!String(values.name || '').trim()) fail('Enter your name.')
      const pdf = await PDFDocument.create()
      const regular = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold)
      const allowed = new Set(regular.getCharacterSet())
      const clean = s => String(s || '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\t/g, ' ')
      const bad = [...new Set(Object.values(values).filter(v => typeof v === 'string').join('').split('').filter(ch => ch.trim() && !allowed.has(ch.codePointAt(0)) && !'‘’“”'.includes(ch)))]
      if (bad.length) fail(`The resume font supports English letters only. Remove these characters: ${bad.slice(0, 12).join(' ')}`)
      const accent = { Violet: rgb(.3, .18, .57), Navy: rgb(.1, .2, .42), Teal: rgb(.04, .42, .43), Black: rgb(.1, .1, .1) }[values.accent] || rgb(.3, .18, .57)
      const ink = rgb(.12, .14, .19), soft = rgb(.36, .4, .48)
      const W = 595.28, H = 841.89, M = 48
      let page = pdf.addPage([W, H]), y = H - M
      const need = h => { if (y - h < M) { page = pdf.addPage([W, H]); y = H - M } }
      const wrap = (s, font, size, width) => {
        const out = []
        for (const para of clean(s).split('\n')) {
          let line = ''
          for (const word of para.split(/\s+/).filter(Boolean)) {
            const next = line ? line + ' ' + word : word
            if (font.widthOfTextAtSize(next, size) > width && line) { out.push(line); line = word } else line = next
          }
          out.push(line)
        }
        return out
      }
      const write = (s, { font = regular, size = 10.5, color = ink, x = M, width = W - 2 * M, gap = 3 } = {}) => {
        for (const l of wrap(s, font, size, width)) { need(size + gap); page.drawText(l, { x, y: y - size, size, font, color }); y -= size + gap }
      }
      const heading = s => {
        y -= 10; need(28)
        page.drawText(s.toUpperCase(), { x: M, y: y - 11, size: 11, font: bold, color: accent })
        y -= 16; page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: .8, color: accent }); y -= 8
      }
      const row = (left, right, size = 10.5) => {
        need(size + 4)
        page.drawText(clean(left), { x: M, y: y - size, size, font: bold, color: ink })
        if (right) { const r = clean(right); page.drawText(r, { x: W - M - regular.widthOfTextAtSize(r, size - 1), y: y - size, size: size - 1, font: regular, color: soft }) }
        y -= size + 4
      }
      const bulletBlock = (raw, headLine) => {
        for (const line of String(raw || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean)) {
          if (/^[-•*]\s*/.test(line)) {
            const body = line.replace(/^[-•*]\s*/, '')
            need(14); page.drawText('•', { x: M + 4, y: y - 10.5, size: 10.5, font: bold, color: accent })
            write(body, { x: M + 16, width: W - 2 * M - 16 })
          } else { y -= 3; headLine(line.split(/\s*\|\s*/)) }
        }
      }
      page.drawText(clean(values.name), { x: M, y: y - 26, size: 26, font: bold, color: ink }); y -= 34
      if (values.title) write(values.title, { size: 12, color: accent, font: bold })
      if (values.contact) write(values.contact, { size: 10, color: soft })
      if (values.links) write(values.links, { size: 10, color: soft })
      if (String(values.summary || '').trim()) { heading('Summary'); write(values.summary) }
      if (String(values.experience || '').trim()) { heading('Experience'); bulletBlock(values.experience, ([role, org, dates]) => { row(role, dates); if (org) write(org, { size: 10, color: soft }) }) }
      if (String(values.projects || '').trim()) { heading('Projects'); bulletBlock(values.projects, ([nm, link]) => row(nm, link)) }
      if (String(values.education || '').trim()) {
        heading('Education')
        for (const line of String(values.education).split(/\r?\n/).map(l => l.trim()).filter(Boolean)) {
          const [degree, place, year, score] = line.split(/\s*\|\s*/)
          row(degree, [year, score].filter(Boolean).join(' · ')); if (place) write(place, { size: 10, color: soft }); y -= 2
        }
      }
      if (String(values.skills || '').trim()) { heading('Skills'); write(values.skills.split(',').map(s => s.trim()).filter(Boolean).join('  ·  ')) }
      const file = (values.name.trim().replace(/[^A-Za-z0-9]+/g, '-') || 'resume') + '-resume.pdf'
      return [await pdfResult(file, pdf, { text: `A4 resume, ${pdf.getPageCount()} page${pdf.getPageCount() > 1 ? 's' : ''}. Text stays selectable, so job portals can read it.` })]
    },
  },

  'image-resize-cm': {
    fields: [
      fileField('Images', 'image/*', true),
      field('width', 'Width', 3.5, 'number', { min: .1, step: 'any' }),
      field('height', 'Height', 4.5, 'number', { min: .1, step: 'any' }),
      choice('unit', 'Unit', ['cm', 'mm', 'inch']),
      field('dpi', 'Resolution (DPI)', 200, 'number', { min: 50, max: 1200, step: 1 }),
      choice('fit', 'How to fit', ['Crop to fill', 'Fit inside with white border', 'Stretch']),
      field('maxKb', 'Maximum file size in KB (0 = no limit)', 0, 'number', { min: 0, step: 1 }),
    ],
    async run({ files, width, height, unit, dpi, fit, maxKb }) {
      const list = requireFiles(files, 'an image')
      const per = { cm: 1 / 2.54, mm: 1 / 25.4, inch: 1 }[unit] || 1 / 2.54
      const d = num(dpi, 'DPI', { min: 50, max: 1200 })
      const W = Math.round(num(width, 'Width', { min: .1 }) * per * d), H = Math.round(num(height, 'Height', { min: .1 }) * per * d)
      if (W > 8000 || H > 8000) fail('That would be over 8000 pixels. Lower the size or DPI.')
      const limit = num(maxKb, 'Maximum size', { min: 0 }) * 1000
      const mode = { 'Crop to fill': 'cover', 'Fit inside with white border': 'contain', Stretch: 'stretch' }[fit]
      const out = []
      for (const file of list) {
        const image = await decode(file), c = canvas(W, H), ctx = c.getContext('2d')
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingQuality = 'high'
        drawInto(ctx, image, 0, 0, W, H, mode)
        let blob = await jpegWithDpi(c, d, .92)
        if (limit && blob.size > limit) {
          let lo = .08, hi = .92, best = null
          for (let i = 0; i < 9; i++) {
            const quality = (lo + hi) / 2, b = await jpegWithDpi(c, d, quality)
            if (b.size <= limit) { best = b; lo = quality } else hi = quality
          }
          if (!best) fail(`${file.name} can't get under ${maxKb} KB at this size. Lower the DPI.`)
          blob = best
        }
        out.push({ name: `${stem(file.name)}-${width}x${height}${unit}.jpg`, blob, text: `${W} × ${H} px at ${d} DPI = ${width} × ${height} ${unit} when printed · ${(blob.size / 1000).toFixed(1)} KB` })
      }
      return out
    },
  },

  'jpg-dpi-editor': {
    fields: [fileField('Images (JPG keeps its pixels; other formats are saved as JPG)', 'image/*', true), field('dpi', 'New DPI', 300, 'number', { min: 1, max: 65535, step: 1 })],
    async run({ files, dpi }) {
      const list = requireFiles(files, 'an image'), d = num(dpi, 'DPI', { min: 1, max: 65535, integer: true })
      return Promise.all(list.map(async file => {
        const raw = new Uint8Array(await file.arrayBuffer())
        if (raw[0] === 0xFF && raw[1] === 0xD8) {
          return { name: file.name, blob: new Blob([setJpegDpi(raw, d)], { type: 'image/jpeg' }), text: `${file.name}: DPI set to ${d}. Pixels and quality unchanged.` }
        }
        const image = await decode(file), c = canvas(image.width, image.height), ctx = c.getContext('2d')
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(image, 0, 0)
        return { name: stem(file.name) + '.jpg', blob: await jpegWithDpi(c, d, .95), text: `${file.name}: saved as JPG at ${d} DPI (${c.width} × ${c.height} px).` }
      }))
    },
  },

  'scan-enhance': {
    fields: [
      fileField('Photos of documents', 'image/*', true),
      choice('mode', 'Look', ['Clean colour', 'Grayscale', 'Black and white']),
      check('pdf', 'Also combine into one PDF', true),
    ],
    async run({ files, mode, pdf: makePdf }) {
      const list = requireFiles(files, 'a photo of a document')
      const out = [], doc = makePdf ? await PDFDocument.create() : null
      for (const file of list) {
        const image = await decode(file), k = Math.min(1, 2400 / Math.max(image.width, image.height))
        const c = canvas(image.width * k, image.height * k), ctx = c.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(image, 0, 0, c.width, c.height)
        cleanPaper(ctx, c.width, c.height, mode)
        const blob = await jpegWithDpi(c, 200, .85)
        out.push({ name: `${stem(file.name)}-scan${list.length > 1 ? '-' + (out.length + 1) : ''}.jpg`, blob })
        if (doc) {
          const img = await doc.embedJpg(new Uint8Array(await blob.arrayBuffer()))
          const s = Math.min(mm(210) / c.width, mm(297) / c.height), portrait = c.height >= c.width
          const [pw, ph] = portrait ? [mm(210), mm(297)] : [mm(297), mm(210)], s2 = Math.min(pw / c.width, ph / c.height) || s
          doc.addPage([pw, ph]).drawImage(img, { x: (pw - c.width * s2) / 2, y: (ph - c.height * s2) / 2, width: c.width * s2, height: c.height * s2 })
        }
      }
      if (doc) out.unshift(await pdfResult('scanned-document.pdf', doc, { text: `${list.length} page${list.length > 1 ? 's' : ''} cleaned. For a straighter page, use Document Perspective Crop first.` }))
      return out
    },
  },

  'pdf-split-by-size': {
    fields: [fileField('PDF file', 'application/pdf,.pdf'), field('maxKb', 'Maximum size of each part (KB)', 1000, 'number', { min: 20, step: 1 })],
    async run({ files, maxKb }) {
      const [file] = requireFiles(files, 'a PDF')
      const limit = num(maxKb, 'Maximum size', { min: 20 }) * 1000
      let source
      try { source = await PDFDocument.load(await file.arrayBuffer()) } catch { fail('This PDF could not be opened. If it has a password, unlock it first.') }
      const total = source.getPageCount(), parts = []
      const build = async (from, to) => {
        const doc = await PDFDocument.create()
        for (const p of await doc.copyPages(source, Array.from({ length: to - from }, (_, i) => from + i))) doc.addPage(p)
        return doc.save({ useObjectStreams: true })
      }
      let start = 0
      while (start < total) {
        let end = start + 1, bytes = await build(start, end)
        if (bytes.length > limit) fail(`Page ${start + 1} alone is ${(bytes.length / 1000).toFixed(0)} KB, over your limit. Compress the PDF first.`)
        // Grow the part one page at a time, doubling the step while it still fits.
        let step = 1
        while (end < total) {
          const next = Math.min(total, end + step), attempt = await build(start, next)
          if (attempt.length <= limit) { end = next; bytes = attempt; step *= 2 }
          else if (step > 1) step = 1
          else break
        }
        parts.push({ name: `${stem(file.name)}-part${parts.length + 1}-pages-${start + 1}-${end}.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) })
        start = end
      }
      parts[0].text = `${parts.length} part${parts.length > 1 ? 's' : ''}, each under ${maxKb} KB.`
      return parts
    },
  },

  'pdf-image-watermark': {
    fields: [
      fileField('PDF file', 'application/pdf,.pdf'),
      fileField('Logo or stamp image', 'image/*', false, 'image'),
      choice('position', 'Position', ['Center', 'Top right', 'Top left', 'Bottom right', 'Bottom left']),
      field('size', 'Width as % of page', 30, 'number', { min: 2, max: 100 }),
      field('opacity', 'Opacity (%)', 30, 'number', { min: 5, max: 100 }),
      text('pages', 'Pages (blank means all, e.g. 1-3, 5)'),
    ],
    async run({ files, image, position, size, opacity, pages }) {
      const [file] = requireFiles(files, 'a PDF'), [logo] = requireFiles(image, 'a logo or stamp image')
      let pdf
      try { pdf = await PDFDocument.load(await file.arrayBuffer()) } catch { fail('This PDF could not be opened. If it has a password, unlock it first.') }
      const img = await embedImage(pdf, logo), count = pdf.getPageCount()
      const chosen = new Set()
      if (String(pages || '').trim()) for (const part of String(pages).split(',')) {
        const [a, b] = part.split('-').map(s => parseInt(s, 10))
        if (!a || a < 1 || a > count || (b && (b < a || b > count))) fail(`Pages must be between 1 and ${count}.`)
        for (let p = a; p <= (b || a); p++) chosen.add(p - 1)
      } else for (let p = 0; p < count; p++) chosen.add(p)
      const share = num(size, 'Width', { min: 2, max: 100 }) / 100, alpha = num(opacity, 'Opacity', { min: 5, max: 100 }) / 100
      for (const i of chosen) {
        const page = pdf.getPage(i), { width, height } = page.getSize(), w = width * share, h = w * img.height / img.width, m = Math.min(width, height) * .05
        const x = position.includes('left') ? m : position.includes('right') ? width - w - m : (width - w) / 2
        const y = position.startsWith('Top') ? height - h - m : position.startsWith('Bottom') ? m : (height - h) / 2
        page.drawImage(img, { x, y, width: w, height: h, opacity: alpha })
      }
      return [await pdfResult(`${stem(file.name)}-watermarked.pdf`, pdf, { text: `Stamped on ${chosen.size} page${chosen.size > 1 ? 's' : ''}.` })]
    },
  },

  'gst-calculator': {
    fields: [
      field('amount', 'Amount (₹)', 1000, 'number', { min: 0, step: 'any' }),
      field('rate', 'GST rate (%)', 18, 'number', { min: 0, max: 100, step: 'any' }),
      choice('mode', 'The amount is', ['Before GST (add GST)', 'Including GST (remove GST)']),
      choice('supply', 'Supply', ['Within the same state (CGST + SGST)', 'Between states (IGST)']),
    ],
    run({ amount, rate, mode, supply }) {
      const a = num(amount, 'Amount', { min: 0 }), r = num(rate, 'GST rate', { min: 0, max: 100 }) / 100
      const base = mode.startsWith('Before') ? a : a / (1 + r), tax = base * r
      const split = supply.startsWith('Within') ? { [`CGST (${fmt(r * 50)}%)`]: rupees(tax / 2), [`SGST (${fmt(r * 50)}%)`]: rupees(tax / 2) } : { [`IGST (${fmt(r * 100)}%)`]: rupees(tax) }
      return lines({ 'Price before GST': rupees(base), ...split, 'Total GST': rupees(tax), 'Price including GST': rupees(base + tax), Note: 'Check the current GST rate for your item on the GST portal.' })
    },
  },

  'lakh-crore-converter': {
    fields: [
      field('value', 'Number', 2.5, 'number', { step: 'any' }),
      choice('unit', 'Unit', ['Crore', 'Lakh', 'Thousand', 'Ones', 'Million', 'Billion', 'Trillion']),
    ],
    run({ value, unit }) {
      const v = num(value, 'Number')
      const scale = { Ones: 1, Thousand: 1e3, Lakh: 1e5, Crore: 1e7, Million: 1e6, Billion: 1e9, Trillion: 1e12 }
      const n = v * scale[unit]
      if (Math.abs(n) > 1e18) fail('That number is too large.')
      const show = (s) => fmt(n / scale[s], 6)
      return lines({
        'Indian format': indianDigits(n), 'International format': Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }),
        'In words (Indian)': Number.isInteger(n) || Math.abs(n) >= 1 ? indianWords(n) + (Number.isInteger(n) ? '' : ' (whole part)') : '',
        Lakh: show('Lakh'), Crore: show('Crore'), Thousand: show('Thousand'), Million: show('Million'), Billion: show('Billion'),
      })
    },
  },

  'fd-calculator': {
    fields: [
      field('principal', 'Deposit amount (₹)', 100000, 'number', { min: 1, step: 'any' }),
      field('rate', 'Interest rate (% per year)', 7, 'number', { min: 0, max: 50, step: 'any' }),
      field('years', 'Years', 3, 'number', { min: 0, max: 50, step: 1 }),
      field('months', 'Extra months', 0, 'number', { min: 0, max: 11, step: 1 }),
      choice('compound', 'Interest is added', ['Quarterly (most Indian banks)', 'Monthly', 'Half-yearly', 'Yearly', 'Not added (simple interest)']),
    ],
    run({ principal, rate, years, months, compound }) {
      const p = num(principal, 'Deposit amount', { min: 1 }), r = num(rate, 'Interest rate', { min: 0, max: 50 }) / 100
      const t = num(years, 'Years', { min: 0, max: 50 }) + num(months, 'Extra months', { min: 0, max: 11 }) / 12
      if (t <= 0) fail('Enter a period longer than zero.')
      const n = { 'Quarterly (most Indian banks)': 4, Monthly: 12, 'Half-yearly': 2, Yearly: 1 }[compound]
      const maturity = n ? p * Math.pow(1 + r / n, n * t) : p * (1 + r * t)
      return lines({ 'Maturity amount': rupees(maturity), 'Interest earned': rupees(maturity - p), 'Effective yearly return': fmt(n ? (Math.pow(1 + r / n, n) - 1) * 100 : r * 100) + '%', Note: 'Before tax (TDS). Your bank\'s figure can differ slightly by its rounding and day count.' })
    },
  },

  'rd-calculator': {
    fields: [
      field('monthly', 'Monthly deposit (₹)', 5000, 'number', { min: 1, step: 'any' }),
      field('rate', 'Interest rate (% per year)', 6.8, 'number', { min: 0, max: 50, step: 'any' }),
      field('months', 'Number of months', 24, 'number', { min: 1, max: 600, step: 1 }),
    ],
    run({ monthly, rate, months }) {
      const m = num(monthly, 'Monthly deposit', { min: 1 }), r = num(rate, 'Interest rate', { min: 0, max: 50 }) / 100, n = num(months, 'Months', { min: 1, max: 600, integer: true })
      // Each instalment earns interest compounded quarterly for the months it stays deposited.
      let maturity = 0
      for (let k = n; k >= 1; k--) maturity += m * Math.pow(1 + r / 4, 4 * k / 12)
      const paid = m * n
      return lines({ 'Maturity amount': rupees(maturity), 'Total deposited': rupees(paid), 'Interest earned': rupees(maturity - paid), Note: 'Uses quarterly compounding, the usual method for bank RDs. Before tax.' })
    },
  },

  'speed-distance-time': {
    fields: [
      choice('find', 'Find', ['Speed', 'Distance', 'Time']),
      field('distance', 'Distance (km)', 120, 'number', { min: 0, step: 'any' }),
      field('speed', 'Speed (km/h)', 60, 'number', { min: 0, step: 'any' }),
      field('time', 'Time (hours, e.g. 1.5 = 1 h 30 min)', 2, 'number', { min: 0, step: 'any' }),
    ],
    run({ find, distance, speed, time }) {
      const hm = h => { const total = Math.round(h * 60); return `${Math.floor(total / 60)} h ${total % 60} min` }
      if (find === 'Speed') {
        const d = num(distance, 'Distance', { min: 0 }), t = num(time, 'Time', { min: 1e-9 })
        return lines({ Speed: `${fmt(d / t)} km/h`, 'In m/s': fmt(d / t / 3.6), 'In mph': fmt(d / t / 1.609344) })
      }
      if (find === 'Distance') {
        const s = num(speed, 'Speed', { min: 0 }), t = num(time, 'Time', { min: 0 })
        return lines({ Distance: `${fmt(s * t)} km`, 'In miles': fmt(s * t / 1.609344) })
      }
      const d = num(distance, 'Distance', { min: 0 }), s = num(speed, 'Speed', { min: 1e-9 })
      return lines({ Time: hm(d / s), 'In hours': fmt(d / s, 4) })
    },
  },
}
