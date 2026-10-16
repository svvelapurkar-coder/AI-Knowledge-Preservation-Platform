

import { useEffect, useState } from 'react'
import './App.css'

const navigation = [
  { label: 'Overview', icon: '◫' },
  { label: 'Documents', icon: '▤' },
  { label: 'Upload documents', icon: '⇧' },
]

function App() {
  
  const [apiStatus, setApiStatus] = useState('Checking connection...')
  const [documents, setDocuments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  const [uploadError, setUploadError] = useState('')

  useEffect(() => {
    async function loadDocuments() {
      try {
        const response = await fetch('/api/documents?limit=100&offset=0')

        if (!response.ok) {
          throw new Error(`API returned HTTP ${response.status}`)
        }

        const data = await response.json()

        setDocuments(data)
        setApiStatus('Connected')
        setApiError('')
      } catch (error) {
        console.error('Failed to load documents:', error)
        setApiStatus('Connection failed')
        setApiError('Could not load documents. Check that the backend is running.')
      } finally {
        setIsLoading(false)
      }
    }

    loadDocuments()
  }, [])

  async function refreshDocuments() {
      try {
        const response = await fetch('/api/documents?limit=100&offset=0')

        if (!response.ok) {
          throw new Error(`API returned HTTP ${response.status}`)
        }

        const data = await response.json()
        setDocuments(data)
        setApiStatus('Connected')
        setApiError('')
      } catch (error) {
        console.error('Failed to refresh documents:', error)
        setApiStatus('Connection failed')
        setApiError('Could not refresh the document library.')
      }
    }

  async function handleUpload(event) {
      const file = event.target.files?.[0]

      if (!file) return

      setUploadMessage('')
      setUploadError('')

      const allowedExtensions = ['.pdf', '.docx', '.txt']
      const extension = file.name
        .slice(file.name.lastIndexOf('.'))
        .toLowerCase()

      if (!allowedExtensions.includes(extension)) {
        setUploadError('Please select a PDF, DOCX, or TXT file.')
        event.target.value = ''
        return
      }

      setIsUploading(true)

      try {
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/documents/upload', {
          method: 'POST',
          body: formData,
        })

        const result = await response.json().catch(() => ({}))

        if (!response.ok) {
          throw new Error(
            result.detail || `Upload failed (HTTP ${response.status})`
          )
        }

        setUploadMessage(
          `Successfully uploaded ${result.original_filename || file.name}.`
        )

        await refreshDocuments()
      } catch (error) {
        console.error('Document upload failed:', error)
        setUploadError(error.message || 'Unable to upload the document.')
      } finally {
        setIsUploading(false)
        event.target.value = ''
      }
    }



  const documentCount = documents.length

  const [activePage, setActivePage] = useState('Overview')
  
  const [searchQuery, setSearchQuery] = useState('')

  const stats = [
    {
      label: 'Documents loaded',
      value: documentCount,
      note: 'Records returned by the API',
      icon: '▤',
    },
    {
      label: 'Successfully processed',
      value: '—',
      note: 'Extraction status not yet exposed',
      icon: '✓',
    },
    {
      label: 'Failed extractions',
      value: '—',
      note: 'Extraction status not yet exposed',
      icon: '!',
    },
    {
      label: 'Pending processing',
      value: '—',
      note: 'Extraction status not yet exposed',
      icon: '◷',
    },
  ]

  
  const filteredDocuments = documents.filter((document) => {
    const query = searchQuery.trim().toLowerCase()

    return (
      document.title?.toLowerCase().includes(query) ||
      document.original_filename?.toLowerCase().includes(query) ||
      document.id?.toLowerCase().includes(query) ||
      document.status?.toLowerCase().includes(query)
    )
  })


  return (

    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">K</div>
          <div>
            <div className="brand-name">Knowledge<span>.</span></div>
            <div className="brand-caption">GOVERNANCE PLATFORM</div>
          </div>
        </div>

        <div>
          <p>Backend status: {apiStatus}</p>
          <p>Documents returned: {documentCount ?? '—'}</p>
        </div>


        <div className="nav-heading">WORKSPACE</div>
        <nav className="navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              key={item.label}
              className={`nav-item ${activePage === item.label ? 'active' : ''}`}
              onClick={() => setActivePage(item.label)}
              type="button"
            >
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              {item.label}
              {item.label === 'Upload documents' && (
                <span className="nav-plus">+</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="storage-card">
            <div className="storage-icon">◈</div>
            <strong>Your knowledge, preserved.</strong>
            <p>A central place to organize and preserve your documents.</p>
          </div>
          <div className="profile">
            <div className="profile-avatar">AI</div>
            <div>
              <strong>Project workspace</strong>
              <p>Local environment</p>
            </div>
            <span className="online-dot" title="Local workspace" />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>
          <div className="topbar-right">
            <span className="environment"><span /> Local environment</span>
            <div className="topbar-avatar">AI</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <div className="eyebrow"><span /> KNOWLEDGE WORKSPACE</div>
              <h1>{activePage === 'Overview' ? 'Your knowledge, at a glance.' : activePage}</h1>
              <p className="welcome-description">
                {activePage === 'Overview'
                  ? 'Manage, preserve, and explore your organization’s knowledge in one place.'
                  : activePage === 'Documents'
                    ? 'Browse and manage your uploaded knowledge documents.'
                    : 'Add documents to your knowledge preservation workspace.'}
              </p>
            </div>
            <button
              className="primary-button"
              type="button"
              onClick={() => setActivePage('Upload documents')}
            >
              <span>＋</span> Upload document
            </button>
          </section>

          {activePage === 'Overview' ? (
            <>
              <section className="stats-grid" aria-label="Document statistics">
                {stats.map((stat, index) => (
                  <article className="stat-card" key={stat.label}>
                    <div className={`stat-icon stat-icon-${index}`}>{stat.icon}</div>
                    <p className="stat-label">{stat.label}</p>
                    <div className="stat-value">{stat.value}</div>
                    <p className="stat-note">{stat.note}</p>
                  </article>
                ))}
              </section>

              <section className="documents-panel">
                <div className="panel-header">
                  <div>
                    <h2>Recent documents</h2>
                    <p>Your latest additions to the knowledge library.</p>
                  </div>
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => setActivePage('Documents')}
                  >
                    View library <span>→</span>
                  </button>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>DOCUMENT</th>
                        <th>STATUS</th>
                        <th>UPLOADED</th>
                        <th>ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        <tr>
                          <td colSpan={4} className="empty-cell">
                            Loading documents...
                          </td>
                        </tr>
                      ) : apiError ? (
                        <tr>
                          <td colSpan={4} className="empty-cell" role="alert">
                            {apiError}
                          </td>
                        </tr>
                      ) : documents.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="empty-cell">
                            <div className="empty-state">
                              <strong>No documents found</strong>
                              <p>Upload a document to get started.</p>
                              <button
                                className="text-button"
                                type="button"
                                onClick={() => setActivePage('Upload documents')}
                              >
                                Upload a document
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        documents.slice(0, 5).map((document) => (
                          <tr key={document.id}>
                            <td>
                              <strong>{document.title}</strong>
                              <p>{document.original_filename}</p>
                            </td>
                            <td>{document.status}</td>
                            <td>
                              {document.created_at
                                ? new Date(document.created_at).toLocaleDateString()
                                : '—'}
                            </td>
                            <td title={document.id}>
                              {document.id.slice(0, 8)}…
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="panel-footer">
                  <span>Document activity</span>
                  <span className="footer-status"><span /> Awaiting API connection</span>
                </div>
              </section>

              <section className="coming-soon">
                <div className="coming-icon">✳</div>
                <div>
                  <span className="coming-label">NEXT PHASE</span>
                  <h3>From documents to discoverable knowledge</h3>
                  <p>Semantic search and AI-powered answers will follow once embeddings and retrieval are implemented.</p>
                </div>
                <span className="upcoming-badge">Upcoming</span>
              </section>
            </>
          ) : activePage === 'Documents' ? (
            <section className="documents-panel secondary-page">
              <div className="panel-header">
                <div>
                  <h2>Document library</h2>
                  <p>
                    {filteredDocuments.length} matching document(s)
                    {' '}from the records currently loaded.
                  </p>
                </div>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => setSearchQuery('')}
                >
                  Clear search
                </button>
              </div>

              <div style={{ padding: '0 24px 20px' }}>
                <label htmlFor="document-search">Search documents</label>
                <input
                  id="document-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by title, filename, ID, or status..."
                  style={{
                    display: 'block',
                    width: '100%',
                    marginTop: '8px',
                    padding: '12px',
                    border: '1px solid #d9dfeb',
                    borderRadius: '8px',
                    font: 'inherit',
                  }}
                />
              </div>

              {isLoading ? (
                <p style={{ padding: '24px' }}>Loading documents...</p>
              ) : apiError ? (
                <p role="alert" style={{ padding: '24px' }}>{apiError}</p>
              ) : filteredDocuments.length === 0 ? (
                <div className="empty-state secondary-empty">
                  <strong>No matching documents</strong>
                  <p>Try another search term.</p>
                </div>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>DOCUMENT</th>
                        <th>STATUS</th>
                        <th>UPLOADED</th>
                        <th>ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDocuments.map((document) => (
                        <tr key={document.id}>
                          <td>
                            <strong>{document.title}</strong>
                            <p>{document.original_filename}</p>
                          </td>
                          <td>{document.status}</td>
                          <td>
                            {document.created_at
                              ? new Date(document.created_at).toLocaleDateString()
                              : '—'}
                          </td>
                          <td title={document.id}>
                            {document.id.slice(0, 8)}…
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : (
            <section className="documents-panel secondary-page">
              <div className="panel-header">
                <div>
                  <h2>Upload documents</h2>
                  <p>
                    Add PDF, Word, or text documents to your knowledge repository.
                  </p>
                </div>
              </div>

              <div className="upload-card">
                <div className="upload-icon">⇧</div>

                <h2>Select a document</h2>

                <p>
                  Choose a PDF, DOCX, or TXT file to upload and process.
                </p>

                <label className="upload-button">
                  {isUploading ? 'Uploading...' : 'Choose a document'}

                  <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleUpload}
                    disabled={isUploading}
                    hidden
                  />
                </label>

                <p className="upload-formats">
                  Supported formats: PDF, DOCX, TXT
                </p>

                {uploadMessage && (
                  <p className="upload-success" role="status">
                    {uploadMessage}
                  </p>
                )}

                {uploadError && (
                  <p className="upload-error" role="alert">
                    {uploadError}
                  </p>
                )}
              </div>
            </section>
          )}

          <footer className="page-footer">
            <span>AI Knowledge Governance &amp; Preservation Platform</span>
            <span>Phase 1 · Document preservation</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
