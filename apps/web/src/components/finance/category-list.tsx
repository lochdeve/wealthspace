import type { Category } from '@/lib/api/finance-types';
import { categoryTypeLabel } from '@/lib/finance/labels';
import styles from './finance-forms.module.css';

type CategoryListProps = {
  categories: Category[];
};

export function CategoryList({ categories }: CategoryListProps) {
  if (categories.length === 0) {
    return <p className={styles.meta}>Aún no hay categorías.</p>;
  }

  const sorted = [...categories].sort((a, b) => a.name.localeCompare(b.name, 'es'));

  return (
    <ul className={`${styles.list} ${styles.listCompact}`}>
      {sorted.map((category) => (
        <li key={category.id} className={styles.listItem}>
          <div className={styles.listItemInline}>
            <span className={styles.listItemTitle}>{category.name}</span>
            <span className={styles.listItemBadge}>{categoryTypeLabel(category.type)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
