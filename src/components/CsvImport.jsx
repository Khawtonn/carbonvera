// (Claude Code, agentic) CSV import with automatic column matching (FP1 stretch goal 1).
// Flow: choose a file -> the app guesses which column is which -> the user checks or fixes
// the matches and sees a preview -> Import saves each row to Firestore, calling the distance
// and CO2e APIs only for rows that don't already have those numbers.
import { useState, useRef } from 'react'
import { collection, addDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { getDistanceKm, getCo2eKg } from '../utils/apis'
import { IMPORT_FIELDS, parseCsv, matchColumns, rowsToShipments } from '../utils/csvImport'

// Each row without a CO2e number costs API calls, so keep one import to a sensible size
const MAX_ROWS = 100

const SAMPLE_CSV = [
  'Ship Date,Item,Vendor,Transport,Weight (lbs),Origin,Destination',
  '2026-03-04,Ceramic mugs,Harbor Clay Co.,Truck,260,"Seattle, WA","Portland, OR"',
  '3/18/2026,Bamboo trays,Green Fiber Ltd.,Sea freight,900,"Shanghai, China","Seattle, WA"',
  '4/2/2026,Packaging film,Pacific Plastics,Air,120,"Los Angeles, CA","Seattle, WA"',
].join('\n')

function CsvImport({ user, onImported }) {
  const [fileName, setFileName] = useState('')
  const [headers, setHeaders] = useState([])
  const [dataRows, setDataRows] = useState([])
  const [mapping, setMapping] = useState({})
  const [fileError, setFileError] = useState('')
  const [progress, setProgress] = useState(null) // { done, total } while importing
  const [summary, setSummary] = useState(null) // { saved, failed: [...] } after importing
  const fileInput = useRef(null)

  async function chooseFile(e) {
    const file = e.target.files[0]
    setSummary(null)
    setFileError('')
    if (!file) return
    const rows = parseCsv(await file.text())
    if (rows.length < 2) {
      setFileError("That file has no data rows. It needs a header row and at least one shipment.")
      reset(false)
      return
    }
    setFileName(file.name)
    setHeaders(rows[0])
    setDataRows(rows.slice(1, MAX_ROWS + 1))
    setMapping(matchColumns(rows[0]))
    if (rows.length - 1 > MAX_ROWS) {
      setFileError(`Only the first ${MAX_ROWS} rows will be imported (the file has ${rows.length - 1}).`)
    }
  }

  function reset(clearMessages = true) {
    setFileName('')
    setHeaders([])
    setDataRows([])
    setMapping({})
    if (clearMessages) setFileError('')
    if (fileInput.current) fileInput.current.value = ''
  }

  function downloadSample() {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'carbonvera-sample-import.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const missingRequired = IMPORT_FIELDS.filter((f) => f.required && !(mapping[f.key] >= 0))
  const results = missingRequired.length === 0 ? rowsToShipments(headers, dataRows, mapping) : []
  const ready = results.filter((r) => r.ok).map((r) => r.shipment)
  const problems = results.filter((r) => !r.ok)
  const needApi = ready.filter((s) => s.co2eKg == null).length

  async function importRows() {
    setProgress({ done: 0, total: ready.length })
    const saved = []
    const failed = []
    const routeCache = {} // same route twice in one file -> look up the distance once

    for (let i = 0; i < ready.length; i++) {
      const s = ready[i]
      try {
        let distanceKm = s.distanceKm
        if (distanceKm == null) {
          const route = (s.origin + '|' + s.destination).toLowerCase()
          if (routeCache[route] == null) {
            routeCache[route] = await getDistanceKm(s.origin, s.destination)
          }
          distanceKm = routeCache[route]
        }
        const co2eKg = s.co2eKg ?? (await getCo2eKg(s.weightKg, distanceKm, s.mode))
        const newData = { ...s, userId: user.uid, distanceKm, co2eKg, source: 'CSV import' }
        const ref = await addDoc(collection(db, 'shipments'), newData)
        saved.push({ id: ref.id, ...newData })
      } catch (e) {
        console.error('Error importing row: ', e)
        failed.push(`${s.product} (${s.origin} → ${s.destination})`)
      }
      setProgress({ done: i + 1, total: ready.length })
    }

    setProgress(null)
    setSummary({ saved: saved.length, failed })
    onImported(saved)
    reset()
  }

  return (
    <section className="card csvImport" aria-labelledby="csvImportTitle">
      <h2 className="cardTitle" id="csvImportTitle">Import shipments from a CSV file</h2>
      <p className="normalText">
        Export a spreadsheet or carrier report as CSV. CarbonVera matches the columns for you, and you can fix
        any match before importing.{' '}
        <button type="button" className="linkButton" onClick={downloadSample}>Download a sample file</button>
      </p>

      <div className="field">
        <label htmlFor="csvFile">CSV file</label>
        <input ref={fileInput} id="csvFile" type="file" accept=".csv,text/csv" onChange={chooseFile}
          disabled={progress !== null} />
      </div>

      {fileError && <p className="formError" role="alert">{fileError}</p>}

      {summary && (
        <p className="normalText importSummary" role="status">
          Imported {summary.saved} shipment{summary.saved === 1 ? '' : 's'}.
          {summary.failed.length > 0 && ` ${summary.failed.length} could not be estimated (check the city names): ${summary.failed.join(', ')}.`}
        </p>
      )}

      {headers.length > 0 && (
        <>
          <h3 className="importStep">1. Check the column matches for {fileName}</h3>
          <div className="matchGrid">
            {IMPORT_FIELDS.map((field) => (
              <div className="field" key={field.key}>
                <label htmlFor={`match-${field.key}`}>
                  {field.label}{field.required ? '' : ' (optional)'}
                </label>
                <select
                  id={`match-${field.key}`}
                  value={mapping[field.key] ?? -1}
                  onChange={(e) => setMapping({ ...mapping, [field.key]: Number(e.target.value) })}
                  className={field.required && !(mapping[field.key] >= 0) ? 'unmatched' : ''}
                >
                  <option value={-1}>{field.required ? '— choose a column —' : '— not in file —'}</option>
                  {headers.map((h, i) => (
                    <option key={i} value={i}>{h || `Column ${i + 1}`}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {missingRequired.length > 0 ? (
            <p className="formError" role="alert">
              Choose a column for: {missingRequired.map((f) => f.label).join(', ')}.
            </p>
          ) : (
            <>
              <h3 className="importStep">2. Preview</h3>
              <p className="normalText" role="status">
                {ready.length} of {dataRows.length} rows are ready.
                {needApi > 0 && ` ${needApi} will be estimated with the distance and CO2e APIs (this can take a few seconds each).`}
              </p>
              {problems.length > 0 && (
                <ul className="importProblems">
                  {problems.slice(0, 5).map((p) => (
                    <li key={p.line}>Line {p.line} will be skipped: {p.problem}.</li>
                  ))}
                  {problems.length > 5 && <li>…and {problems.length - 5} more.</li>}
                </ul>
              )}
              {ready.length > 0 && (
                <div className="tableScroll" tabIndex={0} role="region" aria-label="Import preview (table)">
                  <table>
                    <caption className="visuallyHidden">First rows that will be imported</caption>
                    <thead>
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Product</th>
                        <th scope="col">Supplier</th>
                        <th scope="col">Mode</th>
                        <th scope="col">Weight</th>
                        <th scope="col">Route</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ready.slice(0, 5).map((s, i) => (
                        <tr key={i}>
                          <td>{s.date}</td>
                          <td>{s.product}</td>
                          <td>{s.supplier}</td>
                          <td>{s.mode}</td>
                          <td>{s.weightKg} kg</td>
                          <td>{s.origin} → {s.destination}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="importActions">
                <button type="button" className="primaryButton" onClick={importRows}
                  disabled={ready.length === 0 || progress !== null}>
                  {progress
                    ? `Importing ${progress.done} of ${progress.total}…`
                    : `Import ${ready.length} shipment${ready.length === 1 ? '' : 's'}`}
                </button>
                <button type="button" className="linkButton" onClick={() => reset()} disabled={progress !== null}>
                  Cancel
                </button>
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}

export default CsvImport
