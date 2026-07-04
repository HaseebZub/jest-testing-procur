import { useState, useCallback } from 'react';

let toastId = 0;

export const useToast = () => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback(({ type = 'info', message, duration = 4000 }) => {
        const id = toastId++;
        const toast = { id, type, message, duration };

        setToasts(prev => [...prev, toast]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }

        return id;
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);

    const success = useCallback((message, duration) => {
        return addToast({ type: 'success', message, duration });
    }, [addToast]);

    const error = useCallback((message, duration) => {
        return addToast({ type: 'error', message, duration });
    }, [addToast]);

    const warning = useCallback((message, duration) => {
        return addToast({ type: 'warning', message, duration });
    }, [addToast]);

    const info = useCallback((message, duration) => {
        return addToast({ type: 'info', message, duration });
    }, [addToast]);

    const clearAll = useCallback(() => {
        setToasts([]);
    }, []);

    return {
        toast toasts,
        addToast,
        removeToast,
        success,
        error,
        warning,
        info,
        clearAll
    };
};
