import { useCallback, useEffect, useRef, useState } from 'react';

const useFetch = (fn, deps = []) => {
  const fnRef = useRef(fn);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [revision, setRevision] = useState(0);

  fnRef.current = fn;

  const refetch = useCallback(() => setRevision((current) => current + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.resolve()
      .then(() => fnRef.current())
      .then((result) => {
        if (active) setData(result);
      })
      .catch((requestError) => {
        if (active) {
          setData(null);
          setError(requestError);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [revision, ...deps]);

  return { data, loading, error, refetch };
};

export default useFetch;
