import type { Roadmap } from '@skilltree/domain';
import { requestErrorMessage } from '../../shared/api/request-error-message';
import { Alert } from '../../shared/ui/alert';
import { Button } from '../../shared/ui/button';
import { Dialog } from '../../shared/ui/dialog';
import { useDeleteRoadmap } from './roadmaps';

interface DeleteRoadmapDialogProps {
  roadmap: Roadmap;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteRoadmapDialog({ roadmap, onClose, onDeleted }: DeleteRoadmapDialogProps) {
  const deleteRoadmap = useDeleteRoadmap(roadmap.id);

  return (
    <Dialog title={`Delete “${roadmap.title}”?`} onClose={onClose}>
      <p className="mt-2 mb-5 text-sm text-muted">
        Its skills, notes and progress will be deleted too. This cannot be undone.
      </p>
      {deleteRoadmap.isError && <Alert>{requestErrorMessage(deleteRoadmap.error)}</Alert>}
      <div className="mt-5 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          isLoading={deleteRoadmap.isPending}
          onClick={() => {
            deleteRoadmap.mutate(undefined, { onSuccess: onDeleted });
          }}
        >
          Delete roadmap
        </Button>
      </div>
    </Dialog>
  );
}
