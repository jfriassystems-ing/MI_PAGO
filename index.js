// ========================================
// FUNCIÓN COPIAR AL PORTAPAPELES
// ========================================
function copiarTexto(texto, elemento) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(texto).then(() => {
            mostrarNotificacion('✅ ¡Copiado!', elemento);
        }).catch(() => {
            copiarFallback(texto, elemento);
        });
    } else {
        copiarFallback(texto, elemento);
    }
}

function copiarFallback(texto, elemento) {
    const textarea = document.createElement('textarea');
    textarea.value = texto;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
        mostrarNotificacion('✅ ¡Copiado!', elemento);
    } catch (err) {
        mostrarNotificacion('❌ No se pudo copiar', elemento);
    }
    document.body.removeChild(textarea);
}

// ========================================
// NOTIFICACIÓN DE COPIADO
// ========================================
function mostrarNotificacion(mensaje, elemento) {
    let toast = document.querySelector('.toast-success');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast-success';
        toast.style.cssText = `
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            background: #00a859;
            color: white;
            padding: 12px 24px;
            border-radius: 12px;
            font-weight: 500;
            font-size: 0.9rem;
            box-shadow: 0 10px 25px rgba(0, 168, 89, 0.3);
            z-index: 9999;
            opacity: 0;
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            font-family: 'Inter', sans-serif;
            pointer-events: none;
            max-width: 90%;
        `;
        document.body.appendChild(toast);
    }
    
    toast.innerHTML = `<i class="fas fa-check-circle"></i> ${mensaje}`;
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
    
    if (elemento) {
        elemento.classList.add('copied');
        setTimeout(() => {
            elemento.classList.remove('copied');
        }, 1500);
    }
    
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
    }, 2000);
}

// ========================================
// CONFIGURACIÓN DE ACCIONES (Apps nativas)
// ========================================
const ACTION_HANDLERS = {
    whatsapp: (data) => {
        const phone = data.phone || '+18295515264';
        const message = data.message || 'Hola desde Mi Pago';
        window.location.href = `whatsapp://send?phone=${phone.replace(/\s/g, '')}&text=${encodeURIComponent(message)}`;
        setTimeout(() => {
            window.open(`https://wa.me/${phone.replace(/\s/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
        }, 800);
    },

    telegram: (data) => {
        const username = data.username || 'JFriasSystems';
        const message = data.message || 'Hola desde Mi Pago';
        window.location.href = `tg://resolve?domain=${username}&text=${encodeURIComponent(message)}`;
        setTimeout(() => {
            window.open(`https://t.me/${username}?text=${encodeURIComponent(message)}`, '_blank');
        }, 800);
    },

    call: (data) => {
        const phone = data.phone || '+18295515264';
        window.location.href = `tel:${phone.replace(/\s/g, '')}`;
    },

    mail: (data) => {
        const email = data.email || 'jfrias@empresa.com';
        const subject = data.subject || 'Transferencia';
        const body = data.body || 'Hola, te envío mis datos para la transferencia:';
        window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
};

// ========================================
// MANEJADOR DE CLICKS EN TARJETAS DE APPS
// ========================================
function handleCardClick(event) {
    const card = event.currentTarget;
    const action = card.dataset.action;
    
    if (action) {
        const data = {};
        for (const key in card.dataset) {
            if (key === 'action') continue;
            data[key] = card.dataset[key];
        }
        
        const handler = ACTION_HANDLERS[action];
        if (handler) {
            handler(data);
            card.style.transition = 'transform 0.1s';
            card.style.transform = 'scale(0.95)';
            setTimeout(() => { card.style.transform = ''; }, 150);
        }
    }
}

// ========================================
// MOSTRAR FECHA
// ========================================
function mostrarFecha() {
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric'
        };
        dateElement.textContent = now.toLocaleDateString('es-ES', options);
    }
}

// ========================================
// INICIALIZAR
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // 1. Botones de copiar en las cuentas
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const targetId = this.dataset.copy;
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                copiarTexto(targetElement.textContent.trim(), this);
            }
        });
    });

    // 2. Tarjetas con acción (WhatsApp, Telegram, etc)
    document.querySelectorAll('.card[data-action]').forEach(card => {
        card.addEventListener('click', handleCardClick);
        card.style.cursor = 'pointer';
    });

    // 3. Mostrar fecha
    mostrarFecha();
    
    console.log('%c💳 Mi Pago - Panel de Cuentas', 'font-size:20px; font-weight:bold; color:#c9a84c;');
    console.log('%c✅ Cuentas cargadas:', 'font-weight:600;', document.querySelectorAll('.card.cuenta').length);
    console.log('%c📋 Haz clic en el icono de copiar para copiar los datos', 'color:#6b7280;');
});