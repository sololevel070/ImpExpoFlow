import React, { useState, useEffect } from 'react';

interface LogoProps {
    variant?: 'light' | 'dark';
    className?: string;
}

const Logo: React.FC<LogoProps> = ({ variant, className = '' }) => {
    const [isDarkMode, setIsDarkMode] = useState(false);

    useEffect(() => {
        // If variant is not provided, detect dark mode class on html
        if (!variant) {
            const checkDark = () => setIsDarkMode(document.documentElement.classList.contains('dark'));
            checkDark();
            const observer = new MutationObserver(checkDark);
            observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
            return () => observer.disconnect();
        }
    }, [variant]);

    const activeVariant = variant || (isDarkMode ? 'dark' : 'light');
    const src = activeVariant === 'dark' ? '/assets/white.svg' : '/assets/dark blue.svg';

    return (
        <img
            src={src}
            className={`logo object-contain ${className}`}
            alt="ImexpoFlow"
        />
    );
};

export default Logo;
