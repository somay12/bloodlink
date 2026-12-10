const formatDate = (value, options = {}) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return 'Date unavailable';

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date);
};

export default formatDate;
