/**
 * Tasks.jsx – Full Task Management page with filter, sort, search, pagination, and CRUD modals.
 */
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckSquare, Plus, Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import TaskCard from '../features/tasks/TaskCard';
import TaskFormModal from '../features/tasks/TaskFormModal';
import {
  useCreateTask,
  useDeleteTask,
  useTasksList,
  useUpdateTask,
} from '../hooks/useTasks';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'todo', label: 'To Do' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
  { key: 'overdue', label: 'Overdue' },
];

export default function Tasks() {
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get('status') || '';
  const isNewFromQuery = searchParams.get('new') === '1';

  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [sortOption, setSortOption] = useState('deadline:asc');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  // Debounce search input (~300ms)
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const modalOpen = formOpen || isNewFromQuery;

  const closeFormModal = () => {
    setFormOpen(false);
    setEditingTask(null);
    if (isNewFromQuery) {
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  };

  const [sortBy, sortOrder] = sortOption.split(':');

  const filters = {
    status,
    priority,
    category,
    search: debouncedSearch,
    sortBy,
    sortOrder,
    page,
    limit: 15,
  };

  const { data, isLoading, isError, error } = useTasksList(filters);
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();

  const tasks = data?.tasks || [];
  const pagination = data?.pagination || { total: 0, page: 1, pages: 1 };
  const categories = data?.facets?.categories || [];

  const handleStatusChange = (nextStatus) => {
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (nextStatus) next.set('status', nextStatus);
    else next.delete('status');
    setSearchParams(next, { replace: true });
  };

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'completed' ? 'todo' : 'completed';
    await updateMutation.mutateAsync({
      id: task._id,
      data: { status: nextStatus },
    });
    toast.success(nextStatus === 'completed' ? 'Task completed!' : 'Task reopened');
  };

  const handleFormSubmit = async (payload) => {
    if (editingTask) {
      await updateMutation.mutateAsync({ id: editingTask._id, data: payload });
      toast.success('Task updated');
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    await deleteMutation.mutateAsync(deletingTask._id);
    setDeletingTask(null);
  };

  const hasActiveFilters = !!(status || priority || category || debouncedSearch);

  const clearFilters = () => {
    setPriority('');
    setCategory('');
    setSearchInput('');
    setDebouncedSearch('');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  return (
    <>
      <div
        className="page-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">
            Organize deadlines, priorities, categories, and file attachments.
          </p>
        </div>

        <Button
          id="tasks-new-btn"
          variant="primary"
          leftIcon={<Plus size={16} />}
          onClick={() => {
            setEditingTask(null);
            setFormOpen(true);
          }}
        >
          New Task
        </Button>
      </div>

      {/* Status filter pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        {STATUS_TABS.map((tab) => {
          const active = status === tab.key;
          return (
            <button
              key={tab.key || 'all'}
              type="button"
              onClick={() => handleStatusChange(tab.key)}
              className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search + dropdown filters */}
      <div
        className="card"
        style={{
          marginBottom: '1.25rem',
          padding: '0.875rem 1rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
          gap: '0.75rem',
          alignItems: 'center',
        }}
      >
        <Input
          id="tasks-search-input"
          type="search"
          size="sm"
          placeholder="Search tasks…"
          leftIcon={<Search size={15} />}
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <Input
          id="tasks-priority-filter"
          as="select"
          size="sm"
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Input>

        <Input
          id="tasks-category-filter"
          as="select"
          size="sm"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Input>

        <Input
          id="tasks-sort-select"
          as="select"
          size="sm"
          leftIcon={<SlidersHorizontal size={14} />}
          value={sortOption}
          onChange={(e) => {
            setSortOption(e.target.value);
            setPage(1);
          }}
        >
          <option value="deadline:asc">Deadline (Earliest)</option>
          <option value="deadline:desc">Deadline (Latest)</option>
          <option value="priority:desc">Priority (Highest)</option>
          <option value="createdAt:desc">Created (Newest)</option>
          <option value="title:asc">Title (A–Z)</option>
        </Input>
      </div>

      {/* Task list */}
      {isLoading ? (
        <Spinner center label="Loading tasks…" />
      ) : isError ? (
        <div className="card card-elevated" style={{ padding: '2rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--color-error)', fontWeight: 600 }}>
            {error?.response?.data?.message || 'Failed to load tasks.'}
          </p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<CheckSquare size={26} />}
            title={hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting your search or filter criteria.'
                : 'Create your first task to start tracking deadlines, reminders, and notes.'
            }
            action={
              hasActiveFilters ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear Filters
                </Button>
              ) : (
                <Button
                  variant="primary"
                  leftIcon={<Plus size={16} />}
                  onClick={() => {
                    setEditingTask(null);
                    setFormOpen(true);
                  }}
                >
                  Create Task
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onEdit={(t) => {
                setEditingTask(t);
                setFormOpen(true);
              }}
              onDelete={(t) => setDeletingTask(t)}
            />
          ))}

          {pagination.pages > 1 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '0.5rem',
                padding: '0.5rem 0',
              }}
            >
              <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                Showing page {pagination.page} of {pagination.pages} ({pagination.total} tasks)
              </span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit modal */}
      <TaskFormModal
        isOpen={modalOpen}
        onClose={closeFormModal}
        initialTask={isNewFromQuery ? null : editingTask}
        categories={categories}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onSubmit={handleFormSubmit}
      />

      {/* Delete confirmation modal */}
      <Modal
        isOpen={!!deletingTask}
        onClose={() => setDeletingTask(null)}
        title="Delete Task"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="ghost" onClick={() => setDeletingTask(null)}>
              Cancel
            </Button>
            <Button
              id="confirm-delete-task-btn"
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={handleConfirmDelete}
            >
              Delete Task
            </Button>
          </div>
        }
      >
        <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          Are you sure you want to delete <strong>{deletingTask?.title}</strong>? This will also remove its attachments and activity history.
        </p>
      </Modal>
    </>
  );
}
