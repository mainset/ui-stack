/** What stands in for the rows when there are none, and what a screen reader hears as one types */
function getListboxMessages({
  rowCount,
  resultCount,
  query,
  isLoading,
  emptyLabel = 'No results',
  loadingLabel = 'Loading…',
  getResultsLabel = (count) => (count === 1 ? '1 result' : `${count} results`),
}: {
  rowCount: number;
  resultCount: number;
  query: string;
  isLoading: boolean;
  emptyLabel: string | undefined;
  loadingLabel: string | undefined;
  getResultsLabel: ((count: number) => string) | undefined;
}) {
  if (rowCount === 0) {
    const message = isLoading ? loadingLabel : emptyLabel;

    return { message, announcement: message };
  }

  return {
    message: undefined,
    announcement: query && !isLoading ? getResultsLabel(resultCount) : '',
  };
}

export { getListboxMessages };
