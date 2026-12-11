import { useTranslation } from 'react-i18next'
export default function PostTags({ tags }: { tags: string[] }) {
  const { t } = useTranslation('common')
  return (
    <ul aria-label={t('labels.tags')} className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full border border-divider px-2 py-0.5 text-caption font-normal wrap-anywhere">
          {tag}
        </li>
      ))}
    </ul>
  )
}
