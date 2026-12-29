import { STATE, isActiveStream } from './state.js';
import { DOM } from './dom.js';

const ICON_PLAY = '<svg viewBox="0 0 16 16"><path d="M3 2.5a1 1 0 0 1 1.5-.87l9 5.5a1 1 0 0 1 0 1.74l-9 5.5A1 1 0 0 1 3 13.5Z"/></svg>';
const ICON_STOP = '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="1.5"/></svg>';
const ICON_BUSY = '<span class="loading loading-spinner loading-sm"></span>';

const STATE_LABELS = {
    idle: 'En espera',
    starting: 'Iniciando',
    reconnecting: 'Reconectando',
    error: 'Error de emisión',
};

// Avoid restarting animations or announcing unchanged labels on every poll.
const rendered = { status: '', main: '', detail: '' };
const statusTimers = new WeakMap();

function broadcastLabel() {
    if (!STATE.agentOnline) return 'Sin confirmar';
    if (STATE.streamState !== 'live') return STATE_LABELS[STATE.streamState] ?? STATE.streamState;
    // Audio can be reaching the server without being aired by the station.
    if (STATE.airing === null) return 'Enviando audio';
    return STATE.airing ? 'Al aire' : 'Fuera del aire';
}

export function renderStatus() {
    const label = broadcastLabel();
    const key = `${STATE.agentOnline}|${label}`;
    if (key !== rendered.status) {
        rendered.status = key;
        DOM.statusIndicator.classList.toggle('connected', STATE.agentOnline);
        DOM.statusLabel.textContent = STATE.agentOnline ? 'Conectado' : 'Sin conexión';
        DOM.statusIndicator.title = STATE.agentOnline
            ? 'Conectado al agente local'
            : 'Comprueba que radio-agent esté en ejecución.';
        DOM.airStatus.textContent = label;
        DOM.airClock.classList.toggle('on-air', STATE.streamState === 'live' && STATE.airing === true);
    }

    const detail = STATE.agentOnline
        ? STATE.streamDetail ?? ''
        : 'Comprueba que radio-agent esté en ejecución.';
    if (detail !== rendered.detail) {
        rendered.detail = detail;
        DOM.streamError.textContent = detail;
        DOM.streamError.classList.toggle('hidden', detail === '');
    }
}

export function renderMainButton() {
    const stopping = isActiveStream();
    const key = `${STATE.isProcessing}|${stopping}|${STATE.agentOnline}`;
    if (key === rendered.main) return;
    rendered.main = key;

    DOM.mainButton.disabled = STATE.isProcessing || !STATE.agentOnline;
    DOM.mainButton.classList.toggle('active', stopping);
    DOM.mainIcon.innerHTML = STATE.isProcessing ? ICON_BUSY : stopping ? ICON_STOP : ICON_PLAY;
    DOM.mainLabel.textContent = STATE.isProcessing
        ? 'Procesando…'
        : stopping ? 'Detener transmisión' : 'Iniciar transmisión';
}

/** Shows a temporary message in one of the panel's status lines. */
export function showStatus(element, message, type = 'info') {
    clearTimeout(statusTimers.get(element));

    element.className = `meta-status text-xs text-center block font-semibold ${type === 'error' ? 'text-error' : 'text-success'}`;
    element.textContent = message;

    statusTimers.set(element, setTimeout(() => {
        element.className = 'meta-status hidden';
        element.textContent = '';
    }, 4000));
}
