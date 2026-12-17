function escapeCsvValue(value) {
  if (value === null || value === undefined) {
    return ''
  }
  const text = String(value)
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function sanitizeCsvFilename(filename) {
  const cleaned = String(filename || 'report.csv')
    .replace(/[\\/:*?"<>|]/g, '-')
    .trim()
  return cleaned.toLowerCase().endsWith('.csv') ? cleaned : `${cleaned}.csv`
}

export function formatCsvContent(headers, rows) {
  const headerLine = headers.map((header) => escapeCsvValue(header.label)).join(',')
  const bodyLines = rows.map((row) =>
    headers.map((header) => escapeCsvValue(row[header.key])).join(','),
  )
  return [headerLine, ...bodyLines].join('\r\n')
}

export function downloadCsvFile(filename, headers, rows) {
  const csvContent = formatCsvContent(headers, rows)
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return csvContent
  }

  const safeName = sanitizeCsvFilename(filename)
  const link = document.createElement('a')
  link.style.display = 'none'
  link.setAttribute('download', safeName)
  link.download = safeName

  let objectUrl = null
  if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const blob = new Blob(['\uFEFF', csvContent], { type: 'text/csv;charset=utf-8;' })
    objectUrl = URL.createObjectURL(blob)
    link.href = objectUrl
  } else {
    link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csvContent}`)}`
  }

  document.body.appendChild(link)
  link.click()

  window.setTimeout(() => {
    if (link.parentNode) {
      link.parentNode.removeChild(link)
    }
    if (objectUrl && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(objectUrl)
    }
  }, 5000)

  return csvContent
}
