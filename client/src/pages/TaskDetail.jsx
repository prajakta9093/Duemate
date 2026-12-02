/**
 * TaskDetail.jsx – Central hub for a single task: status/priority controls,
 * schedule & metadata, file attachments, and cross-feature panels.
 */
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Edit2,
  FileText,
  Folder,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';
import Badge, { PriorityBadge, StatusBadge } from '../components/ui/Badge';
import TaskFormModal from '../features/tasks/TaskFormModal';
import AttachmentList from '../features/tasks/AttachmentList';
import {
  useDeleteTask,
  useDeleteTaskAttachment,
  useTaskDetail,
  useUpdateTask,
  useUploadTaskAttachment,
} from '../hooks/useTasks';
import { formatDeadlineLabel, isTaskOverdue } from '../utils/taskHelpers';

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: task, isLoading, isError } = useTaskDetail(id);
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();
  const uploadAttachmentMutation = useUploadTaskAttachment(id);
  const deleteAttachmentMutation = useDeleteTaskAttachment(id);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (isLoading) {
    return <Spinner center label="Loading task details…" />;
  }

  if (isError || !task) {
    return (
      <div className="card card-elevated" style={{ padding: '2.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          Task not found
        </h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.25rem' }}>
          This task may have been deleted or you don&apos;t have access to it.
        </p>
        <Button as={Link} to="/tasks" variant="primary" leftIcon={<ArrowLeft size={16} />}>
          Back to Tasks
        </Button>
      </div>
    );
  }

  const overdue = isTaskOverdue(task);

  const handleQuickStatus = async (nextStatus) => {
    await updateMutation.mutateAsync({ id: task._id, data: { status: nextStatus } });
    toast.success(`Status updated to ${nextStatus}`);
  };

  const handleQuickPriority = async (nextPriority) => {
    await updateMutation.mutateAsync({ id: task._id, data: { priority: nextPriority } });
    toast.success(`Priority updated to ${nextPriority}`);
  };

  const handleEditSubmit = async (payload) => {
    await updateMutation.mutateAsync({ id: task._id, data: payload });
    toast.success('Task updated');
  };

  const handleDeleteTask = async () => {
    await deleteMutation.mutateAsync(task._id);
    navigate('/tasks', { replace: true });
  };

  return (
    <>
      {/* Top breadcrumb + actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '1.25rem',
        }}
      >
        <Link
          to="/tasks"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.875rem',
            fontWeight: 600,
            color: 'var(--color-text-secondary)',
            textDecoration: 'none',
          }}
        >
          <ArrowLeft size={16} /> Back to Tasks
        </Link>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button
            id="task-detail-edit-btn"
            variant="secondary"
            size="sm"
            leftIcon={<Edit2 size={15} />}
            onClick={() => setEditOpen(true)}
          >
            Edit
          </Button>
          <Button
            id="task-detail-delete-btn"
            variant="danger"
            size="sm"
            leftIcon={<Trash2 size={15} />}
            onClick={() => setDeleteOpen(true)}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Main layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
        {/* Left primary column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', gridColumn: 'span 1' }}>
          <Card elevated>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              <PriorityBadge priority={task.priority} />
              <StatusBadge status={overdue ? 'overdue' : task.status} />
              {task.category && (
                <Badge variant="neutral" icon={<Folder size={12} />}>
                  {task.category}
                </Badge>
              )}
            </div>

            <h1
              style={{
                fontSize: '1.5rem',
                fontWeight: 800,
                color: 'var(--color-text-primary)',
                letterSpacing: '-0.02em',
                marginBottom: '0.75rem',
              }}
            >
              {task.title}
            </h1>

            <p
              style={{
                fontSize: '0.9375rem',
                color: task.description ? 'var(--color-text-secondary)' : 'var(--color-text-muted)',
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
              }}
            >
              {task.description || 'No description provided.'}
            </p>

            {/* Quick controls */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '0.875rem',
                marginTop: '1.5rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--color-border-subtle)',
              }}
            >
              <div>
                <label htmlFor="detail-status-select" className="form-label">
                  Status
                </label>
                <select
                  id="detail-status-select"
                  className="input input-sm"
                  value={task.status}
                  disabled={updateMutation.isPending}
                  onChange={(e) => handleQuickStatus(e.target.value)}
                >
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label htmlFor="detail-priority-select" className="form-label">
                  Priority
                </label>
                <select
                  id="detail-priority-select"
                  className="input input-sm"
                  value={task.priority}
                  disabled={updateMutation.isPending}
                  onChange={(e) => handleQuickPriority(e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
          </Card>

          <Card title="Attachments" subtitle="Files attached to this task">
            <AttachmentList
              attachments={task.attachments || []}
              isUploading={uploadAttachmentMutation.isPending}
              isDeleting={deleteAttachmentMutation.isPending}
              onUpload={(file) => uploadAttachmentMutation.mutateAsync(file)}
              onDelete={(attachmentId) => deleteAttachmentMutation.mutateAsync(attachmentId)}
            />
          </Card>

          {/* Phase 7 placeholder */}
          <Card
            title="Comments & Activity Timeline"
            subtitle="Chronological comments and automatic audit events"
            actions={<Badge variant="brand">Phase 7</Badge>}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
              <Activity size={16} />
              <span>Activity logs are being recorded now; timeline &amp; comments UI arrives in Phase 7.</span>
            </div>
          </Card>
        </div>

        {/* Right sidebar column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <Card title="Schedule & Tags">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <span style={{ color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Clock size={15} /> Start Date
                </span>
                <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                  {task.startDate ? formatDeadlineLabel(task.startDate) : 'Not set'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <span style={{ color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Calendar size={15} /> Deadline
                </span>
                <span style={{ fontWeight: 600, color: overdue ? 'var(--color-error)' : 'var(--color-text-primary)' }}>
                  {formatDeadlineLabel(task.deadline)}
                </span>
              </div>

              {task.completedAt && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <span style={{ color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <CheckCircle2 size={15} /> Completed
                  </span>
                  <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>
                    {formatDeadlineLabel(task.completedAt)}
                  </span>
                </div>
              )}

              <div style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--color-border-subtle)' }}>
                <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
                  Tags
                </p>
                {task.tags?.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                    {task.tags.map((tag) => (
                      <Badge key={tag} variant="tag">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>No tags</p>
                )}
              </div>
            </div>
          </Card>

          {/* Phase 4 placeholder */}
          <Card
            title="Smart Reminders"
            subtitle="Automated deadline alerts"
            actions={<Badge variant="brand">Phase 4</Badge>}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
              <Bell size={16} />
              <span>Default &amp; custom reminders for this task arrive in Phase 4.</span>
            </div>
          </Card>

          {/* Phase 6 placeholder */}
          <Card
            title="Linked Notes"
            subtitle="Rich-text notes connected to this task"
            actions={<Badge variant="brand">Phase 6</Badge>}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
              <FileText size={16} />
              <span>Create or link notes directly to this task in Phase 6.</span>
            </div>
          </Card>
        </div>
      </div>

      {/* Edit modal */}
      <TaskFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        initialTask={task}
        isSubmitting={updateMutation.isPending}
        onSubmit={handleEditSubmit}
      />

      {/* Delete confirmation modal */}
      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Task"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={handleDeleteTask}
            >
              Delete Task
            </Button>
          </div>
        }
      >
        <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          Are you sure you want to delete <strong>{task.title}</strong>? All attachments and activity history will be removed.
        </p>
      </Modal>
    </>
  );
}
