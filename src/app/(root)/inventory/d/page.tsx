'use client';

import { useMemo, useRef, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  BadgePercent,
  CalendarDays,
  ChevronRight,
  Gift,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react';

import SearchInput from '@/components/SearchInput';
import { useInfiniteScrollInContainer } from '@/hooks/useInfiniteScrollInContainer';
import { formatRelativeDate, useDebounce } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Deal } from '@/types/inventory';
import { getDeals } from './action';

export default function DealsPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const query = useDebounce(search, 300).trim();

  const dealsQuery = useInfiniteQuery({
    queryKey: ['DEALS_INFINITE', query],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getDeals(query, 20, pageParam),
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    staleTime: 30_000,
  });

  const deals = useMemo(
    () => dealsQuery.data?.pages.flatMap((page) => page.deals) ?? [],
    [dealsQuery.data],
  );
  const total = dealsQuery.data?.pages[0]?.total ?? 0;

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useInfiniteScrollInContainer(
    scrollRef as React.RefObject<HTMLElement>,
    () => {
      if (dealsQuery.hasNextPage && !dealsQuery.isFetchingNextPage) {
        dealsQuery.fetchNextPage();
      }
    },
    !!dealsQuery.hasNextPage,
  );

  return (
    <div className="flex h-full min-h-[540px] flex-col gap-4">
      <Card className="shrink-0 border-border/70 bg-white shadow-sm">
        <CardHeader className="gap-5 p-4 sm:p-5 lg:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><BadgePercent className="size-5" /></div>
              <div><CardTitle className="text-xl sm:text-2xl">Deals</CardTitle><CardDescription className="mt-1">Rule-based promotions with explicit targeting, scheduling and generated summaries.</CardDescription></div>
            </div>
            <Button onClick={() => router.push('/inventory/d/create')} className="w-full bg-primary text-white hover:bg-primary-hover sm:w-auto"><Plus className="size-4" /> Create Deal</Button>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-md"><SearchInput SearchQuery={search} setSearchQuery={setSearch} placeholder="Search deals…" /></div>
            <span className="flex items-center gap-2 text-sm text-secondary-text"><Sparkles className="size-4" /> {total} deals</span>
          </div>
        </CardHeader>
      </Card>

      <Card className="min-h-0 flex-1 overflow-hidden border-border/70 bg-white shadow-sm">
        <CardContent className="h-full p-0">
          {dealsQuery.isLoading ? (
            <CenterText text="Loading deals…" />
          ) : deals.length === 0 ? (
            <CenterText text={query ? 'No deals match your search.' : 'No deals yet.'} />
          ) : (
            <div ref={scrollRef} className="h-full overflow-y-auto">
              <div className="hidden min-w-[1050px] md:block">
                <div className="sticky top-0 z-10 grid grid-cols-[1.5fr_1fr_1.2fr_1fr_0.9fr_0.9fr_40px] gap-4 border-b border-border bg-custom-primary-bg px-6 py-3 text-xs font-semibold uppercase tracking-wide text-secondary-text">
                  <span>Deal</span><span>Type</span><span>Rule</span><span>Target</span><span>Status</span><span>Schedule</span><span />
                </div>
                {deals.map((deal) => (
                  <DealRow key={deal.id} deal={deal} onOpen={() => router.push(`/inventory/d/${deal.id}`)} />
                ))}
              </div>

              <div className="space-y-3 p-3 md:hidden">
                {deals.map((deal) => (
                  <DealCard key={deal.id} deal={deal} onOpen={() => router.push(`/inventory/d/${deal.id}`)} />
                ))}
              </div>
              <div ref={sentinelRef} className="h-10" />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DealRow({ deal, onOpen }: { deal: Deal; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="grid w-full grid-cols-[1.5fr_1fr_1.2fr_1fr_0.9fr_0.9fr_40px] items-center gap-4 border-b border-border/60 px-6 py-4 text-left hover:bg-custom-primary-bg/50">
      <div className="flex min-w-0 items-center gap-3"><div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Gift className="size-4" /></div><div className="min-w-0"><p className="truncate font-semibold">{deal.title}</p><p className="mt-1 truncate text-xs text-secondary-text">{deal.description || 'No description'}</p></div></div>
      <TypeBadge type={deal.type} />
      <span className="truncate text-sm font-medium">{deal.summary}</span>
      <span className="flex items-center gap-1.5 text-sm text-secondary-text"><Target className="size-3.5" />{targetText(deal)}</span>
      <StatusBadge status={deal.effectiveStatus} />
      <span className="text-xs text-secondary-text">{scheduleText(deal)}</span>
      <ChevronRight className="size-4 text-secondary-text" />
    </button>
  );
}

function DealCard({ deal, onOpen }: { deal: Deal; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="w-full rounded-2xl border border-border/70 bg-white p-4 text-left shadow-sm active:scale-[0.99]">
      <div className="flex items-start gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Gift className="size-5" /></div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="line-clamp-2 font-semibold">{deal.title}</h3><p className="mt-1 line-clamp-2 text-xs text-secondary-text">{deal.summary}</p></div><ChevronRight className="mt-1 size-4 shrink-0 text-secondary-text" /></div><div className="mt-3 flex flex-wrap gap-2"><TypeBadge type={deal.type} /><StatusBadge status={deal.effectiveStatus} /></div></div></div>
      <div className="mt-4 grid grid-cols-2 gap-4 border-t border-border/60 pt-4"><Info label="Target" value={targetText(deal)} /><Info label="Priority" value={String(deal.priority)} /><Info label="Schedule" value={scheduleText(deal)} /><Info label="Updated" value={formatRelativeDate(deal.updatedAt)} /></div>
    </button>
  );
}

function TypeBadge({ type }: { type: Deal['type'] }) { return <Badge variant="outline" className="w-fit border-primary/20 bg-primary/5 text-primary">{type.replaceAll('_', ' ')}</Badge>; }
function StatusBadge({ status }: { status: Deal['effectiveStatus'] }) { const cls = status === 'active' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : status === 'expired' ? 'border-red-200 bg-red-50 text-red-700' : status === 'scheduled' ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-border bg-soft-bg text-secondary-text'; return <Badge variant="outline" className={`w-fit ${cls}`}>{status}</Badge>; }
function targetText(deal: Deal) { if (deal.type === 'BOGO') return 'BOGO products'; if (deal.scope === 'cart') return 'Whole cart'; return `${deal.scope === 'products' ? 'Products' : 'Categories'} (${deal.targetIds.length})`; }
function scheduleText(deal: Deal) { if (!deal.start && !deal.end) return 'Always'; const start = deal.start ? new Date(deal.start).toLocaleDateString() : 'Now'; const end = deal.end ? new Date(deal.end).toLocaleDateString() : 'No end'; return `${start} – ${end}`; }
function Info({ label, value }: { label: string; value: string }) { return <div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-wide text-secondary-text">{label}</p><p className="mt-1 truncate text-sm font-medium">{value}</p></div>; }
function CenterText({ text }: { text: string }) { return <div className="flex h-full min-h-[320px] items-center justify-center p-8 text-center text-sm text-secondary-text">{text}</div>; }
