import { createContext, useContext, useState, useEffect } from 'react';

const AccessibilityContext = createContext(null);

export function AccessibilityProvider({ children }) {
    const [highContrast, setHighContrast] = useState(() => localStorage.getItem('a11y_hc') === 'true');
    const [largeText, setLargeText] = useState(() => localStorage.getItem('a11y_lt') === 'true');

    useEffect(() => {
        localStorage.setItem('a11y_hc', highContrast);
        document.documentElement.classList.toggle('high-contrast', highContrast);
    }, [highContrast]);

    useEffect(() => {
        localStorage.setItem('a11y_lt', largeText);
        document.documentElement.classList.toggle('large-text', largeText);
    }, [largeText]);

    return (
        <AccessibilityContext.Provider value={{ highContrast, setHighContrast, largeText, setLargeText }}>
            {children}
        </AccessibilityContext.Provider>
    );
}

export const useAccessibility = () => useContext(AccessibilityContext);
