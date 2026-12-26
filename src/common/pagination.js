export const toSkipTake = ({ pageIndex, pageSize }) => ({
  skip: (pageIndex - 1) * pageSize,
  take: pageSize,
});

export const toPage = (data, totalRow, { pageIndex, pageSize }) => ({
  pageIndex,
  pageSize,
  totalRow,
  data,
});
