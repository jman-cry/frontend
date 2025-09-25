import { useState, useEffect, useCallback } from 'react';
import { useNotification } from '../contexts/NotificationContext';

export const useApi = (apiFunction, dependencies = [], options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showError } = useNotification();

  const {
    immediate = true,
    showErrorNotification = true,
    onSuccess,
    onError,
  } = options;

  const execute = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await apiFunction(...args);
      setData(result);
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred';
      setError(errorMessage);
      
      if (showErrorNotification) {
        showError(errorMessage);
      }
      
      if (onError) {
        onError(err);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, onSuccess, onError, showError, showErrorNotification]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, dependencies);

  const refetch = useCallback(() => {
    return execute();
  }, [execute]);

  return {
    data,
    loading,
    error,
    execute,
    refetch,
  };
};

export const useMutation = (apiFunction, options = {}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showError, showSuccess } = useNotification();

  const {
    showErrorNotification = true,
    showSuccessNotification = false,
    successMessage = 'Operation completed successfully',
    onSuccess,
    onError,
  } = options;

  const mutate = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await apiFunction(...args);
      
      if (showSuccessNotification) {
        showSuccess(successMessage);
      }
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred';
      setError(errorMessage);
      
      if (showErrorNotification) {
        showError(errorMessage);
      }
      
      if (onError) {
        onError(err);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, onSuccess, onError, showError, showSuccess, showErrorNotification, showSuccessNotification, successMessage]);

  return {
    mutate,
    loading,
    error,
  };
};

export const usePagination = (apiFunction, options = {}) => {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showError } = useNotification();

  const {
    initialPage = 1,
    limit = 10,
    showErrorNotification = true,
  } = options;

  const fetchPage = useCallback(async (page = 1, additionalParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page,
        limit,
        ...additionalParams,
      };
      
      const result = await apiFunction(params);
      
      setData(result.data || []);
      setPagination(result.pagination || { current: page, pages: 1, total: 0 });
      
      return result;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred';
      setError(errorMessage);
      
      if (showErrorNotification) {
        showError(errorMessage);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, limit, showError, showErrorNotification]);

  useEffect(() => {
    fetchPage(initialPage);
  }, [fetchPage, initialPage]);

  const goToPage = useCallback((page) => {
    fetchPage(page);
  }, [fetchPage]);

  const nextPage = useCallback(() => {
    if (pagination.current < pagination.pages) {
      fetchPage(pagination.current + 1);
    }
  }, [fetchPage, pagination.current, pagination.pages]);

  const prevPage = useCallback(() => {
    if (pagination.current > 1) {
      fetchPage(pagination.current - 1);
    }
  }, [fetchPage, pagination.current]);

  const refresh = useCallback((additionalParams = {}) => {
    fetchPage(pagination.current, additionalParams);
  }, [fetchPage, pagination.current]);

  return {
    data,
    pagination,
    loading,
    error,
    goToPage,
    nextPage,
    prevPage,
    refresh,
    fetchPage,
  };
};