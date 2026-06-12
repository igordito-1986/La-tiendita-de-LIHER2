/**
 * MODELO: store.js (Corregido y Optimizado)
 * Abstracción total del almacenamiento local y cálculo computacional.
 */

export const Store = {
    getPeriodKey(yearMonthString) {
        return `finanzas_v1_${yearMonthString}`;
    },

    getCurrentMonthKey() {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        return `${yyyy}-${mm}`;
    },

    loadPeriod(periodStr) {
        const key = this.getPeriodKey(periodStr);
        const rawData = localStorage.getItem(key);
        if (!rawData) return null;
        return JSON.parse(rawData);
    },

    savePeriod(periodStr, stateData) {
        const key = this.getPeriodKey(periodStr);
        localStorage.setItem(key, JSON.stringify(stateData));
    },

    initPeriod(periodStr, saldoInicial) {
        const newState = {
            mes: periodStr,
            saldoInicial: parseFloat(saldoInicial),
            transacciones: []
        };
        this.savePeriod(periodStr, newState);
        return newState;
    },

    addTransaction(periodStr, tx) {
        const state = this.loadPeriod(periodStr);
        if (!state) return;
        state.transacciones.push(tx);
        this.savePeriod(periodStr, state);
    },

    removeTransaction(periodStr, txId) {
        const state = this.loadPeriod(periodStr);
        if (!state) return;
        state.transacciones = state.transacciones.filter(t => t.id !== txId);
        this.savePeriod(periodStr, state);
    },

    // ECUACIÓN DE BALANCE CORREGIDA (Sometida a contingencia de campos)
    calculateFinancials(state) {
        if (!state) return { inicial: 0, ingresos: 0, gastos: 0, actual: 0 };
        
        let totalIngresos = 0;
        let totalGastos = 0;

        state.transacciones.forEach(tx => {
            // Evaluamos de forma segura si viene como 'tipo' o 'type'
            const tipoFlujo = (tx.tipo || tx.type || '').toLowerCase();
            const montoNum = parseFloat(tx.monto || 0);

            if (tipoFlujo === 'ingreso') {
                totalIngresos += montoNum;
            } else if (tipoFlujo === 'gasto') {
                totalGastos += montoNum;
            }
        });

        const saldoActual = parseFloat(state.saldoInicial) + totalIngresos - totalGastos;

        return {
            inicial: state.saldoInicial,
            ingresos: totalIngresos,
            gastos: totalGastos,
            actual: saldoActual
        };
    },

    exportAllData() {
        const dump = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('finanzas_v1_')) {
                dump[key] = JSON.parse(localStorage.getItem(key));
            }
        }
        return JSON.stringify(dump, null, 2);
    },

    importAllData(jsonData) {
        const parsed = JSON.parse(jsonData);
        Object.keys(parsed).forEach(key => {
            if (key.startsWith('finanzas_v1_')) {
                localStorage.setItem(key, JSON.stringify(parsed[key]));
            }
        });
    }
};