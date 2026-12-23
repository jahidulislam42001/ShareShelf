import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title === 'ShareShelf' ? title : `${title} | ShareShelf`;
  }, [title]);
}
