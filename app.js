/**
 * CONTROLADOR: app.js (Corregido)
 * Orquestador principal del ciclo de vida y eventos de la aplicación.
 */

import { Store } from './store.js';
import { View } from './view.js';

class FinanceApp {
    constructor() {
        this.currentPeriod = Store.getCurrentMonthKey(); 
        this.currentPeriodState = null;
    }

    init() {
        this.setupEventListeners();
        this.checkPeriodState();
    }

    checkPeriodState() {
        const state = Store.loadPeriod(this.currentPeriod);
        if (!state) {
            View.toggleModalInicial(true);
        } else {
            this.currentPeriodState = state;
            View.toggleModalInicial(false);
            this.updateUI();
        }
    }

    updateUI() {
        const financials = Store.calculateFinancials(this.currentPeriodState);
        View.renderDashboard(financials, this.currentPeriod);
        View.renderHistory(this.currentPeriodState.transacciones);
    }

    setupEventListeners() {
        // Formulario de saldo de caja inicial
        document.getElementById('form-inicial').addEventListener('submit', (e) => {
            e.preventDefault();
            const monto = document.getElementById('saldo-inicial-input').value;
            this.currentPeriodState = Store.initPeriod(this.currentPeriod, monto);
            View.toggleModalInicial(false);
            this.updateUI();
        });

        // Formulario para añadir transacciones (CORREGIDO: Propiedad 'tipo')
        document.getElementById('form-transaccion').addEventListener('submit', (e) => {
            e.preventDefault();
            
            const tx = {
                id: `tx_${Date.now()}`, 
                fecha: document.getElementById('tx-fecha').value,
                tipo: document.getElementById('tx-tipo').value, // <--- CORREGIDO: Antes decía 'type'
                categoria: document.getElementById('tx-categoria').value,
                monto: parseFloat(document.getElementById('tx-monto').value),
                descripcion: document.getElementById('tx-descripcion').value
            };

            Store.addTransaction(this.currentPeriod, tx);
            this.currentPeriodState = Store.loadPeriod(this.currentPeriod); 
            
            this.updateUI();
            e.target.reset(); 
        });

        // Delegación de Eventos para la eliminación
        document.getElementById('lista-transacciones').addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-delete')) {
                const row = e.target.closest('.tx-row');
                const txId = row.dataset.id;
                
                if (confirm('¿Confirma la eliminación definitiva de esta transacción?')) {
                    Store.removeTransaction(this.currentPeriod, txId);
                    this.currentPeriodState = Store.loadPeriod(this.currentPeriod);
                    this.updateUI(); 
                }
            }
        });

        // Cierre de Mes
        document.getElementById('btn-cierre-mes').addEventListener('click', () => {
            const financials = Store.calculateFinancials(this.currentPeriodState);
            const msg = `¿Desea dar cierre al periodo actual (${this.currentPeriod})?\n\n` +
                        `Saldo Final actual: ${View.formatCurrency(financials.actual)}\n` +
                        `Este monto se arrastrará como saldo inicial del mes siguiente si lo acepta.`;
            
            if (confirm(msg)) {
                const parts = this.currentPeriod.split('-');
                let year = parseInt(parts[0]);
                let month = parseInt(parts[1]) + 1;
                if (month > 12) { month = 1; year += 1; }
                
                const nextPeriodStr = `${year}-${String(month).padStart(2, '0')}`;
                
                Store.initPeriod(nextPeriodStr, financials.actual);
                
                this.currentPeriod = nextPeriodStr;
                this.checkPeriodState();
            }
        });

        // Exportación JSON
        document.getElementById('btn-export').addEventListener('click', () => {
            const dataStr = Store.exportAllData();
            const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
            const exportFileDefaultName = `respaldo_finanzas_vanilla_${this.currentPeriod}.json`;
            
            const linkElement = document.createElement('a');
            linkElement.setAttribute('href', dataUri);
            linkElement.setAttribute('download', exportFileDefaultName);
            linkElement.click();
        });

        // Importación JSON
        document.getElementById('input-import').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    Store.importAllData(event.target.result);
                    alert('Base de datos restaurada con éxito.');
                    this.checkPeriodState();
                } catch (err) {
                    alert('Error crítico en la estructura del archivo.');
                }
            };
            reader.readAsText(file);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new FinanceApp();
    app.init();
});