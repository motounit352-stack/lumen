import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState } from '../components/ui/StateViews';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <PageContainer maxWidth="prose">
      <EmptyState
        icon={<Compass className="h-6 w-6" />}
        title="Page not found"
        description="The Lumen AI route you requested does not exist. Use the sidebar or return to your Dashboard."
        actionLabel="Go to Dashboard"
        onAction={() => navigate('/')}
      />
    </PageContainer>
  );
}
