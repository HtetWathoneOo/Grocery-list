import { useState } from 'react';
import { ShoppingBag, Apple } from 'lucide-react';

interface EmptyStateProps {
  variant: 'lists' | 'items' | 'search' | 'completed';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

const IMAGE_MAP = {
  lists: '/src/assets/images/empty_lists_basket_1795422712110.jpg',
  completed: '/src/assets/images/empty_lists_basket_1795422712110.jpg',
  items: '/src/assets/images/empty_items_produce_1795422710056.jpg',
  search: '/src/assets/images/empty_items_produce_1795422710056.jpg',
};

export function EmptyState({
  variant,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const [imageError, setImageError] = useState(false);
  const src = IMAGE_MAP[variant];
  const FallbackIcon = variant === 'lists' || variant === 'completed' ? ShoppingBag : Apple;

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E7E9E4] bg-white px-6 py-10 text-center sm:py-12">
      <div className="mb-5 w-full max-w-[220px] overflow-hidden rounded-2xl bg-[#FAF9F6]">
        {!imageError ? (
          <img
            src={src}
            alt={title}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-[#F0F7F2] to-[#FAF9F6] text-[#15803D]">
            <FallbackIcon className="h-10 w-10 opacity-80" aria-hidden="true" />
          </div>
        )}
      </div>

      <h3 className="font-display text-lg font-semibold text-[#1A241E]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#5C6B62]">
        {description}
      </p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#15803D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
