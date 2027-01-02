import type { Roadmap } from '@skilltree/domain';
import { Pencil, Trash2, type LucideIcon } from 'lucide-react';
import { sizeLabel } from './size-label';

interface RoadmapCardProps {
  roadmap: Roadmap;
  onEdit: () => void;
  onDelete: () => void;
}

export function RoadmapCard({ roadmap, onEdit, onDelete }: RoadmapCardProps) {
  const { title, description, skillCount, completedSkillCount } = roadmap;

  return (
    <li className="flex min-h-48 flex-col rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-start gap-2">
        <h2 className="mr-auto line-clamp-2 font-semibold tracking-tight wrap-anywhere">{title}</h2>
        <div className="-mt-2 -mr-2 flex shrink-0">
          <IconButton icon={Pencil} label={`Edit ${title}`} onClick={onEdit} />
          <IconButton icon={Trash2} label={`Delete ${title}`} onClick={onDelete} />
        </div>
      </div>
      <p className="mt-1 mb-5 line-clamp-3 text-sm text-muted wrap-anywhere">{description}</p>

      <div className="mt-auto text-sm">
        {skillCount > 0 && (
          <>
            <p className="font-medium">
              {completedSkillCount} of {skillCount} completed
            </p>
            <div aria-hidden className="mt-2 mb-3 h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-completed"
                style={{ width: `${String((completedSkillCount / skillCount) * 100)}%` }}
              />
            </div>
          </>
        )}
        <p className="text-muted">{sizeLabel(roadmap)}</p>
      </div>
    </li>
  );
}

interface IconButtonProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}

function IconButton({ icon: Icon, label, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
    >
      <Icon aria-hidden className="size-4" />
    </button>
  );
}
