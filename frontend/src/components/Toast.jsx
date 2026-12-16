import { useState, useEffect } from 'react'

const Toast = ({ message, type = 'success', duration = 3000, onClose }) => {
    const [isVisible, setIsVisible] = useState(true)

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false)
            setTimeout(onClose, 300) // Wait for animation to complete
        }, duration)

        return () => clearTimeout(timer)
    }, [duration, onClose])

    const getToastStyles = () => {
        const baseStyles = "relative w-full max-w-sm px-5 py-4 rounded-lg shadow-lg transform transition-all duration-300"

        if (!isVisible) {
            return `${baseStyles} translate-x-full opacity-0`
        }

        switch (type) {
            case 'success':
                return `${baseStyles} bg-green-500 text-white`
            case 'error':
                return `${baseStyles} bg-red-500 text-white`
            case 'warning':
                return `${baseStyles} bg-yellow-500 text-white`
            case 'info':
                return `${baseStyles} bg-blue-500 text-white`
            default:
                return `${baseStyles} bg-gray-800 text-white`
        }
    }

    const getIcon = () => {
        switch (type) {
            case 'success':
                return '✓'
            case 'error':
                return '✕'
            case 'warning':
                return '⚠'
            case 'info':
                return 'ℹ'
            default:
                return '•'
        }
    }

    return (
        <div className={getToastStyles()}>
            <div className="flex items-center space-x-3">
                <span className="text-lg font-bold">{getIcon()}</span>
                <span className="min-w-0 flex-1 break-words font-medium">{message}</span>
                <button
                    onClick={() => {
                        setIsVisible(false)
                        setTimeout(onClose, 300)
                    }}
                    className="ml-auto shrink-0 text-white hover:text-gray-200 font-bold text-lg"
                >
                    ×
                </button>
            </div>
        </div>
    )
}

export default Toast