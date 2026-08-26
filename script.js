// ============================================================
// DATOS DE HORARIOS
// ============================================================
// Valores posibles por celda: null (libre), "clases", "trabajo"
// Índices del array (21 franjas de 30 min, de 8:00 a 18:00):
//  0=8:00  1=8:30  2=9:00  3=9:30  4=10:00  5=10:30
//  6=11:00 7=11:30 8=12:00 9=12:30 10=13:00 11=13:30
// 12=14:00 13=14:30 14=15:00 15=15:30 16=16:00 17=16:30
// 18=17:00 19=17:30 20=18:00
// ============================================================

const TIME_SLOTS = [
    '8:00', '8:30', '9:00', '9:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    '17:00', '17:30', '18:00'
];

const DAYS = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado', 'Domingo'];

// Helper: crea un array de 21 nulls (todo libre)
const libre = () => Array(21).fill(null);

// Helper: marca un rango [inicio, fin] con un valor
const marcar = (arr, inicio, fin, valor) => {
    for (let i = inicio; i <= fin; i++) arr[i] = valor;
    return arr;
};

const SCHEDULE_DATA = {
    Vicente: {
        Lunes:      libre(),
        Martes:     marcar(libre(), 6, 11, 'clases'),
        Miercoles:  marcar(libre(), 12, 17, 'clases'),
        Jueves:     marcar(libre(), 15, 20, 'clases'),
        Viernes:    marcar(libre(), 0, 5, 'clases'),
        Sabado:     libre(),
        Domingo:    libre()
    },
    Rodrigo: {
        Lunes:     marcar(marcar(marcar(libre(), 1, 10, 'trabajo'), 12, 20, 'trabajo'), 0, 0, null),
        Martes:    marcar(marcar(libre(), 6, 11, 'clases'), 13, 20, 'trabajo'),
        Miercoles: marcar(marcar(libre(), 1, 10, 'trabajo'), 12, 17, 'clases'),
        Jueves:    marcar(marcar(libre(), 1, 10, 'trabajo'), 12, 20, 'trabajo'),
        Viernes:   marcar(marcar(marcar(libre(), 0, 5, 'clases'), 8, 10, 'trabajo'), 12, 17, 'trabajo'),
        Sabado:    libre(),
        Domingo:   libre()
    },
    Matias: {
        Lunes:      marcar(marcar(libre(), 6, 10, 'clases'), 15, 20, 'clases'),
        Martes:     marcar(libre(), 6, 11, 'clases'),
        Miercoles:  marcar(libre(), 8, 15, 'clases'),
        Jueves:     libre(),
        Viernes:    marcar(libre(), 0, 10, 'clases'),
        Sabado:     libre(),
        Domingo:    libre()
    },
    Javier: {
        Lunes:      marcar(libre(), 0, 5, 'clases'),
        Martes:     marcar(libre(), 0, 11, 'clases'),
        Miercoles:  marcar(libre(), 0, 8, 'clases'),
        Jueves:     marcar(libre(), 0, 10, 'clases'),
        Viernes:    libre(),
        Sabado:     libre(),
        Domingo:    libre()
    }
};

// ============================================================
// RENDERIZADO
// ============================================================

const container = document.getElementById('schedule-container');
const select = document.getElementById('member-select');

// Poblar el selector con los nombres
function initFilter() {
    Object.keys(SCHEDULE_DATA).sort().forEach(name => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        select.appendChild(opt);
    });
    select.addEventListener('change', render);
}

function render() {
    container.innerHTML = '';
    const selected = select.value;

    if (selected === 'all') {
        const card = document.createElement('div');
        card.className = 'member-card';

        const title = document.createElement('h2');
        title.textContent = 'Todos los integrantes';
        card.appendChild(title);

        card.appendChild(buildCombinedTable());
        card.appendChild(buildLegend());
        container.appendChild(card);
    } else {
        container.appendChild(buildMemberCard(selected));
    }
}

function buildMemberCard(name) {
    const card = document.createElement('div');
    card.className = 'member-card';

    const title = document.createElement('h2');
    title.textContent = name;
    card.appendChild(title);

    card.appendChild(buildTable(SCHEDULE_DATA[name]));
    card.appendChild(buildLegend());
    return card;
}

function buildTable(memberSchedule) {
    const table = document.createElement('table');

    // Header
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    headRow.appendChild(makeTh('Hora'));
    DAYS.forEach(d => headRow.appendChild(makeTh(d)));
    thead.appendChild(headRow);
    table.appendChild(thead);

    // Body
    const tbody = document.createElement('tbody');
    TIME_SLOTS.forEach((time, idx) => {
        const row = document.createElement('tr');

        const timeCell = document.createElement('td');
        timeCell.className = 'time-cell';
        timeCell.textContent = time;
        row.appendChild(timeCell);

        DAYS.forEach(day => {
            const cell = document.createElement('td');
            const value = memberSchedule[day][idx];
            cell.className = getCellClass(value);
            cell.textContent = getCellText(value);
            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });
    table.appendChild(tbody);
    return table;
}

function buildCombinedTable() {
    const table = document.createElement('table');
    const members = Object.keys(SCHEDULE_DATA).sort();

    // Header
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    headRow.appendChild(makeTh('Hora'));
    DAYS.forEach(d => headRow.appendChild(makeTh(d)));
    thead.appendChild(headRow);
    table.appendChild(thead);

    // Body
    const tbody = document.createElement('tbody');
    TIME_SLOTS.forEach((time, idx) => {
        const row = document.createElement('tr');

        const timeCell = document.createElement('td');
        timeCell.className = 'time-cell';
        timeCell.textContent = time;
        row.appendChild(timeCell);

        DAYS.forEach(day => {
            const cell = document.createElement('td');
            const cellContent = document.createElement('div');
            cellContent.className = 'combined-cell';

            const enClases = [];
            const enTrabajo = [];

            members.forEach(name => {
                const value = SCHEDULE_DATA[name][day][idx];
                if (value === 'clases') enClases.push(name);
                else if (value === 'trabajo') enTrabajo.push(name);
            });

            if (enClases.length === 0 && enTrabajo.length === 0) {
                cell.className = 'cell-libre';
                cell.textContent = '—';
            } else {
                if (enClases.length > 0) {
                    const span = document.createElement('div');
                    span.className = 'name-clases';
                    span.textContent = enClases.join(', ');
                    cellContent.appendChild(span);
                }
                if (enTrabajo.length > 0) {
                    const span = document.createElement('div');
                    span.className = 'name-trabajo';
                    span.textContent = enTrabajo.join(', ');
                    cellContent.appendChild(span);
                }
                cell.className = 'cell-combined';
                cell.appendChild(cellContent);
            }

            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });
    table.appendChild(tbody);
    return table;
}

function makeTh(text) {
    const th = document.createElement('th');
    th.textContent = text;
    return th;
}

function getCellClass(value) {
    if (value === 'clases') return 'cell-clases';
    if (value === 'trabajo') return 'cell-trabajo';
    return 'cell-libre';
}

function getCellText(value) {
    if (value === 'clases') return 'Clases';
    if (value === 'trabajo') return 'Trabajo';
    return '—';
}

function buildLegend() {
    const legend = document.createElement('div');
    legend.className = 'legend';

    const items = [
        { cls: 'legend-clases', label: 'Clases' },
        { cls: 'legend-trabajo', label: 'Trabajo' },
        { cls: 'legend-libre', label: 'Libre' }
    ];

    items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'legend-item';
        div.innerHTML = `<span class="legend-box ${item.cls}"></span><span>${item.label}</span>`;
        legend.appendChild(div);
    });

    return legend;
}

// ============================================================
// INIT
// ============================================================
initFilter();
render();
