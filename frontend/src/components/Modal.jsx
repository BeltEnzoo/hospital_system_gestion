import React from 'react';
import styles from './Modal.module.css';

const Modal = ({ isOpen, onClose, children, size = 'default' }) => {
    if (!isOpen) return null;

    const isLarge = size === 'large';
    const modalClass = [
        styles.modal,
        isLarge && styles.modalLarge,
        isLarge && styles.modalBare,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            className={styles.overlay}
            onClick={onClose}
            role="presentation"
        >
            <div
                className={modalClass}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
            >
                {children}
            </div>
        </div>
    );
};

export default Modal; 