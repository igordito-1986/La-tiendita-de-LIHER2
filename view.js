/**
 * VISTA: view.js
 * Control exclusivo de interfaces, DOM y formateo estricto de dinero. (RT 4.1)
 */

export const View = {
    // Saneamiento obligatorio contra vulnerabilidades cross-site scripting (XSS Prevention)
    sanitize(string) {
        const map = {
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;',
            '/': '&#x2F;',
        };
        return string.replace(/[<>"'/]/g, (match) => map[match]);
    },

    // Formateador monetario local de alta fidelidad
    formatCurrency(amount) {
        return new Intl.NumberFormat('es-CL', {
            style: 'currency',
            currency: 'CLP', // Modificable según preferencia geográfica local
            minimumFractionDigits: 2
        }).format(amount);
    },

    // Control del Modal de Bienvenida Obligatorio (RF-01)
    toggleModalInicial(show) {
        const modal = document.getElementById('modal-inicial');
        if (show) modal.classList.remove('hidden');
        else modal.classList.add('hidden');
    },

    // Renderizado eficiente del Dashboard General y de sus estados numéricos
    renderDashboard(financials, periodStr) {
        document.getElementById('current-month-badge').textContent = `Periodo: ${periodStr}`;

        const txtSaldoActual = document.getElementById('txt-saldo-actual');
        txtSaldoActual.textContent = this.formatCurrency(financials.actual);

        // Control visual cromático y dinámico del saldo (RD 3.2)
        if (financials.actual >= 0) {
            txtSaldoActual.classList.remove('critical');
            txtSaldoActual.classList.add('positive');
        } else {
            txtSaldoActual.classList.remove('positive');
            txtSaldoActual.classList.add('critical'); // Traspaso a déficit o saldo negativo
        }

        document.getElementById('txt-total-ingresos').textContent = this.formatCurrency(financials.ingresos);
        document.getElementById('txt-total-gastos').textContent = this.formatCurrency(financials.gastos);
    },

    // Inserción limpia mediante clonación de plantillas (Evita innerHTML destructivo RT 4.2)
    renderHistory(transacciones) {
        const container = document.getElementById('lista-transacciones');
        container.innerHTML = ''; // Limpieza controlada

        if (transacciones.length === 0) {
            const emptyRow = document.createElement('tr');
            emptyRow.innerHTML = `<td colspan="4" class="text-center subtext" style="padding: 2rem;">No hay transacciones registradas en este periodo.</td>`;
            container.appendChild(emptyRow);
            return;
        }

        const template = document.getElementById('template-row');
        const fragment = document.createDocumentFragment(); // Uso de Fragmento para rendimiento óptimo

        // Orden cronológico inverso (RF-05)
        const sortedTxs = [...transacciones].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        sortedTxs.forEach(tx => {
            const clone = template.content.cloneNode(true);
            
            // Asignar ID en el dataset de la fila para delegación de eventos
            const rowElement = clone.querySelector('.tx-row');
            rowElement.dataset.id = tx.id;

            // Inserción de textos con escape de caracteres
            clone.querySelector('.cell-date').textContent = tx.fecha;
            clone.querySelector('.tx-desc').textContent = this.sanitize(tx.descripcion || 'Sin descripción');
            clone.querySelector('.tx-cat').textContent = tx.categoria;

            const amountCell = clone.querySelector('.cell-amount');
            const isIncome = tx.type === 'ingreso' || tx.tipo === 'ingreso';
            
            amountCell.textContent = `${isIncome ? '+' : '-'} ${this.formatCurrency(tx.monto)}`;
            amountCell.classList.add(isIncome ? 'positive' : 'critical');

            fragment.appendChild(clone);
        });

        container.appendChild(fragment);
    }
};