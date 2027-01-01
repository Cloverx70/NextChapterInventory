'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import toaster from '@/components/ui/toaster';
import DealForm from '../_components/DealForm';
import { createDeal } from '../action';

export default function CreateDealPage() {
  const router = useRouter();
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: createDeal,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['DEALS_INFINITE'] });
      toaster('Success', 'Deal created successfully');
      router.push('/inventory/d');
    },
    onError: (error: Error) => toaster('Error', error.message),
  });

  return (
    <section className="mx-auto w-full max-w-5xl space-y-4 pb-8">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={() => router.push('/inventory/d')}><ArrowLeft className="size-4" /></Button>
        <div><h2 className="text-xl font-semibold sm:text-2xl">Create Deal</h2><p className="text-sm text-secondary-text">Build a promotion from actual rules instead of free-text trigger/benefit fields.</p></div>
      </div>
      <DealForm pending={mutation.isPending} onSubmit={(input) => mutation.mutate(input)} submitLabel="Create deal" />
    </section>
  );
}
