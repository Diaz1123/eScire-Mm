import { Sidebar } from './components/Sidebar';

export const metadata = {
  title: 'OJS Director Dashboard | EDU',
  description: 'Dashboard para directores de revistas científicas OJS',
};

export default function OjsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#f8f9fa]">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-6 max-w-screen-xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
