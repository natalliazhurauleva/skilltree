import { zodResolver } from '@hookform/resolvers/zod';
import { createRoadmapSchema, type CreateRoadmapInput, type Roadmap } from '@skilltree/domain';
import type { UseMutationResult } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { requestErrorMessage } from '../../shared/api/request-error-message';
import { Alert } from '../../shared/ui/alert';
import { Button } from '../../shared/ui/button';
import { Dialog } from '../../shared/ui/dialog';
import { TextAreaField } from '../../shared/ui/text-area-field';
import { TextField } from '../../shared/ui/text-field';
import { useCreateRoadmap, useUpdateRoadmap } from './roadmaps';

export function CreateRoadmapDialog({ onClose }: { onClose: () => void }) {
  return (
    <RoadmapFormDialog
      title="New roadmap"
      submitLabel="Create roadmap"
      initialValues={{ title: '', description: '' }}
      save={useCreateRoadmap()}
      onClose={onClose}
    />
  );
}

export function EditRoadmapDialog({
  roadmap: { id, title, description },
  onClose,
}: {
  roadmap: Roadmap;
  onClose: () => void;
}) {
  return (
    <RoadmapFormDialog
      title="Edit roadmap"
      submitLabel="Save changes"
      initialValues={{ title, description }}
      save={useUpdateRoadmap(id)}
      onClose={onClose}
    />
  );
}

interface RoadmapFormDialogProps {
  title: string;
  submitLabel: string;
  initialValues: CreateRoadmapInput;
  save: UseMutationResult<Roadmap, Error, CreateRoadmapInput>;
  onClose: () => void;
}

function RoadmapFormDialog({
  title,
  submitLabel,
  initialValues,
  save,
  onClose,
}: RoadmapFormDialogProps) {
  const { register, handleSubmit, formState } = useForm<CreateRoadmapInput>({
    resolver: zodResolver(createRoadmapSchema),
    defaultValues: initialValues,
  });
  const submit = handleSubmit((values) => {
    save.mutate(values, { onSuccess: onClose });
  });

  return (
    <Dialog title={title} onClose={onClose}>
      <form noValidate onSubmit={(event) => void submit(event)} className="mt-5 space-y-5">
        {save.isError && <Alert>{requestErrorMessage(save.error)}</Alert>}
        <TextField
          label="Title"
          autoComplete="off"
          error={formState.errors.title?.message}
          {...register('title')}
        />
        <TextAreaField
          label="Description"
          rows={3}
          hint="Optional"
          error={formState.errors.description?.message}
          {...register('description')}
        />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={save.isPending}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
