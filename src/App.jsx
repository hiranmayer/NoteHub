
import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Auth from './pages/Auth'
import Landing from './pages/Landing'
import {
  getNotes, createNote, updateNote, deleteNote,
  getFolders, createFolder, renameFolder, deleteFolder
} from './services/notesService'
import {
  Plus, Search, Pin, Trash2, FileText, Folder,
  Clock, BookOpen, Save, Palette, ArrowLeft
} from 'lucide-react'
import { Toaster, toast } from 'sonner'
import Sidebar from './components/Sidebar'
import RichTextEditor from './components/RichTextEditor'
function getPlainText(html = '') {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return doc.body.textContent || ''
}

const NOTE_COLORS = [
  { id: 'default', label: 'Default', value: '#17171e' },
  { id: 'lavender', label: 'Lavender', value: '#d9cff8' },
  { id: 'butter-yellow', label: 'Butter Yellow', value: '#f6dfa1' },
  { id: 'peach', label: 'Peach', value: '#f3bda9' },
  { id: 'mint', label: 'Mint Green', value: '#b9dbc7' },
  { id: 'sky-blue', label: 'Sky Blue', value: '#b8d2ea' },
  { id: 'soft-rose', label: 'Soft Rose', value: '#ebbeca' },
  { id: 'lilac', label: 'Lilac', value: '#c9bee8' },
]

function fetchDashboardData() {
  return Promise.allSettled([getNotes(), getFolders()])
}

function applyDashboardData([notesResult, foldersResult], setNotes, setFolders, setError) {
  if (notesResult.status === 'fulfilled') {
    setNotes(notesResult.value)
  } else {
    setError(notesResult.reason.message)
  }

  if (foldersResult.status === 'fulfilled') {
    setFolders(foldersResult.value)
  } else {
    setError(current => current || `Folder navigation is unavailable: ${foldersResult.reason.message}`)
  }
}

function Dashboard({ session }) {
  const [notes, setNotes] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showEditor, setShowEditor] = useState(false)
  const [editing, setEditing] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('Personal')
  const [activeFilter, setActiveFilter] = useState('all')
  const [activeFolderId, setActiveFolderId] = useState(null)
  const [editorFolderId, setEditorFolderId] = useState(null)
  const [folders, setFolders] = useState([])
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState('Saved')
  const [deleteIds, setDeleteIds] = useState([])
  const [noteDeleteDialog, setNoteDeleteDialog] = useState(null)
  const [pinIds, setPinIds] = useState([])
  const [openColorPicker, setOpenColorPicker] = useState(null)
  const [openMoveMenu, setOpenMoveMenu] = useState(null)
  const [colorSaveIds, setColorSaveIds] = useState([])
  const [movingNoteIds, setMovingNoteIds] = useState([])
  const [editorColor, setEditorColor] = useState('default')
  const [editorColorPickerOpen, setEditorColorPickerOpen] = useState(false)
  const noteActionsRef = useRef(null)
  const moveLocks = useRef(new Set())
  const saveLock = useRef(false)

  async function loadNotes() {
    setLoading(true)
    setError('')
    const results = await fetchDashboardData()
    applyDashboardData(results, setNotes, setFolders, setError)
    setLoading(false)
  }

  useEffect(() => {
    fetchDashboardData()
      .then(results => applyDashboardData(results, setNotes, setFolders, setError))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!openColorPicker && !openMoveMenu) return

    function closeOnOutsideClick(event) {
      if (!noteActionsRef.current?.contains(event.target)) {
        setOpenColorPicker(null)
        setOpenMoveMenu(null)
      }
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setOpenColorPicker(null)
        setOpenMoveMenu(null)
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [openColorPicker, openMoveMenu])

  useEffect(() => {
    if (!noteDeleteDialog) return

    function handleDeleteDialogKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (
          !deleteIds.includes(noteDeleteDialog.id)
          && !movingNoteIds.includes(noteDeleteDialog.id)
        ) {
          setNoteDeleteDialog(null)
        }
      }
    }

    document.addEventListener('keydown', handleDeleteDialogKey)
    return () => document.removeEventListener('keydown', handleDeleteDialogKey)
  }, [noteDeleteDialog, deleteIds, movingNoteIds])

  useEffect(() => {
    if (!editorColorPickerOpen) return

    function closeEditorPicker(event) {
      if (!event.target.closest('.full-editor-color-wrap')) {
        setEditorColorPickerOpen(false)
      }
    }

    function closeEditorPickerOnEscape(event) {
      if (event.key === 'Escape') setEditorColorPickerOpen(false)
    }

    document.addEventListener('pointerdown', closeEditorPicker)
    document.addEventListener('keydown', closeEditorPickerOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeEditorPicker)
      document.removeEventListener('keydown', closeEditorPickerOnEscape)
    }
  }, [editorColorPickerOpen])

  function openEditor(note = null) {
    setEditing(note)
    setTitle(note?.title || '')
    setContent(note?.content || '')
    setCategory(note?.category || 'Personal')
    setEditorFolderId(note?.folder_id || (activeFilter === 'folder' ? activeFolderId : null))
    setEditorColor(note?.color || 'default')
    setEditorColorPickerOpen(false)
    setSaveStatus(note ? 'Saved' : 'Unsaved changes')
    setError('')
    setShowEditor(true)
  }

  async function addFolder(name) {
    try {
      const folder = await createFolder(name.trim())
      setFolders(current => [...current, folder].sort((a, b) => a.name.localeCompare(b.name)))
      setActiveFilter('folder')
      setActiveFolderId(folder.id)
      return folder
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  async function updateFolderName(id, name) {
    try {
      const folder = await renameFolder(id, name.trim())
      setFolders(current => current
        .map(item => item.id === id ? folder : item)
        .sort((a, b) => a.name.localeCompare(b.name)))
      return folder
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  async function removeFolder(folder) {
    try {
      await deleteFolder(folder.id)
      setFolders(current => current.filter(item => item.id !== folder.id))
      setNotes(current => current.map(note =>
        note.folder_id === folder.id ? { ...note, folder_id: null } : note
      ))
      if (activeFolderId === folder.id) {
        setActiveFilter('all')
        setActiveFolderId(null)
      }
      if (editorFolderId === folder.id) setEditorFolderId(null)
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  async function moveNoteToFolder(noteId, folderId, successMessage) {
    const destinationId = folderId || null
    const destination = destinationId
      ? folders.find(folder => folder.id === destinationId)
      : null
    const note = notes.find(item => item.id === noteId)

    setOpenMoveMenu(null)
    if (!note) {
      toast.error('That note is no longer available. Refresh and try again.')
      return false
    }
    if (destinationId && !destination) {
      toast.error('That folder is no longer available. Refresh and try again.')
      return false
    }

    const previousFolderId = note.folder_id || null
    if (previousFolderId === destinationId) return true
    if (moveLocks.current.has(noteId)) return false

    moveLocks.current.add(noteId)
    setMovingNoteIds(current => [...current, noteId])
    setNotes(current => current.map(item =>
      item.id === noteId ? { ...item, folder_id: destinationId } : item
    ))

    try {
      const savedNote = await updateNote(noteId, { folder_id: destinationId })
      setNotes(current => current.map(item => item.id === savedNote.id ? savedNote : item))
      toast.success(successMessage || (destination ? `Moved to ${destination.name}` : 'Moved to All Notes'))
      return true
    } catch (err) {
      setNotes(current => current.map(item =>
        item.id === noteId ? { ...item, folder_id: previousFolderId } : item
      ))
      toast.error(`Could not move the note: ${err.message}`)
      return false
    } finally {
      moveLocks.current.delete(noteId)
      setMovingNoteIds(current => current.filter(id => id !== noteId))
    }
  }

  async function moveEditingNote(folderId) {
    const destinationId = folderId || null
    if (!editing) {
      setEditorFolderId(destinationId)
      setSaveStatus('Unsaved changes')
      return
    }

    const moved = await moveNoteToFolder(editing.id, destinationId)
    if (moved) setEditorFolderId(destinationId)
  }

  async function saveNote() {
    if (saveLock.current) return
    if (!title.trim() && !content.trim()) return
    saveLock.current = true
    setSaving(true)
    setSaveStatus('Saving...')
    setError('')
    try {
      let savedNote
      if (editing) {
        savedNote = await updateNote(editing.id, {
          title: title.trim() || 'Untitled Note',
          content,
          category,
          color: editorColor,
          folder_id: editorFolderId || undefined,
        })
        setNotes(current => current.map(note => note.id === savedNote.id ? savedNote : note))
      } else {
        savedNote = await createNote({
          title: title.trim() || 'Untitled Note',
          content,
          category,
          color: editorColor,
          ...(editorFolderId ? { folder_id: editorFolderId } : {}),
        })
        setNotes(current => [savedNote, ...current])
      }
      setSaveStatus('Saved')
      setShowEditor(false)
      setEditing(null)
      await loadNotes()
    } catch (err) {
      setError(err.message)
      setSaveStatus('Unsaved changes')
    } finally {
      setSaving(false)
      saveLock.current = false
    }
  }

  async function removeNoteFromFolder(note) {
    if (!note.folder_id || deleteIds.includes(note.id)) return
    const previousFolderId = note.folder_id
    const removed = await moveNoteToFolder(note.id, null, 'Removed from folder')
    if (!removed) return
    setNoteDeleteDialog(null)
    if (activeFilter === 'folder' && activeFolderId === previousFolderId) {
      setActiveFilter('all')
      setActiveFolderId(null)
    }
  }

  async function permanentlyDeleteNote(note) {
    if (deleteIds.includes(note.id) || movingNoteIds.includes(note.id)) return
    setDeleteIds(current => [...current, note.id])
    try {
      await deleteNote(note.id)
      setNotes(current => current.filter(item => item.id !== note.id))
      setNoteDeleteDialog(null)
      toast.success('Note permanently deleted')
    } catch (err) {
      toast.error(`Could not delete the note: ${err.message}`)
    } finally {
      setDeleteIds(current => current.filter(noteId => noteId !== note.id))
    }
  }

  async function togglePin(note) {
    if (pinIds.includes(note.id)) return
    const nextPinned = !note.is_pinned
    setPinIds(current => [...current, note.id])
    setNotes(current => current.map(item =>
      item.id === note.id ? { ...item, is_pinned: nextPinned } : item
    ))
    try {
      const saved = await updateNote(note.id, { is_pinned: nextPinned })
      setNotes(current => current.map(item => item.id === saved.id ? saved : item))
    } catch (err) {
      setNotes(current => current.map(item =>
        item.id === note.id ? { ...item, is_pinned: note.is_pinned } : item
      ))
      setError(err.message)
    } finally {
      setPinIds(current => current.filter(noteId => noteId !== note.id))
    }
  }

  async function changeNoteColor(note, colorId) {
    if (colorSaveIds.includes(note.id)) return
    const previousColor = note.color || 'default'
    setOpenColorPicker(null)
    setColorSaveIds(current => [...current, note.id])
    setNotes(current => current.map(item =>
      item.id === note.id ? { ...item, color: colorId } : item
    ))

    try {
      const saved = await updateNote(note.id, { color: colorId })
      setNotes(current => current.map(item => item.id === saved.id ? saved : item))
    } catch (err) {
      setNotes(current => current.map(item =>
        item.id === note.id ? { ...item, color: previousColor } : item
      ))
      setError(`Could not save the note colour: ${err.message}`)
    } finally {
      setColorSaveIds(current => current.filter(noteId => noteId !== note.id))
    }
  }

  async function changeEditorColor(colorId) {
    const previousColor = editorColor
    setEditorColor(colorId)
    setEditorColorPickerOpen(false)
    setSaveStatus('Unsaved changes')

    if (editing) {
      setNotes(current => current.map(note =>
        note.id === editing.id ? { ...note, color: colorId } : note
      ))
      try {
        const saved = await updateNote(editing.id, { color: colorId })
        setNotes(current => current.map(note => note.id === saved.id ? saved : note))
        setSaveStatus('Saved')
      } catch (err) {
        setEditorColor(previousColor)
        setNotes(current => current.map(note =>
          note.id === editing.id ? { ...note, color: previousColor } : note
        ))
        setSaveStatus('Unsaved changes')
        setError(`Could not save the note colour: ${err.message}`)
      }
    }
  }

  async function logout() {
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) setError(signOutError.message)
  }

  const searched = notes.filter(note =>
    `${note.title} ${getPlainText(note.content)}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  )
  const filtered = activeFilter === 'pinned'
    ? searched.filter(note => note.is_pinned)
    : activeFilter === 'folder'
      ? searched.filter(note => note.folder_id === activeFolderId)
      : searched

  const pinned = filtered.filter(note => note.is_pinned)
  const others = filtered.filter(note => !note.is_pinned)

  function NoteCard({ note }) {
    const noteColor = NOTE_COLORS.find(option => option.id === (note.color || 'default'))
      || NOTE_COLORS[0]
    const pastel = noteColor.id !== 'default'

    return (
      <article
        className={`note-card ${note.is_pinned ? 'pinned-note' : ''} ${pastel ? 'pastel-note' : ''}`}
        style={pastel ? { '--note-color': noteColor.value } : undefined}
        onClick={() => openEditor(note)}
      >
        <div className="note-top">
          <span className="note-category">{note.category}</span>
          <div
            className="note-actions"
            ref={openColorPicker === note.id || openMoveMenu === note.id ? noteActionsRef : null}
          >
            <button
              className="icon-btn"
              type="button"
              aria-label="Change note background colour"
              title="Change note colour"
              aria-expanded={openColorPicker === note.id}
              onClick={e => {
                e.stopPropagation()
                setOpenMoveMenu(null)
                setOpenColorPicker(current => current === note.id ? null : note.id)
              }}
            >
              <Palette size={16} />
            </button>
            {openColorPicker === note.id && (
              <div className="note-color-picker" role="menu" aria-label="Note background colours">
                {NOTE_COLORS.map(option => (
                  <button
                    key={option.id}
                    type="button"
                    className={`color-swatch ${option.id === (note.color || 'default') ? 'selected' : ''}`}
                    style={{ '--swatch-color': option.value }}
                    title={option.label}
                    aria-label={`${option.label}${option.id === (note.color || 'default') ? ', selected' : ''}`}
                    aria-checked={option.id === (note.color || 'default')}
                    role="menuitemradio"
                    disabled={colorSaveIds.includes(note.id)}
                    onClick={e => {
                      e.stopPropagation()
                      changeNoteColor(note, option.id)
                    }}
                  >
                    <span />
                  </button>
                ))}
              </div>
            )}
            <button
              className="icon-btn"
              type="button"
              aria-label={`Move ${note.title || 'note'} to folder`}
              aria-haspopup="menu"
              aria-expanded={openMoveMenu === note.id}
              title="Move to folder"
              disabled={movingNoteIds.includes(note.id)}
              onClick={event => {
                event.stopPropagation()
                setOpenColorPicker(null)
                setOpenMoveMenu(current => current === note.id ? null : note.id)
              }}
            >
              <Folder size={16} />
            </button>
            {openMoveMenu === note.id && (
              <div className="note-move-menu" role="menu" aria-label="Move note to folder">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={!note.folder_id}
                  disabled={movingNoteIds.includes(note.id)}
                  onClick={event => {
                    event.stopPropagation()
                    moveNoteToFolder(note.id, null)
                  }}
                >
                  <FileText size={15} />
                  <span>All Notes</span>
                  {!note.folder_id && <span className="move-menu-current">Current</span>}
                </button>
                {folders.map(folder => (
                  <button
                    key={folder.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={note.folder_id === folder.id}
                    disabled={movingNoteIds.includes(note.id)}
                    onClick={event => {
                      event.stopPropagation()
                      moveNoteToFolder(note.id, folder.id)
                    }}
                  >
                    <Folder size={15} />
                    <span>{folder.name}</span>
                    {note.folder_id === folder.id && <span className="move-menu-current">Current</span>}
                  </button>
                ))}
              </div>
            )}
            <button
              className="icon-btn"
              aria-label={note.is_pinned ? 'Unpin note' : 'Pin note'}
              disabled={pinIds.includes(note.id)}
              onClick={e => { e.stopPropagation(); togglePin(note) }}
            >
              <Pin size={16} fill={note.is_pinned ? 'currentColor' : 'none'} />
            </button>
            <button
              className="icon-btn"
              aria-label="Delete note"
              disabled={deleteIds.includes(note.id)}
              onClick={event => {
                event.stopPropagation()
                setNoteDeleteDialog(note)
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
        <h3>{note.title}</h3>
        <p>{getPlainText(note.content)}</p>
        <div className="note-footer">
          <span><Clock size={13} /> {new Date(note.updated_at).toLocaleDateString()}</span>
          <FileText size={16} />
        </div>
      </article>
    )
  }

  return (
    <div className="app-shell">
      <Toaster theme="dark" position="bottom-right" />
      <Sidebar
        notes={notes}
        folders={folders}
        activeFilter={activeFilter}
        activeFolderId={activeFolderId}
        search={search}
        user={session.user}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed(value => !value)}
        onSearchChange={setSearch}
        onCreateNote={() => openEditor()}
        onSelectAll={() => {
          setActiveFilter('all')
          setActiveFolderId(null)
        }}
        onSelectPinned={() => {
          setActiveFilter('pinned')
          setActiveFolderId(null)
        }}
        onSelectFolder={folderId => {
          setActiveFilter('folder')
          setActiveFolderId(folderId)
        }}
        onDropNote={moveNoteToFolder}
        onOpenNote={openEditor}
        onCreateFolder={addFolder}
        onRenameFolder={updateFolderName}
        onDeleteFolder={removeFolder}
        onLogout={logout}
      />

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace / {activeFilter === 'pinned' ? 'Pinned' : 'All notes'}</div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={17}/>
              <input placeholder="Search your notes..." value={search} onChange={e => setSearch(e.target.value)}/>
            </div>
          </div>
        </header>

        <section className="dashboard">
          <div className="welcome-row">
            <div>
              <div className="eyebrow">YOUR PERSONAL WORKSPACE</div>
              <h1>Your thoughts, <span>in one place.</span></h1>
              <p>Capture ideas, organise your thinking, and keep moving forward.</p>
            </div>
            <button className="primary-btn" onClick={() => openEditor()}><Plus size={18}/> Create a note</button>
          </div>

          <div className="stats-grid">
            <div className="stat-card"><span>Total notes</span><strong>{notes.length}</strong><small>Saved in your cloud</small></div>
            <div className="stat-card"><span>Pinned notes</span><strong>{notes.filter(n => n.is_pinned).length}</strong><small>Important ideas</small></div>
            <div className="stat-card"><span>Categories</span><strong>{new Set(notes.map(n => n.category)).size}</strong><small>Organise your thoughts</small></div>
          </div>

          {error && (
            <div className="state-error" role="alert">
              <span>{error}</span>
              <button type="button" onClick={loadNotes}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="loading-state" role="status">
              <span className="loading-dot" />
              Loading your notes...
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <BookOpen size={30}/>
              <h3>
                {search.trim()
                  ? 'No matching notes'
                  : activeFilter === 'pinned'
                    ? 'No pinned notes'
                    : activeFilter === 'folder'
                      ? 'This folder is empty'
                      : 'No notes yet'}
              </h3>
              <p>
                {search.trim()
                  ? 'Try a different search term.'
                  : activeFilter === 'pinned'
                    ? 'Pin an important note to find it here.'
                    : activeFilter === 'folder'
                      ? 'Create a note here or move one into this folder.'
                      : 'Create your first cloud-saved note.'}
              </p>
            </div>
          ) : activeFilter === 'pinned' ? (
            <>
              <div className="section-heading"><div><Pin size={17}/><h2>Pinned notes</h2></div><span>{filtered.length} notes</span></div>
              <div className="notes-grid">{pinned.map(note => <NoteCard key={note.id} note={note}/>)}</div>
            </>
          ) : (
            <>
              {pinned.length > 0 && <>
                <div className="section-heading"><div><Pin size={17}/><h2>Pinned notes</h2></div><span>{pinned.length} notes</span></div>
                <div className="notes-grid">{pinned.map(note => <NoteCard key={note.id} note={note}/>)}</div>
              </>}
              {others.length > 0 && <>
                <div className="section-heading">
                  <div><FileText size={17}/><h2>{activeFilter === 'folder' ? folders.find(folder => folder.id === activeFolderId)?.name || 'Folder' : 'All notes'}</h2></div>
                  <span>{others.length} notes</span>
                </div>
                <div className="notes-grid">{others.map(note => <NoteCard key={note.id} note={note}/>)}</div>
              </>}
            </>
          )}

        </section>
      </main>

      {showEditor && (() => {
        const selectedEditorColor = NOTE_COLORS.find(option => option.id === editorColor) || NOTE_COLORS[0]
        const isPastelEditor = selectedEditorColor.id !== 'default'

        return (
          <div
            className={`full-editor-backdrop ${isPastelEditor ? 'pastel-editor-backdrop' : 'dark-editor-backdrop'}`}
            style={{ '--editor-canvas': selectedEditorColor.value }}
          >
            <div className="full-editor">
              <header className="full-editor-header">
                <div className="full-editor-heading">
                  <button
                    className="full-editor-back"
                    type="button"
                    aria-label="Back to dashboard"
                    onClick={() => setShowEditor(false)}
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <input
                    className="full-editor-title"
                    aria-label="Note title"
                    placeholder="Untitled note"
                    value={title}
                    onChange={e => {
                      setTitle(e.target.value)
                      setSaveStatus('Unsaved changes')
                    }}
                  />
                </div>

                <div className="full-editor-actions">
                  <span className={`full-editor-status ${saveStatus === 'Unsaved changes' ? 'unsaved' : ''}`}>
                    {saveStatus === 'Saved' ? '✓ Saved' : saveStatus}
                  </span>

                  <div className="full-editor-color-wrap">
                    <button
                      className="full-editor-icon"
                      type="button"
                      aria-label="Change note background colour"
                      title="Change note colour"
                      aria-expanded={editorColorPickerOpen}
                      onClick={() => setEditorColorPickerOpen(open => !open)}
                    >
                      <Palette size={19} />
                    </button>
                    {editorColorPickerOpen && (
                      <div className="full-editor-color-picker" role="menu" aria-label="Note background colours">
                        {NOTE_COLORS.map(option => (
                          <button
                            key={option.id}
                            type="button"
                            className={`full-color-swatch ${option.id === editorColor ? 'selected' : ''}`}
                            style={{ '--swatch-color': option.value }}
                            title={option.label}
                            aria-label={option.label}
                            aria-checked={option.id === editorColor}
                            role="menuitemradio"
                            onClick={() => changeEditorColor(option.id)}
                          >
                            <span />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <select
                    className="full-editor-folder"
                    aria-label="Move note to folder"
                    title="Move note to folder"
                    value={editorFolderId || ''}
                    disabled={Boolean(editing && movingNoteIds.includes(editing.id))}
                    onChange={event => moveEditingNote(event.target.value || null)}
                  >
                    <option value="">All Notes</option>
                    {folders.map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
                  </select>

                  <select
                    className="full-editor-category"
                    aria-label="Note category"
                    value={category}
                    onChange={e => {
                      setCategory(e.target.value)
                      setSaveStatus('Unsaved changes')
                    }}
                  >
                    <option>Personal</option><option>Work</option><option>Study</option><option>Ideas</option>
                  </select>

                  <button
                    className="full-editor-save"
                    onClick={saveNote}
                    disabled={saving || Boolean(editing && movingNoteIds.includes(editing.id))}
                  >
                    <Save size={17}/>
                    {saving ? 'Saving...' : 'Save note'}
                  </button>
                </div>
              </header>

              <main className="full-editor-body">
                <RichTextEditor
                  content={content}
                  onChange={nextContent => {
                    setContent(nextContent)
                    setSaveStatus('Unsaved changes')
                  }}
                  onSaveShortcut={saveNote}
                />
              </main>

              <footer className="full-editor-footer">
                <span>Last edited: {editing?.updated_at ? new Date(editing.updated_at).toLocaleString() : 'Not saved yet'}</span>
              </footer>
            </div>
          </div>
        )
      })()}

      {noteDeleteDialog && (
        <div className="note-confirm-backdrop">
          <section
            className="note-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="note-delete-title"
            aria-describedby="note-delete-description"
          >
            <h2 id="note-delete-title">
              {noteDeleteDialog.folder_id ? 'Remove or delete this note?' : 'Delete this note permanently?'}
            </h2>
            <p id="note-delete-description">
              {noteDeleteDialog.folder_id
                ? 'Remove from this folder keeps the note and its content. Permanently deleting the note cannot be undone.'
                : 'This note is not in a folder. Permanently deleting it removes its content and cannot be undone.'}
            </p>
            <div className="note-confirm-actions">
              <button
                type="button"
                className="note-confirm-cancel"
                autoFocus
                disabled={deleteIds.includes(noteDeleteDialog.id) || movingNoteIds.includes(noteDeleteDialog.id)}
                onClick={() => setNoteDeleteDialog(null)}
              >
                Cancel
              </button>
              {noteDeleteDialog.folder_id && (
                <button
                  type="button"
                  className="note-confirm-remove"
                  disabled={deleteIds.includes(noteDeleteDialog.id) || movingNoteIds.includes(noteDeleteDialog.id)}
                  onClick={() => removeNoteFromFolder(noteDeleteDialog)}
                >
                  Remove from this folder
                </button>
              )}
              <button
                type="button"
                className="note-confirm-delete"
                disabled={deleteIds.includes(noteDeleteDialog.id) || movingNoteIds.includes(noteDeleteDialog.id)}
                onClick={() => permanentlyDeleteNote(noteDeleteDialog)}
              >
                {deleteIds.includes(noteDeleteDialog.id) ? 'Deleting...' : 'Delete permanently'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => setSession(session)
    )

    return () => subscription.unsubscribe()
  }, [])

  if (loading) return <div className="loading-screen">Loading NoteHub...</div>
  return (
    <Routes>
      <Route
        path="/"
        element={session ? <Navigate to="/dashboard" replace /> : <Landing />}
      />
      <Route
        path="/login"
        element={session ? <Navigate to="/dashboard" replace /> : <Auth initialMode="login" />}
      />
      <Route
        path="/register"
        element={session ? <Navigate to="/dashboard" replace /> : <Auth initialMode="register" />}
      />
      <Route
        path="/dashboard"
        element={session ? <Dashboard session={session}/> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to={session ? '/dashboard' : '/'} replace />} />
    </Routes>
  )
}
