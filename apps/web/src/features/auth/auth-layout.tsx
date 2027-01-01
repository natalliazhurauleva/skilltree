import { Outlet } from 'react-router';
import { Logo } from '../../shared/ui/logo';
import { TreePreview } from './tree-preview';

export function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(28rem,2fr)_3fr]">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <Logo />
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <Outlet />
        </main>
      </div>
      <div className="hidden p-3 pl-0 lg:block">
        <TreePreview />
      </div>
    </div>
  );
}
