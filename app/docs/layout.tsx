import { LeftSidebar } from '@/components/layout/left-sidebar';
import { ReadingProgress } from '@/components/layout/reading-progress';
import { getNavGroups } from '@/lib/modules';

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const groups = getNavGroups();
  return (
    <div className="container">
      <ReadingProgress />
      <div className="flex gap-8 lg:gap-12">
        <LeftSidebar groups={groups} />
        <div className="min-w-0 flex-1 flex">
          {children}
        </div>
      </div>
    </div>
  );
}
