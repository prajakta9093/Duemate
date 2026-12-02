/**
 * AttachmentList.jsx – Upload, preview/download, and delete attachments on a task.
 */
import { useRef } from 'react';
import { ExternalLink, FileText, Image as ImageIcon, Paperclip, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/ui/Button';
import { formatFileSize } from '../../utils/taskHelpers';

const MAX_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain'];

export default function AttachmentList({
  attachments = [],
  onUpload,
  onDelete,
  isUploading = false,
  isDeleting = false,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Unsupported file type. Allowed: JPG, PNG, GIF, PDF, or TXT.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      toast.error('File exceeds the 10 MB upload limit.');
      return;
    }

    await onUpload(file);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
          JPG, PNG, GIF, PDF, or TXT up to 10 MB ({attachments.length}/10)
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.gif,.pdf,.txt,image/jpeg,image/png,image/gif,application/pdf,text/plain"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          aria-label="Upload task attachment"
        />
        <Button
          id="task-upload-attachment-btn"
          type="button"
          size="sm"
          variant="secondary"
          loading={isUploading}
          disabled={attachments.length >= 10}
          leftIcon={<Upload size={14} />}
          onClick={() => fileInputRef.current?.click()}
        >
          Attach File
        </Button>
      </div>

      {attachments.length === 0 ? (
        <div
          style={{
            padding: '1.5rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px dashed var(--color-border)',
            textAlign: 'center',
            color: 'var(--color-text-muted)',
            fontSize: '0.875rem',
          }}
        >
          <Paperclip size={18} style={{ margin: '0 auto 0.375rem', opacity: 0.7 }} />
          No files attached to this task yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {attachments.map((att) => {
            const isImage = att.mimeType?.startsWith('image/');
            return (
              <div
                key={att._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.625rem 0.875rem',
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--color-bg-elevated)',
                  border: '1px solid var(--color-border-subtle)',
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(99, 102, 241, 0.12)',
                    color: 'var(--color-brand-500)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isImage ? <ImageIcon size={16} /> : <FileText size={16} />}
                </span>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    className="truncate"
                    style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-primary)' }}
                  >
                    {att.originalName}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    {formatFileSize(att.size)} · {att.mimeType}
                  </p>
                </div>

                <a
                  href={att.url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-ghost btn-icon btn-sm"
                  aria-label={`Open ${att.originalName}`}
                  data-tooltip="Open file"
                >
                  <ExternalLink size={15} />
                </a>

                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  disabled={isDeleting}
                  onClick={() => onDelete(att._id)}
                  aria-label={`Delete ${att.originalName}`}
                  style={{ color: 'var(--color-error)' }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
