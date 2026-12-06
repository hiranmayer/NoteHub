import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen, ChevronDown, ChevronLeft, ChevronRight, Clock3, FileText,
  Folder, FolderPlus, LogOut, MoreHorizontal, Pin, Search, X
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

function getRelativeTime(value) {
  if (!value) return 'Recently'
  return formatDistanceToNow(new Date(value), { addSuffix: true })
}

export default function Sidebar({
  notes,
  folders,
  activeFilter,
  activeFolderId,
  search,
  user,
  collapsed,
  onToggleCollapsed,
  onSearchChange,
  onCreateNote,
  onSelectAll,
  onSelectPinned,
  onSelectFolder,
  onDropNote,
  onOpenNote,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onLogout,
}) {
  const [folderForm, setFolderForm] = useState(null)
  const [folderMenu, setFolderMenu] = useState(null)
  const [expandedFolderIds, setExpandedFolderIds] = useState([])
  const [draggedNoteId, setDraggedNoteId] = useState(null)
  const [dropTarget, setDropTarget] = useState(null)
  const menuRef = useRef(null)

  const recentNotes = useMemo(
    () => [...notes]
      .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at))
      .slice(0, 4),
    [notes],
  )

  useEffect(() => {
    if (!folderMenu) return

    function closeMenu(event) {
      if (!menuRef.current?.contains(event.target)) setFolderMenu(null)
    }

    function closeMenuOnEscape(event) {
      if (event.key === 'Escape') setFolderMenu(null)
    }

    document.addEventListener('pointerdown', closeMenu)
    document.addEventListener('keydown', closeMenuOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeMenu)
      document.removeEventListener('keydown', closeMenuOnEscape)
    }
  }, [folderMenu])

  function markDropTarget(noteId, target) {
    setDropTarget(current =>
      current?.noteId === noteId && current.target === target
        ? current
        : { noteId, target }
    )
  }

  function toggleFolder(folderId) {
    setExpandedFolderIds(current =>
      current.includes(folderId)
        ? current.filter(id => id !== folderId)
        : [...current, folderId]
    )
  }

  function startDraggingNote(event, note) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', note.id)
    setDropTarget(null)
    setDraggedNoteId(note.id)
  }

  function finishDraggingNote() {
    setDraggedNoteId(null)
    setDropTarget(null)
  }

  function getDropHandlers(target, folderId) {
    return {
      onDragEnter: () => {
        if (!draggedNoteId) return
        markDropTarget(draggedNoteId, target)
      },
      onDragOver: event => {
        if (!draggedNoteId) return
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
        markDropTarget(draggedNoteId, target)
      },
      onDragLeave: event => {
        if (
          !event.currentTarget.contains(event.relatedTarget)
          && dropTarget?.noteId === draggedNoteId
          && dropTarget.target === target
        ) {
          setDropTarget(null)
        }
      },
      onDrop: event => {
        if (!draggedNoteId) return
        event.preventDefault()
        const noteId = event.dataTransfer.getData('text/plain')
        finishDraggingNote()
        if (!noteId || noteId !== draggedNoteId) return
        onDropNote(noteId, folderId)
      },
    }
  }

  async function submitFolderForm(event) {
    event.preventDefault()
    const name = folderForm?.name.trim()
    if (!name) return

    try {
      if (folderForm.kind === 'create') {
        await onCreateFolder(name)
      } else {
        await onRenameFolder(folderForm.folderId, name)
      }
      setFolderForm(null)
    } catch {
      // The parent surfaces folder service errors in the dashboard alert.
    }
  }

  async function deleteSelectedFolder(folder) {
    setFolderMenu(null)
    if (!window.confirm(`Delete "${folder.name}"? Its notes will remain in All Notes.`)) return

    try {
      await onDeleteFolder(folder)
      setExpandedFolderIds(current => current.filter(id => id !== folder.id))
    } catch {
      // The parent surfaces folder service errors in the dashboard alert.
    }
  }

  const navClass = (selected, isDropTarget = false) =>
    `sidebar-link ${selected ? 'selected' : ''} ${isDropTarget ? 'drop-target' : ''}`

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-brand-row">
        <div className="brand sidebar-brand">
          <div className="brand-icon"><BookOpen size={19} /></div>
          <span className="sidebar-label">NoteHub</span>
        </div>
        <button
          className="sidebar-collapse"
          type="button"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggleCollapsed}
        >
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </div>

      <label className="sidebar-search" title="Search notes">
        <Search size={16} aria-hidden="true" />
        {!collapsed && (
          <input
            type="search"
            aria-label="Search notes"
            placeholder="Search notes..."
            value={search}
            onChange={event => onSearchChange(event.target.value)}
          />
        )}
      </label>

      <button className="new-note-btn sidebar-create" type="button" onClick={onCreateNote} title="Create a new note">
        <span className="create-icon"><FolderPlus size={16} /></span>
        {!collapsed && <span>Create new note</span>}
      </button>

      <div className="sidebar-scroll">
        <section className="sidebar-section" aria-label="Workspace navigation">
          {!collapsed && <h2 className="nav-label">WORKSPACE</h2>}
          <button
            className={navClass(activeFilter === 'all', dropTarget?.noteId === draggedNoteId && dropTarget.target === 'all')}
            type="button"
            aria-current={activeFilter === 'all' ? 'page' : undefined}
            title="All notes"
            {...getDropHandlers('all', null)}
            onClick={onSelectAll}
          >
            <FileText size={17} />
            {!collapsed && <><span className="sidebar-link-label">All Notes</span><span className="sidebar-count">{notes.length}</span></>}
          </button>
          <button
            className={navClass(activeFilter === 'pinned')}
            type="button"
            aria-current={activeFilter === 'pinned' ? 'page' : undefined}
            title="Pinned notes"
            onClick={onSelectPinned}
          >
            <Pin size={17} />
            {!collapsed && <><span className="sidebar-link-label">Pinned</span><span className="sidebar-count">{notes.filter(note => note.is_pinned).length}</span></>}
          </button>
        </section>

        <section className="sidebar-section folder-section" aria-label="Folders">
          <div className="sidebar-section-heading">
            {!collapsed && <h2 className="nav-label">FOLDERS</h2>}
            <button
              className="sidebar-add-folder"
              type="button"
              aria-label="Add folder"
              title="Add folder"
              onClick={() => {
                setFolderMenu(null)
                if (collapsed) onToggleCollapsed()
                setFolderForm({ kind: 'create', name: '' })
              }}
            >
              <FolderPlus size={16} />
            </button>
          </div>

          {folderForm?.kind === 'create' && !collapsed && (
            <form className="folder-form" onSubmit={submitFolderForm}>
              <input
                autoFocus
                aria-label="New folder name"
                placeholder="Folder name"
                value={folderForm.name}
                onChange={event => setFolderForm(current => ({ ...current, name: event.target.value }))}
                maxLength={60}
              />
              <button type="submit" aria-label="Create folder">Add</button>
              <button type="button" aria-label="Cancel" onClick={() => setFolderForm(null)}><X size={14} /></button>
            </form>
          )}

          <div className="sidebar-folder-list">
            {folders.map(folder => {
              const count = notes.filter(note => note.folder_id === folder.id).length
              const folderNotes = notes.filter(note => note.folder_id === folder.id)
              const isSelected = activeFilter === 'folder' && activeFolderId === folder.id
              const isRenaming = folderForm?.kind === 'rename' && folderForm.folderId === folder.id
              const isExpanded = expandedFolderIds.includes(folder.id)

              return (
                <div className="sidebar-folder-item" key={folder.id}>
                  {isRenaming && !collapsed ? (
                    <form className="folder-form" onSubmit={submitFolderForm}>
                      <input
                        autoFocus
                        aria-label={`Rename ${folder.name}`}
                        value={folderForm.name}
                        onChange={event => setFolderForm(current => ({ ...current, name: event.target.value }))}
                        maxLength={60}
                      />
                      <button type="submit" aria-label="Save folder name">Save</button>
                      <button type="button" aria-label="Cancel" onClick={() => setFolderForm(null)}><X size={14} /></button>
                    </form>
                  ) : (
                    <>
                      <div className="sidebar-folder-row">
                        <button
                          className="folder-expand-toggle"
                          type="button"
                          aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${folder.name}`}
                          aria-expanded={isExpanded}
                          title={`${isExpanded ? 'Collapse' : 'Expand'} ${folder.name}`}
                          onClick={event => {
                            event.stopPropagation()
                            if (collapsed) onToggleCollapsed()
                            toggleFolder(folder.id)
                          }}
                        >
                          {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                        </button>
                        <button
                          className={navClass(isSelected, dropTarget?.noteId === draggedNoteId && dropTarget.target === folder.id)}
                          type="button"
                          aria-current={isSelected ? 'page' : undefined}
                          title={draggedNoteId ? `Drop note to move it to ${folder.name}` : folder.name}
                          {...getDropHandlers(folder.id, folder.id)}
                          onClick={() => onSelectFolder(folder.id)}
                        >
                          <Folder size={17} />
                          {!collapsed && <><span className="sidebar-link-label">{folder.name}</span><span className="sidebar-count">{count}</span></>}
                        </button>
                      {!collapsed && (
                        <div className="folder-menu-wrap" ref={folderMenu === folder.id ? menuRef : null}>
                          <button
                            type="button"
                            className="folder-menu-trigger"
                            aria-label={`Options for ${folder.name}`}
                            aria-expanded={folderMenu === folder.id}
                            title="Folder options"
                            onClick={() => setFolderMenu(current => current === folder.id ? null : folder.id)}
                          >
                            <MoreHorizontal size={16} />
                          </button>
                          {folderMenu === folder.id && (
                            <div className="folder-context-menu" role="menu">
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setFolderMenu(null)
                                  setFolderForm({ kind: 'rename', folderId: folder.id, name: folder.name })
                                }}
                              >
                                Rename folder
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                className="folder-delete-action"
                                onClick={() => deleteSelectedFolder(folder)}
                              >
                                Delete folder
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                      </div>
                      {isExpanded && !collapsed && (
                        <div className="sidebar-folder-notes">
                          {folderNotes.length === 0 ? (
                            <p className="sidebar-folder-empty">No notes in this folder</p>
                          ) : folderNotes.map(note => (
                            <button
                              key={note.id}
                              type="button"
                              className={`sidebar-nested-note ${draggedNoteId === note.id ? 'is-dragging-note' : ''}`}
                              draggable
                              title={note.title || 'Untitled note'}
                              aria-label={`Open note ${note.title || 'Untitled note'}`}
                              onDragStart={event => startDraggingNote(event, note)}
                              onDragEnd={finishDraggingNote}
                              onClick={event => {
                                event.stopPropagation()
                                onOpenNote(note)
                              }}
                            >
                              <FileText size={14} />
                              <span>{note.title || 'Untitled note'}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        <section className="sidebar-section recent-section" aria-label="Recent notes">
          {!collapsed && <h2 className="nav-label">RECENT NOTES</h2>}
          {recentNotes.length === 0 ? (
            !collapsed && <p className="sidebar-muted">Your recent notes will show up here.</p>
          ) : recentNotes.map(note => (
            <button
              key={note.id}
              type="button"
              className={`recent-note-link ${draggedNoteId === note.id ? 'is-dragging-note' : ''}`}
              draggable
              title={note.title || 'Untitled note'}
              onDragStart={event => startDraggingNote(event, note)}
              onDragEnd={finishDraggingNote}
              onClick={() => onOpenNote(note)}
            >
              <Clock3 size={15} />
              {!collapsed && (
                <span className="recent-note-copy">
                  <span className="recent-note-title">{note.title || 'Untitled note'}</span>
                  <span className="recent-note-time">{getRelativeTime(note.updated_at || note.created_at)}</span>
                </span>
              )}
            </button>
          ))}
        </section>
      </div>

      <div className="sidebar-bottom">
        <div className="profile" title={user.user_metadata?.full_name || user.email}>
          <div className="avatar">
            {(user.user_metadata?.full_name || user.email || 'N').trim().charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="profile-copy">
              <strong>{user.user_metadata?.full_name || user.email}</strong>
              <small>Cloud workspace</small>
            </div>
          )}
        </div>
        <button className="sidebar-link sidebar-logout" type="button" onClick={onLogout} title="Sign out">
          <LogOut size={17} />
          {!collapsed && <span className="sidebar-link-label">Sign out</span>}
        </button>
      </div>
    </aside>
  )
}