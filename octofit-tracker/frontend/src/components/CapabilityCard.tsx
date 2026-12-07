import type { ReactNode } from 'react';

type Props = {
  title: string;
  description: string;
  loading?: boolean;
  emptyText?: string;
  error?: string;
  isEmpty?: boolean;
  children?: ReactNode;
};

export function CapabilityCard({
  title,
  description,
  loading = false,
  emptyText,
  error,
  isEmpty = false,
  children,
}: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {loading && <p role="status">Loading {title.toLowerCase()}...</p>}
        {!loading && error && <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>}
        {!loading && !error && isEmpty && <p>{emptyText}</p>}
        {!loading && !error && !isEmpty && children}
      </div>
    </section>
  );
}
