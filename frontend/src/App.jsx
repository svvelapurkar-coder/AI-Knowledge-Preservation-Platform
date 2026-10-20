

import { useEffect, useState } from 'react'
import './App.css'

function getExtractionStatusClass(status) {
  switch (status?.toLowerCase()) {
    case 'completed':
      return 'status-completed'
    case 'pending':
      return 'status-pending'
    case 'failed':
      return 'status-failed'
    default:
      return 'status-unknown'
  }
}

const navigation = [
  { label: 'Overview', icon: '◫' },
  { label: 'Documents', icon: '▤' },
  { label: 'Chunks', icon: '▦' },
  { label: 'Upload documents', icon: '⇧' },
  { label: 'Semantic Search', icon: '⌕' },
]

function App() {
  
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedChunkDocumentId, setSelectedChunkDocumentId] = useState('')
  const [documentChunks, setDocumentChunks] = useState([])
  const [isLoadingChunks, setIsLoadingChunks] = useState(false)
  const [isGeneratingChunks, setIsGeneratingChunks] = useState(false)
  const [chunksError, setChunksError] = useState('')
  const [chunksMessage, setChunksMessage] = useState('')
  const [apiStatus, setApiStatus] = useState('Checking connection...')
  const [documents, setDocuments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [documentStats, setDocumentStats] = useState({
    total_documents: 0,
    completed: 0,
    failed: 0,
    pending: 0,
  })
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [detailsError, setDetailsError] = useState('') 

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
    refreshDocumentStats()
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

      await refreshDocumentStats()
    } catch (error) {
      console.error('Failed to refresh documents:', error)
      setApiStatus('Connection failed')
      setApiError('Could not refresh the document library.')
    }
  }

  async function refreshDocumentStats() {
    try {
      const response = await fetch('/api/documents/stats')

      if (!response.ok) {
        throw new Error('Failed to fetch document statistics')
      }

      const data = await response.json()
      setDocumentStats(data)
    } catch (error) {
      console.error('Error fetching document statistics:', error)
    }
  }
  
  async function handleSemanticSearch(event) {
    event.preventDefault()

    const query = searchQuery.trim()

    if (!query) {
      setSearchError('Enter a question or search phrase.')
      setSearchResults([])
      setHasSearched(false)
      return
    }

    setIsSearching(true)
    setSearchError('')
    setSearchResults([])
    setHasSearched(false)

    try {
      const params = new URLSearchParams({
        q: query,
        top_k: '5',
      })

      const response = await fetch(
        `/api/documents/search/semantic?${params.toString()}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || `Search failed (HTTP ${response.status})`
        )
      }

      setSearchResults(data)
      setHasSearched(true)
    } catch (error) {
      console.error('Semantic search failed:', error)
      setSearchError(error.message || 'Unable to perform semantic search.')
    } finally {
      setIsSearching(false)
    }
  }
  
  async function handleViewDetails(documentId) {
    setIsLoadingDetails(true)
    setDetailsError('')
    setSelectedDocument(null)

    try {
      const response = await fetch(`/api/documents/${documentId}`)

      if (!response.ok) {
        throw new Error(`Failed to load details (HTTP ${response.status})`)
      }

      const data = await response.json()
      setSelectedDocument(data)
    } catch (error) {
      console.error('Failed to load document details:', error)
      setDetailsError(error.message || 'Could not load document details.')
    } finally {
      setIsLoadingDetails(false)
    }
  }
  
  async function handleLoadChunks(documentId) {
    if (!documentId) {
      setDocumentChunks([])
      setChunksError('')
      return
    }

    setSelectedChunkDocumentId(documentId)
    setIsLoadingChunks(true)
    setChunksError('')
    setChunksMessage('')
    setDocumentChunks([])

    try {
      const response = await fetch(
        `/api/documents/${documentId}/chunks`
      )

      if (!response.ok) {
        throw new Error(`Failed to load chunks (HTTP ${response.status})`)
      }

      const data = await response.json()
      setDocumentChunks(data)
    } catch (error) {
      console.error('Failed to load document chunks:', error)
      setChunksError(error.message || 'Unable to load document chunks.')
    } finally {
      setIsLoadingChunks(false)
    }
  }

  async function handleGenerateChunks() {
    if (!selectedChunkDocumentId) {
      setChunksError('Please select a document first.')
      return
    }

    setIsGeneratingChunks(true)
    setChunksError('')
    setChunksMessage('')

    try {
      const response = await fetch(
        `/api/documents/${selectedChunkDocumentId}/chunks`,
        { method: 'POST' }
      )

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          result.detail || `Chunk generation failed (HTTP ${response.status})`
        )
      }

      setChunksMessage(
        `Successfully generated ${result.chunk_count} chunk(s).`
      )

      await handleLoadChunks(selectedChunkDocumentId)
    } catch (error) {
      console.error('Failed to generate document chunks:', error)
      setChunksError(error.message || 'Unable to generate chunks.')
    } finally {
      setIsGeneratingChunks(false)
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



  
  const [activePage, setActivePage] = useState('Overview')
  const [searchQuery, setSearchQuery] = useState('')
  const documentCount = documentStats.total_documents
  const processedCount = documentStats.completed
  const failedCount = documentStats.failed
  const pendingCount = documentStats.pending

  const stats = [
    {
      label: 'Documents loaded',
      value: documentCount,
      note: 'Records returned by the API',
      icon: '▤',
    },
    {
      label: 'Successfully processed',
      value: processedCount,
      note: 'Extraction status not yet exposed',
      icon: '✓',
    },
    {
      label: 'Failed extractions',
      value: failedCount,
      note: 'Documents with extraction errors',
      icon: '!',
    },
    {
      label: 'Pending processing',
      value: pendingCount,
      note: 'Pending or missing extraction status',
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
                    : activePage === 'Chunks'
                      ? 'Generate and inspect LangChain text chunks.'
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

              
              {(isLoadingDetails || detailsError || selectedDocument) && (
                <section
                  className="documents-panel"
                  style={{ margin: '0 24px 24px', padding: '24px' }}
                  aria-live="polite"
                >
                  <div className="panel-header">
                    <div>
                      <h2>Document details</h2>
                      <p>Metadata and extracted content from the backend.</p>
                    </div>

                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => {
                        setSelectedDocument(null)
                        setDetailsError('')
                      }}
                    >
                      Close details
                    </button>
                  </div>

                  {isLoadingDetails ? (
                    <p>Loading document details...</p>
                  ) : detailsError ? (
                    <p role="alert">{detailsError}</p>
                  ) : selectedDocument ? (
                    <div>
                      <p>
                        <strong>Title:</strong>{' '}
                        {selectedDocument.title || 'Untitled'}
                      </p>

                      <p>
                        <strong>Filename:</strong>{' '}
                        {selectedDocument.original_filename || '—'}
                      </p>

                      <p>
                        <strong>Document ID:</strong>{' '}
                        {selectedDocument.id}
                      </p>

                      <p>
                        <strong>Document status:</strong>{' '}
                        {selectedDocument.status || '—'}
                      </p>

                      <p>
                        <strong>Extraction status:</strong>{' '}
                        <span
                          className={`status-badge ${getExtractionStatusClass(
                            selectedDocument.extraction_status
                          )}`}
                        >
                          {selectedDocument.extraction_status || 'Unknown'}
                        </span>
                      </p>

                      <p>
                        <strong>Extracted characters:</strong>{' '}
                        {selectedDocument.extracted_text?.length ?? 0}
                      </p>

                      <p>
                        <strong>Extraction completed:</strong>{' '}
                        {selectedDocument.extracted_at
                          ? new Date(selectedDocument.extracted_at).toLocaleString()
                          : '—'}
                      </p>

                      <p>
                        <strong>Content type:</strong>{' '}
                        {selectedDocument.content_type || '—'}
                      </p>

                      <p>
                        <strong>Uploaded:</strong>{' '}
                        {selectedDocument.created_at
                          ? new Date(selectedDocument.created_at).toLocaleString()
                          : '—'}
                      </p>

                      {selectedDocument.extraction_error && (
                        <p role="alert">
                          <strong>Extraction error:</strong>{' '}
                          {selectedDocument.extraction_error}
                        </p>
                      )}

                      <div style={{ marginTop: '24px' }}>
                        <h3>Extracted text</h3>

                        
                        <button
                          className="secondary-button"
                          type="button"
                          disabled={!selectedDocument.extracted_text?.trim()}
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                selectedDocument.extracted_text
                              )
                              window.alert('Extracted text copied to clipboard.')
                            } catch (error) {
                              console.error('Failed to copy extracted text:', error)
                              window.alert('Unable to copy text. Please select and copy it manually.')
                            }
                          }}
                        >
                          Copy extracted text
                        </button>


                        <div
                          style={{
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere',
                            maxHeight: '400px',
                            overflowY: 'auto',
                            padding: '16px',
                            border: '1px solid #d9dfeb',
                            borderRadius: '8px',
                            background: '#f8fafc',
                          }}
                        >
                          {selectedDocument.extracted_text?.trim()
                            ? selectedDocument.extracted_text
                            : 'No extracted text is available for this document.'}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </section>
              )}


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
                        <th>EXTRACTION</th>
                        <th>UPLOADED</th>
                        <th>ID</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDocuments.map((document) => (
                        <tr key={document.id}>
                          <td>
                            <strong>{document.title}</strong>
                            <p>{document.original_filename}</p>
                          </td>
                          <td>
                            <span
                              className={`status-badge ${getExtractionStatusClass(
                                document.extraction_status
                              )}`}
                            >
                              {document.extraction_status || 'Unknown'}
                            </span>
                          </td>
                          <td>
                            {document.created_at
                              ? new Date(document.created_at).toLocaleDateString()
                              : '—'}
                          </td>
                          <td title={document.id}>
                            {document.id.slice(0, 8)}…
                          </td>
                          <td>
                            <button
                              className="secondary-button"
                              type="button"
                              onClick={() => handleViewDetails(document.id)}
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          
          ) : activePage === 'Chunks' ? (
            <section className="documents-panel secondary-page">
              <div className="panel-header">
                <div>
                  <h2>Document chunks</h2>
                  <p>
                    Split extracted document text into smaller, searchable
                    sections using LangChain.
                  </p>
                </div>
              </div>

              <div style={{ padding: '0 24px 24px' }}>
                <label htmlFor="chunk-document-select">
                  Select a document
                </label>

                <select
                  id="chunk-document-select"
                  value={selectedChunkDocumentId}
                  onChange={(event) => handleLoadChunks(event.target.value)}
                  style={{
                    display: 'block',
                    width: '100%',
                    marginTop: '8px',
                    padding: '12px',
                    border: '1px solid #d9dfeb',
                    borderRadius: '8px',
                    font: 'inherit',
                    background: '#fff',
                  }}
                >
                  <option value="">Choose an uploaded document...</option>
                  {documents.map((document) => (
                    <option key={document.id} value={document.id}>
                      {document.title || document.original_filename}
                      {' — '}
                      {document.original_filename}
                    </option>
                  ))}
                </select>

                <div style={{ marginTop: '16px' }}>
                  <button
                    className="primary-button"
                    type="button"
                    onClick={handleGenerateChunks}
                    disabled={
                      !selectedChunkDocumentId ||
                      isGeneratingChunks ||
                      isLoadingChunks
                    }
                  >
                    {isGeneratingChunks
                      ? 'Generating chunks...'
                      : 'Generate / Regenerate chunks'}
                  </button>
                </div>

                {chunksMessage && (
                  <p className="upload-success" role="status">
                    {chunksMessage}
                  </p>
                )}

                {chunksError && (
                  <p className="upload-error" role="alert">
                    {chunksError}
                  </p>
                )}

                {isLoadingChunks ? (
                  <p style={{ marginTop: '24px' }}>Loading chunks...</p>
                ) : selectedChunkDocumentId && !chunksError ? (
                  <div style={{ marginTop: '24px' }}>
                    <h3>
                      Stored chunks ({documentChunks.length})
                    </h3>

                    {documentChunks.length === 0 ? (
                      <p>
                        No chunks found for this document. Select Generate /
                        Regenerate chunks to create them.
                      </p>
                    ) : (
                      <div
                        style={{
                          display: 'grid',
                          gap: '16px',
                          marginTop: '16px',
                        }}
                      >
                        {documentChunks.map((chunk) => (
                          <article
                            key={chunk.chunk_index}
                            style={{
                              padding: '20px',
                              border: '1px solid #d9dfeb',
                              borderRadius: '10px',
                              background: '#f8fafc',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: '12px',
                                flexWrap: 'wrap',
                                marginBottom: '12px',
                              }}
                            >
                              <strong>
                                Chunk {chunk.chunk_index}
                              </strong>
                              <span>
                                {chunk.character_count} characters
                              </span>
                            </div>

                            <div
                              style={{
                                whiteSpace: 'pre-wrap',
                                overflowWrap: 'anywhere',
                                lineHeight: 1.7,
                              }}
                            >
                              {chunk.chunk_text}
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </section>
            
          ) : activePage === 'Semantic Search' ? (
                <section className="page-content">
                  <div className="page-header">
                    <h2>Semantic Search</h2>
                    <p>
                      Search your preserved knowledge by meaning, not just exact keywords.
                    </p>
                  </div>

                  <form onSubmit={handleSemanticSearch} className="search-form">
                    <label htmlFor="semantic-search-query">
                      Ask a question or enter a search phrase
                    </label>

                    <div className="search-input-row">
                      <input
                        id="semantic-search-query"
                        type="text"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="e.g. Explain database transaction recovery"
                        maxLength={2000}
                      />

                      <button type="submit" disabled={isSearching}>
                        {isSearching ? 'Searching...' : 'Search'}
                      </button>
                    </div>
                  </form>

                  {searchError && (
                    <p className="error-message" role="alert">
                      {searchError}
                    </p>
                  )}

                  {isSearching && <p>Searching your preserved knowledge...</p>}

                  {hasSearched && !isSearching && (
                    <div className="search-results">
                      <h3>Search results ({searchResults.length})</h3>

                      {searchResults.length === 0 ? (
                        <p>No matching chunks were found.</p>
                      ) : (
                        searchResults.map((result, index) => (
                          <article
                            className="search-result-card"
                            key={`${result.document_id}-${result.chunk_index}`}
                          >
                            <div className="search-result-header">
                              <h4>Result {index + 1}</h4>
                              <span>
                                Similarity: {result.similarity.toFixed(4)}
                              </span>
                            </div>

                            <div className="search-result-meta">
                              <strong>Document:</strong>{' '}
                              {result.document_title || 'Untitled document'}
                            </div>

                            <div className="search-result-meta">
                              <strong>Original filename:</strong>{' '}
                              {result.original_filename || 'Unavailable'}
                            </div>

                            <div className="search-result-meta">
                              <strong>Document ID:</strong>{' '}
                              {result.document_id}
                            </div>

                            <div className="search-result-meta">
                              <strong>Chunk index:</strong>{' '}
                              {result.chunk_index}
                            </div>

                            <p className="search-result-text">
                              {result.chunk_text}
                            </p>
                          </article>
                        ))
                      )}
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
