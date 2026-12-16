import { useState } from 'react';
import { AlertCircle, Check, Copy, Database, LogOut, RefreshCw } from 'lucide-react';

export interface SetupErrorDetails {
  message: string;
  code?: string;
  hint?: string;
  hasToken?: boolean;
}

interface SchemaSetupCardProps {
  errorDetails?: SetupErrorDetails | null;
  isRetrying?: boolean;
  onRetry: () => void;
  onSignOut: () => void;
}

const SETUP_SQL = `create table if not exists public.grocery_lists (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 120),
  status text not null default 'active' check (status in ('active', 'completed')),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.grocery_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.grocery_lists(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 160),
  quantity text check (quantity is null or char_length(quantity) <= 80),
  note text check (note is null or char_length(note) <= 300),
  checked boolean not null default false,
  added_by uuid references auth.users(id) on delete set null default auth.uid(),
  added_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_grocery_items_list_id on public.grocery_items(list_id);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.grocery_lists to authenticated;
grant select, insert, update, delete on table public.grocery_items to authenticated;

alter table public.grocery_lists enable row level security;
alter table public.grocery_items enable row level security;

drop policy if exists "Family members can read grocery lists" on public.grocery_lists;
create policy "Family members can read grocery lists"
  on public.grocery_lists for select to authenticated using (true);
drop policy if exists "Family members can create grocery lists" on public.grocery_lists;
create policy "Family members can create grocery lists"
  on public.grocery_lists for insert to authenticated with check (true);
drop policy if exists "Family members can update grocery lists" on public.grocery_lists;
create policy "Family members can update grocery lists"
  on public.grocery_lists for update to authenticated using (true) with check (true);
drop policy if exists "Family members can delete grocery lists" on public.grocery_lists;
create policy "Family members can delete grocery lists"
  on public.grocery_lists for delete to authenticated using (true);

drop policy if exists "Family members can read grocery items" on public.grocery_items;
create policy "Family members can read grocery items"
  on public.grocery_items for select to authenticated using (true);
drop policy if exists "Family members can create grocery items" on public.grocery_items;
create policy "Family members can create grocery items"
  on public.grocery_items for insert to authenticated with check (true);
drop policy if exists "Family members can update grocery items" on public.grocery_items;
create policy "Family members can update grocery items"
  on public.grocery_items for update to authenticated using (true) with check (true);
drop policy if exists "Family members can delete grocery items" on public.grocery_items;
create policy "Family members can delete grocery items"
  on public.grocery_items for delete to authenticated using (true);

do $$
begin
  alter publication supabase_realtime add table public.grocery_lists;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.grocery_items;
exception
  when duplicate_object then null;
end $$;

notify pgrst, 'reload schema';`;

export function SchemaSetupCard({
  errorDetails,
  isRetrying = false,
  onRetry,
  onSignOut,
}: SchemaSetupCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SETUP_SQL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="rounded-3xl border border-[#E2E8E2] bg-white p-6 sm:p-8">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#15803D]">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A241E]">
              Finish Supabase Table &amp; Permission Setup
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#526058]">
              Run this full SQL in your Supabase <strong>SQL Editor</strong> to
              create/grant access to{' '}
              <code className="rounded bg-[#F3F5F2] px-1.5 py-0.5 text-xs font-medium">
                grocery_lists
              </code>{' '}
              and{' '}
              <code className="rounded bg-[#F3F5F2] px-1.5 py-0.5 text-xs font-medium">
                grocery_items
              </code>
              , then click <strong>Retry Connection</strong>.
            </p>
          </div>
        </div>

        {errorDetails && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold">
                Supabase returned{errorDetails.code ? ` (${errorDetails.code})` : ''}:{' '}
                {errorDetails.message}
              </p>
              {errorDetails.hint && (
                <p className="text-[#B91C1C]">Hint: {errorDetails.hint}</p>
              )}
              {errorDetails.hasToken === false && (
                <p className="text-[#B91C1C]">
                  No active auth token was found. Try signing out and signing back in.
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-5 overflow-hidden rounded-2xl border border-[#E2E6E1] bg-[#FAF9F6]">
          <div className="flex items-center justify-between border-b border-[#E2E6E1] px-4 py-2.5">
            <span className="text-xs font-semibold text-[#526058]">
              Supabase SQL Editor Script
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DCE1DC] bg-white px-3 py-1 text-xs font-semibold text-[#1A241E] transition-colors hover:bg-[#F0F7F2]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy SQL</span>
                </>
              )}
            </button>
          </div>
          <pre className="max-h-64 overflow-auto p-4 text-xs leading-relaxed text-[#35423A]">
            <code>{SETUP_SQL}</code>
          </pre>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#DCE1DC] bg-white px-4 py-2.5 text-sm font-medium text-[#526058] transition-colors hover:bg-[#F3F5F2] hover:text-[#1A241E]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out &amp; Re-login</span>
          </button>

          <button
            type="button"
            disabled={isRetrying}
            onClick={onRetry}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isRetrying ? 'Checking connection...' : 'Retry Connection'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
