
const app = document.querySelector('#app'),
    who = document.querySelector('#who'),
    logout = document.querySelector('#logout');

let state = null,
    cart = [],
    tab = 'pos',
    from = '',
    to = '',
    busy = false,
    ready = new Set();

const esc = s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

const money = n => new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
}).format(n / 100);

const folio = o => 'BS-' + String(o.id).padStart(5, '0');

const date = s => new Date(s).toLocaleString('es-MX');

const day = s => new Date(s).toLocaleDateString('en-CA', {
    timeZone: 'America/Mexico_City'
});

function notice(t) {
    const n = document.querySelector('#notice');
    n.textContent = t;
    n.style.display = 'block';
    clearTimeout(n.timer);
    n.timer = setTimeout(() => n.style.display = 'none', 5000);
}

async function api(p, b) {
    const r = await fetch('/api/' + p, b === undefined ? {} : {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(b)
    });

    const d = await r.json();

    if (!r.ok) throw Error(d.error);

    return d;
}

// INICIO DE SESIÓN

function staffLogin() {
    state = null;
    who.textContent = '';
    logout.hidden = true;

    app.innerHTML = `
        <div class="card login">
            <div class="food">🍔</div>
            <h1>Bienvenido</h1>
            <p class="muted">Sistema de gestión de pedidos</p>

            <form id="login">
                <label>
                    Usuario
                    <input name="user" required autocomplete="username">
                </label>

                <label>
                    Contraseña
                    <input name="password" type="password"
                    required autocomplete="current-password">
                </label>

                <button>Ingresar</button>
            </form>
        </div>
    `;

    document.querySelector('#login').onsubmit = async e => {
        e.preventDefault();

        try {
            await api('login',
                Object.fromEntries(new FormData(e.target))
            );

            await refresh(true);

        } catch (e) {
            notice(e.message);
        }
    };
}

// ACTUALIZACIÓN DE PEDIDOS

async function refresh(initial = false) {
    try {
        const next = await api('state');

        if (initial) {
            tab = next.role === 'admin' ? 'pos' : 'orders';
            ready = new Set();
        }

        if (next.role === 'admin') {
            for (const o of next.orders.filter(
                o => o.status === 'Listo'
            )) {
                if (!ready.has(o.id)) {
                    notice(folio(o) + ' listo para entregar');
                    ready.add(o.id);
                }
            }
        }

        const changed =
            JSON.stringify(state) !== JSON.stringify(next);

        state = next;

        if (
            initial ||
            changed && tab !== 'pos' && tab !== 'products'
        ) {
            render();
        }

    } catch (e) {
        if (e.message === 'Inicia sesión') {
            location.hash === '#staff'
                ? staffLogin()
                : customer();
        } else {
            notice(e.message);
        }
    }
}

function nav(t) {
    tab = t;
    render();
}

function qty(id, n) {
    cart[id] = Math.max(
        0,
        Math.min(99, (cart[id] || 0) + n)
    );

    render();
}

// TARJETAS DE PEDIDOS

function orderCard(o) {
    let next =
        o.status === 'Por cobrar' && state.role === 'admin'
            ? 'Pendiente'
            : o.status === 'Pendiente' && state.role === 'kitchen'
                ? 'Preparación'
                : o.status === 'Preparación' && state.role === 'kitchen'
                    ? 'Listo'
                    : o.status === 'Listo' && state.role === 'admin'
                        ? 'Entregado'
                        : '';

    return `
        <article class="card">

            <div class="line">
                <strong>${folio(o)}</strong>
                <span class="tag">${o.status}</span>
            </div>

            <p class="muted">
                ${date(o.created)} · ${esc(o.name || "Caja")}
            </p>

            ${o.items.map(i => `
                <div class="line">
                    ${i.qty} × ${esc(i.name)} ${detail(i)}
                </div>
            `).join('')}

            <p>${money(o.total)} · ${o.payment}</p>

            ${next ? `
                <button onclick="advance(${o.id},'${next}')">
                    ${{
                        'Pendiente': 'Confirmar cobro',
                        'Preparación': 'Indicar preparación al parrillero',
                        'Listo': 'Pedido listo · Avisar a caja',
                        'Entregado': 'Entregar al cliente'
                    }[next]}
                </button>
            ` : ''}

            ${state.role === 'admin' ? `
                <button class="secondary"
                    onclick="tickets(${o.id})">
                    Tickets
                </button>
            ` : ''}

            <details>
                <summary>Trazabilidad</summary>

                ${o.events.map(e => `
                    <p>
                        ${e.status} · ${date(e.at)} · ${e.role}
                    </p>
                `).join('')}
            </details>

        </article>
    `;
}

// INTERFACES DE ADMINISTRADOR Y COCINA

function render() {
    if (!state) return;

    const admin = state.role === 'admin';

    who.textContent = admin
        ? 'Administrador · Tableta 1'
        : 'Supervisor / Cocina · Tableta 2';

    logout.hidden = false;

    app.innerHTML = `
        <p class="muted">
            OPERACIÓN / ${admin ? 'CAJA' : 'COCINA'}
        </p>

        <h1>
            ${{
                pos: 'Nuevo pedido',
                orders: 'Órdenes activas',
                history: 'Historial y ventas',
                products: 'Catálogo de productos'
            }[tab]}
        </h1>

        <nav>
            ${(admin ? [
                ['pos', 'Punto de venta'],
                ['orders', 'Pedidos activos'],
                ['history', 'Historial y ventas'],
                ['products', 'Productos']
            ] : [
                ['orders', 'Pedidos activos'],
                ['history', 'Historial']
            ]).map(([t, l]) => `
                <button
                    class="${tab === t ? '' : 'secondary'}"
                    onclick="nav('${t}')">
                    ${l}
                </button>
            `).join('')}
        </nav>

        <div id="content"></div>
    `;

    const c = document.querySelector('#content');

    // PUNTO DE VENTA

    if (tab === 'pos') {
        shop(c, state.products, true);

    // PEDIDOS ACTIVOS

    } else if (tab === 'orders') {

        c.innerHTML = (
            admin
                ? ['Por cobrar', 'Pendiente', 'Preparación', 'Listo']
                : ['Pendiente', 'Preparación']
        ).map(s => `
            <h2>${s}</h2>

            <div class="grid">
                ${state.orders
                    .filter(o => o.status === s)
                    .map(orderCard)
                    .join('') ||
                    '<p class="muted">Sin órdenes</p>'}
            </div>
        `).join('');

    // ADMINISTRACIÓN DE PRODUCTOS

    } else if (tab === 'products') {

        c.innerHTML = `
            <form class="card" id="product">

                <h2>Registrar producto</h2>

                <label>
                    Nombre
                    <input name="name" required maxlength="80">
                </label>

                <label>
                    Categoría

                    <select name="kind">
                        <option value="burger">Hamburguesas</option>
                        <option value="fries">Papas fritas</option>
                        <option value="drink">Refrescos</option>
                        <option value="other">Complementos</option>
                    </select>
                </label>

                <div id="product-fields"></div>

                <button>Guardar producto</button>

            </form>

            <div class="grid">
                ${state.products.map(p => `
                    <div class="card">

                        ${esc(p.name)} · ${money(p.price)}

                        <p class="muted">
                            ${({
                                burger: 'Hamburguesa',
                                fries: 'Papas',
                                drink: 'Refresco',
                                other: 'Complemento'
                            })[p.kind] || 'Complemento'}
                        </p>

                        <button type="button"
                            class="secondary"
                            onclick="deleteProduct(${p.id})">
                            Eliminar producto
                        </button>

                    </div>
                `).join('')}
            </div>
        `;

        const form = document.querySelector('#product');

        function fields() {
            const kind = form.elements.kind.value;

            document.querySelector('#product-fields').innerHTML =
                ['fries', 'drink'].includes(kind)
                    ? ['Chico', 'Mediano', 'Grande'].map(k => `
                        <label>
                            Precio ${k} (MXN)
                            <input name="${k}" type="number"
                                min="0.01" step="0.01" required>
                        </label>
                    `).join('')
                    : `
                        <label>
                            Precio (MXN)
                            <input name="price" type="number"
                                min="0.01" step="0.01" required>
                        </label>

                        ${kind === 'burger' ? `
                            <label>
                                Ingredientes removibles
                                (separados por comas)

                                <input name="ingredients"
                                    value="Cebolla, Pepinillos, Jitomate, Lechuga, Mostaza, Cátsup">
                            </label>

                            <label>
                                Extras y precios MXN
                                (nombre:precio, separados por comas)

                                <input name="extras"
                                    value="Queso extra:15, Tocino:20, Carne extra:35, Jalapeños:8, Aguacate:20">
                            </label>
                        ` : ''}
                    `;
        }

        form.elements.kind.onchange = fields;

        fields();

        form.onsubmit = async e => {
            e.preventDefault();

            const f = new FormData(form),
                kind = f.get('kind'),
                cents = v => Math.round(Number(v) * 100);

            try {
                const body = {
                    name: f.get('name'),
                    kind,
                    price: cents(f.get('price'))
                };

                if (['fries', 'drink'].includes(kind)) {
                    body.sizes = Object.fromEntries(
                        ['Chico', 'Mediano', 'Grande'].map(
                            k => [k, cents(f.get(k))]
                        )
                    );
                }

                if (kind === 'burger') {
                    body.ingredients = f.get('ingredients')
                        .split(',')
                        .map(v => v.trim())
                        .filter(Boolean);

                    body.extras = Object.fromEntries(
                        f.get('extras')
                            .split(',')
                            .filter(v => v.trim())
                            .map(v => {
                                const parts = v.split(':');

                                if (
                                    parts.length !== 2 ||
                                    !parts[0].trim() ||
                                    !parts[1].trim()
                                ) {
                                    throw Error(
                                        'Usa nombre:precio para cada extra'
                                    );
                                }

                                return [
                                    parts[0].trim(),
                                    cents(parts[1])
                                ];
                            })
                    );
                }

                await api('products', body);
                await refresh();

                render();

                notice('Producto registrado');

            } catch (e) {
                notice(e.message);
            }
        };

    // HISTORIAL Y TOTAL DE VENTAS

    } else {

        const all = state.orders.filter(
            o => o.status !== 'Por cobrar'
        );

        const filtered = all.filter(
            o =>
                (!from || day(o.created) >= from) &&
                (!to || day(o.created) <= to)
        );

        c.innerHTML = `
            <div class="grid">

                ${admin ? `

                    <div class="card">
                        Ventas totales

                        <h2>
                            ${money(
                                all.reduce((a, o) => a + o.total, 0)
                            )}
                        </h2>
                    </div>

                    <div class="card">
                        Ventas de hoy

                        <h2>
                            ${money(
                                all.filter(
                                    o => day(o.created) === day(new Date())
                                ).reduce((a, o) => a + o.total, 0)
                            )}
                        </h2>
                    </div>

                    <div class="card">
                        Ventas del periodo

                        <h2>
                            ${money(
                                filtered.reduce((a, o) => a + o.total, 0)
                            )}
                        </h2>
                    </div>

                ` : ''}

                <div class="card">
                    Órdenes del periodo
                    <h2>${filtered.length}</h2>
                </div>

            </div>

            <p>
                Desde

                <input type="date"
                    value="${from}"
                    onchange="from=this.value;render()">

                Hasta

                <input type="date"
                    value="${to}"
                    onchange="to=this.value;render()">
            </p>

            <div class="grid">

                ${filtered.slice()
                    .reverse()
                    .map(orderCard)
                    .join('') || '<p>Sin registros</p>'}

            </div>
        `;
    }
}

// CAMBIO DE ESTADO DEL PEDIDO

async function advance(id, status) {
    try {
        await api('status', {
            id,
            status
        });

        await refresh();

        if (status === 'Pendiente') {
            tickets(id);
        }

    } catch (e) {
        notice(e.message);
    }
}

// GENERACIÓN DE TICKETS CORREGIDA
// CLIENTE: CON PRECIOS
// SUPERVISOR: SIN PRECIOS

function tickets(id) {

    const o = state.orders.find(o => o.id === id);

    if (!o || o.status === 'Por cobrar') {
        return notice('Confirma el cobro primero');
    }

    document.querySelector('#print').innerHTML =
        ['CLIENTE', 'SUPERVISOR'].map(t => `

            <div class="ticket">

                <div class="receiptlabel">
                    ${t === 'CLIENTE' ? 'RECIBO' : 'ORDEN'} / ${t}
                </div>

                <h2>Burger<br>Station.</h2>

                <p>
                    ${folio(o)} · ${date(o.created)} ·
                    ${esc(o.name || "Caja")}
                </p>

                ${o.items.map(i => `
                    <p>

                        ${i.qty} × ${esc(i.name)}
                        ${detail(i)}

                        ${t === 'CLIENTE'
                            ? ' — ' + money(i.price * i.qty)
                            : ''}

                    </p>
                `).join('')}

                ${t === 'CLIENTE' ? `

                    <h3>Total: ${money(o.total)}</h3>

                    <p>Pago: ${esc(o.payment)}</p>

                ` : `

                    <h3>Orden de preparación</h3>

                `}

                <hr>

                <p class="thanks">

                    ${t === 'CLIENTE'
                        ? '¡Gracias por tu visita!'
                        : 'Uso interno del parrillero'}

                </p>

            </div>

        `).join('');

    document.querySelector('#receipt').showModal();
}

// CERRAR SESIÓN

logout.onclick = async () => {
    await api('logout', {});
    cart = [];
    customer();
};

setInterval(() => {
    if (state && !busy && !document.hidden) {
        refresh();
    }
}, 15000);

// INTERFAZ DEL CLIENTE

let menu = [],
    category = 'all',
    tracking = localStorage.getItem('burgerTracking');

// PERSONALIZACIÓN DE PRODUCTOS

function detail(i) {
    return `
        <small class="custom">

            ${i.size ? esc(i.size) : ''}

            ${(i.removed || []).length
                ? ' · Sin ' + esc(i.removed.join(', '))
                : ''}

            ${(i.added || []).length
                ? ' · Extra: ' + esc(i.added.join(', '))
                : ''}

        </small>
    `;
}

// CARRUSEL PRINCIPAL

let page = 'home',
    slide = 0;

const slides = [
    [
        'burger',
        'La felicidad entre panes.',
        'Hamburguesas hechas a tu manera.'
    ],
    [
        'fries',
        'Crujientes de verdad.',
        'El complemento perfecto.'
    ],
    [
        'drink',
        'Refresca tu día.',
        'Elige tu tamaño favorito.'
    ]
];

function photo(p) {
    return '/' + (
        p.kind === 'burger'
            ? 'burger'
            : p.kind === 'drink' || p.name === 'Malteada'
                ? 'drink'
                : 'fries'
    ) + '.jpg';
}

function showSlide(n) {

    slide = (n + 3) % 3;

    const el = document.querySelector('.hero');

    if (!el) return;

    const [img, title, desc] = slides[slide];

    el.innerHTML = `
        <div class="herocopy">

            <span class="eyebrow">
                HECHO AL MOMENTO / EST. 2026
            </span>

            <h1>${title}</h1>

            <p>${desc}</p>

            <button onclick="customer('menu')">
                Haz tu pedido ↗
            </button>

        </div>

        <img src="/${img}.jpg" alt="${desc}">

        <div class="dots">

            ${slides.map((_, i) => `
                <button
                    aria-label="Foto ${i + 1}"
                    class="${i === slide ? 'active' : ''}"
                    onclick="showSlide(${i})">
                </button>
            `).join('')}

        </div>
    `;
}

// PANTALLAS DEL CLIENTE

async function customer(view = 'home') {

    state = null;
    page = view;

    document.body.classList.toggle(
        'home-page',
        view === 'home'
    );

    location.hash = '';

    who.textContent = '';
    logout.hidden = true;

    try {

        menu = (await api('menu')).products;

        app.innerHTML = view === 'home' ? `

            <section class="hero"></section>

            <div class="sectionhead">

                <div>

                    <span class="eyebrow">
                        TU ANTOJO, TUS REGLAS
                    </span>

                    <h2>Los favoritos.</h2>

                </div>

                <button class="secondary"
                    onclick="customer('menu')">

                    Ver todo el menú ↗

                </button>

            </div>

            <section class="quickgrid">

                ${menu.slice(0, 6).map(p => `

                    <article class="card product">

                        <img class="productphoto"
                            src="${photo(p)}"
                            alt="${esc(p.name)}">

                        <h3>${esc(p.name)}</h3>

                        <div class="line">

                            <strong>${money(p.price)}</strong>

                            <button
                                aria-label="Agregar ${esc(p.name)}"
                                onclick="configure(${p.id})">
                                +
                            </button>

                        </div>

                    </article>

                `).join('')}

            </section>

            <section id="shop"></section>

        ` : view === 'orders' ? `

            <span class="eyebrow">SEGUIMIENTO</span>

            <h1>Mis pedidos.</h1>

            <div id="tracking"></div>

        ` : `

            <span class="eyebrow">
                RECIÉN HECHO PARA TI
            </span>

            <h1>Haz tu pedido.</h1>

            <section id="shop"></section>

        `;

        if (view === 'home') {
            showSlide(slide);
        }

        if (view === 'menu') {
            shop(
                document.querySelector('#shop'),
                menu,
                false
            );
        }

        if (view === 'orders') {
            track();
        }

    } catch (e) {

        app.innerHTML = `
            <section class="card">

                <h2>No se pudo cargar el menú</h2>

                <p>
                    Comprueba que el servidor esté funcionando.
                </p>

                <button onclick="customer()">
                    Reintentar
                </button>

            </section>
        `;

        notice(e.message);
    }
}

setInterval(() => {
    if (page === 'home' && !state) {
        showSlide(slide + 1);
    }
}, 6500);

// CATÁLOGO Y CARRITO DE COMPRAS

function shop(c, products, admin) {

    const filtered = products.filter(p =>
        category === 'all' ||
        (
            category === 'burger'
                ? p.kind === 'burger'
                : category === 'drink'
                    ? p.kind === 'drink'
                    : !['burger', 'drink'].includes(p.kind)
        )
    );

    c.innerHTML = `

        <h2>
            ${admin ? 'Capturar orden' : 'Nuestro menú'}
        </h2>

        <nav>

            ${[
                ['all', 'Todo'],
                ['burger', 'Hamburguesas'],
                ['side', 'Complementos'],
                ['drink', 'Bebidas']
            ].map(([v, l]) => `

                <button
                    class="${category === v ? '' : 'secondary'}"
                    onclick="category='${v}';redraw()">

                    ${l}

                </button>

            `).join('')}

        </nav>

        <div class="layout">

            <div class="grid">

                ${filtered.map(p => `

                    <article class="card product">

                        <div class="food ${p.kind || ''}">

                            <img class="productphoto"
                                src="${photo(p)}"
                                alt="${esc(p.name)}">

                        </div>

                        <h3>${esc(p.name)}</h3>

                        <p class="muted">

                            ${p.kind === 'burger'
                                ? 'Personalízala a tu gusto'
                                : p.sizes
                                    ? 'Elige tu tamaño'
                                    : 'Recién preparado'}

                        </p>

                        <div class="line">

                            <strong>

                                ${p.sizes ? 'Desde ' : ''}
                                ${money(p.price)}

                            </strong>

                            <button onclick="configure(${p.id})">

                                + Elegir

                            </button>

                        </div>

                    </article>

                `).join('')}

            </div>

            <aside class="card basket">

                <h2>Tu pedido</h2>

                ${cart.map((i, n) => `

                    <div class="line">

                        <div>

                            ${i.qty} × ${esc(i.name)}
                            ${detail(i)}

                            <b>${money(i.price * i.qty)}</b>

                        </div>

                        <button class="secondary"
                            onclick="cart.splice(${n},1);redraw()">

                            ×

                        </button>

                    </div>

                `).join('') ||
                    '<p class="muted">Tu carrito está vacío.</p>'}

                <h2>

                    ${money(
                        cart.reduce(
                            (n, i) => n + i.price * i.qty,
                            0
                        )
                    )}

                </h2>

                <form id="pay">

                    ${admin ? '' : `

                        <label>

                            Nombre

                            <input name="name"
                                required maxlength="80">

                        </label>

                    `}

                    <label>

                        Forma de pago

                        <select name="payment" required>

                            <option value="">Seleccionar</option>

                            <option>Efectivo</option>

                            <option>Tarjeta</option>

                            <option>Transferencia</option>

                        </select>

                    </label>

                    <button ${cart.length ? '' : 'disabled'}>

                        ${admin
                            ? 'Confirmar y cobrar'
                            : 'Enviar pedido a caja'}

                    </button>

                </form>

            </aside>

        </div>
    `;

    document.querySelector('#pay').onsubmit = async e => {

        e.preventDefault();

        if (busy) return;

        busy = true;

        try {

            const o = await api(
                admin ? 'orders' : 'customer',
                {
                    ...Object.fromEntries(
                        new FormData(e.target)
                    ),
                    items: cart
                }
            );

            cart = [];

            if (admin) {

                await refresh();

                render();

                tickets(o.id);

            } else {

                tracking = o.tracking;

                localStorage.setItem(
                    'burgerTracking',
                    tracking
                );

                let tokens = JSON.parse(
                    localStorage.getItem('burgerOrders') || '[]'
                );

                tokens.push(tracking);

                localStorage.setItem(
                    'burgerOrders',
                    JSON.stringify(tokens)
                );

                customer('orders');
            }

            notice('Pedido ' + folio(o) + ' registrado');

        } catch (e) {

            notice(e.message);

        } finally {

            busy = false;

        }
    };
}

// ACTUALIZACIÓN DEL CARRITO

function redraw() {

    if (state) {

        render();

    } else if (page === 'home') {

        customer('menu');

    } else if (page === 'menu') {

        shop(
            document.querySelector('#shop'),
            menu,
            false
        );
    }
}

// CONFIGURACIÓN DE ALIMENTOS

function configure(id) {

    const p = (state?.products || menu).find(
        x => x.id === id
    );

    const d = document.querySelector('#config');

    d.innerHTML = `

        <div class="modalart">

            <img src="${photo(p)}" alt="${esc(p.name)}">

        </div>

        <form id="customform">

            <button type="button"
                class="close secondary"
                onclick="document.querySelector('#config').close()">

                ×

            </button>

            <h2>${esc(p.name)}</h2>

            ${p.sizes ? `

                <h3>Tamaño</h3>

                ${Object.entries(p.sizes).map(([v, n], i) => `

                    <label class="option">

                        <input type="radio"
                            name="size"
                            value="${esc(v)}"
                            ${i === 0 ? 'checked' : ''}>

                        ${v}

                        <span>${money(n)}</span>

                    </label>

                `).join('')}

            ` : ''}

            ${p.kind === 'burger' ? `

                <h3>Quitar ingredientes</h3>

                ${p.ingredients.map(v => `

                    <label class="option">

                        <input type="checkbox"
                            name="removed"
                            value="${esc(v)}">

                        ${esc(v)}

                    </label>

                `).join('')}

                <h3>Agregar extras</h3>

                ${Object.entries(p.extras).map(([v, n]) => `

                    <label class="option">

                        <input type="checkbox"
                            name="added"
                            value="${esc(v)}">

                        ${esc(v)}

                        <span>+${money(n)}</span>

                    </label>

                `).join('')}

            ` : ''}

            <label>

                Cantidad

                <input type="number"
                    name="qty"
                    min="1"
                    max="99"
                    value="1"
                    required>

            </label>

            <button id="add">Agregar</button>

        </form>
    `;

    const f = d.querySelector('form');

    function item() {

        const a = new FormData(f),
            added = a.getAll('added'),
            size = a.get('size');

        return {

            id: p.id,

            name: p.name,

            qty: Number(a.get('qty')),

            removed: a.getAll('removed'),

            added,

            size,

            price:
                (p.sizes ? p.sizes[size] : p.price) +
                added.reduce(
                    (n, v) => n + p.extras[v],
                    0
                )
        };
    }

    function update() {

        const i = item();

        d.querySelector('#add').textContent =
            'Agregar · ' + money(i.price * i.qty);
    }

    f.oninput = update;

    f.onsubmit = e => {

        e.preventDefault();

        cart.push(item());

        d.close();

        redraw();
    };

    update();

    d.showModal();
}

// SEGUIMIENTO DE PEDIDOS DEL CLIENTE

async function track() {

    const el = document.querySelector('#tracking');

    if (state || !el) return;

    const tokens = JSON.parse(
        localStorage.getItem('burgerOrders') || '[]'
    );

    if (tracking && !tokens.includes(tracking)) {

        tokens.push(tracking);

    }

    const orders = await Promise.all(

        tokens.slice().reverse().map(t =>

            api(
                'track?token=' + encodeURIComponent(t)
            ).catch(() => null)

        )
    );

    el.innerHTML = orders.filter(Boolean).map(o => `

        <article class="card line">

            <strong>${folio(o)}</strong>

            <span class="tag">${o.status}</span>

            <b>${money(o.total)}</b>

        </article>

    `).join('') ||
        '<p>Aún no tienes pedidos en este dispositivo.</p>';
}

// ACCESO DEL PERSONAL

function openStaff() {

    document.body.classList.remove('home-page');

    location.hash = 'staff';

    cart = [];

    refresh(true);
}

setInterval(track, 15000);

// CONTADOR DEL CARRITO

function updateBag() {

    document.querySelector('#bag-count').textContent =
        cart.reduce(
            (n, i) => n + (i.qty || 0),
            0
        );
}

// ANIMACIONES DECORATIVAS

const shapes = [

    '<path d="M3 11a9 7 0 0 1 18 0H3Zm0 3h18M3 17h18v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="m8 7 1-1m5 0 1 1"/>',

    '<path d="m4 10 2 12h12l2-12-5 3H9Zm3 1L6 3l3-1 2 10m1 0V2h3v10m1 0 2-8 3 1-2 6"/>',

    '<path d="M5 7h14l-2 15H7ZM4 7h16M13 7l2-5 5-1"/>'

];

const rain = document.querySelector('#doodles');

for (let i = 0; i < 27; i++) {

    const el = document.createElement('span');

    el.style.cssText = `
        --x:${(i * 37) % 100}%;
        --duration:${15 + i % 9}s;
        --delay:-${i * 2.7}s;
        --size:${32 + i % 5 * 10}px;
        --angle:${(i % 5 - 2) * 19}deg
    `;

    el.innerHTML = `
        <svg viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.35"
            stroke-linecap="round"
            stroke-linejoin="round">

            ${shapes[i % 3]}

        </svg>
    `;

    rain.append(el);
}

// INICIALIZACIÓN DEL SISTEMA

new MutationObserver(updateBag).observe(app, {
    childList: true,
    subtree: true
});

updateBag();

if (location.hash === '#staff') {

    refresh(true);

} else {

    customer();

}

// ELIMINACIÓN DE PRODUCTOS

async function deleteProduct(id) {

    if (busy) return;

    const p = state?.products.find(p => p.id === id);

    if (
        !p ||
        !confirm(
            `¿Eliminar ${p.name} del catálogo? Los pedidos anteriores se conservarán.`
        )
    ) {
        return;
    }

    busy = true;

    try {

        await api("products/delete", {
            id
        });

        cart = cart.filter(i => i.id !== id);

        await refresh();

        render();

        notice("Producto eliminado del catálogo");

    } catch (e) {

        notice(e.message);

    } finally {

        busy = false;

    }
}
