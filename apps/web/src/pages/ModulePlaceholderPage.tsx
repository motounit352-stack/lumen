import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info, Layers } from 'lucide-react';
import { LUMEN_MODULES, type ModuleMeta } from '../data/modules';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';
import { Tabs } from '../components/ui/Tabs';

type ModuleTab = 'overview' | 'connections' | 'states';

export function ModulePlaceholderPage({ module }: { module: ModuleMeta }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ModuleTab>('overview');
  const [statePreview, setStatePreview] = useState<'empty' | 'loading' | 'error'>('empty');
  const Icon = module.icon;

  const isMvpModule = module.priority === 'P0';

  return (
    <PageContainer>
      {/* Header Card */}
      <Card variant="elevated" padding="lg">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-[#EEF2FF] text-[#3525CD]">
              <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={isMvpModule ? 'primary' : 'neutral'}>{module.priority}</Badge>
                <Badge tone={isMvpModule ? 'ai' : 'neutral'}>{module.phaseStatus}</Badge>
                {module.stitchReference && (
                  <Badge tone="success">Stitch Ref: {module.stitchReference}</Badge>
                )}
              </div>
              <h1 className="mt-2 text-2xl font-semibold text-[#1B1B24]">{module.name}</h1>
              <p className="mt-1 text-sm font-medium text-[#3525CD]">{module.tagline}</p>
              <p className="mt-1.5 max-w-2xl text-sm text-[#464555]">{module.description}</p>
            </div>
          </div>

          <Button variant="secondary" onClick={() => navigate('/')}>
            Back to Dashboard
          </Button>
        </div>

        {/* Phase 1 Honesty Notice */}
        <div className="mt-5 flex items-start gap-2.5 rounded-[12px] bg-[#F3F2FA] px-4 py-3 text-xs sm:text-sm text-[#464555]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3525CD]" aria-hidden="true" />
          <span>
            <strong>Phase 1 Shell Route:</strong> Navigation and layout scaffolding are active.
            Backend persistence, authentication, and Gemini AI capabilities for{' '}
            <strong>{module.name}</strong> are scheduled in{' '}
            {isMvpModule ? 'Phase 2 (Core MVP)' : module.phaseStatus}.
          </span>
        </div>
      </Card>

      {/* Interactive Module Inspection Tabs */}
      <div className="mt-6 flex flex-col gap-4">
        <Tabs<ModuleTab>
          ariaLabel={`${module.name} sections`}
          activeId={activeTab}
          onChange={setActiveTab}
          items={[
            { id: 'overview', label: 'Planned Capabilities' },
            { id: 'connections', label: 'Connected Modules' },
            { id: 'states', label: 'UI State Previews' },
          ]}
        />

        {activeTab === 'overview' && (
          <Card variant="elevated" padding="lg">
            <h2 className="text-base font-semibold text-[#1B1B24]">
              Planned Capabilities ({module.priority})
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {module.plannedCapabilities.map((cap) => (
                <li
                  key={cap}
                  className="flex items-start gap-2.5 rounded-[12px] border border-[#E4E1EE] bg-[#F8F8FC] p-3.5 text-sm text-[#1B1B24]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#3525CD]"
                    aria-hidden="true"
                  />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {activeTab === 'connections' && (
          <Card variant="elevated" padding="lg">
            <h2 className="text-base font-semibold text-[#1B1B24]">
              Connected Learning Loop Integration
            </h2>
            <p className="mt-1 text-sm text-[#464555]">
              {module.name} connects directly with these modules in the Lumen AI workflow:
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {module.connectedTo.map((targetName) => {
                const targetMod = LUMEN_MODULES.find((m) => m.name === targetName);
                return targetMod ? (
                  <Link key={targetName} to={targetMod.path} className="block">
                    <Card variant="interactive" padding="sm" className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <targetMod.icon className="h-4 w-4 text-[#3525CD]" aria-hidden="true" />
                        <span className="text-sm font-medium text-[#1B1B24]">{targetMod.name}</span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#464555]" aria-hidden="true" />
                    </Card>
                  </Link>
                ) : null;
              })}
            </div>
          </Card>
        )}

        {activeTab === 'states' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant={statePreview === 'empty' ? 'primary' : 'secondary'}
                onClick={() => setStatePreview('empty')}
              >
                Empty State
              </Button>
              <Button
                size="sm"
                variant={statePreview === 'loading' ? 'primary' : 'secondary'}
                onClick={() => setStatePreview('loading')}
              >
                Loading Skeleton
              </Button>
              <Button
                size="sm"
                variant={statePreview === 'error' ? 'primary' : 'secondary'}
                onClick={() => setStatePreview('error')}
              >
                Error / Retry State
              </Button>
            </div>

            {statePreview === 'empty' && (
              <EmptyState
                icon={<Layers className="h-5 w-5" />}
                title={`No ${module.name} items yet`}
                description={`This demonstrates the honest first-use empty state for ${module.name} defined in design-preferences/.`}
                actionLabel="Return to Dashboard"
                onAction={() => navigate('/')}
              />
            )}
            {statePreview === 'loading' && <LoadingState rows={3} />}
            {statePreview === 'error' && (
              <ErrorState
                message={`Simulated recoverable error state for ${module.name}. Clicking Retry switches back to Empty State.`}
                onRetry={() => setStatePreview('empty')}
              />
            )}
          </div>
        )}
      </div>
    </PageContainer>
  );
}
