import { useSession } from '../features/auth/session';

export function HomePage() {
  const { data: user } = useSession();

  return (
    <div className="mx-auto max-w-5xl">
      <title>Roadmaps · SkillTree</title>
      <h1 className="text-2xl font-semibold tracking-tight text-balance wrap-anywhere">
        Welcome, {user?.name}
      </h1>
      <p className="mt-2 text-muted">Your roadmaps will appear here.</p>
    </div>
  );
}
