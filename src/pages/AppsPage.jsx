import { useState, useCallback } from 'react';
import { useAppsData } from '../hooks/useAppsData';
import AppCard from '../components/AppCard';
import AppForm from '../components/AppForm';
import LoadingSpinner from '../components/LoadingSpinner';

// ── AppsPage ──────────────────────────────────────────────────
// Full CRUD page for managing tracked apps.
// Features:
//   - Add app modal
//   - Edit app modal (pre-filled with existing data)
//   - Delete confirmation modal
//   - Lifting State Up: form submit → AppsContext → AppCard

export default function AppsPage() {
  const { sortedApps, loadingApps, addApp, updateApp, deleteApp } = useAppsData();

  // Modal UI state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editApp, setEditApp] = useState(null);       // app to edit
  const [deleteTarget, setDeleteTarget] = useState(null); // app to delete
  const [formLoading, setFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // ── Handlers ─────────────────────────────────────────────

  const handleAddSubmit = useCallback(
    async (data) => {
      try {
        setFormLoading(true);
        await addApp(data);
        setShowAddModal(false);
      } catch (err) {
        console.error('Add app error:', err);
      } finally {
        setFormLoading(false);
      }
    },
    [addApp]
  );

  const handleEditSubmit = useCallback(
    async (data) => {
      try {
        setFormLoading(true);
        await updateApp(editApp.id, data);
        setEditApp(null);
      } catch (err) {
        console.error('Update app error:', err);
      } finally {
        setFormLoading(false);
      }
    },
    [updateApp, editApp]
  );

  const handleDeleteConfirm = useCallback(async () => {
    try {
      setDeleteLoading(true);
      await deleteApp(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      console.error('Delete app error:', err);
    } finally {
      setDeleteLoading(false);
    }
  }, [deleteApp, deleteTarget]);

  if (loadingApps) return <LoadingSpinner message="Loading apps..." />;

  return (
    <div className="page-layout" style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>My Apps</h1>
          <p>Manage your tracked apps and daily screen time limits.</p>
        </div>
        <button
          id="add-app-btn"
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
          aria-label="Add new app"
        >
          ➕ Add App
        </button>
      </div>

      {/* App grid */}
      {sortedApps.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">📲</span>
          <h3>No apps added yet</h3>
          <p>Add the apps you want to track and set daily limits for each one.</p>
          <button
            id="first-add-app-btn"
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            ➕ Add Your First App
          </button>
        </div>
      ) : (
        <div className="apps-grid">
          {sortedApps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              onEdit={(a) => setEditApp(a)}
              onDelete={(a) => setDeleteTarget(a)}
            />
          ))}
        </div>
      )}

      {/* ── Add Modal ──────────────────────────────────────── */}
      {showAddModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-modal-title"
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddModal(false); }}
        >
          <div className="modal">
            <div className="modal-header">
              <h2 id="add-modal-title">Add New App</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowAddModal(false)} aria-label="Close">✕</button>
            </div>
            <AppForm
              onSubmit={handleAddSubmit}
              onCancel={() => setShowAddModal(false)}
              loading={formLoading}
            />
          </div>
        </div>
      )}

      {/* ── Edit Modal ─────────────────────────────────────── */}
      {editApp && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-modal-title"
          onClick={(e) => { if (e.target === e.currentTarget) setEditApp(null); }}
        >
          <div className="modal">
            <div className="modal-header">
              <h2 id="edit-modal-title">Edit {editApp.name}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setEditApp(null)} aria-label="Close">✕</button>
            </div>
            <AppForm
              initialData={editApp}
              onSubmit={handleEditSubmit}
              onCancel={() => setEditApp(null)}
              loading={formLoading}
            />
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ───────────────────── */}
      {deleteTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="modal" style={{ maxWidth: 380 }}>
            <div className="modal-header">
              <h2 id="delete-modal-title">Delete App?</h2>
            </div>
            <p style={{ marginBottom: '1.5rem' }}>
              Are you sure you want to delete <strong>{deleteTarget.emoji} {deleteTarget.name}</strong>?
              This will permanently remove it and all its session history.
            </p>
            <div className="modal-actions">
              <button
                id="cancel-delete-btn"
                className="btn btn-secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                id="confirm-delete-btn"
                className="btn btn-danger"
                onClick={handleDeleteConfirm}
                disabled={deleteLoading}
              >
                {deleteLoading ? (
                  <><span className="spinner spinner-sm" aria-hidden="true" /> Deleting...</>
                ) : (
                  '🗑️ Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
