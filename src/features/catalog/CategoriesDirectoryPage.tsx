import { Link } from 'react-router-dom';
import { catalogRepo } from '@/services/mock/repository';
import { Breadcrumbs } from '@/design/primitives/Breadcrumbs';
import { usePageMeta } from '@/app/providers/usePageMeta';

export function CategoriesDirectoryPage() {
  usePageMeta({ title: 'Product Categories | NOVA Circuit', description: 'Browse all 10 primary electronics categories.' });
  const primary = catalogRepo.getPrimaryCategories();

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Categories' }]} />
      <h1 className="text-2xl sm:text-3xl font-extrabold mb-6">Product Categories</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {primary.map((cat) => {
          const subs = catalogRepo.getSubcategories(cat.id);
          return (
            <div
              key={cat.id}
              className="rounded-[20px] bg-white border border-[var(--border-card)] shadow-[var(--shadow-card)] p-4 flex flex-col"
            >
              <Link to={`/categories/${cat.slug}`} className="group flex flex-col items-center text-center mb-3">
                <div className="w-full aspect-square rounded-[16px] bg-[var(--bg-surface-muted)] p-5 mb-3 flex items-center justify-center">
                  <img
                    src={catalogRepo.getMediaSrc(cat.imageId)}
                    alt={cat.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                  />
                </div>
                <h2 className="text-base font-bold group-hover:text-[var(--accent-bronze)]">{cat.name}</h2>
              </Link>
              <ul className="mt-auto pt-2 border-t border-[var(--border-subtle)] space-y-1 text-xs text-[var(--text-secondary)]">
                {subs.map((sub) => (
                  <li key={sub.id}>
                    <Link to={`/categories/${cat.slug}/${sub.slug}`} className="hover:text-[var(--accent-bronze)]">
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
