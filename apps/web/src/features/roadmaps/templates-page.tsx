import type { RoadmapTemplate } from '@skilltree/domain';
import { useNavigate } from 'react-router';
import { requestErrorMessage } from '../../shared/api/request-error-message';
import { Alert } from '../../shared/ui/alert';
import { Button } from '../../shared/ui/button';
import { CardGrid, CardGridLoading } from '../../shared/ui/card-grid';
import { LoadError } from '../../shared/ui/load-error';
import { useCreateFromTemplate, useTemplates } from './roadmaps';
import { sizeLabel } from './size-label';

export function TemplatesPage() {
  const { data: templates, error, isFetching, refetch } = useTemplates();

  return (
    <div className="mx-auto max-w-5xl">
      <title>Templates · SkillTree</title>
      <h1 className="text-2xl font-semibold tracking-tight">Templates</h1>
      <p className="mt-1.5 mb-8 text-muted">
        Pick a path. You get your own copy to change as you like.
      </p>

      {templates ? (
        <CardGrid>
          {templates.map((template) => (
            <TemplateCard key={template.key} template={template} />
          ))}
        </CardGrid>
      ) : error ? (
        <LoadError
          title="Templates could not be loaded"
          message={requestErrorMessage(error)}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      ) : (
        <CardGridLoading />
      )}
    </div>
  );
}

function TemplateCard({ template }: { template: RoadmapTemplate }) {
  const navigate = useNavigate();
  const createFromTemplate = useCreateFromTemplate();

  return (
    <li className="flex min-h-48 flex-col rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-semibold tracking-tight">{template.title}</h2>
      <p className="mt-1 text-sm text-muted">{template.description}</p>
      <p className="mt-3 mb-5 text-sm font-medium">{sizeLabel(template)}</p>
      <div className="mt-auto space-y-3">
        {createFromTemplate.isError && (
          <Alert>{requestErrorMessage(createFromTemplate.error)}</Alert>
        )}
        <Button
          variant="secondary"
          className="w-full"
          isLoading={createFromTemplate.isPending}
          onClick={() => {
            createFromTemplate.mutate(template.key, { onSuccess: () => void navigate('/') });
          }}
        >
          Use template<span className="sr-only">: {template.title}</span>
        </Button>
      </div>
    </li>
  );
}
