/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#1F4E79',
                secondary: '#2E75B6',
                background: '#F8FAFC',
                coding: '#3B82F6',
                aptitude: '#10B981',
                core: '#F59E0B',
                softskills: '#8B5CF6',
                active: '#22C55E',
                inactive: '#F97316'
            }
        },
    },
    plugins: [],
}
