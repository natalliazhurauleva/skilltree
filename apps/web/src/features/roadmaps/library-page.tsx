import type { Roadmap } from '@skilltree/domain';
import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { requestErrorMessage } from '../../shared/api/request-error-message';
import { Button } from '../../shared/ui/button';
import { ButtonLink } from '../../shared/ui/button-link';
import { CardGrid, CardGridLoading } from '../../shared/ui/card-grid';
import { LoadError } from '../../shared/ui/load-error';
import { DeleteRoadmapDialog } from './delete-roadmap-dialog';
import { RoadmapCard } from './roadmap-card';
import { CreateRoadmapDialog, EditRoadmapDialog } from './roadmap-form-dialog';
import { useRoadmaps } from './roadmaps';

type OpenDialog = { type: 'create' } | { type: 'edit' | 'delete'; roadmap: Roadmap };

export function LibraryPage() {
  const { data: roadmaps, error, isFetching, refetch } = useRoadmaps();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const closeDialog = () => {
    setDialog(null);
  };
  const openCreateDialog = () => {
    setDialog({ type: 'create' });
  };

  return (
    <div className="mx-auto max-w-5xl">
      <title>Your roadmaps · SkillTree</title>
      <div className="mb-8 flex min-h-10 flex-wrap items-center gap-3">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mr-auto text-2xl font-semibold tracking-tight outline-none"
        >
          Your roadmaps
        </h1>
        {roadmaps && roadmaps.length > 0 && (
          <Button onClick={openCreateDialog}>
            <Plus aria-hidden className="size-4" />
            New roadmap
          </Button>
        )}
      </div>

      {roadmaps ? (
        roadmaps.length > 0 ? (
          <CardGrid>
            {roadmaps.map((roadmap) => (
              <RoadmapCard
                key={roadmap.id}
                roadmap={roadmap}
                onEdit={() => {
                  setDialog({ type: 'edit', roadmap });
                }}
                onDelete={() => {
                  setDialog({ type: 'delete', roadmap });
                }}
              />
            ))}
          </CardGrid>
        ) : (
          <EmptyLibrary onCreate={openCreateDialog} />
        )
      ) : error ? (
        <LoadError
          title="Your roadmaps could not be loaded"
          message={requestErrorMessage(error)}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      ) : (
        <CardGridLoading />
      )}

      {dialog?.type === 'create' && <CreateRoadmapDialog onClose={closeDialog} />}
      {dialog?.type === 'edit' && (
        <EditRoadmapDialog roadmap={dialog.roadmap} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <DeleteRoadmapDialog
          roadmap={dialog.roadmap}
          onClose={closeDialog}
          onDeleted={() => {
            // The button that opened the dialog is gone, so focus needs a new place. The dialog has
            // to close first, because nothing behind it can be focused.
            flushSync(closeDialog);
            headingRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}

function EmptyLibrary({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-control px-6 py-16 text-center">
      <h2 className="text-lg font-semibold tracking-tight">What do you want to learn?</h2>
      <p className="mx-auto mt-1.5 mb-6 max-w-sm text-sm text-muted">
        Start with a ready-made roadmap and adapt it, or build your own from nothing.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink to="/templates">Browse templates</ButtonLink>
        <Button variant="secondary" onClick={onCreate}>
          Start from scratch
        </Button>
      </div>
    </div>
  );
}
