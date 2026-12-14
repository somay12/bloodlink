import { Skeleton, SkeletonCard, SkeletonText } from './Skeleton.jsx';

const Loader = ({ label = 'Loading', className = '', size = 'md' }) => {
  const sizes = { sm: 'h-4 w-4 border-2', md: 'h-5 w-5 border-2', lg: 'h-8 w-8 border-[3px]' };
  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-block animate-spin rounded-full border-current border-r-transparent ${sizes[size] || sizes.md} ${className}`}
    />
  );
};

export { Loader, Skeleton, SkeletonCard, SkeletonText };
export default Loader;
