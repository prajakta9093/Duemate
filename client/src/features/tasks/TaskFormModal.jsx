/**
 * TaskFormModal.jsx – Create and edit Task dialog.
 */
import { useState } from 'react';
import { Calendar, Plus, Tag, X } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { getApiError } from '../../services/api';
import { toDateTimeLocalValue } from '../../utils/taskHelpers';

const DEFAULT_CATEGORIES = ['General', 'Work', 'Study', 'Personal', 'Health'];

function TaskFormBody({
  initialTask,
  defaultDeadline,
  categories,
  isSubmitting,
  onSubmit,
  onClose,
}) {
  const isEditing = !!initialTask;

  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [startDate, setStartDate] = useState(toDateTimeLocalValue(initialTask?.startDate));
  const [deadline, setDeadline] = useState(
    toDateTimeLocalValue(initialTask?.deadline || defaultDeadline),
  );
  const [priority, setPriority] = useState(initialTask?.priority || 'medium');
  const [status, setStatus] = useState(initialTask?.status || 'todo');
  const [category, setCategory] = useState(initialTask?.category || 'General');
  const [tags, setTags] = useState(initialTask?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState({});

  const categorySuggestions = Array.from(new Set([...DEFAULT_CATEGORIES, ...(categories || [])]));

  const addTag = (raw) => {
    const clean = raw.trim().toLowerCase();
    if (clean && !tags.includes(clean) && tags.length < 20) {
      setTags((prev) => [...prev, clean]);
    }
    setTagInput('');
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const removeTag = (tagToRemove) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Task title is required';
    }
    if (startDate && deadline && new Date(startDate) > new Date(deadline)) {
      nextErrors.deadline = 'Deadline must be on or after start date';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const pendingTags = tagInput.trim().toLowerCase();
    const finalTags =
      pendingTags && !tags.includes(pendingTags) ? [...tags, pendingTags] : tags;

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        startDate: startDate ? new Date(startDate).toISOString() : null,
        deadline: deadline ? new Date(deadline).toISOString() : null,
        priority,
        status,
        category: category.trim() || 'General',
        tags: finalTags,
      });
      onClose();
    } catch (err) {
      const { fieldErrors } = getApiError(err);
      setErrors(fieldErrors);
    }
  };

  return (
    <form
      id="task-form"
      onSubmit={handleSubmit}
      noValidate
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >
      <Input
        id="task-title"
        label="Title"
        placeholder="e.g., Finish quarterly report"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
        }}
        error={errors.title}
        required
        autoFocus
      />

      <Input
        id="task-description"
        as="textarea"
        rows={3}
        label="Description"
        placeholder="Add context, links, or deliverables…"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.description}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.875rem' }}>
        <Input
          id="task-start-date"
          type="datetime-local"
          label="Start Date"
          leftIcon={<Calendar size={15} />}
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          error={errors.startDate}
        />

        <Input
          id="task-deadline"
          type="datetime-local"
          label="Deadline"
          leftIcon={<Calendar size={15} />}
          value={deadline}
          onChange={(e) => {
            setDeadline(e.target.value);
            if (errors.deadline) setErrors((prev) => ({ ...prev, deadline: undefined }));
          }}
          error={errors.deadline}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.875rem' }}>
        <Input
          id="task-priority"
          as="select"
          label="Priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </Input>

        <Input
          id="task-status"
          as="select"
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </Input>

        <div>
          <Input
            id="task-category"
            label="Category"
            list="duemate-category-options"
            placeholder="General"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <datalist id="duemate-category-options">
            {categorySuggestions.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
        </div>
      </div>

      {/* Tags */}
      <div>
        <label htmlFor="task-tag-input" className="form-label">
          Tags
        </label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <div style={{ flex: 1 }}>
            <Input
              id="task-tag-input"
              placeholder="Type a tag and press Enter"
              leftIcon={<Tag size={15} />}
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            leftIcon={<Plus size={15} />}
            onClick={() => addTag(tagInput)}
          >
            Add
          </Button>
        </div>

        {tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.5rem' }}>
            {tags.map((tag) => (
              <span
                key={tag}
                className="badge badge-tag"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`Remove tag ${tag}`}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: 'inherit',
                    display: 'flex',
                  }}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button id="task-form-submit-btn" type="submit" variant="primary" loading={isSubmitting}>
          {isEditing ? 'Save Changes' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
}

export default function TaskFormModal({
  isOpen,
  onClose,
  initialTask = null,
  defaultDeadline = null,
  categories = [],
  isSubmitting = false,
  onSubmit,
}) {
  const formKey = initialTask?._id || (isOpen ? `new-${defaultDeadline || 'plain'}` : 'closed');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialTask ? 'Edit Task' : 'Create New Task'}
      size="lg"
    >
      <TaskFormBody
        key={formKey}
        initialTask={initialTask}
        defaultDeadline={defaultDeadline}
        categories={categories}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
        onClose={onClose}
      />
    </Modal>
  );
}
